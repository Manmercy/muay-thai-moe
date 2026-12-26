// AUTO in the fight: remembered toggle, corner by itself, hand-over, big fights off, no button where it makes no sense. Needs: python3 -m http.server 8766
const {chromium}=require('playwright');
const L={};L.open=async(lang,w,h,dpr,touch)=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,hasTouch:!!touch,isMobile:!!touch});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
 await p.goto('http://127.0.0.1:8766/index.html#lang='+lang);await p.waitForTimeout(2300);
 await p.evaluate(()=>{G=newGame({seed:77});G.gtOff=1;for(const e of EVENTS)G.seen[e.id]=true;G.season=2;G.week=10;G.flags=G.flags||{};G.flags.rageShown=true;G.flags.waiSeen=true;UI.title=null;UI.scene=null;UI.modal=null;UI.screen='game';
  for(const id of ['kati','nA0']){const f=G.F[id];for(const k in f.a)f.a[k]=14;f.lvl=16;}
  const f=G.F.kati;f.camp='player';const L=skillList('kati').filter(x=>!x.passive&&(x.lv||1)<=16);const pick=[L.find(x=>skillKind(x).k==='atk'),L.find(x=>skillKind(x).k==='def'),L.find(x=>skillKind(x).k==='rec')||L[L.length-1]].filter(Boolean);f.skills={};for(const x of pick)f.skills[x.id]=2;f.equip=pick.map(x=>x.id);f.eq=f.equip;f.fatigue=0;
  UI.speed=2;openFight2({id:'t',a:'kati',b:'nA0',tier:'district',rounds:3,plan:'balanced',planSet:true,waiDone:true},()=>{});});
 await p.waitForTimeout(500);
 return {b,p,er};};
const out=[];const ok=(n,c,x)=>{out.push((c?'OK  ':'FAIL ')+n+(x!=null?'  '+JSON.stringify(x):''));};
const st=p=>p.evaluate(()=>{const U=UI.fight;return {s:U&&U.stage,r:U&&U.F&&U.F.round,a:!!(U&&U.auto),as:U&&U.F&&U.F.A.autoSkill,pick:U&&U.pick,set:SETTINGS.autoFight,care:U&&U.care&&[U.care.done,U.care.auto,U.care.q],t:!!(U&&U.autoT)};});
const box=(p,s)=>p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.width,b.height].map(Math.round);}),s);
(async()=>{
 {const {b,p,er}=await L.open('th',390,844,2,1);await p.evaluate(()=>{ACT.fstart();});await p.waitForTimeout(2000);
  let s=await st(p);ok('starts off by default',!s.a&&s.as===false&&!s.set,s);const st0=await box(p,'.stagewrap');
  await p.click('[data-act=fauto]');s=await st(p);ok('tap turns it on and is remembered',s.a&&s.as&&s.set,s);const st1=await box(p,'.stagewrap');ok('ring did not move or resize',JSON.stringify(st0)===JSON.stringify(st1),[st0,st1]);
  await p.waitForTimeout(400);
  // manual skill still works while auto on
  const used=await p.evaluate(()=>{const b=document.querySelector('.skbtn2:not([disabled])');if(!b)return 'none';b.click();return UI.fight.F.A.skRound;});ok('a tap on a skill still fires it with AUTO on',used===true,used);
  await p.evaluate(()=>{UI.fight.pending=[];fskip();});await p.waitForTimeout(500);s=await st(p);ok('corner: care done, order picked, counting',s.s==='corner'&&s.care[0]&&s.care[1]===2&&s.care[2]===.5&&s.pick&&s.t,s);
  const st2=await box(p,'.stagewrap');ok('ring same in corner',JSON.stringify(st2)===JSON.stringify(st0),st2);
  await p.waitForTimeout(3300);s=await st(p);ok('next round started by itself',s.s==='playing'&&s.r===2&&s.as,s);
  await p.evaluate(()=>{UI.fight.pending=[];fskip();});await p.waitForTimeout(300);await p.click('.opts button:not([aria-pressed=true])');s=await st(p);const pk=s.pick;ok('picking by hand stops the count',!s.t&&s.a,s);await p.waitForTimeout(3600);s=await st(p);ok('…and waits for me',s.s==='corner'&&s.pick===pk,s);
  await p.click('[data-act=fauto]');s=await st(p);ok('turn off in the corner',!s.a&&!s.set,s);await p.click('[data-act=fauto]');s=await st(p);ok('turn on in the corner counts again',s.a&&s.t&&s.pick===pk,s);
  await p.evaluate(()=>{ACT.towel();});await p.waitForTimeout(3600);s=await st(p);ok('waits while the towel question is open',s.s==='corner',s);await p.evaluate(()=>ACT.towelno());await p.waitForTimeout(3600);s=await st(p);ok('goes on after the answer',s.s==='playing'&&s.r===3,s);
  await p.evaluate(()=>{UI.fight.pending=[];fskip();});await p.waitForTimeout(700);s=await st(p);ok('fight ends normally',s.s==='done'||s.s===null||s.s==='result',s);ok('no page errors',!er.length,er);await b.close();}
 {const {b,p,er}=await L.open('th',390,844,2,1);const go=async(x)=>{await p.evaluate(x=>{UI.fight=null;UI.scene=null;SETTINGS.autoFight=true;openFight2(Object.assign({id:'t'+Math.random(),a:'kati',b:'nA0',tier:'district',rounds:3,plan:'balanced',planSet:true,waiDone:true},x),()=>{});fightStart(false);},x);await p.waitForTimeout(700);const r=await st(p);r.btn=(await box(p,'[data-act=fauto]')).length;r.toast=await p.evaluate(()=>(document.querySelector('.toast')||{}).textContent);await p.evaluate(()=>{clearTimeout(UI.fight&&UI.fight.timer);});return r;};
  let r=await go({});ok('remembered on: next normal bout opens on',r.a&&r.btn===1,r);
  r=await go({tier:'champ',tierName:'ชิงแชมป์'});ok('title fight opens off, says so',!r.a&&r.btn===1&&/ไฟต์ใหญ่/.test(r.toast||''),r);
  await p.click('[data-act=fauto]');await p.click('[data-act=fauto]');r=await st(p);ok('toggling in a big fight keeps the remembered choice',r.set===true&&!r.a,r);
  r=await go({watch:true});ok('watch-only bout has no button',r.btn===0,r);r=await go({tier:'dream',dream:1,tierName:'ฝัน'});ok('dream bout without control has no button',r.btn===0,r);
  r=await p.evaluate(()=>{G.gtOff=0;G.gt=1;G.season=1;const o=G.week;G.week=1;const v=gtOn()&&autoOK({F:{},b:{id:GT_BOUT}});G.gt=0;G.season=2;G.week=o;return v;});ok('first tutorial bout has no button',r===false,r);
  await p.evaluate(()=>{const f=G.F.kati;f.skills={};f.equip=[];f.eq=[];});r=await go({});await p.waitForTimeout(300);ok('no skills yet',r.btn===1,await box(p,'.fsr,[data-act=fauto],.skhint'));ok('no errors',!er.length,er);await b.close();}
 console.log(out.join('\n'));console.log('OK '+out.filter(x=>x[0]==='O').length+' FAIL '+out.filter(x=>x[0]==='F').length);process.exit(out.some(x=>x[0]==='F')?1:0);
})().catch(e=>{console.log(out.join('\n'));console.log('CRASH',e.message);process.exit(1);});
