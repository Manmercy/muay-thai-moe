// Casual Mode checks: setup for each of the five picks, scene filter, the parade, the ending, separate save slot.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});let fail=0;
for(const lang of ['th','en']){const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8766/index.html#lang='+lang);await p.waitForFunction(()=>typeof casualSetup==='function',null,{timeout:60000});
 const R=await p.evaluate(()=>{const out=[];const t=(n,f)=>{try{out.push([n,f()!==false]);}catch(e){out.push([n,false,e.message]);}};
  for(const pick of CASUAL_IDS){const g=casualSetup(newGame({seed:42}),pick);G=g;
   t(pick+': only she is in the camp',()=>roster(g).length===1&&roster(g)[0].id===pick);
   t(pick+': two rivals in her division',()=>g.casual.rivals.length===2&&g.casual.rivals.every(id=>g.F[id].div===g.F[pick].div&&g.F[id].camp==='rival'));
   t(pick+': each girl ranked once, in her own division',()=>CASUAL_IDS.every(id=>['A','B'].filter(d=>g.rank[d]&&g.rank[d][id]).length===1&&g.rank[g.F[id].div][id]));
   t(pick+': starts at her camp level',()=>g.F[pick].lvl===(pick==='prod_B'?2:1)&&Math.abs(ovr(g.F[pick].a)-8.4-((typeof QP_START!=='undefined'&&QP_START[pick])||0))<.6);
   t(pick+': intro and ending scenes build',()=>casualIntroSteps(g).length>=5&&casualEnding(g).steps.length>=4);
   g.week=10;t(pick+': no Story Mode scene can play',()=>pendingEvents().every(e=>e.casual));
   g.week=50;g.champ={[g.F[pick].div]:pick};t(pick+': the parade plays when she wins',()=>pendingEvents().some(e=>e.id==='champ_parade'));
   t(pick+': ending says champion',()=>casualEnding(g).key==='champion');}
  {const g=casualSetup(newGame({seed:5}),'mali');G=g;
   t('goal 1 fails at week 13 with no fight',()=>{g.week=13;g.cal=[];qGoalCheck(g);return g.casual.fail===0&&g.ended==='season'&&casualEnding(g).key==='missed';});
   const h=casualSetup(newGame({seed:6}),'rin');G=h;h.week=13;h.cal=[{season:1,a:'rin',res:'L'}];qGoalCheck(h);
   t('goal 1 passes with one fight',()=>h.casual.fail==null&&!h.ended);
   h.week=29;qGoalCheck(h);t('goal 2 fails without 2 wins',()=>h.casual.fail===1);
   t('no contest or year bonus in Quick Mode',()=>{let n=0;h.ended=null;h.week=32;contestScene(()=>n++);h.week=50;yearBonus(()=>n++);return n===2;});
   t('Christmas and Loy Krathong are off',()=>!xmasOn()&&!loyFest());
   t('a finished run goes into the hall with a grade',()=>{localStorage.removeItem(QH_KEY);const k=casualSetup(newGame({seed:7}),'fah');G=k;k.champ={B:'fah'};const E=casualEnding(k);casualEnding(k);const H=qHall();return H.length===1&&H[0].res==='champion'&&/^[SABCDEG]$/.test(H[0].g)&&E.title.includes(H[0].g);});
   t('her own ending plays',()=>{const k=casualSetup(newGame({seed:11}),'ploy');G=k;k.champ={A:'ploy'};return casualEnding(k).steps.some(s=>s.n==='ploy');});
   t('a chosen mentor passes on her best weapon',()=>{const r=qHall()[0];UI.qMentorSel=[r.id];const n=casualSetup(newGame({seed:8}),'kati');const m=n.casual.mentors;return m.length===1&&m[0].top===r.top&&m[0].v>0;});
   t('titles: first run and first champion',()=>{const T=qTitlesOf(qHall());return T.includes('first')&&T.includes('champ1');});
   localStorage.removeItem(QH_KEY);}
  t('Pailin and Baiyok start locked',()=>{localStorage.removeItem(QU_KEY);[1,2,3].forEach(i=>localStorage.removeItem(slotKey(i)));return quLocked('pailin')&&quLocked('prod_B')&&!quLocked('kati');});
  t('a Story save that met them unlocks them',()=>{const st=newGame({seed:9});casEnsure(st);st.flags=st.flags||{};st.flags.byFree=20;localStorage.setItem(slotKey(1),JSON.stringify(st));return !quLocked('pailin')&&!quLocked('prod_B');});
  t('unlock stays after the save is deleted',()=>{localStorage.removeItem(slotKey(1));const ok=!quLocked('pailin');localStorage.removeItem(QU_KEY);return ok;});
  const s=newGame({seed:42});G=s;s.week=10;s.seen.prologue=1;t('Story Mode still plays its scenes',()=>pendingEvents().some(e=>!e.casual));
  t('casual saves to its own slot',()=>slotKey(CASUAL_SLOT)!==slotKey(1)&&![1,2,3].map(slotKey).includes(slotKey(CASUAL_SLOT)));
  return out;});
 for(const [n,ok,e] of R){console.log((ok?'OK  ':'FAIL')+' '+lang+' '+n+(e?' '+e:''));if(!ok)fail++;}
 if(errs.length){console.log('ERR',errs.slice(0,3));fail++;}await p.close();}
await b.close();console.log(fail?'FAILED '+fail:'ALL OK');process.exit(fail?1:0);})();
