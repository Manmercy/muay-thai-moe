/* opens every game from the menu, starts it, leaves it; records which files were asked for */
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const p=await c.newPage();const er=[],bad=[],got=new Set();
p.on('pageerror',e=>er.push(String(e.message).slice(0,200)));p.on('console',m=>{if(m.type()==='error')er.push('c:'+m.text().slice(0,160));});
await p.route('**/*',r=>{const q=r.request(),u=new URL(q.url());if(u.hostname!=='127.0.0.1'){if(/fonts\./.test(u.hostname))return r.abort();bad.push(q.method()+' '+u.hostname);return r.abort();}if(q.method()!=='GET')bad.push(q.method()+' '+u.pathname);return r.continue();});
p.on('response',r=>{const u=new URL(r.url());if(u.hostname==='127.0.0.1')got.add(r.status()+' '+u.pathname);});
await p.goto('http://127.0.0.1:8790/index.html');await p.waitForFunction(()=>window.__mgt&&document.querySelector('#tgm:not([hidden])'),null,{timeout:60000});await p.waitForTimeout(600);await p.screenshot({path:'/home/claude/mgtest/s_menu.png'});
const ks=(process.env.ONLY?process.env.ONLY.split(','):await p.evaluate(()=>__mgt.all.map(g=>g[0])));fs.mkdirSync('/home/claude/mgtest/s',{recursive:true});
for(const k of ks){const n=er.length;try{await p.locator('#tg-'+k).tap({timeout:5000});await p.waitForTimeout(900);
 const a=await p.evaluate(()=>({g:!!document.querySelector('.mgame'),m:!document.querySelector('#tgm').hidden}));
 for(let i=0;i<3;i++){const s=await p.evaluate(()=>{const e=[...document.querySelectorAll('.mgame')].pop();if(!e)return 0;const v=[...e.querySelectorAll('[data-mb=go],[data-lv=go],[data-rn=go],[data-ms=go],[data-rf=go],[data-du=go],[data-sp=go],[data-tg=go],.rmctl .btn.primary,.btn.primary')].filter(x=>x.offsetWidth&&!x.disabled)[0];if(!v)return 0;v.click();return v.textContent.trim().slice(0,20);});if(!s)break;await p.waitForTimeout(700);}
 await p.waitForTimeout(1500);for(let i=0;i<(+process.env.TAPS||0);i++){await p.evaluate(()=>{const e=[...document.querySelectorAll('.mgame')].pop();if(!e)return;const v=[...e.querySelectorAll('button')].filter(x=>x.offsetWidth&&!x.disabled&&x.id!=='tgx'&&!/ปิด|ออก|ข้าม|✕/.test(x.textContent));const b=v[Math.floor(Math.random()*v.length)];if(b){b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));b.click();b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));}});await p.waitForTimeout(330);if(await p.evaluate(()=>!__mgt.cur()))break;}await p.screenshot({path:'/home/claude/mgtest/s/'+k+'.png'});
 const x=await p.evaluate(()=>{const e=document.querySelector('#tgx'),r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+22,r.top+22);return {vis:!e.hidden,top:t&&t.id};});
 if(x.vis)await p.locator('#tgx').tap({timeout:3000}).catch(()=>0);await p.waitForTimeout(350);
 const z=await p.evaluate(()=>({left:document.querySelectorAll('.mgame').length,m:!document.querySelector('#tgm').hidden}));
 console.log(k,a.g&&x.vis&&x.top==='tgx'&&!z.left&&z.m?'OK':'CHECK '+JSON.stringify([a,x,z]),er.slice(n).join(' | '));}catch(e){console.log(k,'ERR',String(e.message).slice(0,200));await p.evaluate(()=>__mgt.quit());}}
console.log('blocked',[...new Set(bad)],'404',[...got].filter(x=>/^404/.test(x)));fs.writeFileSync('/home/claude/mgtest/got.json',JSON.stringify([...got].filter(x=>/^200/.test(x)).map(x=>x.slice(5))));await b.close();})();
