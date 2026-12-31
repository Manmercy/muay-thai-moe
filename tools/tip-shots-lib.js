// Coach Daeng's Discord tips: boots the game from the files on this machine (nothing leaves it) with a mid-season camp, for pictures.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..');
const MIME={html:'text/html',js:'text/javascript',json:'application/json',webp:'image/webp',png:'image/png',jpg:'image/jpeg',mp4:'video/mp4',css:'text/css',woff2:'font/woff2',mp3:'audio/mpeg',ogg:'audio/ogg'};
async function boot(o={}){const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome'});
 const c=await b.newContext({viewport:{width:o.w||375,height:o.h||667},deviceScaleFactor:2,serviceWorkers:'block'});const p=await c.newPage();
 await c.route(()=>true,async r=>{const u=new URL(r.request().url());if(u.hostname==='manmercy.github.io'){let f=path.join(ROOT,decodeURIComponent(u.pathname.replace('/muay-thai-moe/','/')));if(f.endsWith('/'))f+='index.html';
   if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:''});return r.fulfill({status:200,contentType:MIME[f.split('.').pop()]||'application/octet-stream',body:fs.readFileSync(f)});}
  if(/fonts\.(googleapis|gstatic)/.test(u.hostname))return r.continue();return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{}'});});
 await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>false});const D=Date;window.__t=+(D.prototype.valueOf.call(new D('2027-01-12T05:00:00Z')));const t0=D.now();const now=()=>window.__t+(D.now()-t0);class X extends D{constructor(...a){a.length?super(...a):super(now());}static now(){return now();}}window.Date=X;});

 await p.addInitScript(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(e).visibility!=='hidden';};
  window.__find=(t,root)=>{const all=[...(root||document).querySelectorAll('button,a,[data-act],.btn,b,span,div,small,i,h3,h4,label,li,p,strong')].filter(e=>vis(e)&&e.textContent.replace(/\s+/g,' ').trim().includes(t));
   all.sort((a,b)=>a.textContent.length-b.textContent.length);let e=all[0];if(!e)return null;const up=e.closest('[data-act],button,.btn,a');return up&&up.textContent.length<e.textContent.length+80?up:e;};
  window.__clk=t=>{const e=typeof t==='string'?__find(t):t;if(!e)throw new Error('no element: '+t);e.scrollIntoView({block:'center'});e.click();return true;};
  window.__hl=(list)=>{document.querySelectorAll('.tiphl').forEach(e=>e.remove());let n=0;for(const it of list){n++;if(Array.isArray(it)){const [x,y,w,h]=it;const d=document.createElement('div');d.className='tiphl';d.style.cssText=`position:fixed;z-index:2147483647;pointer-events:none;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border:4px solid #ffd23f;border-radius:10px;box-shadow:0 0 0 3px rgba(20,10,30,.85),0 0 18px 6px rgba(255,210,63,.75);`;document.body.appendChild(d);continue;}let e=it;if(typeof it==='string'){try{e=document.querySelector(it);}catch(x){e=null;}e=e||__find(it);}if(!e){console.log('HLMISS '+it);continue;}
   const r=e.getBoundingClientRect(),d=document.createElement('div');d.className='tiphl';d.style.cssText=`position:fixed;z-index:2147483647;pointer-events:none;left:${r.left-5}px;top:${r.top-5}px;width:${r.width+10}px;height:${r.height+10}px;border:4px solid #ffd23f;border-radius:10px;box-shadow:0 0 0 3px rgba(20,10,30,.85),0 0 18px 6px rgba(255,210,63,.75);`;
   if(list.length>1){const q=document.createElement('b');q.textContent=n;q.style.cssText='position:absolute;left:-14px;top:-14px;width:26px;height:26px;border-radius:50%;background:#ffd23f;color:#1b1530;font:900 17px/26px sans-serif;text-align:center;box-shadow:0 0 0 3px #1b1530';d.appendChild(q);}
   document.body.appendChild(d);}return n;};});
 p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,200)));
 await p.goto('https://manmercy.github.io/muay-thai-moe/');await p.waitForTimeout(2500);
 await p.evaluate(()=>{localStorage.clear();['mtm_want','mtm_hny'].forEach(k=>localStorage.setItem(k,k==='mtm_hny'?'2027':'1'));try{evpDone=1;}catch(e){}
  G=newGame({seed:7});G=fixSave(G)||G;G.unlocked=true;G.week=24;G.cash=86000;G.newsSeen=PATCH.id;for(const id of ['kati','mali','rin','ploy','fah']){if(G.F[id]){G.F[id].camp='player';G.F[id].met=true;}}UI.slot=1;save();});
 const calm=async(tab='home')=>{await p.evaluate(t=>{UI.modal=null;UI.scene=null;UI.title=false;UI.screen=null;UI.montage=null;UI.fight=null;UI.chat=null;UI.tab=t;try{popSit=null;}catch(e){}render();},tab);await p.waitForTimeout(500);
  for(let i=0;i<6;i++){const m=await p.evaluate(()=>UI.modal&&UI.modal.type||UI.scene&&'scene'||null);if(!m)break;await p.evaluate(()=>{UI.modal=null;UI.scene=null;render();});await p.waitForTimeout(300);}};
 await calm();return {b,c,p,calm};}
module.exports={boot,ROOT};
/* a camp in the middle of its first season: five girls with some levels, cards, star dust, money and offers */
async function richCamp(p){await p.evaluate(()=>{G.week=18;G.cash=128000;G.rep=34;G.dust=150;G.debt=Math.max(G.debt||0,40000);
 for(const f of roster(G)){f.lvl=Math.max(f.lvl||1,9);f.sp=6;for(const k in f.a)f.a[k]=Math.min(18,f.a[k]+5);f.bond=Math.max(f.bond||0,30);f.trust=Math.max(f.trust||0,35);f.fatigue=22;f.morale=70;}
 try{genOffers(G);}catch(e){}G.campUsed=false;save();});}
module.exports.richCamp=richCamp;
