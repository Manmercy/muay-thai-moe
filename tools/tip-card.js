// Puts the caption band on top of each raw tip screenshot (same fonts as the game): node tools/tip-card.js RAWDIR OUTDIR tips.json
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const [RAW,OUT,TJ]=process.argv.slice(2);const tips=JSON.parse(fs.readFileSync(TJ,'utf8'));fs.mkdirSync(OUT,{recursive:true});
const av='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'..','discord/img/avatar_coach.png')).toString('base64');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:375,height:760},deviceScaleFactor:2});
 for(let i=0;i<tips.length;i++){const n=String(i+1).padStart(2,'0'),raw=path.join(RAW,`raw_${n}.png`);if(!fs.existsSync(raw))continue;
  const shot='data:image/png;base64,'+fs.readFileSync(raw).toString('base64');const T=tips[i];const crop=T.crop||[0,667];const h=crop[1]-crop[0];
  await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600;700&family=IBM+Plex+Sans+Thai:wght@500;600;700&display=swap" rel="stylesheet"><style>
   body{margin:0;background:#140f24;font-family:"Chakra Petch","IBM Plex Sans Thai",sans-serif;width:375px}
   .bar{display:flex;gap:10px;align-items:center;padding:10px 12px 11px;background:linear-gradient(#2a1f48,#1d1636);border-bottom:3px solid #ffd23f}
   .bar img{width:46px;height:46px;border-radius:8px;border:2px solid #ffd23f;image-rendering:pixelated;flex:none;background:#3a2c60}
   .k{color:#ffd23f;font-size:12px;font-weight:700;letter-spacing:.2px}.c{color:#fff;font-size:17px;font-weight:700;line-height:1.3}
   .s{height:${h}px;overflow:hidden;position:relative}.s img{width:375px;position:absolute;top:${-crop[0]}px;left:0}</style></head>
   <body><div id="card"><div class="bar"><img src="${av}"><div><div class="k">ทริคครูแดง · ทำแบบนี้</div><div class="c">${T.cap}</div></div></div><div class="s"><img src="${shot}"></div></div></body></html>`);
  await p.waitForLoadState('networkidle').catch(()=>{});await p.evaluate(()=>document.fonts.ready);
  const el=await p.$('#card');await el.screenshot({path:path.join(OUT,`tip_${n}.jpg`),type:'jpeg',quality:86});}
 await b.close();})();
