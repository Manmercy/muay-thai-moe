// v1.91.546: every scene background key in src/ points at a picture that exists. usage: node tools/bg-test.js (server on :8766)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const use={};for(const f of fs.readdirSync(R+'/src').filter(f=>f.endsWith('.js'))){const s=fs.readFileSync(R+'/src/'+f,'utf8');for(const m of s.matchAll(/\bbg:"([a-z][a-z0-9_]+)"/g))(use[m[1]]=use[m[1]]||new Set()).add(f);}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();await p.goto('http://127.0.0.1:8766/index.html#lang=th&regiondev');await p.waitForFunction(()=>typeof BGIMG!=='undefined');
 await p.evaluate(()=>MTM_JS('region.js?v='+MTM_BUILD));await p.waitForFunction(()=>typeof REGION!=='undefined');
 const map=await p.evaluate(()=>Object.fromEntries(Object.keys(BGIMG).map(k=>[k,BGIMG[k]])));await b.close();let bad=0;
 for(const k in use){if(/^(camp|night|gym|train|misc|rg_|bg_.*)$/.test(k))continue; /* these are picked in code (camp level, time of day) or are file names */const f=map[k];if(!f||!fs.existsSync(R+'/a/'+f)){bad++;console.log('MISSING',k,'->',f,[...use[k]].join(','));}}
 console.log(bad?'FAIL '+bad:'OK '+Object.keys(use).length+' backgrounds');process.exit(bad?1:0);})();
