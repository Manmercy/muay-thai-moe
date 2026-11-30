// v1.91.249: screenshots of chosen lines in the Vector arc scenes (portraits, backgrounds)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:390,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://127.0.0.1:8766/index.html#lang=th');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
 await p.evaluate(()=>{G=newGame({seed:5});G.player={name:'ทดสอบ'};G.season=4;G.week=10;for(const id of ['fah','ploy','mali','rin'])joinCamp(G,id,1800);G.F.ploy.injury=0;tgF(G).tgAbs=100;tgF(G).tgEnd='won';tgF(G).tgEndAbs=150;G.arcs={y2:2,vector:4};ensureVector(G);G.vec.mom=1;G.vec.finOn=1;G.vec.finWk=11;G.bookings.push({id:'x',a:'ploy',b:'pailin',week:11,vc:'fin'});UI.slot=1;render();});
 const shots=[['vec_girls','ใครเขียน','girls'],['vec_fah','ทุกคนที่สำคัญ','fahroof'],['vec_eve','พ่อแค่กด','eve'],['vec_kati','ไม่มีกลอน','kati'],['vec_arrive','นาฬิกาผู้ชาย','arrive'],['vec_home','ไปอยู่กับพี่เขา','dad'],['vec_home','วิ่งสิ','dad0'],['vec_lab','ลงสปาร์ได้','staff'],['vec_home','ทั้งบ้านเลือก','roof'],['vec_lab','สามองศานี้','lab'],['vec_mom','ที่ไหนลูกหัวเราะ','mom'],['vec_storm','เก้าหมื่น','storm']];
 for(const [id,txt,name] of shots){await p.evaluate(([id])=>{const e=EVENTS.find(x=>x.id===id);playScene(e.steps,()=>{},{bg:e.bg,look:e.look});},[id]);
  for(let i=0;i<80;i++){const t=await p.evaluate(()=>document.querySelector('.vn')?document.querySelector('.vn').innerText:'');if(t.includes(txt))break;
   await p.evaluate(()=>{const c=document.querySelector('[data-act=vchoose]');if(c){c.click();return;}const v=document.querySelector('.vtap');if(v)v.click();});await p.waitForTimeout(60);}
  await p.waitForTimeout(500);await p.screenshot({path:'/home/claude/work/vs_'+name+'.png'});
  await p.evaluate(()=>{UI.scene=null;render();});}
 /* final result (won) */
 await p.evaluate(()=>{G.week=36;G.vec.finOn=1;G.vec.fin='W';const e=EVENTS.find(x=>x.id==='vec_final_res');playScene(e.steps,()=>{},{bg:e.bg,look:e.look});});
 for(let i=0;i<40;i++){const t=await p.evaluate(()=>document.querySelector('.vn')?document.querySelector('.vn').innerText:'');if(t.includes('คนข้างมุมฉัน'))break;await p.evaluate(()=>{const v=document.querySelector('.vtap');if(v)v.click();});await p.waitForTimeout(60);}
 await p.waitForTimeout(500);await p.screenshot({path:'/home/claude/work/vs_final.png'});
 console.log('ERR',JSON.stringify(errs));await b.close();})();
