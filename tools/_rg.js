const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();await p.goto('http://127.0.0.1:8766/index.html');await p.waitForTimeout(2500);
await p.evaluate(()=>MTM_JS('region.js?v='+MTM_BUILD));await p.waitForFunction(()=>typeof REGION!=='undefined');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{G=newGame({seed:1,diff:'normal',name:'x'});const len=x=>x==null?0:Array.isArray(x)?x.length:typeof x==="object"?Object.keys(x).length:1;
 const out={};let ids=[];try{ids=Object.keys(RG_PROF);}catch(e){return 'noRG '+e.message}
 const S=e=>{try{return JSON.stringify(e.steps||[])}catch(_){return ''}};
 const g=(v,id)=>{try{const x=eval(v);return x&&x[id]!==undefined?len(x[id]):'-'}catch(_){return 'x'}};
 for(const id of ids){let ev=0,ln=0;for(const e of EVENTS){const k=S(e).split('"n":"'+id+'"').length-1;if(k){ev++;ln+=k;}}
  out[id]={ev,ln,chat:g('CHAT',id),rgchat:g('RG_CHAT',id),date:g('RG_DATE',id),heart:g('HEART_SCENES',id),cards:Object.values(CARDS).filter(c=>c.c===id).length,live:!!LIVE_VOICE[id],door:!!LOVE_DOOR[id],monoS:g('MONO_STORY',id),monoF:g('MONO_FEST',id),monoA:g('MONO_ANNIV',id),bday:g('RG_BDAY',id),gl:g('RG_GLINES',id)};}
 out.loaded=typeof REGION;out.evs=EVENTS.filter(e=>/^rg|^rl|^rh/.test(e.id)).map(e=>e.id).slice(0,80).join(' ');return out;});
console.log(JSON.stringify(r,null,0));await b.close();})();
