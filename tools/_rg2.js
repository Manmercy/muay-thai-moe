const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();await p.goto('http://127.0.0.1:8766/index.html');await p.waitForTimeout(2500);
await p.evaluate(()=>MTM_JS('region.js?v='+MTM_BUILD));await p.waitForFunction(()=>typeof REGION!=='undefined');
const r=await p.evaluate(()=>{const o=[];for(const k of ['RG_DATE','RG_DATEP','RG_LOOP','RG_PAIRSAY','RG_WARM','RG_MSL','RG_SIDE','RG_TWO','RG_JEALP','RG_VISIT','RG_CHAT','RG_BDAY','RG_MAS','RG_SING','RG_SAIL','RG_RKT','RG_HOME_LINE','RG_PROF','RG_POST','RG_ARRIVE','RG_CH','RG_MISS']){try{const x=eval(k);const f=v=>Array.isArray(v)?'['+v.length+']':v&&typeof v==='object'?'{'+Object.keys(v).slice(0,8).join(',')+(Object.keys(v).length>8?'…'+Object.keys(v).length:'')+'}':typeof v;o.push(k+': '+f(x)+' | '+(x&&typeof x==='object'&&!Array.isArray(x)?Object.entries(x).slice(0,5).map(([a,v])=>a+'='+f(v)).join(' '):''));}catch(e){o.push(k+' ERR');}}
 o.push('REGION keys: '+Object.keys(REGION).join(','));return o.join('\n');});
console.log(r);await b.close();})();
