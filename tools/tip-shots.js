// Coach Daeng's Discord tips (31 Dec 2026, Man: "redo the tips from the real game, pictures people can read at a glance").
// One phone screenshot per tip from the files on this machine, the place to tap boxed in yellow; tools/tip-card.py adds the caption band.
//   node tools/tip-shots.js OUTDIR [1,5,9]   (needs playwright; nothing leaves the machine)
const L=require('./tip-shots-lib.js'),fs=require('fs'),path=require('path');
const OUT=process.argv[2]||'/tmp/tips',ONLY=(process.argv[3]||'').split(',').filter(Boolean).map(Number);fs.mkdirSync(OUT,{recursive:true});
const W=ms=>['wait',ms];
/* in-page helpers used by the recipes */
const PAGE=`window.__book=()=>{if(!G.bookings.some(b=>b.week===G.week)){const o=G.offers[0];acceptOffer(G,o.id);const bk=G.bookings[G.bookings.length-1];bk.week=G.week;}render();};
 window.__person=(id)=>{UI.tab='people';render();const im=[...document.querySelectorAll('img')].find(i=>i.src.includes('/'+(id||'kati'))&&i.getBoundingClientRect().width>60)||document.querySelector('.people img, img');im.click();};
 window.__tabBtn=t=>{const e=[...document.querySelectorAll('button,[data-act]')].find(b=>b.textContent.replace(/\\s+/g,' ').trim()===t&&b.getBoundingClientRect().width>0);if(!e)throw new Error('no tab '+t);e.click();};
 window.__findAny=(t)=>{if(t.startsWith('.')||t.startsWith('['))return document.querySelector(t);const all=[...document.querySelectorAll('button,a,[data-act],b,span,div,small,h3,h4,li,p,strong')].filter(e=>e.getClientRects().length&&e.textContent.replace(/\\s+/g,' ').includes(t));all.sort((a,b)=>a.textContent.length-b.textContent.length);return all[0];};
 window.__scrollTo=(t)=>{const e=typeof t==='string'?__findAny(t):t;e.scrollIntoView({block:'center'});};`;
const R={
 1:{tab:'train',hl:[()=>__find('ต่อไป').closest('button,[data-act]')||__find('ต่อไป')]},
 2:{tab:'train',hl:[()=>__find('ครูแนะนำ'),()=>[...document.querySelectorAll('label,button,div')].find(e=>e.textContent.trim()==='ฝึก'&&e.getBoundingClientRect().width>40&&e.getBoundingClientRect().top<200)]},
 3:{tab:'train',pre:()=>{G.F.kati.fatigue=74;render();},hl:[()=>__find('ความล้า').closest('div').parentElement]},
 4:{tab:'train',js:()=>__clk('โปรแกรมฝึก'),hl:[()=>document.querySelector('.modal [data-act=intensity]').parentElement]},
 5:{tab:'train',js:()=>__clk('โปรแกรมฝึก'),hl:['เตะ','หมัด']},
 6:{tab:'train',pre:()=>__book(),js:()=>__clk('โปรแกรมฝึก'),hl:['เตรียมไฟต์']},
 7:{tab:'fights',js:()=>__clk('ดูข้อมูลคู่ชก'),scroll:'.modal [data-act=scout]',hl:['.modal [data-act=scout]']},
 8:{tab:'fights',pre:()=>{if(!G.bookings.some(b=>b.a==='kati')){const o=G.offers.find(x=>x.a==='kati')||G.offers[0];acceptOffer(G,o.id);G.bookings[G.bookings.length-1].week=G.week+1;}render();},js:()=>{__clk('ข้อมูล');const sc=document.querySelector('.modal [data-act=scout]');if(sc)sc.click();},js2:()=>{UI.modal=null;UI.tab='train';render();__clk('ครูแนะนำ');},hl:[()=>__find('แก้ทาง')]},
 9:{tab:'fights',hl:[()=>[...document.querySelectorAll('span,b,i,small,em')].find(e=>e.textContent.trim()==='อ่อนกว่า'&&e.getBoundingClientRect().top>150)]},
 10:{tab:'fights',js:()=>{ACT.fsub({v:'rank'});},js2:()=>{UI.modal=null;render();},hl:[()=>__find('ชนะได้ 3 แต้ม')||__find('3 แต้ม')]},
 11:{tab:'fights',js:()=>{ACT.fsub({v:'rank'});},js2:()=>{UI.modal=null;render();__clk('อันดับค่าย');},hl:['อันดับค่าย']},
 12:{tab:'fights',pre:()=>{for(const o of G.offers){const f=G.F[o.b];if(f){f.fstyleN='power';f.fstV=G.season||1;}}render();},js:()=>__clk('ดูข้อมูลคู่ชก'),hl:['เสียทาง']},
 13:{tab:'fights',pre:()=>{for(const o of G.offers){const f=G.F[o.b];if(f){f.fstyleN='power';f.fstV=G.season||1;}}render();},js:()=>__clk('ดูข้อมูลคู่ชก'),hl:[()=>__find('ในค่ายที่ได้ทาง')]},
 14:{tab:'people',js:()=>{__person('kati');},js2:()=>ACT.ptab({v:'skill'}),hl:['แนวมวย']},
 15:{fight:'pre',hl:['เป้าหมาย','แผน']},
 16:{fight:'run',hl:[()=>__find('นาคาสะบัดหาง').parentElement]},
 17:{fight:'corner',hl:[()=>__find('ทำตามลำดับนี้').parentElement,()=>__find('ให้น้ำ').parentElement]},
 18:{tab:'people',js:()=>__person('kati'),js2:()=>ACT.ptab({v:'skill'}),hl:[()=>__find('ความมุ่งมั่น').parentElement]},
 19:{tab:'people',js:()=>__person('kati'),js2:()=>ACT.ptab({v:'skill'}),hl:['รีเซ็ต']},
 20:{tab:'camp',js:()=>__tabBtn('ค่าย'),js2:()=>__clk('รายได้'),hl:[()=>__find('ลานสอนคอร์ส')&&__find('ลานสอนคอร์ส').closest('[class]').parentElement]},
 21:{tab:'camp',js:()=>__tabBtn('ค่าย'),scroll:'ปิดหนี้ปู่ชัย',hl:[()=>__find('ปิดหนี้ปู่ชัย').closest('.item')]},
 22:{tab:'camp',js:()=>__tabBtn('การเงิน'),scroll:'บัญชีค่ายต่อสัปดาห์',hl:[()=>__find('บัญชีค่ายต่อสัปดาห์').parentElement]},
 23:{tab:'camp',js:()=>{__tabBtn('การเงิน');__clk('ชื่อเสียง');},js2:()=>__clk('ดูรายละเอียด'),hl:[()=>__find('ดังทั่วจังหวัด').closest('div').parentElement]},
 24:{tab:'camp',js:()=>{__tabBtn('การเงิน');__clk('ชื่อเสียง');},hl:['ดูรายละเอียด']},
 25:{tab:'home',hl:['.cgift']},
 26:{tab:'people',js:()=>__clk('อัลบั้มการ์ด'),hl:['ตู้กาชา']},
 27:{tab:'home',pre:()=>{G.dust=200;},js:()=>ACT.gacha(),hl:['ดูเรื่องราว']},
 28:{tab:'people',js:()=>__clk('อัลบั้มการ์ด'),js2:()=>document.querySelector('.modal [data-act=cardinfo]').click(),scroll:'.modal [data-act=cardup]',hl:['.modal [data-act=cardup]']},
 29:{tab:'people',js:()=>__person('kati'),hl:['เชื่อใจ']},
 30:{tab:'people',hl:['ใช้เวลาด้วยกัน']},
 31:{tab:'home',js:()=>{const E=EVENTS.find(e=>e.id==='dis_power');playScene(E.steps.slice(2),()=>{},{bg:E.bg,look:E.look});},tap:1,hl:[[10,372,355,250]]},
 32:{tab:'home',js:()=>ACT.settings(),hl:['คู่มือเกม']},
 33:{tab:'home',js:()=>ACT.settings(),hl:['ชวนเพื่อน']},
 34:{tab:'train',js:()=>__clk('โปรแกรมฝึก'),hl:['พักฟื้น']},
 35:{tab:'train',js:()=>__clk('โปรแกรมฝึก'),hl:['ฝึกเอง','อัตโนมัติ']},
 36:{tab:'train',js:()=>__clk('จัดคู่ซ้อมเอง'),hl:['จับคู่อัตโนมัติ']},
 37:{fight:'pre',hl:['แผน']},
 38:{tab:'people',js:()=>__person('kati'),js2:()=>{ACT.ptab({v:'skill'});__clk('แนวมวย');},hl:[()=>__find('ตัวตน')]},
 39:{tab:'fights',js:()=>__clk('ดูข้อมูลคู่ชก'),hl:[()=>__find('หมัด').closest('div').parentElement]},
 40:{still:'/home/claude/tipwork/raw/f_run18.png',box:[150,126,250,170]},
 41:{tab:'people',js:()=>__person('kati'),js2:()=>ACT.ptab({v:'skill'}),hl:[()=>__find('นาคาสะบัดหาง').parentElement.parentElement]},
 42:{fight:'run',hl:[()=>__find('จบเลย').parentElement]},
 43:{fight:'pre',pre:()=>{const f=G.F.kati;f.wst=5;},hl:[()=>__find(hotTitle(G.F.kati).name)]},
 44:{tab:'fights',js:()=>ACT.fsub({v:'offers'}),hl:[()=>__find('ระดับตำบล')]},
 45:{fight:'run',hl:[()=>document.querySelectorAll('.meter')[0],()=>document.querySelectorAll('.meter')[1]]},
 46:{tab:'fights',js:()=>ACT.fsub({v:'offers'}),hl:[()=>__find('เป้าหมาย').parentElement.parentElement]},
 47:{tab:'home',js:()=>__clk('กิจกรรมค่าย'),hl:['เล่นเอง','ข้ามเกม']},
 48:{tab:'camp',js:()=>__tabBtn('ค่าย'),js2:()=>__clk('กันภัย'),hl:[()=>__find('ยกพื้นค่าย')&&__find('ยกพื้นค่าย').closest('[class]').parentElement]},
 49:{tab:'home',hl:['.newsbar']},
 50:{tab:'people',hl:['ใช้เวลาด้วยกัน','ของขวัญ']},
 51:{tab:'people',js:()=>__person('kati'),hl:[()=>[...document.querySelectorAll('.modal *')].find(e=>e.textContent.replace(/\s+/g,' ').trim().startsWith('ความสัมพันธ์')&&e.getBoundingClientRect().height<60&&e.getBoundingClientRect().height>20)]},
 52:{tab:'people',js:()=>__person('kati'),hl:['สนิท','เชื่อใจ']},
 53:{tab:'home',js:()=>{ACT.guide({v:'friend'});},scroll:'ทางแยก',hl:[()=>__find('ทางแยก')]},
 54:{tab:'people',js:()=>__clk('อัลบั้มการ์ด'),hl:['เศษดาว']},
 55:{tab:'people',js:()=>__clk('อัลบั้มการ์ด'),js2:()=>{const c=document.querySelector('.modal [data-act=cardinfo]');c&&c.click();},scroll:'.modal [data-act=cardup]',hl:['.modal [data-act=cardup]','.modal [data-act=carddust]']},
 56:{tab:'people',js:()=>__clk('อัลบั้มการ์ด'),scroll:'แสดงการ์ดที่ยังไม่ได้',hl:['แสดงการ์ดที่ยังไม่ได้']},
 57:{tab:'people',js:()=>__person('kati'),js2:()=>ACT.ptab({v:'card'}),hl:['ครูจัดให้']},
 58:{tab:'camp',js:()=>__tabBtn('เกียรติประวัติ'),scroll:'นักซ้อมเหล็ก',hl:[()=>__find('นักซ้อมเหล็ก').closest('[class]').parentElement]},
 59:{tab:'home',pre:()=>{G.gh=G.gh||{};G.gh.on=true;G.gh.merit=31;},js:()=>__clk('กิจกรรมค่าย'),hl:['บุญ']},
 60:{tab:'home',pre:()=>{G.gh=G.gh||{};G.gh.on=true;G.gh.merit=22;},js:()=>__clk('กิจกรรมค่าย'),hl:['บุญ']},
 61:{tab:'camp',js:()=>__tabBtn('ค่าย'),scroll:'เชิญครูมวยโบราณ',hl:['เชิญครูมวยโบราณ']},
 62:{tab:'home',pre:()=>{const q=typeof qbWeekly==='function'?qbWeekly(G):QUIZ[0];addMail(G,{kind:'quiz',qid:q[3],from:"วิทยุชุมชน 'มวยบ้านเรา'",title:'ชิงรางวัลประจำสัปดาห์',body:'ตอบถูกรับเงินรางวัล',q:q[0],opts:q[1],ans:q[2],amt:1500,exp:G.week+2});},js:()=>{const b=document.querySelector('[data-act=mail], [data-act=mailbox], .mailbtn');b&&b.click();},hl:[()=>__find('ชิงรางวัลประจำสัปดาห์')]},
 63:{tab:'home',js:()=>ACT.quickmode(),hl:[()=>__find('ปั้นกะทิ')]}
};
async function setup(p){await L.richCamp(p);await p.evaluate(PAGE);
 await p.evaluate(()=>{const f=G.F.kati;f.sp=12;for(const s of (SKILLS.kati||[])){if(f.sp<=0)break;try{learnSkill(G,'kati',s.id);}catch(e){}}
  G.cards=G.cards||{};Object.keys(CARDS).slice(0,14).forEach((id,i)=>{G.cards[id]={n:i%3?1:2,spare:i%3?0:1,lv:1,wk:absWeek(G)-2,seen:true,read:true};});save();});}
async function fightTo(p,stage){await p.evaluate(()=>{__book();const bk=G.bookings.find(b=>b.week===G.week);openFight(bk,()=>{});});await p.waitForTimeout(1300);if(stage==='pre')return;
 await p.evaluate(()=>beginFight(false));
 for(let i=0;i<80;i++){await p.waitForTimeout(500);if(await p.evaluate(()=>!!UI.scene)){await p.mouse.click(187,462);await p.waitForTimeout(250);await p.evaluate(()=>{const k=[...document.querySelectorAll('button,[data-act]')].find(e=>/ข้ามฉาก/.test(e.textContent));if(k)k.click();});continue;}
  const s=await p.evaluate(()=>({st:UI.fight&&UI.fight.stage,txt:document.body.innerText}));
  if(stage==='corner'&&s.st==='corner'){await p.waitForTimeout(700);return;}
  if(stage==='run'&&s.st&&s.st!=='pre'&&/1:[0-9]{2}/.test(s.txt))return;
  if(stage==='combo'&&/หมัดชุด/.test(s.txt))return;}}
(async()=>{const {b,p,calm}=await L.boot();await setup(p);
 for(const k of Object.keys(R).map(Number)){if(ONLY.length&&!ONLY.includes(k))continue;const r=R[k];
  try{await calm(r.tab||'home');await p.evaluate(PAGE);
   if(r.still){const sh=require('child_process');sh.execFileSync('python3',['-c',`from PIL import Image,ImageDraw\nim=Image.open('${r.still}').convert('RGB');d=ImageDraw.Draw(im);x0,y0,x1,y1=[v*2 for v in ${JSON.stringify(r.box)}]\nfor k in range(8):d.rounded_rectangle([x0-k,y0-k,x1+k,y1+k],radius=18,outline=(255,210,63) if k<5 else (20,10,30))\nim.save('${path.join(OUT,'raw_'+String(k).padStart(2,'0')+'.png')}')`]);console.log(k,'still');continue;}
   if((r.tab||'')==='fights')await p.evaluate(()=>{try{ACT.fsub({v:'offers'});}catch(e){}});
   if(r.pre)await p.evaluate(r.pre);await p.waitForTimeout(200);
   if(r.fight)await fightTo(p,r.fight);
   if(r.js){await p.evaluate(r.js);await p.waitForTimeout(700);}
   if(r.js2){await p.evaluate(r.js2);await p.waitForTimeout(700);}
   if(r.tap){await p.waitForTimeout(900);for(let t=0;t<r.tap;t++){await p.mouse.click(187,560);await p.waitForTimeout(900);}}
   if(r.scroll){await p.evaluate(t=>__scrollTo(t),r.scroll);await p.waitForTimeout(400);}
   const n=await p.evaluate(list=>__hl(list.map(x=>typeof x==='string'&&x.startsWith('()=>')?eval('('+x+')')():x)),(r.hl||[]).map(x=>typeof x==='function'?x.toString():x));
   await p.waitForTimeout(250);await p.screenshot({path:path.join(OUT,`raw_${String(k).padStart(2,'0')}.png`)});
   if(r.fight)await p.evaluate(()=>{UI.fight=null;UI.scene=null;});
   console.log(k,'ok',n);}catch(e){console.log(k,'ERR',String(e).split('\n')[0].slice(0,180));}}
 await b.close();})();
