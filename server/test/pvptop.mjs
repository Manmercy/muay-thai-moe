/* node --experimental-sqlite server/test/pvptop.mjs — the shadow-battle board with each camp's three, on a throw-away database in memory. Nothing leaves this machine. */
import {DatabaseSync} from 'node:sqlite';import fs from 'node:fs';import path from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import os from 'node:os';
const S=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pvptop-'));fs.mkdirSync(tmp+'/src');
fs.writeFileSync(tmp+'/src/index.mjs',fs.readFileSync(S+'/src/index.js','utf8').replace('import NEWS from "../news.json";','const NEWS={items:[]};'));
const W=(await import(pathToFileURL(tmp+'/src/index.mjs'))).default,db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(S+'/schema.sql','utf8'));
const DB={prepare(q){const mk=a=>({bind:(...b)=>mk(b),first:async()=>db.prepare(q).get(...a)??null,all:async()=>({results:db.prepare(q).all(...a)}),run:async()=>db.prepare(q).run(...a)});return mk([]);},batch:async l=>{for(const s of l)await s.run();}},env={DB};
let ok=0,bad=0;const t=(n,c,x)=>{c?ok++:(bad++,console.log('FAIL',n,JSON.stringify(x)));};
const cols=db.prepare('PRAGMA table_info(pvp)').all();const put=(camp,name,r,w,l,team)=>{const v={camp,name,r,w,l,t:1,pw:120,team};const C=cols.filter(c=>c.name in v||c.notnull&&c.dflt_value==null&&!c.pk);db.prepare(`INSERT INTO pvp (${C.map(c=>c.name).join()}) VALUES (${C.map(()=>'?').join()})`).run(...C.map(c=>v[c.name]??(/INT|REAL/.test(c.type)?0:'')));};
put('camp00000000001','A',1100,10,2,JSON.stringify([{id:'kati',n:'กะทิ',o:'xmas',lv:12,a:{punch:19}},{id:'fah',o:'base',lv:9,a:{punch:5}},{id:'rin',lv:8},{id:'ploy',lv:2}]));
put('camp00000000002','B',1050,5,2,'not json');put('camp00000000003','C',1000,0,0,'[]');for(let i=10;i<25;i++)put('camp000000000'+i,'N'+i,900+i,1,1,'[]');
const r=await (await W.fetch(new Request('https://x.dev/pvp/top?camp=camp00000000002',{headers:{Origin:'https://manmercy.github.io','CF-Connecting-IP':'1.1.1.1'}}),env,{waitUntil(){}})).json();
t('ten rows',r.top.length===10,r.top.length);t('best first',r.top[0].name==='A',r.top[0]);t('three at most',r.top[0].team.length===3,r.top[0].team);t('outfit kept',r.top[0].team[0].o==='xmas'&&r.top[0].team[2].o==='base',r.top[0].team);
t('no stats leave',!/punch/.test(JSON.stringify(r)),r);t('a broken row is empty, not an error',Array.isArray(r.top[1].team)&&!r.top[1].team.length,r.top[1]);t('unplayed camps stay out',!r.top.some(x=>x.name==='C'),0);t('my own rank',r.me&&r.me.rank===2,r.me);
console.log(JSON.stringify(r.top[0]));console.log('OK '+ok+' FAIL '+bad);fs.rmSync(tmp,{recursive:true});process.exit(bad?1:0);
