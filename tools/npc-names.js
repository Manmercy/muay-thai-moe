// v1.91.546: the side characters' portraits are matched on their Thai names (NPC_IMG in src/ui.js). In EN/JA/ZH the speaker name is already
// translated, so most of them lost their picture. This lists every speaker name that has a portrait in Thai and writes the translated name -> portrait
// table to src/npc_names.js. Run after new side characters or name translations:  node tools/npc-names.js   (--check only reports)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),dir=d=>fs.readdirSync(d).filter(f=>f.endsWith('.json')).sort().map(f=>path.join(d,f));
const I=path.join(R,'tools/i18n'),D={en:{},ja:{},zh:{}};
for(const f of dir(I)){const d=read(f);if(!Array.isArray(d))for(const k in d)if(typeof d[k]==='string')D.en[k]=d[k];}
for(const l of ['ja','zh'])for(const f of dir(path.join(I,l))){const d=read(f);for(const k in d)if(typeof d[k]==='string')D[l][k]=d[k];}
const src=fs.readdirSync(path.join(R,'src')).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(R,'src',f),'utf8')).join('\n');
const names=new Set();
// only strings used as a speaker: who:"…", a name constant (const LP="…"), a line helper's first argument (rwP("…","…")), or the [name, line] pairs
for(const re of [/\bwho:"([^"\\\n]{2,45})"/g,/\bchamp:"([^"\\\n]{2,45})"/g,/\bkru:"([^"\\\n]{2,45})"/g,/[A-Z][A-Z_0-9]+="([^"\\\n]{2,45})"/g,/\b(?:P|[A-Za-z]*P|NP|npc|say)\("([^"\\\n]{2,45})",\s*["`(]/g,/who[=?][^;"]{0,40}"([^"\\\n]{2,45})"/g])
 for(const m of src.matchAll(re)){const w=m[1];if(/[ก-๙]/.test(w)&&D.ja[w])names.add(w);}
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();await p.goto('http://127.0.0.1:8766/index.html#lang=th');await p.waitForFunction(()=>typeof NPC_IMG!=='undefined');
 const N=[...names],get=ws=>p.evaluate(ws=>ws.map(w=>{const m=NPC_IMG.find(([r])=>r.test(w));return m?(typeof m[1]==='function'?'=Baiyok':m[1]):undefined;}),ws);
 const th=await get(N),out={},clash=[];
 for(const l of ['en','ja','zh']){const tr=N.map(n=>D[l][n]||''),got=await get(tr);const by={};N.forEach((n,i)=>{if(tr[i]&&th[i])(by[tr[i]]=by[tr[i]]||new Set()).add(th[i]);});
  N.forEach((n,i)=>{const w=tr[i];if(!w||!th[i]||got[i]===th[i])return;if(by[w].size>1){clash.push([l,n,w,[...by[w]].join(' / '),'kept '+got[i]]);return;}out[w]=th[i];});}
 await b.close();const keys=Object.keys(out).sort();console.log('names',N.length,'with a portrait',th.filter(Boolean).length,'table',keys.length,'clashes',clash);
 const js='/* made by tools/npc-names.js — do not edit by hand. Translated speaker name -> portrait, for the names the NPC_IMG patterns do not catch */\nconst NPC_TR='+JSON.stringify(Object.fromEntries(keys.map(k=>[k,out[k]])))+';\n';
 const f=path.join(R,'src/npc_names.js'),old=fs.existsSync(f)?fs.readFileSync(f,'utf8'):'';
 if(process.argv.includes('--check')){console.log(old===js?'OK':'FAIL: run node tools/npc-names.js');process.exit(old===js?0:1);}
 fs.writeFileSync(f,js);})();
