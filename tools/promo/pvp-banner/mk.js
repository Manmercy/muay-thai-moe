/* banner "Shadow Battle: new prizes, and a podium with your team on it" — 1920×1080, from the game's own art. node mk.js <out.png> */
const {chromium}=require('playwright'),fs=require('fs');const AS=process.env.FONTS||'/home/claude/ny7b/as/',F=n=>'data:font/woff2;base64,'+fs.readFileSync(AS+n).toString('base64');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox']}),p=await(await b.newContext({viewport:{width:1920,height:1080}})).newPage();await p.route(u=>/^https?:$/.test(u.protocol)&&u.hostname!=='127.0.0.1',r=>r.abort());
await p.goto('http://127.0.0.1:8766/index.html#lang=th');await p.waitForFunction(()=>typeof newGame==='function');await p.waitForTimeout(1500);
const css=fs.readFileSync(__dirname+'/b.css','utf8').replace('F7T',F('kanit-thai-700-normal.woff2')).replace('F7L',F('kanit-latin-700-normal.woff2')).replace('F9T',F('kanit-thai-900-normal.woff2')).replace('F9L',F('kanit-latin-900-normal.woff2'));
const pg=(t,ic,n,c)=>`<div class="pg ${c||''}"><u>${t}</u><i>${ic}</i><b>${n}</b></div>`,I=n=>`<img src="a/camp/${n}.webp">`,P=(n,w)=>`<span data-pic="${n}" data-w="${w}"></span>`;
const html=`<div class="bg"></div><div class="li" style="left:1010px;transform:rotate(14deg)"></div><div class="li" style="left:1540px;transform:rotate(-14deg)"></div><div class="sh"></div>
<div class="g1"><img src="a/kati_fight_happy.webp"></div><div class="g2"><img src="a/ploy_fight_happy.webp"></div><img class="logo" src="a/logo.webp">
<h1>ศึกเงา<em>PvP</em></h1><p class="sub">ส่งทีม 3 คนของค่ายคุณ<br>ไปชกกับทีมของผู้เล่นคนอื่น</p><p class="sub2">อันดับใหม่ โชว์ทีมและชุดล่าสุดของทุกค่าย</p>
<div class="wire"></div><div class="row">${pg('ชนะ 3',I('bag_mpv'),'กระสอบเงา')}${pg('ชนะ 20',I('gate_mpv'),'ซุ้มเพลิงเงา')}${pg('ชนะ 35',P('sp_cardsr',150),'การ์ด SR')}${pg('ชนะ 50',I('ring_mpv'),'เวทีเงา','top')}${pg('ทุกสัปดาห์',P('g_giftbox',140),'หีบอันดับ')}</div>
<div class="ft">เข้าที่หน้า <s>ไฟต์</s> แล้วกด <s>PvP · พิเศษ</s></div>`;
await p.evaluate(([css,html])=>{const d=document.createElement('div');d.id='pm';d.innerHTML='<style>'+css+'</style>'+html;document.body.appendChild(d);d.querySelectorAll('[data-pic]').forEach(e=>{e.innerHTML=PIC(e.dataset.pic);const q=e.firstElementChild;if(q){q.style.width=e.dataset.w+'px';q.style.height='auto';q.style.display='block';}});},[css,html]);
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(2500);await p.screenshot({path:process.argv[2]||'/tmp/pvb/pvp.png'});await b.close();})();
