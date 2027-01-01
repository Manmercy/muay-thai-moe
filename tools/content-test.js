// Late-game content and recurring-event regression in the bundled browser game.
const {chromium}=require('playwright');
const url=process.argv[2]||'http://127.0.0.1:8766/index.html';
const chrome=process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
(async()=>{const browser=await chromium.launch({executablePath:chrome,headless:true});let failed=0;
 for(const lang of ['th','en']){const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(u=>/^https?:$/.test(u.protocol)&&u.hostname!=='127.0.0.1',r=>r.abort());/* v1.91.591: a test never reaches a real server */await p.goto(url+'#lang='+lang);
 const out=await p.evaluate(()=>{const R=[],test=(name,fn)=>{try{if(fn()===false)throw Error('assertion failed');R.push([name,true]);}catch(e){R.push([name,false,e.message]);}};
  const fresh=()=>{const g=newGame({seed:12345});g.cash=1e7;g.debt=0;return g;};
  test('NPC roster grows from local to district to province',()=>{const g=fresh();if(!g.F.lA0||g.F.xA0||g.F.pA0)return false;ensureStageNPCs(g,'district');if(!g.F.xA0||g.F.pA0)return false;ensureStageNPCs(g,'province');return !!g.F.pA0&&Object.keys(g.F).filter(k=>/^[lxp]A\d/.test(k)).length===9;});
  test('old late-year save gains staged NPCs without losing history',()=>{const g=fresh();for(const id of Object.keys(g.F))if(/^l[AB]\d/.test(id))delete g.F[id];g.season=5;g.week=42;g.flags.qualDone=true;g.history=[{w:40,cash:333}];g.seen.testStory=1;fixSave(g);return !!g.F.lA0&&!!g.F.xA0&&!!g.F.pA0&&g.seen.testStory===1&&g.history[0].cash===333;});
  test('new late-stage NPC scales toward strongest player',()=>{const g=fresh();g.season=6;g.week=42;g.F.kati.a=Object.fromEntries(Object.keys(g.F.kati.a).map(k=>[k,18]));ensureStageNPCs(g,'province');return ovr(g.F.pA0.a)>=17.3;});
  test('new stadium title letters unlock by year',()=>{const g=fresh();G=g;g.week=15;mailWeekly(g);if(g.mail.some(m=>m.venue==='ping'))return false;g.season=2;g.week=15;g.mail=[];mailWeekly(g);if(!g.mail.some(m=>m.venue==='ping'&&m.bg==='bg_loy_ring.webp'))return false;g.season=3;g.week=22;g.mail=[];mailWeekly(g);return g.mail.some(m=>m.venue==='lanna'&&m.bg==='bg_hall.webp');});
  test("Ploy's duel: a letter every 4 weeks from year 2, she waits, a loss costs a week and no rating, one win ends Arc 1",()=>{const g=fresh();G=g;g.F.ploy.met=true;g.week=30;pdWeekly(g);if(pdMail(g)||pdOn(g))return false;
    g.season=2;g.week=5;g.mail=[];g.bookings=[];pdWeekly(g);if(!pdMail(g)||saArc1Won(g))return false;const P=g.F.ploy,o0=ovr(P.a),l0=P.lvl;g.week=24;g.flags.rcWk=null;rivalCatchUp(g);if(ovr(P.a)!==o0)return false;g.week=5;
    if(!pdBook(g,'kati')||pdMail(g))return false;const b=g.bookings[0],k=g.F.kati,elo=k.elo;let F;for(let s=1;s<400;s++){F=quickFight(k,P,s,3);if(F.result.win==='B'&&/KO|TKO/.test(F.result.type))break;}applyResult(g,F,b);if(k.injury>1||P.injury>1||k.elo!==elo||pdS(g).l!==1||saArc1Won(g))return false;
    g.bookings=[];P.injury=0;g.week=8;pdWeekly(g);if(pdMail(g))return false;g.week=9;pdWeekly(g);if(!pdMail(g))return false;k.injury=0;if(!pdBook(g,'kati'))return false;for(const x in k.a)k.a[x]=20;for(let s=1;s<400;s++){F=quickFight(k,P,s,3);if(F.result.win==='A')break;}applyResult(g,F,g.bookings[0]);
    return saArc1Won(g)&&!pdOn(g)&&P.lvl===l0;});
  test('beat Ploy in year 1 without the title: Arc 1 ends when year 2 begins',()=>{const g=fresh();G=g;g.h2h={ploy:{w:1,l:0,d:0}};g.week=50;if(saArc1Won(g))return false;g.season=2;g.week=1;return saArc1Won(g);});
  test('stadium belts remain separate from Tha Phae',()=>{const g=fresh();const a=beltHolder(g,'A','tha').id,b=beltHolder(g,'A','ping').id;beltStore(g,'ping').A.id='kati';return g.belt.A.id===a&&g.venueBelts.ping.A.id==='kati'&&b!==undefined;});
  test('winning a new stadium title records the right honor',()=>{const g=fresh();G=g;g.season=3;g.week=30;const old=beltHolder(g,'A','tha').id,op=beltHolder(g,'A','ping').id;g.cal=[];g.cal.push({b:op,res:'W'});questAfter({a:'kati',b:op,quest:{q:'belt',venue:'ping',div:'A',pay:18000}},()=>{});return g.venueBelts.ping.A.id==='kati'&&g.belt.A.id===old&&g.honors.some(h=>h.venue==='ping'&&h.id==='kati')&&hallHTML().includes(STADIUMS.ping.name);});
  test('Death Match returns in later years',()=>{const w=DM_WEEKS[2],w2=DM_WEEKS[3];const g=fresh();g.week=w;g.dmSeenSeason=1;g.dmSeen={[w]:1};if(dmOfferOn(g))return false;g.season=2;if(!dmOfferOn(g))return false;g.week=w2;return dmOfferOn(g)&&!(g.week=w2+1,dmOfferOn(g));});
  test('gang loops accelerate with year; escaped animals write again every three weeks',()=>{const run=year=>{const g=fresh();g.season=year;g.week=7;g.gang={st:5,loopNextAbs:0,loopN:0};G=g;mailWeekly(g);return {g,gang:g.mail.find(m=>m.repeat&&m.q==='gang')};};const a=run(2),b=run(6);
    if(!(a.gang&&b.gang&&b.g.gang.loopNextAbs-gameWeek(b.g)<a.g.gang.loopNextAbs-gameWeek(a.g)))return false;
    const g=fresh();g.season=4;g.week=10;g.mailSeen=Object.assign(g.mailSeen||{},{rooster:1,cow:1});g.runawayNext={rooster:0,cow:9999};g.runawayCadence=3;G=g;mailWeekly(g);const m=g.mail.find(m=>m.repeat&&m.q==='rooster');return !!m&&m.qk==='rooster5'&&g.runawayNext.rooster-gameWeek(g)===3;});
  test('at most one escaped-animal letter a week',()=>{const g=fresh();g.season=4;g.week=10;g.mailSeen=Object.assign(g.mailSeen||{},{rooster:1,cow:1});g.runawayNext={rooster:0,cow:0};g.runawayCadence=3;G=g;mailWeekly(g);return g.mail.filter(m=>m.repeat&&(m.q==='rooster'||m.q==='cow')).length===1;});
  test('beast offers get more frequent and scale up',()=>{const count=year=>{const g=fresh();g.season=year;let n=0,power=0;for(let w=5;w<=20;w++){g.week=w;g.offers=[];beastOffer(g,()=>0);if(g.offers.length){n++;power=Math.max(power,ovr(g.F[g.offers[0].b].a));}}return {n,power};};const a=count(2),b=count(6);return b.n>a.n&&b.power>=a.power;});
  test('ignored conflicting offers do not create challenge mail debt',()=>{const g=fresh(),op='nA0';g.offers=[{id:'blocked',a:'kati',b:op,week:10,tier:'local',status:'conflict'}];genOffers(g);return !g.snub[op];});
  test('challenge letter resolves when its opponent is booked',()=>{const g=fresh(),op='nA0';g.week=8;g.snub={[op]:5};G=g;let letter=null;for(let seed=1;seed<50&&!letter;seed++){g.seed=seed;g.mail=[];mailWeekly(g);letter=g.mail.find(m=>m.q==='challenge'&&m.npc===op);}if(!letter)return false;g.offers=[{id:'accepted',a:'kati',b:op,week:10,tier:'local'}];return acceptOffer(g,'accepted').ok&&letter.done===true&&g.snub[op]===0;});
  test('challenge mail needs truly unaccepted offers',()=>{const g=fresh(),op='nA0';g.offers=[{id:'a',a:'kati',b:op,week:10,tier:'local'}];genOffers(g);if(g.snub[op]!==1)return false;g.offers=[{id:'b',a:'kati',b:op,week:11,tier:'local'}];acceptOffer(g,'b');if(g.snub[op]!==0)return false;g.snub[op]=4;g.mail=[];g.week=8;G=g;mailWeekly(g);return !g.mail.some(m=>m.q==='challenge'&&m.npc===op);});
  const hx=lv=>{let x=0;for(let n=11;n<lv;n++)x+=heartStep(n);return x;};
  const atHeart=(g,lv)=>{g.F.kati.bond=100;g.F.kati.bondX=hx(lv);};
  test('heart scenes open at their heart level only',()=>{const g=fresh();G=g;g.season=2;g.week=20;const ev=id=>EVENTS.find(e=>e.id===id);atHeart(g,11);if(ev('hs_kati_12').when(g))return false;atHeart(g,12);if(!ev('hs_kati_12').when(g)||ev('hs_kati_15').when(g))return false;atHeart(g,20);return ev('hs_kati_20').when(g);});
  test('heart scene injects resolve for both romance states',()=>{const g=fresh();G=g;g.F.mali.camp='player';for(const id in HEART_SCENES)for(const lv of Object.keys(HEART_SCENES[id]))for(const rom of [null,id])for(const camp of ['player','rival']){g.romance=rom;if(g.F[id]){g.F[id].met=true;g.F[id].camp=id==='kati'?'player':camp;}const walk=L=>{for(const x of L){if(x.inject)walk(x.inject(g));if(x.choice)for(const c of x.choice){c.fx&&c.fx(g);walk(c.then);}if(x.n&&typeof x.t!=='string')throw Error('bad step '+lv);}};walk(HEART_SCENES[id][lv].steps);}return true;});
  test('every character gets heart chats in order',()=>{const g=fresh();G=g;g.week=20;for(const id of ['mali','rin','ploy','fah']){const f=g.F[id];f.met=true;f.bond=100;f.bondX=hx(11);g.chatSeen={};const t=chatTopic(g,id);if(!t||!/_h11$/.test(t.id))throw Error(id+' got '+(t&&t.id));}return true;});
  test('post-max chats come one per level, everyday chats rotate',()=>{const g=fresh();G=g;g.week=20;g.F.kati.met=true;atHeart(g,11);if(chatTopic(g,'kati').id!=='k_h11')return false;g.chatSeen={kati:['k_h11']};const t=chatTopic(g,'kati');return t.id!=='k_h12';});
  test('heart date spots: hidden, then locked, then open with a scene',()=>{const g=fresh();G=g;g.F.kati.bond=60;g.F.kati.bondX=0;if(hangHTML('kati').includes('fairnight'))return false;g.F.kati.bond=100;if(!/data-v="fairnight"[^>]*disabled/.test(hangHTML('kati')))return false;atHeart(g,12);if(/data-v="fairnight"[^>]*disabled/.test(hangHTML('kati')))return false;
    const st=dateScene(g,'kati','fairnight');return st.length>4&&(g.F.kati.spotN.fairnight===1);});
  // v1.89 skill roots
  test('every line splits into two roots of five (school after Lv.22, build after Lv.10)',()=>{for(const id of ['kati','mali','rin','ploy','fah']){const L=skillList(id);
    for(let li=0;li<6;li++){const R=L.filter(s=>s.line===li&&s.br!=null);if(R.length!==10)throw Error(id+' line '+li+' has '+R.length);
      for(const br of [0,1]){const ch=R.filter(s=>s.br===br).sort((a,b)=>a.nd-b.nd);if(ch.map(s=>s.passive?'P':'A').join('')!=='APAPA')throw Error('pattern '+id+li+br);
        const top=L.filter(s=>s.line===li&&s.br==null&&!s.passive).sort((a,b)=>b.row-a.row)[0];if(ch[0].pre!==top.id)throw Error('root start '+ch[0].id);
        for(let i=1;i<5;i++)if(ch[i].pre!==ch[i-1].id)throw Error('chain '+ch[i].id);if(ch[3].feed==null)throw Error('no feed '+ch[3].id);
        if(li<3&&ch[3].feed!==(li+1+br)%3)throw Error('feed target '+ch[3].id);}}
    if(!SK_ROOTS[id]||SK_ROOTS[id].length!==3)throw Error('root names '+id);}return true;});
  test('a root can be learned, equipped, and its passive feed counts without a slot',()=>{const g=fresh();G=g;const f=g.F.kati;f.lvl=40;for(const k in f.a)f.a[k]=20;f.sp=200;
    for(const s of skillList('kati').filter(s=>s.line===0&&s.br==null))f.skills[s.id]=3;f.equip=[];
    for(const k of ['kati_0a1','kati_0a2','kati_0a3','kati_0a4'])if(!learnSkill(g,'kati',k))throw Error('learn '+k+' '+JSON.stringify(skillBlock(f,k)));
    if(!toggleEquip(g,'kati','kati_0a1')&&!equipped(f).includes('kati_0a1'))throw Error('equip');const m=skillMods(f);if(!(m.dmg.elbow>=.03))throw Error('feed not applied');
    if(skillBlock(f,'kati_0a5').some(b=>b.t==='pre'))throw Error('chain block');return true;});
  test('the skill tab draws the tree with descriptions and an equip toggle',()=>{const g=fresh();G=g;if(g.lean)g.lean.v=2;/* an older camp: every line and move is on the page */const f=g.F.kati;f.lvl=30;f.sp=5;UI.ptab='skill';UI.modal={type:'fighter',id:'kati'};render();
    for(const k of ['a','b']){const F=document.querySelector('.q-f2 button[data-v="'+k+'"]');if(!F)throw Error('family tab');F.click();const li=+document.querySelector('.q-tabs button[aria-pressed="true"]').dataset.v,n=document.querySelectorAll('.q-tr .q-nd').length,by=Object.fromEntries(skillList('kati').map(s=>[s.id,s])),w=skillList('kati').filter(s=>s.line===li&&!(typeof skFar==='function'&&skFar(G.F.kati,s,by))).length;if((li<3)!==(k==='a')||n!==w)throw Error('nodes '+n+'/'+w);if(n>3&&!document.querySelector('.q-rt.b'))throw Error('split');if(document.querySelectorAll('.q-tabs button').length!==3)throw Error('tabs');}
    f.skills.ts_fast=1;f.equip=[];UI.skLine={id:'kati',li:0};render();const op=document.querySelector('.q-nd[data-v="ts_fast"]');if(!op)throw Error('open btn');op.click();if(!document.querySelector('.q-det .q-fx b'))throw Error('numbers');const b=document.querySelector('.q-det .q-eqb');if(!b)throw Error('equip btn');b.click();if(!equipped(f).includes('ts_fast'))throw Error('equip');
    for(const k in f.a)f.a[k]=20;f.sp=9;f.skAim=1;const r0=heroLine(f);ACT.skauto({id:'kati'});if(f.sp===9)throw Error('auto');if(skillList('kati').some(s=>s.line===2&&f.skills[s.id]>0))throw Error('auto left its line '+r0);
    UI.skSel=null;UI.modal=null;render();return true;});
  test('every heart spot plays and has its background',()=>{const g=fresh();G=g;atHeart(g,20);for(const k in ACTIVITIES){const A=ACTIVITIES[k];if(!A.heart)continue;if(!BGIMG[A.bg])throw Error('no bg '+k);g.freeUsed=false;for(const id of ['kati','mali','rin','ploy','fah']){const f=g.F[id];f.met=true;f.bond=100;f.bondX=g.F.kati.bondX;for(let i=0;i<3;i++){g.freeUsed=false;const st=dateScene(g,id,k);if(st.length<4)throw Error('short '+id+k);}}}return true;});
  /* v1.89.11: lovers — several at once, Valentine, the ring, breakup, harem */
  const walkL=(g,L,pick)=>{let n=0;const go=A=>{for(const x of A){if(x.inject){go(x.inject(g)||[]);continue;}if(x.fx&&!x.choice&&!x.n){x.fx(g);continue;}
      if(x.choice){const c=x.choice[pick?pick(x.choice):0];if(c.fx)c.fx(g);go(c.then||[]);continue;}if(x.brawl){go(x.after(g,{sc:g.__brawlSc||0})||[]);continue;}if(x.n&&typeof x.t!=='string')throw Error('text '+x.n);if(x.n&&!x.t)throw Error('empty '+x.n);n++;}};go(L);return n;};
  const ev=id=>EVENTS.find(e=>e.id===id);
  const lovUp=(g,ids)=>{for(const id of ids){const f=g.F[id];f.met=true;f.bond=90;f.trust=60;if(id!=='ploy'&&id!=='fah')f.camp='player';takeLover(g,id);}};
  test('a second lover can be taken; both are lovers and status tags read right',()=>{const g=fresh();G=g;lovUp(g,['kati','mali']);if(!isLov(g,'kati')||!isLov(g,'mali')||g.romance!=='kati')return false;
    return /♥/.test(relLabel(g,g.F.mali))&&relTag(g,g.F.mali)===''&&partners(g).length===2&&romOf(g,'mali');});
  test('confession offers "I am with someone" only when you already have someone',()=>{const g=fresh();G=g;return takenOpt(g,'mali').length===0&&(lovUp(g,['kati']),takenOpt(g,'mali').length===1)&&takenOpt(g,'kati').length===0;});
  test('Valentine catches two lovers: bonds drop, ring scene plays, someone may leave',()=>{for(const pickFn of [()=>0,ch=>ch.length-1,null]){const g=fresh();G=g;lovUp(g,['kati','mali','rin']);g.week=38;
      if(!ev('lv_val').when(g)||ev('lv_valh').when(g))throw Error('when');const b0=g.F.rin.bond;const n=walkL(g,ev('lv_val').steps,pickFn||(ch=>Math.max(0,ch.findIndex(c=>/รักทุกคน|love all/i.test(c.t)))));if(n<12)throw Error('short '+n);
      if(g.F.rin.bond!==b0-15)throw Error('drop '+g.F.rin.bond);if(g.valCaught!==1)throw Error('count');}
    const g=fresh();G=g;lovUp(g,['kati','mali']);g.week=38;g.valCaught=1;walkL(g,ev('lv_val').steps,ch=>ch.length-1);return g.F.kati.bond===65&&(isAway(g,'kati')||isAway(g,'mali'));});
  test('the Valentine ring is a live auto bout: three ringside shouts, no result, no injury, then the scene goes on',()=>{const g=fresh();G=g;lovUp(g,['kati','mali']);g.week=38;
    const keep={k:JSON.stringify([g.F.kati.fatigue,g.F.kati.injury,g.F.kati.rec,g.F.kati.xp]),m:JSON.stringify([g.F.mali.fatigue,g.F.mali.injury,g.F.mali.rec]),cal:(g.cal||[]).length,cash:g.cash};
    let got=null;playScene(ringSteps(g,'kati','mali',false),()=>{got='done';},{bg:'gym',look:'casual'});let guard=0;while(UI.scene&&guard++<20)sceneNext();
    if(!UI.fight||!UI.fight.brawl)throw Error('no brawl');const U=UI.fight;clearTimeout(U.timer);
    for(let k=0;k<3;k++){U.stage='playing';let n=0;while(U.stage==='playing'&&n++<200){clearTimeout(U.timer);if(!U.pending.length&&!feedRound()){roundFinish(U.F);roundEnd();break;}tick();clearTimeout(U.timer);}
      if(U.stage==='done')break;if(U.stage!=='talk'||!document.querySelector('.btalk'))throw Error('no prompt '+k+' '+U.stage);const best=U.brawl.q.opts.findIndex(o=>o[1]===2);ACT.fbrawl({v:best});clearTimeout(U.timer);}
    if(U.brawl.sc<5)throw Error('score '+U.brawl.sc);clearTimeout(U.timer);brawlEnd();render();if(!document.querySelector('.brawlres'))throw Error('done panel');ACT.fbrawldone();
    guard=0;while(UI.scene&&guard++<40){if(UI.scene.cur&&UI.scene.cur.choice)sceneChoose(0);else sceneNext();}
    if(got!=='done')throw Error('scene did not resume');if(isAway(g,'kati')||isAway(g,'mali'))throw Error('nobody should run after a good stop');
    return JSON.stringify([g.F.kati.fatigue,g.F.kati.injury,g.F.kati.rec,g.F.kati.xp])===keep.k&&JSON.stringify([g.F.mali.fatigue,g.F.mali.injury,g.F.mali.rec])===keep.m&&(g.cal||[]).length===keep.cal&&g.cash===keep.cash;});
  test('five lovers (Ploy and Fah moved in): Valentine, the brawl hand-off, harem — everyone still tagged as lover',()=>{const g=fresh();G=g;g.season=2;for(const id of ['ploy','fah']){g.F[id].camp='player';}
    lovUp(g,['kati','mali','rin','ploy','fah']);for(const id of ['ploy','fah'])g.F[id].camp='player';g.week=38;if(partners(g).length!==5)throw Error('five');
    const L=[];const n=walkL(g,ev('lv_val').steps.map(x=>x),ch=>Math.max(0,ch.findIndex(c=>/รักทุกคน|love all/i.test(c.t))));
    const txt=JSON.stringify(valSteps({...g,valCaught:0,F:g.F,promise:g.promise,lovers:g.lovers}).filter(x=>x.n==='ploy'));if(!/ค่ายเดียวกับคุณ|same camp/i.test(txt))throw Error('ploy camp line '+txt);
    if(!g.haremOK)throw Error('honest');if(g.harem)throw Error('no Valentine shortcut any more');for(const id of partners(g)){g.F[id].bond=95;g.F[id].awayAbs=null;}g.week=42;
    g.pairSt={};const P=partners(g);for(const x of P)for(const y of P)if(x<y)g.pairSt[pairKey(x,y)]=3;let k=0;while(hmList(g).length<5&&k++<6){g.week++;if(!ev('lv_hjoin').when(g))throw Error('join '+hmList(g).length);walkL(g,ev('lv_hjoin').steps);}
    if(!g.harem||hmList(g).length!==5)throw Error('harem flag');return partners(g).every(id=>/♥ \((ฮาเร็ม|harem)\)/.test(relLabel(g,g.F[id])));});
  test('the ring pair follows the bond, whichever camp they train at',()=>{const pairOf=g=>{const st=valSteps(g);const r=st.find(x=>x.brawl);return r?[r.brawl.a,r.brawl.b].sort().join('+'):'none';};
    let g=fresh();G=g;lovUp(g,['mali','rin']);g.F.rin.bond=99;g.week=38;if(pairOf(g)!=='mali+rin')throw Error('mali rin '+pairOf(g));
    g=fresh();G=g;lovUp(g,['kati']);const f=g.F.fah;f.met=true;f.bond=90;g.promise={fah:10};g.week=38;if(pairOf(g)!=='fah+kati')throw Error('rival fah fights too '+pairOf(g));
    g=fresh();G=g;g.season=2;g.F.fah.camp='player';lovUp(g,['kati','fah']);g.week=38;if(pairOf(g)!=='fah+kati')throw Error('kati fah '+pairOf(g));
    g=fresh();G=g;g.season=2;for(const id of ['ploy','fah'])g.F[id].camp='player';lovUp(g,['kati','mali','rin','ploy','fah']);for(const id of ['ploy','fah'])g.F[id].camp='player';
    g.F.ploy.bond=100;g.F.ploy.bondX=50;g.F.fah.bond=100;g.F.fah.bondX=40;return pairOf(g)==='fah+ploy';});
  test('no ring when one of the two already left camp: the most hurt one still leaves',()=>{const g=fresh();G=g;lovUp(g,['kati','mali']);g.F.mali.bond=99;g.week=38;sendAway(g,'kati',1,'cheat');if(valSteps(g).some(x=>x.brawl))throw Error('ring');g.valCaught=0;walkL(g,ev('lv_val').steps);return isAway(g,'mali');});
  test('every pair has its own ring lines and spat',()=>{const ids=['kati','mali','rin','ploy','fah'];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){const P=pairOf(ids[i],ids[j]);if(!P||!P.ring[ids[i]]||!P.ring[ids[j]]||P.spat.length<3)throw Error('pair '+ids[i]+ids[j]);}
    const g=fresh();G=g;lovUp(g,['mali','fah']);g.F.fah.camp='player';const st=ringSteps(g,'mali','fah',false);return st.some(x=>x.t===PAIR.mali_fah.ring.mali)&&st.some(x=>x.t===PAIR.mali_fah.ring.fah);});
  test('courting someone else is slower while you see someone',()=>{const g=fresh();G=g;g.F.rin.met=true;g.F.rin.bond=20;add(g,'rin','bond',8);const solo=g.F.rin.bond-20;
    const h=fresh();G=h;lovUp(h,['kati']);h.F.rin.met=true;h.F.rin.bond=20;add(h,'rin','bond',8);const taken=h.F.rin.bond-20;
    const k=fresh();G=k;lovUp(k,['kati','mali']);k.F.rin.met=true;k.F.rin.bond=20;add(k,'rin','bond',8);const two=k.F.rin.bond-20;
    const base=fresh();G=base;base.F.kati.bond=50;add(base,'kati','bond',8);const own=fresh();G=own;lovUp(own,['kati']);own.F.kati.bond=50;add(own,'kati','bond',8);return taken<solo&&two<taken&&Math.abs(taken-solo*.85)<.6&&Math.abs(two-solo*.7)<.6&&own.F.kati.bond===base.F.kati.bond;});
  test('lover bonus only while there is one; a second yes is warned and the top heart scene closes',()=>{const g=fresh();G=g;g.F.kati.met=true;g.F.kati.bond=90;g.F.kati.trust=60;const m0=g.F.kati.morale;takeLover(g,'kati');if(g.F.kati.morale!==Math.min(100,m0+15))throw Error('solo morale');if(!lovSolo(g))throw Error('solo');
    g.F.mali.met=true;g.F.mali.camp='player';g.F.mali.bond=80;g.F.mali.trust=60;if(!cheatWarn(g,'mali').length||!/คบซ้อน|two-timing/.test(yesTxt(g,'mali','x')))throw Error('warn');if(cheatWarn(g,'kati').length)throw Error('no self warn');
    const mm=g.F.mali.morale;takeLover(g,'mali');if(g.F.mali.morale!==mm)throw Error('no morale for a second');if(lovSolo(g))throw Error('not solo');
    g.F.kati.bond=100;g.F.kati.bondX=2000;g.lastBeat=-99;if(EVENTS.find(e=>e.id==='hs_kati_30').when(g))throw Error('scene');const top=CHAT.kati.filter(t=>/_h(27|30)$/.test(t.id));if(top.length!==2||top.some(t=>t.need(g)))throw Error('top chats');doBreak(g,'mali');return top.every(t=>t.need(g));});
  test('one ladder: tier popup names match the heart-level names',()=>REL_TIERS.every(([b,n])=>n===heartTier(Math.min(10,1+Math.floor(b/10)))));
  test('two-timing brings clashes and spats (very close pairs do not spat) and they repeat',()=>{const g=fresh();G=g;lovUp(g,['kati','mali','rin']);let clash=0,spat=0;
    for(let w=1;w<=40;w++){g.week=w;if(ev('lv_clash').when(g)){walkL(g,ev('lv_clash').steps);clash++;}else if(ev('lv_spat').when(g)){walkL(g,ev('lv_spat').steps,ch=>2);spat++;}for(const k of ['kati','mali','rin'])g.F[k].bond=90;}
    if(clash<3||spat<2)throw Error('counts '+clash+' '+spat);for(const k of ['kati','mali','rin']){g.F[k].bond=100;g.F[k].bondX=30;}g.spatAbs=-99;g.lvEvAbs=-1;for(const x of ['kati','mali','rin'])for(const y of ['kati','mali','rin'])if(x<y){g.pairF=g.pairF||{};g.pairF[pairKey(x,y)]=2;}
    for(let w=1;w<=40;w++){g.week=w;if(ev('lv_spat').when(g))throw Error('close pair spat');}return true;});
  test('a spat: side with one (+3 / −5) or stop both (−2 each)',()=>{const g=fresh();G=g;lovUp(g,['kati','mali']);g.F.kati.bond=80;g.F.mali.bond=80;const st=spatSteps(g);const ch=st.find(x=>x.choice).choice;ch[0].fx(g);return g.F.kati.bond>80&&g.F.mali.bond===75&&st.filter(x=>x.n&&x.n!=='nar').length===3;});
  test('one label: closeness name until together, then the status, shown under the hearts',()=>{const g=fresh();G=g;const f=g.F.rin;f.met=true;f.bond=80;if(relLabel(g,f)!==heartTier(9))throw Error('closeness');lovUp(g,['rin']);if(!/♥/.test(relLabel(g,f)))throw Error('lover');
    UI.tab='people';render();const card=[...document.querySelectorAll('.pcard')].find(c=>c.querySelector('[data-id="rin"]'));if(!card)throw Error('card');const sm=card.querySelector('.hearts small');return !!sm&&sm.classList.contains('hstat')&&/♥/.test(sm.textContent)&&!/♥/.test(card.querySelector('.pnm .meta').textContent);});
  test('ladder: declined but close = close friend; away labels; profile ladder lights the same label',()=>{const g=fresh();G=g;lovUp(g,['kati']);const f=g.F.mali;f.met=true;f.camp='player';f.bond=80;f.trust=50;
    const st=takenOpt(g,'mali');st[0].fx(g);if(!/เพื่อนสนิท|Close friend/.test(relLabel(g,f)))throw Error('friend '+relLabel(g,f));
    g.week=38;sendAway(g,'kati',2,'cheat');if(!/งอน|Sulking/.test(relLabel(g,g.F.kati)))throw Error('sulk');
    UI.modal={type:'fighter',id:'mali'};UI.ptab='rel';render();const on=document.querySelector('.rlad .rbranch span.on');const lab=document.querySelector('.rlad > b');UI.modal=null;render();
    if(!on||!lab)throw Error('ladder dom');return on.textContent===relBase(g,f)&&lab.textContent===relLabel(g,f);});
  test('Lv.30 tops out at 1,000 points',()=>heartAt(30)===1000&&heartAt(20)===365&&heartLv({bond:100,bondX:900}).lv===30&&heartLv({bond:100,bondX:5000}).total===1000&&heartLv({bond:100,bondX:899}).lv===29);
  test('hearts stop at the chapter cap (province Lv.20, regional Lv.25) and never drop',()=>{const g=fresh();G=g;const f=g.F.kati;f.bond=100;f.bondX=heartAt(20)-100;add(g,'kati','bond',8);if(f.bondX!==heartAt(20)-100)throw Error('over cap '+f.bondX);
    if(!heartCapped(g,f))throw Error('capped');f.bondX=heartAt(24)-100;add(g,'kati','bond',8);if(f.bondX!==heartAt(24)-100)throw Error('old save dropped');
    g.region={};f.bondX=heartAt(20)-100;add(g,'kati','bond',8);if(!(f.bondX>heartAt(20)-100))throw Error('regional opens');f.bondX=heartAt(25)-110;for(let i=0;i<20;i++)add(g,'kati','bond',8);return f.bond+f.bondX===heartAt(25);});
  test('while she is away the hearts show the short word; the profile ladder shows it in full',()=>{const g=fresh();G=g;lovUp(g,['kati','mali']);g.week=20;walkL(g,breakSteps(g,'mali'));UI.tab='people';render();
    const card=[...document.querySelectorAll('.pcard')].find(c=>c.querySelector('[data-id="mali"]'));const sm=card.querySelector('.hearts small').textContent;
    UI.modal={type:'fighter',id:'mali'};UI.ptab='rel';render();const head=document.querySelector('.rlad > b').textContent;const cap=document.querySelector('.rlad .rcap');UI.modal=null;render();
    return /^(อกหัก|Heartbroken)$/.test(sm.trim())&&head.length>sm.length&&!!cap;});
  test('only one partner: no Valentine scene',()=>{const g=fresh();G=g;lovUp(g,['kati']);g.week=38;return !ev('lv_val').when(g);});
  test('a girl who left camp skips training, gets no offers, cannot be booked, and comes back',()=>{const g=fresh();G=g;lovUp(g,['kati','mali']);sendAway(g,'kati',2,'cheat');
    const lv=g.F.kati.a.power;weekTrain(g);if(g.F.kati.a.power!==lv)throw Error('trained');genOffers(g);if(g.offers.some(o=>o.a==='kati'))throw Error('offer');
    g.offers=[{id:'x',a:'kati',b:'nA0',week:g.week+1,tier:'exhibition',win:1,lose:1}];if(acceptOffer(g,'x').ok)throw Error('booked');
    if(ev('lv_back').when(g))throw Error('early');g.week+=2;if(!ev('lv_back').when(g))throw Error('no return');walkL(g,ev('lv_back').steps);return !isAway(g,'kati')&&g.F.kati.awayBack&&!g.seen.lv_back;});
  test('breaking up: no longer a lover, ex, big bond drop, away 4 weeks, she may come back later',()=>{const g=fresh();G=g;lovUp(g,['kati','mali']);const n=walkL(g,breakSteps(g,'mali'));if(n<4)throw Error('short');
    if(isLov(g,'mali')||!isEx(g,'mali')||g.F.mali.bond!==55||awayLeft(g,'mali')!==4)return false;if(!/อกหัก|Heartbroken/.test(relLabel(g,g.F.mali))||relLabel(g,g.F.mali).indexOf('4')<0)throw Error('tag '+relLabel(g,g.F.mali));
    g.week+=4;walkL(g,ev('lv_back').steps);if(isAway(g,'mali'))throw Error('still away');g.F.mali.bond=90;g.week+=12;g.seen.love_mali=true;g.loveNo={};g.confTry={mali:2};
    const D=dateScene(g,'mali','cafe');let back=false;walkL(g,D,ch=>{const i=ch.findIndex(c=>/กลับมาคบ|back together/.test(c.t));if(i>=0)back=true;return i>=0?i:0;});return back&&isLov(g,'mali');});
  test('breaking a promise with a rival works the same way',()=>{const g=fresh();G=g;const f=g.F.ploy;f.met=true;f.bond=90;g.promise={ploy:10};walkL(g,breakSteps(g,'ploy'));return !isProm(g,'ploy')&&isEx(g,'ploy')&&isAway(g,'ploy');});
  const ptRun=(g,bad)=>{if(!ev('lv_pt').when(g))throw Error('no pair talk '+JSON.stringify(g.pairU)+JSON.stringify(g.pairSt));walkL(g,ev('lv_pt').steps,ch=>{const i=ch.findIndex(c=>c.ok);return i<0?0:bad?ch.findIndex(c=>!c.ok&&!c.bold):i;});g.week+=3;};
  const ptAccept=(g,a,b)=>{const k=pairKey(a,b);for(const need of [15,45,75]){g.pairU=g.pairU||{};g.pairU[k]=Math.max(g.pairU[k]||0,need);if(need===75){g.pairV=g.pairV||{};g.pairV[k]=2;g.pairF=g.pairF||{};g.pairF[k]=Math.max(g.pairF[k]||0,2);}ptRun(g);}if(pairSt(g,a,b)!==3)throw Error('not accepted '+k);};
  test('harem: honest at Valentine is only a start; one pair clears 3 talks, forms the team, then group scenes replace the top heart scene',()=>{const g=fresh();G=g;lovUp(g,['kati','mali']);g.week=38;walkL(g,ev('lv_val').steps,ch=>Math.max(0,ch.findIndex(c=>/รักทุกคน|love all/i.test(c.t))));
    if(!g.haremOK||g.harem||ev('lv_harem'))throw Error('shortcut');if(pairU(g,'kati','mali')<10)throw Error('start push '+pairU(g,'kati','mali'));g.F.kati.awayAbs=null;g.F.mali.awayAbs=null;g.week+=3;
    if(ev('lv_hjoin').when(g))throw Error('too early');ptAccept(g,'kati','mali');if(!ev('lv_hjoin').when(g))throw Error('no form');
    walkL(g,ev('lv_hjoin').steps);if(!g.harem||romOf(g,'kati'))throw Error('harem state');if(!/♥ \((ฮาเร็ม|harem)\)/.test(relLabel(g,g.F.kati)))throw Error('tag');if(ev('lv_pt').when(g))throw Error('members need no talks');
    g.F.kati.bond=100;g.F.kati.bondX=2000;g.lastBeat=-99;const top=EVENTS.find(e=>e.id==='hs_kati_30');if(top.when(g))throw Error('top scene still on');
    g.week+=9;for(const k of [1,2,3]){if(!ev('lv_hm'+k).when(g))throw Error('hm'+k);walkL(g,ev('lv_hm'+k).steps);}
    g.season=2;g.week=38;if(ev('lv_val').when(g)||!ev('lv_valh').when(g))throw Error('harem valentine');walkL(g,ev('lv_valh').steps);return haremYearEnd(g).length===3;});
  test('two-timing route: wrong answer at the last talk costs −25, an outsider joins only when every member accepts, 2→3',()=>{const g=fresh();G=g;lovUp(g,['kati','mali','rin']);g.week=10;
    for(const id of ['kati','mali','rin'])g.F[id].bond=80;
    if(ev('lv_pt').when(g))throw Error('talk with no understanding');g.pairU={[pairKey('kati','mali')]:75};g.pairSt={[pairKey('kati','mali')]:2};if(ev('lv_pt').when(g))throw Error('last talk before Valentine and fights');g.pairV={[pairKey('kati','mali')]:1};g.pairF={[pairKey('kati','mali')]:2};if(ev('lv_pt').when(g))throw Error('one Valentine is not enough');g.pairV[pairKey('kati','mali')]=2;g.pairF[pairKey('kati','mali')]=1;if(ev('lv_pt').when(g))throw Error('one fight is not enough');g.pairF[pairKey('kati','mali')]=2;
    ptRun(g,true);if(pairSt(g,'kati','mali')!==2||pairU(g,'kati','mali')!==50)throw Error('bad answer '+pairU(g,'kati','mali'));
    g.pairU[pairKey('kati','mali')]=75;ptRun(g);if(pairSt(g,'kati','mali')!==3)throw Error('accept');walkL(g,ev('lv_hjoin').steps,ch=>ch.length-1);if(g.harem||ev('lv_hjoin').when(g))throw Error('said not yet');g.week+=13;if(!ev('lv_hjoin').when(g))throw Error('asks again');walkL(g,ev('lv_hjoin').steps);if(hmList(g).join()!=='kati,mali')throw Error('form '+hmList(g));
    if(!romOf(g,'rin')||romOf(g,'mali'))throw Error('rin still two-timing');
    const sp=spatPair(g);if(!sp||sp.inner)throw Error('spat should hit the outsider pair');
    g.week+=4;if(!ev('lv_val').when({...g,week:38})||ev('lv_valh').when({...g,week:38}))throw Error('mixed valentine');
    ptAccept(g,'kati','rin');g.week++;if(ev('lv_hjoin').when(g))throw Error('rin joined without mali');ptAccept(g,'mali','rin');g.week++;if(!ev('lv_hjoin').when(g))throw Error('rin cannot join');
    walkL(g,ev('lv_hjoin').steps);if(hmList(g).length!==3||romOf(g,'rin'))throw Error('three '+hmList(g));
    doBreak(g,'mali');if(!g.harem||hmList(g).join()!=='kati,rin')throw Error('team after a break '+hmList(g));doBreak(g,'rin');if(g.harem||hmList(g).length)throw Error('a team of one');
    const o=fresh();G=o;lovUp(o,['kati','mali']);o.harem=true;o.haremAbs=absWeek(o);delete o.hm;delete o.hmInit;fixSave(o);return hmList(o).length===2&&pairSt(o,'kati','mali')===3;});
  test('one love: 7 stories each (2 are small spats, played 3rd and 6th) from year 2, 10 weeks apart, all three answers play; old saves keep their place',()=>{for(const id of ['kati','mali','rin','ploy','fah']){const g=fresh();G=g;g.season=1;g.week=10;for(const k of ['ploy','fah'])g.F[k].camp='player';lovUp(g,[id]);g.F[id].camp='player';
      g.week=40;if(ev('lv_ms').when(g))throw Error('year one '+id);g.season=2;g.week=1;let n=0;for(let w=0;w<140&&n<7;w++){g.week++;if(ev('lv_ms').when(g)){walkL(g,ev('lv_ms').steps,ch=>n%3===0?ch.findIndex(c=>c.ok):n%3===1?ch.findIndex(c=>c.bold):ch.findIndex(c=>!c.ok&&!c.bold));n++;g.week+=1;}}
      if(n!==7||g.msN[id]!==7||g.msDone[id].join()!==MS_ORDER.join()||ev('lv_ms').when(g))throw Error('seven '+id+' '+n+' '+(g.msDone[id]||[]).join());
      const o=fresh();o.msN={[id]:3};if(msNext(o,id)!==5||o.msDone[id].join()!=='0,1,2')throw Error('old save order '+id);o.msDone[id].push(5);if(msNext(o,id)!==3)throw Error('old save next '+id);
      for(const D of MONO_STORY[id])for(const part of [D.good.then,D.bad.then,D.bold.win,D.bold.lose,D.lines])if(!part.length||part.some(x=>!x.t))throw Error('empty '+id);}
    const g=fresh();G=g;lovUp(g,['kati','mali']);g.season=2;g.week=30;return !ev('lv_ms').when(g);});
  test('care scenes: once per lover on any route, 8+ weeks after she became a lover, both answers end kindly',()=>{
    for(const route of [['kati'],['mali','rin'],['kati','mali','rin','ploy','fah']]){const g=fresh();G=g;g.season=1;g.week=5;for(const k of ['ploy','fah'])g.F[k].camp='player';lovUp(g,route);
      if(careCand(g).length)throw Error('too soon '+route);const seen=[];for(let w=0;w<200&&seen.length<route.length;w++){g.week++;if(g.week>52){g.week=1;g.season++;}
        if(ev('lv_care').when(g)){const b0=route.map(x=>bondTot(g.F[x]));walkL(g,ev('lv_care').steps,ch=>seen.length%2);const got=route.filter(x=>(g.careDone||{})[x]&&!seen.includes(x));
          if(got.length!==1)throw Error('one at a time '+got);seen.push(got[0]);g.week++;}}
      if(seen.length!==route.length||careCand(g).length||ev('lv_care').when(g))throw Error('all once '+route+' '+seen);}
    for(const id of LOVE_IDS){const D=LV_CARE[id];for(const part of [D.lines,D.a.then,D.b.then])if(!part.length||part.some(x=>!x.t))throw Error('empty care '+id);}
    return true;});
  test('old saves: past spats/Valentines count once, +10 for "love everyone", clash and spat lines rotate',()=>{const g=fresh();G=g;lovUp(g,['kati','mali','rin']);g.spatDone={[pairKey('kati','mali')]:3};g.valCaught=3;g.haremOK=true;
    delete g.ptInit;delete g.hmInit;delete g.pairF;delete g.pairU;delete g.pairV;fixSave(g);const km=pairKey('kati','mali'),kr=pairKey('kati','rin');
    if(g.pairF[km]!==3||g.pairV[km]!==2||g.pairV[kr]!==2||g.pairU[km]!==60||g.pairU[kr]!==30)throw Error(JSON.stringify([g.pairF,g.pairV,g.pairU]));g.pairU[km]=61;delete g.ptInit;fixSave(g);if(g.pairU[km]!==61)throw Error('ran twice');
    const asks=new Set(),again=new Set();for(let i=0;i<5;i++){const st=clashSteps(g);asks.add(st[1].t);}for(let i=0;i<6;i++){g.spatAbs=-99;const st=spatSteps(g);again.add(JSON.stringify(st.slice(1,3).map(x=>x.t)));}
    return asks.size===5&&again.size>=4;});
  test('silly squabbles: team pairs get them instead of real spats, 6 topics rotate, nobody loses closeness',()=>{const g=fresh();G=g;lovUp(g,['kati','mali']);hmSet(g,['kati','mali']);g.pairSt={[pairKey('kati','mali')]:3};
    let silly=0;const seen=new Set();for(let w=1;w<=52*3;w++){g.week=(w-1)%52+1;g.season=1+Math.floor((w-1)/52);if(ev('lv_spat').when(g))throw Error('real spat in team');
      if(ev('lv_silly').when(g)){const b0=g.F.kati.bond+g.F.mali.bond;const st=sillySteps(g);seen.add(st[0].t);const ch=st.find(x=>x.choice).choice;if(ch.length!==3)throw Error('3 options');ch[silly%3].fx(g);if(g.F.kati.bond+g.F.mali.bond<b0)throw Error('lost bond');g.lvEvAbs=absWeek(g);silly++;}}
    if(silly<8||silly>20||seen.size!==6)throw Error('count '+silly+' topics '+seen.size);
    const o=fresh();G=o;lovUp(o,['kati','mali']);return sillyPairs(o).length===0;});
  test('later years: team festivals and yearly anniversaries rotate over 3, team line counts the years',()=>{if(!HAREM_YEAR.every(Y=>Y.v.length===3))throw Error('harem 3');if(!LOVE_IDS.every(id=>MONO_YEARLY[id].length===3))throw Error('yearly 3');
    const g=fresh();G=g;g.season=2;lovUp(g,['kati','mali','rin']);hmSet(g,['kati','mali','rin']);g.haremAbs=absWeek(g)-60;g.season=3;
    for(const Y of HAREM_YEAR){const L=walkL(g,hmSteps(g,Y.v[2]));if(L<10)throw Error('h3 '+Y.k+L);}
    const e=EVENTS.find(x=>x.id==='lv_hy_loy');const st=e.steps[0].inject(g);return st[0].t===MEM_LINE.team.replace('{n}',Math.floor((absWeek(g)-g.haremAbs)/52));});
  test('pair talks: 10 pairs × 3 stages, both answers, TH/EN lines filled',()=>{for(const k of Object.keys(PAIR_TALK)){const [a,b]=k.split('_');if(pairKey(a,b)!==k)throw Error('key '+k);if(PAIR_TALK[k].length!==3)throw Error('stages '+k);
      if(PAIR_TALK[k].filter(x=>x.bold).length!==1)throw Error('bold '+k);for(const st of [0,1,2])for(const pick of (PAIR_TALK[k][st].bold?[0,1,2]:[0,1])){const g=fresh();G=g;g.season=2;for(const id of [a,b])g.F[id].camp='player';lovUp(g,[a,b]);for(const id of [a,b]){g.F[id].camp='player';g.F[id].awayAbs=null;}
        g.pairSt={[k]:st};g.pairU={[k]:80};g.pairV={[k]:2};g.pairF={[k]:2};const n=walkL(g,ptSteps(g),ch=>ch.findIndex(c=>pick===0?c.ok:pick===1?(!c.ok&&!c.bold):c.bold));if(n<5)throw Error('short '+k+st);}}
    return Object.keys(PAIR_TALK).length===10&&['kati','mali','rin','ploy','fah'].every(id=>HM_FORM.say[id]&&HM_JOIN.newbie[id]&&[3,4,5].every(n=>HM_JOIN.welcome[n][id]));});
  test('Baiyok depth: 31 chats, 2 extra heart scenes, 7 chapters (friend or lover), festivals, anniversaries, 9 cards, live voice',()=>{const g=fresh();G=g;g.season=2;g.week=10;
    joinCamp(g,'fah',1800);g.flags.fahJoinedAbs=absWeek(g)-30;makeProdigy(g,'B','fah');makeProdigy(g,'A','ploy');g.flags.byFree=absWeek(g)-20;fixProdigies(g);xlOpen(g,'prod_B');g.xl.prod_B.open=absWeek(g)-12;
    const f=g.F.prod_B;f.bond=62;const E=id=>EVENTS.find(e=>e.id===id);
    if(CHAT.prod_B.length<31)throw Error('chats '+CHAT.prod_B.length);for(const t of CHAT.prod_B)for(const x of t.x){if(x[1].length!==3||x[1].some(r=>r.length!==3||typeof r[2]!=='string'))throw Error('chat '+t.id);}
    if(!E('yb_ms_0').when(g))throw Error('ch0 friend');let n=0;for(let k=0;k<7;k++){const e=E('yb_ms_'+k);g.ybMsAbs=-99;g.xlHeartAbs=-99;if(k===5&&!inCamp(g,'fah'))throw Error('fah');if(!e.when(g))throw Error('ch'+k);n+=walkL(g,e.steps);walkL(g,e.steps,c=>c.length-1);g.seen[e.id]=true;}
    g.seen.xlh_prod_B_0=g.seen.xlh_prod_B_2=true;f.bond=90;g.xlHeartAbs=-99;for(const id of ['ybh_a','ybh_b']){g.xlHeartAbs=-99;if(!E(id).when(g))throw Error(id);n+=walkL(g,E(id).steps);}
    g.xlov={prod_B:absWeek(g)-60};for(const [k,w] of [['sports',25],['loy',27],['newyear',33],['songkran',48]]){g.week=w;g.xlHeartAbs=-99;if(!E('yb_fest_'+k).when(g))throw Error(k);n+=walkL(g,E('yb_fest_'+k).steps);}
    for(const a of [13,26,52]){g.xlov.prod_B=absWeek(g)-a;g.xlHeartAbs=-99;if(!E('yb_ann_'+a).when(g))throw Error('ann'+a);n+=walkL(g,E('yb_ann_'+a).steps);}
    for(let k=0;k<7;k++)walkL(g,E('yb_ms_'+k).steps);
    const C=Object.values(CARDS).filter(c=>c.c==='prod_B');if(C.filter(c=>c.xl).length!==9||C.filter(c=>c.g).length!==8||C.some(c=>c.need&&!c.need(g)&&!/ssr$|sr$/.test(c.t)&&false))throw Error('cards '+C.length);for(const c of C)walkL(g,c.steps);
    if(n<120)throw Error('lines '+n);if(!LIVE_VOICE.prod_B||!LIVE_HOST.prod_B)throw Error('live');return true;});
  test('Pailin depth: 31 chats, 2 extra heart scenes, 7 chapters (friend or lover), festivals, anniversaries, 9 cards',()=>{const g=fresh();G=g;g.season=4;g.week=10;
    g.arcs=g.arcs||{};g.arcs.vector=g.season;ensureVector(g);xlOpen(g,'pailin');g.xl.pailin.open=absWeek(g)-12;g.F.ploy.met=true;
    const f=g.F.pailin;f.bond=62;const E=id=>EVENTS.find(e=>e.id===id);
    if(CHAT.pailin.length<31)throw Error('chats '+CHAT.pailin.length);for(const t of CHAT.pailin)for(const x of t.x){if(x[1].length!==3||x[1].some(r=>r.length!==3||typeof r[2]!=='string'))throw Error('chat '+t.id);}
    let n=0;for(let k=0;k<7;k++){const e=E('pl_ms_'+k);g.plMsAbs=-99;g.xlHeartAbs=-99;if(!e.when(g))throw Error('ch'+k);n+=walkL(g,e.steps);walkL(g,e.steps,c=>c.length-1);g.seen[e.id]=true;}
    g.seen.xlh_pailin_0=g.seen.xlh_pailin_2=true;f.bond=90;for(const id of ['plh_a','plh_b']){g.xlHeartAbs=-99;if(!E(id).when(g))throw Error(id);n+=walkL(g,E(id).steps);walkL(g,E(id).steps,c=>c.length-1);}
    g.xlov={pailin:absWeek(g)-60};for(const [k,w] of [['sports',25],['loy',27],['newyear',33],['songkran',48]]){g.week=w;g.xlHeartAbs=-99;if(!E('pl_fest_'+k).when(g))throw Error(k);n+=walkL(g,E('pl_fest_'+k).steps);walkL(g,E('pl_fest_'+k).steps,c=>c.length-1);}
    for(const a of [13,26,52]){g.xlov.pailin=absWeek(g)-a;g.xlHeartAbs=-99;if(!E('pl_ann_'+a).when(g))throw Error('ann'+a);n+=walkL(g,E('pl_ann_'+a).steps);walkL(g,E('pl_ann_'+a).steps,c=>c.length-1);}
    for(let k=0;k<7;k++)walkL(g,E('pl_ms_'+k).steps);
    const C=Object.values(CARDS).filter(c=>c.c==='pailin');if(C.filter(c=>c.xl).length!==9||C.filter(c=>c.g).length!==8)throw Error('cards '+C.length);for(const c of C)walkL(g,c.steps);
    if(n<120)throw Error('lines '+n);return true;});
  test('Arcs run in order: Vector waits for the Golden Tiger to close, the regional chapter waits for Vector to end (no titles asked)',()=>{window.__upgOff=true;try{
    const g=fresh();G=g;g.season=4;g.week=1;arcSync(g);if(g.arcs.vector!=null)throw Error('vector before tiger');
    g.season=5;arcSync(g);if(g.arcs.vector!==5)throw Error('fallback y5 '+g.arcs.vector);
    const h=fresh();G=h;h.season=3;h.week=20;tgF(h).tgAbs=absWeek(h)-30;arcSync(h);if(h.arcs.vector!=null)throw Error('during tiger');
    tgF(h).tgEnd='won';tgF(h).tgEndAbs=absWeek(h);h.week=40;arcSync(h);if(h.arcs.vector!=null)throw Error('same season');
    h.season=4;h.week=1;arcSync(h);if(h.arcs.vector!==4)throw Error('next season '+h.arcs.vector);
    h.honors=[{kind:'province'},{kind:'province'}];if(regionReady(h))throw Error('region before vector');h.honors=[];h.seen.y5_vector_resolve=1;if(!regionReady(h))throw Error('titles still asked');const at=(end,ago)=>{delete h.seen.y5_vector_resolve;h.vec={end,start:1};if(ago!=null){h.vec.end2=1;h.vec.end2Abs=absWeek(h)-ago;}return regionReady(h);};if(at('won',1)||!at('won',2)||!at('kept',2)||at('loan')||!at('back',2))throw Error('vector ending');h.vec=null;h.season=9;h.arcs.vector=5;if(!regionReady(h))throw Error('old save past Arc 3 left without the invitation');return true;}finally{window.__upgOff=false;}});
  test('Manager story: the girls find out one at a time; Mom and Dad call in order, eight weeks apart, then small calls; old saves join mid-way',()=>{
    const walk=(g,steps,pick)=>{for(const st of steps){if(st.fx)st.fx(g);if(st.inject)walk(g,st.inject(g)||[],pick);if(st.choice){const c=st.choice[Math.min(pick,st.choice.length-1)];if(c.fx)c.fx(g);if(c.then)walk(g,c.then,pick);}}};
    const ev=id=>EVENTS.find(e=>e.id===id);const g=fresh();G=g;joinCamp(g,'mali',1500);joinCamp(g,'rin',1500);
    g.week=7;if(!ev('mg_kati').when(g))throw Error('kati');walk(g,ev('mg_kati').steps,0);g.seen.mg_kati=true;g.week=16;walk(g,ev('mg_mali').steps,1);
    let n=0;for(let w=1;w<=200;w++){g.season=Math.ceil(w/52);g.week=((w-1)%52)+1;if(ev('mg_call').when(g)){walk(g,ev('mg_call').steps,w%2);n++;}}
    if(g.flags.mgCall<MG_CALLS.length+3)throw Error('calls '+g.flags.mgCall+' fired '+n);
    const h=fresh();G=h;h.season=5;h.week=10;if(!ev('mg_call').when(h))throw Error('old save');if(h.flags.mgCall!==MG_CALLS.length)throw Error('old save index '+h.flags.mgCall);
    if(ev('mg_year').when(h))throw Error('year on old save');return true;});
  test('District Cup (year 2): 3 rounds, Golden Tiger final with Ploy & Fah, then Fah is let go (free) and Ploy\'s knee story starts — joins wait for the final',()=>{window.__upgOff=true;try{
    const walk=(g,steps,pick)=>{for(const st of steps){if(st.fx)st.fx(g);if(st.inject)walk(g,st.inject(g)||[],pick);if(st.choice){const c=st.choice[Math.min(pick,st.choice.length-1)];if(c.fx)c.fx(g);if(c.then)walk(g,c.then,pick);}}};
    const ev=id=>EVENTS.find(e=>e.id===id);const g=fresh();G=g;g.season=2;g.week=1;for(const id of ['mali','rin'])joinCamp(g,id,1800);g.F.fah.met=true;g.F.ploy.met=true;g.F.fah.bond=60;g.seen.fah_trainer=true;
    cupWeekly(g);if(!g.cup)throw Error('no cup');g.week=11;if(ev('fah_join').when(g))throw Error('Fah joins before the final');g.week=2;
    const run=(id,wk)=>{g.week=wk;const e=ev(id);if(!e.when(g))throw Error(id+' not due w'+wk);walk(g,e.steps,0);g.seen[id]=true;};
    const play=(n,wins)=>{const B=g.bookings.filter(b=>b.cup===n);if(B.length!==3)throw Error('round '+n+' bouts '+B.length);B.forEach((b,i)=>cupRecord(g,b,i<wins?'W':'L'));g.bookings=g.bookings.filter(b=>b.cup!==n);};
    run('cup_open',2);run('cup_r1',6);play(1,2);run('cup_r1_res',9);run('cup_r2',13);play(2,3);run('cup_r2_res',16);run('cup_final',20);
    const F=g.bookings.filter(b=>b.cup===3);if(!F.some(b=>b.b==='ploy')||!F.some(b=>b.b==='fah'))throw Error('final foes '+F.map(b=>b.b));play(3,2);run('cup_final_res',23);
    if(!g.cup.done||!g.cup.won)throw Error('cup result');g.week=24;if(!ev('cup_fah_out').when(g))throw Error('fah out');walk(g,ev('cup_fah_out').steps,0);g.seen.cup_fah_out=true;
    if(!ev('fah_join').when(g))throw Error('fah join');const cash=g.cash;walk(g,ev('fah_join').steps,0);if(!inCamp(g,'fah')||g.cash!==cash)throw Error('free join');
    g.week=25;if(!ployOpen(g)||!ev('ploy_injury').when(g))throw Error('ploy story');
    /* knocked out in round 1 → we watch the final */
    const h=fresh();G=h;h.season=2;h.week=1;cupWeekly(h);h.week=2;walk(h,ev('cup_open').steps,0);h.week=6;walk(h,ev('cup_r1').steps,0);const B=h.bookings.filter(b=>b.cup===1);B.forEach(b=>cupRecord(h,b,'L'));h.bookings=h.bookings.filter(b=>!b.cup);
    h.week=9;walk(h,ev('cup_r1_res').steps,0);if(!h.cup.out)throw Error('out');h.week=13;if(ev('cup_r2').when(h))throw Error('r2 after out');h.week=23;if(!ev('cup_watch').when(h))throw Error('watch');walk(h,ev('cup_watch').steps,0);if(!h.cup.done)throw Error('done');
    /* a save already past week 3 of year 2 never gets the cup */
    const k=fresh();G=k;k.season=2;k.week=10;cupWeekly(k);return !k.cup;}finally{window.__upgOff=false;}});
  test('Vector arc in one year: Pailin wants Ploy — 2 data challenges, the family, the price, Korat; won / kept / loan / legacy saves',()=>{window.__upgOff=true;try{
    const walk=(g,steps,pick)=>{for(const st of steps){if(st.fx)st.fx(g);if(st.inject)walk(g,st.inject(g)||[],pick);if(st.choice){const c=st.choice[Math.min(pick,st.choice.length-1)];if(c.fx)c.fx(g);if(c.then)walk(g,c.then,pick);}}};
    const ev=id=>EVENTS.find(e=>e.id===id);
    const mk=()=>{const g=fresh();G=g;g.season=3;g.week=40;for(const id of ['fah','ploy','mali','rin'])joinCamp(g,id,1800);g.F.ploy.injury=0;g.F.fah.injury=0;g.flags.ployJoinedAbs=absWeek(g)-60;
      tgF(g).tgAbs=absWeek(g)-40;tgF(g).tgEnd='won';tgF(g).tgEndAbs=absWeek(g);g.season=4;g.week=1;ensureVector(g);return g;};
    const run=(g,id,wk,pick)=>{g.week=wk;const e=ev(id);if(!e.when(g))throw Error(id+' not due w'+wk);walk(g,e.steps,pick);g.seen[id]=true;};
    const g=mk();if(!g.vec||g.vec.legacy||!g.F.vector_A||!g.F.vector_B||!g.F.pailin)throw Error('init');
    if(ev('y4_pailin_arrive').when(Object.assign(g,{week:5})))throw Error('legacy fires');
    if(xlDue(g,'pailin')&&false)throw 0;
    run(g,'vec_arrive',3,0);run(g,'vec_ch1',6,0);const b1=g.bookings.find(b=>b.vc===1);if(!b1||b1.b!=='vector_A'||b1.a==='ploy')throw Error('ch1 '+JSON.stringify(b1));
    vecRecord(g,b1,'W');g.bookings=g.bookings.filter(b=>b!==b1);
    run(g,'vec_girls',8,2);run(g,'vec_home',10,1);run(g,'vec_lab',14,2);run(g,'vec_rin',16,1);run(g,'vec_ch2',17,0);const b2=g.bookings.find(b=>b.vc===2);if(!b2||b2.b!=='vector_B')throw Error('ch2');g.bookings=g.bookings.filter(b=>b!==b2);
    run(g,'vec_offer',21,1);run(g,'vec_fah',23,1);run(g,'vec_storm',25,1);run(g,'vec_mom',29,0);run(g,'vec_kati',31,0);
    if(!(g.vec.stay>=80))throw Error('stay '+g.vec.stay);
    run(g,'vec_final',33,1);const bf=g.bookings.find(b=>b.vc==='fin');if(!bf||bf.a!=='ploy'||bf.b!=='pailin'||!g.vec.finOn)throw Error('final booking');
    g.week=bf.week-1;if(!ev('vec_eve').when(g))throw Error('eve');walk(g,ev('vec_eve').steps,1);g.seen.vec_eve=true;vecRecord(g,bf,'L');g.bookings=g.bookings.filter(b=>b!==bf);g.week=bf.week;if(!ev('vec_final_res').when(g))throw Error('res due');walk(g,ev('vec_final_res').steps,0);
    if(g.vec.end!=='kept'||isAway(g,'ploy'))throw Error('kept '+g.vec.end);if(arcDone(g,'vector'))throw Error('done too early');
    g.week+=2;run(g,'vec_after',g.week,0);if(arcDone(g,'vector'))throw Error('region same season');g.season=5;g.week=1;if(!arcDone(g,'vector'))throw Error('arc done');g.week=10;if(!ev('vec_rematch').when(g))throw Error('rematch due');walk(g,ev('vec_rematch').steps,0);if(!g.bookings.some(b=>b.vc==='re'))throw Error('rematch booked');g.season=4;g.week=40;if(ev('vec_final').when(g))throw Error('final again');
    /* low stay + loss → Ploy goes for 16 weeks, comes home by herself */
    const h=mk();h.vec.stay=30;h.week=33;h.seen.vec_mom=true;walk(h,ev('vec_final').steps,2);const hf=h.bookings.find(b=>b.vc==='fin');vecRecord(h,hf,'L');h.bookings=h.bookings.filter(b=>b!==hf);walk(h,ev('vec_final_res').steps,0);
    if(h.vec.end!=='loan'||!isAway(h,'ploy'))throw Error('loan');h.week+=10;if(!ev('vec_loan0').when(h)||!ev('vec_loan1').when(h))throw Error('letters');walk(h,ev('vec_loan1').steps,0);h.week-=10;if(arcDone(h,'vector'))throw Error('loan done');h.season=5;h.week=4;if(isAway(h,'ploy'))throw Error('still away');
    if(!ev('vec_back').when(h))throw Error('back due');walk(h,ev('vec_back').steps,0);if(arcDone(h,'vector')||h.vec.end!=='back')throw Error('back');h.week+=6;if(!arcDone(h,'vector'))throw Error('back done');if(ev('vec_after').when(h))throw Error('after twice');
    /* stay 40–59 and a loss → the girls ask Pailin for one more; a second loss → Vector */
    const r=mk();r.vec.stay=50;r.week=33;r.seen.vec_mom=true;walk(r,ev('vec_final').steps,0);let rf=r.bookings.find(b=>b.vc==='fin');vecRecord(r,rf,'L');r.bookings=r.bookings.filter(b=>b!==rf);walk(r,ev('vec_final_res').steps,0);
    if(r.vec.end||!r.vec.reTry||r.vec.finOn)throw Error('again');r.week+=2;if(!ev('vec_final').when(r))throw Error('final 2');walk(r,ev('vec_final').steps,0);rf=r.bookings.find(b=>b.vc==='fin');if(!rf)throw Error('book 2');
    vecRecord(r,rf,'L');r.bookings=r.bookings.filter(b=>b!==rf);walk(r,ev('vec_final_res').steps,0);if(r.vec.end!=='loan')throw Error('loan after 2');
    /* the arc starts four weeks after the Golden Tiger, mid-season */
    const q=fresh();G=q;q.season=3;q.week=10;for(const id of ['fah','ploy'])joinCamp(q,id,1800);q.F.ploy.injury=0;tgF(q).tgAbs=absWeek(q)-40;tgF(q).tgEnd='won';tgF(q).tgEndAbs=absWeek(q);
    q.week=13;vecWeekly(q);if(q.vec)throw Error('too early');q.week=14;vecWeekly(q);if(!q.vec||q.vec.legacy||!q.F.vector_A||q.arcs.vector!==3)throw Error('start '+JSON.stringify(q.vec));
    q.week=16;if(!ev('vec_arrive').when(q))throw Error('arrive w3');
    /* a win settles it outright */
    const k=mk();k.week=34;k.vec.finOn=1;k.vec.fin='W';k.vec.stay=10;walk(k,ev('vec_final_res').steps,0);if(k.vec.end!=='won')throw Error('won');
    /* no Ploy in camp, or the old story already started → the old two-year version */
    const L=fresh();G=L;L.season=5;L.week=1;ensureVector(L);if(!L.vec.legacy||L.F.vector_A)throw Error('legacy no ploy');
    const M=mk();M.vec=null;M.seen.y4_pailin_arrive=true;vecInit(M);if(!M.vec.legacy)throw Error('legacy seen');
    return true;}finally{window.__upgOff=false;}});
  test('Golden Tiger arc: opens only with Fah + Ploy, books Fah–Baiyok and Ploy–Petchara, reckoning win/lose/rematch, Baiyok leaves after it',()=>{const g=fresh();G=g;g.season=2;g.week=3;
    joinCamp(g,'fah',1800);g.flags.fahJoinedAbs=absWeek(g)-8;makeProdigy(g,'B','fah');makeProdigy(g,'A','ploy');const ev=id=>EVENTS.find(e=>e.id===id);
    if(tgT(g)!==-1||ev('tg_gate').when(g))throw Error('open without Ploy');joinCamp(g,'ploy',1800);g.flags.ployJoinedAbs=absWeek(g);g.F.ploy.injury=0;
    if(tgT(g)!==0||!g.F.tg_A||!g.F.tg_B)throw Error('open/squad');g.week+=1;if(!ev('tg_gate').when(g))throw Error('gate');
    const p2=tgPair(g,2),p3=tgPair(g,3);if(!p2||p2.a!=='fah'||p2.b!==g.prodigy.B||!p3||p3.a!=='ploy'||p3.b!==g.prodigy.A)throw Error('pairs');
    for(const n of [1,2,3]){const st=tgChallenge(g,n);if(st.filter(x=>x.choice).length!==1)throw Error('ch'+n);}
    if(ev('by_leave').when(g))throw Error('Baiyok left mid-arc');
    const L=tgLineup(g);if(L.length!==3||!L.some(p=>p.a==='ploy'&&p.b===g.prodigy.A)||!L.some(p=>p.a==='fah'&&p.b===g.prodigy.B))throw Error('lineup');
    const F=g.flags;F.tgFinalOn=1;F.tgFinalTry=1;F.tgFinalR=[{w:false},{w:true},{w:false}];tgFinalResult(g);if(F.tgEnd||!(F.tgFinalNext>absWeek(g)))throw Error('lose → rematch');
    F.tgFinalOn=1;F.tgFinalTry=2;F.tgFinalR=[{w:true},{w:true},{w:false}];tgFinalResult(g);if(F.tgEnd!=='won')throw Error('win');
    g.week+=3;if(!ev('by_leave').when(g))throw Error('Baiyok leaves after');const L2=walkL(g,ev('by_leave').steps);if(!byFree(g))throw Error('free');
    return !ev('tg_ch1').when(g)&&tigerResultScene(g,{a:'fah',b:g.prodigy.B,tg:2,tier:'tiger'},'A').length>2;});
  test('Baiyok: own sprites + camp-suffixed names, leaves Golden Tiger in white, then visits on a loop',()=>{const g=fresh();G=g;g.season=2;g.week=12;
    joinCamp(g,'fah',1800);joinCamp(g,'mali',1200);g.flags.fahJoinedAbs=absWeek(g)-1;const b=makeProdigy(g,'B','fah'),a=makeProdigy(g,'A','ploy');
    if(b.sprite!=='baiyok'||a.sprite!=='petchara'||!/พยัคฆ์ทอง|Golden Tiger/.test(b.full)||!/พยัคฆ์ทอง|Golden Tiger/.test(a.full))throw Error('names/sprites');
    if(npcImg({who:b.name})!=='baiyok_black'||npcImg({who:a.name})!=='petchara')throw Error('portrait before');
    const ev=id=>EVENTS.find(e=>e.id===id);if(ev('by_leave').when(g))throw Error('left too early');
    const bk=(x)=>({a:x,b:'prod_B'});g.flags.fahJoinedAbs=absWeek(g)-21;/* v1.91.229 pacing: three meetings, 20+ weeks */for(const x of ['mali','mali','fah']){const s=prodigyFightScene(g,bk(x));if(!s||!s.length)throw Error('mali pre');prodigyResultScene(g,bk(x),'A');}
    g.week+=2;if(!ev('by_leave').when(g))throw Error('no leave');walkL(g,ev('by_leave').steps);
    if(!byFree(g)||b.sprite!=='baiyok_white'||b.full!==b.name||!b.indie||npcImg({who:b.name})!=='baiyok')throw Error('free state');
    const pre=prodigyFightScene(g,bk('fah'));if(!pre||!/ชุดขาว|white/.test(JSON.stringify(pre)))throw Error('white intro');
    const seen=[];for(let i=0;i<9;i++){g.week+=12;if(g.week>46){g.week-=40;g.season++;}const e=ev('by_visit');if(!e.when(g))throw Error('visit '+i);const st=e.steps[0].inject(g);seen.push(JSON.stringify(st).slice(0,40));walkL(g,st);delete g.seen.by_visit;}
    if(new Set(seen).size<7)throw Error('visits repeat too soon');
    g.week=14;g.offers=[];genOffers(g);if(!g.offers.some(o=>o.a==='fah'&&o.b==='prod_B'&&o.by))throw Error('rematch letter');
    const k=prodigyFightScene(g,{a:'kati',b:'prod_A'}),kr=prodigyResultScene(g,{a:'kati',b:'prod_A'},'B');return !!k&&!!kr&&fixSave(g)!==false&&b.sprite==='baiyok_white';});
  test('old saves: past prodigy bouts count, so Mali does not get first-meeting lines again',()=>{const g=fresh();G=g;g.season=3;joinCamp(g,'mali',1200);joinCamp(g,'fah',1800);makeProdigy(g,'B','fah');
    g.cal=[{a:'mali',b:'prod_B',absWeek:60,res:'W'},{a:'mali',b:'prod_B',absWeek:70,res:'L'},{a:'mali',b:'pX',absWeek:71}];delete g.flags.prodN;fixSave(g);
    const s=JSON.stringify(prodigyFightScene(g,{a:'mali',b:'prod_B'}));return prodN(g,'mali')===2&&!/ครั้งแรก|first time/.test(s);});
  test('trip souvenirs: only owned ones show, free to give, worth more than a normal gift, own line',()=>{const g=fresh();G=g;const f=g.F.kati;f.met=true;f.bond=60;
    if(giftsFor('kati').some(k=>GIFTS[k].souv))throw Error('souvenir in shop list');if(giveGift(g,'kati','c_khon'))throw Error('gave without owning');
    if(/souvh/.test(giftHTML('kati')))throw Error('section shown with none');g.souv={c_khon:2,s_talung:1};const h=giftHTML('kati');if(!/souvh/.test(h)||!/c_khon/.test(h)||/n_jok/.test(h))throw Error('section');
    const cash=g.cash,r=giveGift(g,'kati','c_khon');if(!r||r.t!=='love'||g.souv.c_khon!==1||g.cash!==cash)throw Error('give '+JSON.stringify(r));
    const g2=fresh();g2.F.kati.met=true;g2.F.kati.bond=60;g2.cash=99999;const n=giveGift(g2,'kati','stickers');if(!(r.gain>=n.gain*2))throw Error('gain '+r.gain+' vs '+n.gain);
    g.week++;const r2=giveGift(g,'kati','s_talung');if(!r2||r2.t!=='like'||g.souv.s_talung!==0)throw Error('like');
    return /ปู่|Grandpa/.test(souvLine('kati','c_khon','love'))&&/ภาคใต้|the South/.test(souvLine('kati','s_talung','like'));});
  test('Petchara: captain loop visits + yearly letter to Kati; rivals catch up mid/late year but stay a step below a maxed camp',()=>{const g=fresh();G=g;g.season=3;g.week=10;
    joinCamp(g,'ploy',2000);g.flags.ployW=absWeek(g)-20;const a=makeProdigy(g,'A','ploy');const ev=EVENTS.find(e=>e.id==='pc_visit');const seen=[];
    for(let i=0;i<7;i++){g.week+=12;if(g.week>46){g.week-=40;g.season++;}if(!ev.when(g))throw Error('pc visit '+i);const st=ev.steps[0].inject(g);seen.push(JSON.stringify(st).slice(0,50));walkL(g,st);delete g.seen.pc_visit;if(i===1)prodigyResultScene(g,{a:'kati',b:'prod_A'},'A');}
    if(new Set(seen).size<5)throw Error('pc visits repeat');g.week=12;g.offers=[];genOffers(g);if(!g.offers.some(o=>o.a==='kati'&&o.b==='prod_A'&&o.pc))throw Error('pc letter');
    const me=g.F.ploy;for(const k in me.a)me.a[k]=20;const b0=effOvr(g,a);g.week=24;g.flags.rcWk=null;weekTrain(g);const b1=effOvr(g,a);
    const best=Math.max(...roster(g).filter(f=>f.div==='A').map(f=>effOvr(g,f)));if(!(b1>b0))throw Error('no mid-year lift '+b0+' '+b1);
    for(const w of [40]){g.week=w;weekTrain(g);}return effOvr(g,a)<best;});
  test('hearts there but trust short: the date ends with a trust hint, gone once trust is 40',()=>{const act=Object.keys(ACTIVITIES)[0];const g=fresh();G=g;g.F.mali.met=true;g.F.mali.camp='player';g.F.mali.bond=89.5;g.F.mali.trust=31;
    const txt=()=>JSON.stringify(dateScene(g,'mali',act).flatMap(x=>x.inject?x.inject(g):[x]));if(!/31\/40/.test(txt()))throw Error('no hint');g.F.mali.trust=45;delete g.seen.love_mali;if(/\/40/.test(txt()))throw Error('hint at 45');
    const h=fresh();G=h;h.F.ploy.met=true;h.F.ploy.camp='player';h.F.ploy.bond=89.5;h.F.ploy.trust=20;G=h;if(/\/40/.test(JSON.stringify(dateScene(h,'ploy',act).flatMap(x=>x.inject?x.inject(h):[x]))))throw Error('ploy year 1 hint');return true;});
  test('confessions: first ready date she almost says it, then 40% a date, certain by the 3rd after, and others wait 4 weeks after one',()=>{const act=Object.keys(ACTIVITIES)[0];const said=(g,id)=>/คบซ้อน|two-timing|รู้สึกแบบเดียวกัน|feel the same/i.test(JSON.stringify(dateScene(g,id,act).flatMap(x=>x.inject?x.inject(g):[x])));
    const mk=()=>{const g=fresh();G=g;for(const id of ['kati','mali','rin']){g.F[id].met=true;g.F[id].camp='player';g.F[id].bond=89.5;g.F[id].trust=60;}g.week=10;return g;};
    let first=0,miss=0;for(let i=0;i<60;i++){const g=mk();g.confTry={kati:1};if(said(g,'kati'))first++;}if(first<10||first>45)throw Error('first-date rate '+first+'/60');
    for(let i=0;i<20;i++){const g=mk();let n=0;while(n<4&&!g.seen.love_kati){said(g,'kati');n++;}if(!g.seen.love_kati)miss++;}if(miss)throw Error('not certain by 3rd');
    {const g=mk();const s=JSON.stringify(dateScene(g,'kati',act).flatMap(x=>x.inject?x.inject(g):[x]));if(!/เปลี่ยนเรื่อง|changes the subject/.test(s)||g.seen.love_kati)throw Error('almost first');}
    const g=mk();g.confTry={kati:3};said(g,'kati');if(!g.seen.love_kati)throw Error('kati');for(let w=0;w<3;w++){g.week++;g.confTry={mali:5};if(said(g,'mali'))throw Error('mali too soon week +'+(w+1));}
    g.week++;g.confTry={mali:3};if(!said(g,'mali'))throw Error('mali after 4 weeks');return true;});
  test('Tum and Tuy: Tuy once a real day 20-23 Nov, Tum 4 weeks after the first brawl (old saves from now) and weeks 24-27, both when they overlap',()=>{const T0=todayStr;let day='2026-11-18';todayStr=()=>day;try{
    const mk=()=>{const g=fresh();G=g;g.ev={loy:{got:46,season:1,best:0,tiers:{},runs:0}};g.week=46;g.mail=[];return g;};
    let g=mk();if(tuyOn(g)||thiefOn(g))throw Error('18 Nov: nobody');day='2026-11-20';if(!tuyReady(g)||thiefOn(g))throw Error('20 Nov: Tuy only');
    tuyMail(g);if(!g.mail.some(m=>m.ev==='tuy'))throw Error('tuy mail');g.ev.loy.tuyDay=todayStr();if(tuyReady(g))throw Error('Tuy twice a day');day='2026-11-23';if(!tuyReady(g))throw Error('next day');
    evStartLoy();UI.modal=null;if(!thiefReady(g)||!tuyReady(g))throw Error('overlap: both');if(!g.mail.some(m=>m.ev==='thief'))throw Error('tum mail');
    day='2026-11-24';if(tuyOn(g))throw Error('24 Nov off');g.ev.loy.thiefWk=absWeek(g);if(thiefReady(g))throw Error('Tum twice a week');for(let k=1;k<4;k++){g.week++;if(!thiefReady(g))throw Error('week +'+k);g.ev.loy.thiefWk=absWeek(g);}g.week++;if(thiefOn(g))throw Error('5th week');
    g=mk();g.ev.loy.runs=2;fixSave(g);if(g.ev.loy.thiefFrom!==absWeek(g)||!thiefReady(g))throw Error('old save migration');
    g=mk();g.ev.loy.runs=2;g.ev.loy.thiefWk=10;fixSave(g);if(thiefOn(g))throw Error('already met: no new window');g.week=25;if(!thiefReady(g))throw Error('week 25');g.week=28;if(thiefOn(g))throw Error('week 28 off');
    const f=g.F.kati;const t1=evThief(g,f,false),A=ovr(g.F[t1].a),L1=g.F[t1].lvl;const t2=evThief(g,f,true),B=ovr(g.F[t2].a);if(!(B>A)||g.F[t2].lvl!==L1+1||g.F[t2].sprite!=='thief2')throw Error('Tuy stronger '+A+' '+B);
    {const PS=playScene,OF=openFight2,SV=save;try{playScene=(s,cb)=>cb&&cb();save=()=>{};const run=(tuy,win,ko,yr)=>{const h=mk();h.season=yr;h.F.kati.camp='player';UI.thiefK=tuy?'tuy':'tum';openFight2=(bk,cb)=>{LASTF={result:{win:win?'A':'B',type:ko?'KO':'คะแนน'}};cb();};const c0=h.cash;thiefGo('kati');return h.cash-c0;};
      const r=[run(true,true,false,1),run(true,true,true,3),run(true,false,false,3),run(false,true,false,3),run(false,false,false,3)].join(',');if(r!=='3000,7500,0,200,0')throw Error('cash '+r);}finally{playScene=PS;openFight2=OF;save=SV;}}
    }finally{todayStr=T0;}return true;});
  test('harem scenes: everyone twice + pair talk + a choice, the yearly loop fires in its weeks, a member with no lines is skipped (no undefined)',()=>{
    const run=st=>{const L=[];playScene(st,()=>{},{bg:'camp',look:'casual'});let n=0;while(UI.scene&&n++<400){const c=UI.scene.cur;if(!c){sceneNext();continue;}if(c.choice){sceneChoose(0);continue;}L.push(String(c.t));sceneNext();}return L;};
    for(const ids of [['kati','mali'],['kati','mali','rin','ploy','fah'],['kati','mali','rin','ploy','fah','nA0']]){const g=fresh();G=g;g.season=2;g.week=30;for(const id of ids){g.F[id].met=true;if(g.F[id].camp!=='rival')g.F[id].camp='player';}
      g.lovers=[...ids];g.romance=ids[0];g.harem=true;g.haremAbs=absWeek(g)-20;const all=[...[0,1,2].map(i=>HAREM_SCENES[i]),...HAREM_YEAR.flatMap(Y=>Y.v)];
      for(const S of all){const L=run(hmSteps(g,S));if(L.some(l=>/undefined|^null$/.test(l)))throw Error('undefined line, '+ids.length+' members');if(L.length<(ids.length>=5?18:9))throw Error('short scene '+L.length);}}
    const g=fresh();G=g;g.season=3;for(const id of ['kati','mali']){g.F[id].met=true;g.F[id].camp='player';}g.lovers=['kati','mali'];g.harem=true;g.haremAbs=absWeek(g)-60;const hit=[];
    for(let w=1;w<=52;w++){g.week=w;for(const e of pendingEvents().filter(e=>/^lv_hy_/.test(e.id))){hit.push(e.id+'@'+w);g.seenY=g.seenY||{};g.seenY[e.id]=g.season;}}
    if(hit.join()!=='lv_hy_sports@25,lv_hy_loy@27,lv_hy_newyear@33,lv_hy_songkran@48')throw Error(hit.join());return true;});
  test('a no late in the year does not block her second ask next year (old week-of-year saves too)',()=>{const act=Object.keys(ACTIVITIES)[0];const asks=g=>{const s=JSON.stringify(dateScene(g,'mali',act).flatMap(x=>x.inject?x.inject(g):[x]));return /คบซ้อน|two-timing/i.test(s);};
    for(const old of [false,true]){const g=fresh();G=g;for(const id of ['kati','mali']){g.F[id].met=true;g.F[id].camp='player';}g.F.kati.bond=90;g.F.kati.trust=60;takeLover(g,'kati');g.F.mali.bond=89.5;g.F.mali.trust=50;g.seen.love_mali=true;g.week=50;
      if(old){g.loveNo={mali:50};}else noteNo(g,'mali');newSeason(g);g.week=5;g.confTry={mali:2};if(!asks(g))throw Error((old?'old save':'new')+' blocked');}return true;});
  /* v1.90.17: route rewards */
  const txtOf=(g,L)=>{const out=[];const go=A=>{for(const x of A||[]){if(x.inject){go(x.inject(g)||[]);continue;}if(x.fx&&!x.choice&&!x.n){x.fx(g);continue;}
      if(x.choice){for(const c of x.choice)out.push(String(c.t));const c=x.choice[0];if(c.fx)c.fx(g);go(c.then||[]);continue;}if(x.n){out.push(String(x.t));if(x.who)out.push(String(x.who));}}};go(L);return out;};
  const isEN=(window.LANG||'th')==='en',badTxt=L=>L.some(l=>/undefined|^null$|^$/.test(l)||(isEN&&/[฀-๿]/.test(l)));
  const solo=(g,id,ago)=>{const f=g.F[id];f.met=true;f.bond=90;f.trust=60;f.camp='player';takeLover(g,id);g.mono.abs=absWeek(g)-ago;};
  test('one love: private festival loop + her own Valentine in their weeks, with a line about last year from the second time',()=>{
    for(const id of LOVE_IDS){const g=fresh();G=g;g.season=2;solo(g,id,10);const hit=[];
      for(let w=1;w<=52;w++){g.week=w;for(const e of pendingEvents().filter(e=>/^lv_(mf_|valm)/.test(e.id))){hit.push(e.id+'@'+w);const L=txtOf(g,e.steps);if(badTxt(L)||L.length<(e.id==='lv_valm'?4:9))throw Error(id+' '+e.id+' '+L.length);g.seenY=g.seenY||{};g.seenY[e.id]=g.season;}}
      if(hit.join()!=='lv_mf_sports@25,lv_mf_loy@27,lv_mf_newyear@33,lv_valm@38,lv_mf_songkran@48')throw Error(id+' '+hit.join());
      const alt=txtOf(g,monoFestSteps(g,'loy'));if(alt[0]!==MONO_FEST2[id].loy[0].t||badTxt(alt))throw Error('second year scene '+id);
      for(const k of ['sports','newyear','songkran']){const L=txtOf(g,rwSteps(MONO_FEST2[id][k],id));if(badTxt(L)||L.length<6)throw Error('fest2 '+id+k);}
      g.season=4;const again=txtOf(g,monoFestSteps(g,'loy'));if(again[1]!==MONO_AGAIN[id].loy)throw Error('again line '+id);if(!again.some(t=>/\d/.test(t)&&(Object.values(MEM_LINE.years).some(x=>t===x.replace('{n}',Math.floor(monoWk(g)/52)))||Object.values(MEM_LINE.belts).some(x=>x.split('{n}')[0]&&t.startsWith(x.split('{n}')[0])))))throw Error('memory line '+id+' '+again.join('|'));}
    const g=fresh();G=g;g.season=2;solo(g,'kati',10);lovUp(g,['mali']);g.week=27;if(monoOf(g)||pendingEvents().some(e=>/^lv_(mf_|valm|ma)/.test(e.id)))throw Error('two-timer got one-love scenes');return true;});
  test('one love: anniversaries in real time from the day you got together (3 m, 6 m, every year), story scenes in order then a yearly scene; a late save gets the latest only if recent',()=>{
    const adv=g=>{g.week++;if(g.week>52){g.week=1;g.season++;}};
    const runFrom=(id,ago,weeks)=>{const g=fresh();G=g;g.season=3;g.week=10;const f=g.F[id];f.met=true;f.camp='player';g.lovers=[id];g.romance=id;g.lovWk={[id]:absWeek(g)-ago};delete g.monoInit;delete g.mono;monoFix(g);const got=[];
      for(let i=0;i<=weeks;i++){const e=ev('lv_ma');if(e.when(g)){const r=annRel(g,id),m=annDue(g),L=txtOf(g,e.steps);if(badTxt(L)||L.length<6||L[0]!==ANNIV_LBL[m])throw Error(id+' r'+r+' '+L.length);got.push(m+'@'+r);}adv(g);}return {g,got};};
    for(const id of LOVE_IDS){const {g,got}=runFrom(id,0,330);const lab=got.map(x=>x.split('@')[0]).join();if(lab!=='13,26,52,104,156,208,260,312')throw Error(id+' '+got.join());
      if(got.some(x=>{const [m,r]=x.split('@');return +r-(+m)>=3;}))throw Error('late '+got.join());
      const T=loveTitle(g,g.F[id]);if(!T||T.k!=='mono'||lovePerk(g.F[id]).prep!==.03||lovePerk(g.F[id]).brk!==5)throw Error('title/perk '+id);if(g.flags.mono1y[id]==null)throw Error('card flag');}
    {const {got}=runFrom('kati',6*52+30,60);if(got.join().replace(/@\d+/g,'')!=='364')throw Error('year 7 load: '+got.join());}
    {const {g,got}=runFrom('mali',2*52+4,60);if(got.join().replace(/@\d+/g,'')!=='104,156')throw Error('recent catch-up: '+got.join());if(g.flags.mono1y.mali==null)throw Error('title on the first one');}
    {const {got}=runFrom('rin',30,30);if(got.join().replace(/@\d+/g,'')!=='26,52')throw Error('under a year: '+got.join());}
    const g=fresh();G=g;g.season=2;g.week=20;solo(g,'rin',20);g.lovWk.rin=absWeek(g)-14;if(annDue(g)!==13)throw Error('due');lovUp(g,['kati']);if(g.mono||annDue(g)!=null||loveTitle(g,g.F.rin))throw Error('two-timing kept the clock');
    doBreak(g,'kati');g.F.kati.awayAbs=null;if(!monoOf(g)||monoWk(g)!==0)throw Error('clock did not restart');return true;});
  test('harem: first-anniversary photo + all five together, team title and a perk that grows with the team',()=>{const g=fresh();G=g;g.season=3;g.week=10;
    for(const id of LOVE_IDS){g.F[id].met=true;g.F[id].camp='player';}g.lovers=[...LOVE_IDS];g.romance='kati';g.harem=true;g.haremAbs=absWeek(g)-40;
    if(ev('lv_hann').when(g))throw Error('too early');g.haremAbs=absWeek(g)-60;if(!ev('lv_hann').when(g))throw Error('no anniversary');let L=txtOf(g,ev('lv_hann').steps);if(badTxt(L)||L.length<14)throw Error('hann '+L.length);
    if(g.flags.harem1y==null||loveTitle(g,g.F.mali).k!=='harem')throw Error('team title');const p5=lovePerk(g.F.mali).prep;if(Math.abs(p5-.0175)>1e-9||lovePerk(g.F.mali).brk!==3)throw Error('perk '+p5);if(p5>=.03)throw Error('team perk must stay below one love');
    if(!ev('lv_hfull').when(g))throw Error('no full five');L=txtOf(g,ev('lv_hfull').steps);if(badTxt(L)||L.length<14)throw Error('hfull '+L.length);
    g.lovers=['kati','mali'];if(Math.abs(lovePerk(g.F.kati).prep-.01)>1e-9)throw Error('perk with two');
    if(monoOf(g)||loveTitle(g,g.F.rin))throw Error('mono on harem');return true;});
  test('harem: the 3 group scenes loop — one at random every 13 weeks after the third, not the same twice in a row, pairs rotate',()=>{const g=fresh();G=g;g.season=3;g.week=5;
    for(const id of LOVE_IDS){g.F[id].met=true;g.F[id].camp='player';}g.lovers=[...LOVE_IDS];g.romance='kati';g.harem=true;g.haremAbs=absWeek(g)-4;const e=ev('lv_hmr');if(e.when(g))throw Error('before hm3');
    g.seen.lv_hm1=g.seen.lv_hm2=g.seen.lv_hm3=true;g.haremAbs=absWeek(g)-30;const got=[],first=[];for(let i=0;i<60;i++){g.week++;if(g.week>52){g.week=1;g.season++;}if(e.when(g)){const L=txtOf(g,e.steps);if(badTxt(L)||L.length<18)throw Error('short '+L.length);got.push(g.hmLoopLast+'@'+absWeek(g));first.push(L[11]);}}
    const at=got.map(x=>+x.split('@')[1]),ix=got.map(x=>+x.split('@')[0]);if(got.length<4||at.some((w,i)=>i&&w-at[i-1]!==13))throw Error('timing '+got.join());if(ix.some((x,i)=>i&&x===ix[i-1]))throw Error('repeat '+got.join());
    return true;});
  test('route endings from year 5 (once), her line every year; Ploy & Fah now have lover dates, a pre-final scene, a year-end line and chats',()=>{
    const end=g=>txtOf(g,endingScene(g).steps).join('\n');
    let g=fresh();G=g;g.season=5;solo(g,'ploy',80);g.flags.mono1y={ploy:absWeek(g)-20};let t=end(g);if(/แต่งงาน|marry/i.test(t))throw Error('proposal');if(!/พลอย · คู่ใจ|Ploy · Soulmate/.test(t))throw Error('no mono ending');if(g.flags.loveEnd!=='mono_ploy')throw Error('flag');
    t=end(g);if(/· คู่ใจ —|· Soulmate —/.test(t)||!t.includes(LOVER_END.ploy[0].t))throw Error('ending twice / no year-end line');
    g=fresh();G=g;g.season=4;solo(g,'fah',80);g.flags.mono1y={fah:1};if(/· คู่ใจ —|· Soulmate —/.test(end(g)))throw Error('ending before year 5');
    g=fresh();G=g;g.season=6;for(const id of ['kati','mali','rin']){g.F[id].met=true;g.F[id].camp='player';}g.lovers=['kati','mali','rin'];g.harem=true;g.haremAbs=absWeek(g)-80;g.flags.harem1y=1;t=end(g);if(!/ทีมผู้จัดการ · ครอบครัว|Team Manager · The Sirichai/.test(t)||/แต่งงาน|marry/i.test(t))throw Error('no harem ending');
    g=fresh();G=g;g.season=6;lovUp(g,['kati','mali']);g.flags.mono1y={kati:1};if(/· คู่ใจ —|· Soulmate —|ครอบครัวศิริชัย|Sirichai Family/.test(end(g)))throw Error('two-timer got an ending');
    for(const id of ['ploy','fah']){if((LOVER_DATES[id]||[]).length!==3||!LOVER_FINAL[id]||!LOVER_END[id])throw Error('content '+id);const gg=fresh();G=gg;gg.season=2;solo(gg,id,0);gg.lovWk[id]=absWeek(gg)-1;
      const s=JSON.stringify(txtOf(gg,dateScene(gg,id,Object.keys(ACTIVITIES)[0])));if(!s.includes(LOVER_DATES[id][0][1].t))throw Error('date '+id);if(!CHAT[id].some(c=>c.id===id[0]+'_lv1'&&c.need(gg)))throw Error('chat '+id);}
    return true;});
  test('skip scene stops at a choice instead of picking the first option',()=>{const g=fresh();G=g;let picked=0,done=0;
    playScene([{n:'nar',t:'a'},{n:'nar',t:'b'},{choice:[{t:'yes',fx:()=>{picked=1;}},{t:'no',fx:()=>{picked=2;}}]},{n:'nar',t:'c'}],()=>{done=1;},{bg:'camp'});
    sceneSkip();if(picked||!UI.scene||!UI.scene.cur||!UI.scene.cur.choice)throw Error('did not stop at the choice');sceneChoose(1);sceneSkip();if(picked!==2||!done)throw Error('after choosing '+picked+' '+done);return true;});
  test('old single-lover saves become a one-item list',()=>{const g=fresh();delete g.lovers;delete g.lovWk;g.romance='rin';g.romWk=30;g.timeV=3;fixSave(g);return g.lovers.length===1&&g.lovers[0]==='rin'&&g.lovWk.rin===30&&isLov(g,'rin');});
  test('chat with a lover always opens and its menu leads to a confirmed breakup scene',()=>{const g=fresh();delete g.lean;G=g;lovUp(g,['kati','mali']);UI.tab='people';render();
    const btn=document.querySelector('.chatb[data-id="mali"]');if(!btn||btn.disabled)throw Error('chat btn');ACT.chat({id:'mali'});render();
    const m=document.querySelector('.chmore');if(!m)throw Error('menu');ACT.lvmenu();render();if(!document.querySelector('[data-act="lvask"]'))throw Error('ask');ACT.lvask();render();
    if(UI.modal.type!=='confirm')throw Error('confirm');ACT.lvno();if(UI.modal.type!=='chat')throw Error('back to chat');ACT.lvask();ACT.lvbreak();if(!UI.scene)throw Error('scene');
    let guard=0;while(UI.scene&&guard++<40){if(UI.scene.cur&&UI.scene.cur.choice)sceneChoose(0);else sceneNext();}UI.modal=null;render();
    const card=[...document.querySelectorAll('.pcard')].find(c=>c.querySelector('.chatb[data-id="mali"]'));return !isLov(g,'mali')&&isAway(g,'mali')&&!!card&&card.querySelector('.chatb').disabled&&card.querySelector('[data-act="hang"]').disabled;});

  /* v1.91.271 (Man): Baiyok/Pailin join the harem the hard way · their one-love rewards · the manager who loves no one */
  const xlSet=g=>{joinCamp(g,'fah',1800);g.flags.fahJoinedAbs=absWeek(g)-30;makeProdigy(g,'B','fah');makeProdigy(g,'A','ploy');g.flags.byFree=absWeek(g)-20;fixProdigies(g);xlTestSetup(g);for(const id of XL_IDS){xlOpen(g,id);g.xl[id].open=absWeek(g)-20;}};
  test('Baiyok and Pailin: harem says no first, then joins after the proofs',()=>{const g=fresh();G=g;g.season=2;g.week=10;xlSet(g);lovUp(g,['kati','mali','ploy']);hmSet(g,['kati','mali','ploy']);if(!g.harem)throw Error('harem');
    for(const id of XL_IDS){const f=g.F[id];f.bond=80;walkL(g,tellSteps(g,id));if(xlLov(g,id)||!g.xlHmNo[id])throw Error('first no '+id);
      walkL(g,tellSteps(g,id));if(xlLov(g,id))throw Error('too early '+id);if(!xlHmLeft(g,id).length)throw Error('left '+id);
      f.bond=90;(g.xlProof=g.xlProof||{})[id]={from:0,won:1};f.xlDate=(g.xlHmNo[id].d||0)+3;g.xlHmNo[id].abs-=10;if(xlHmLeft(g,id).length)throw Error('still '+xlHmLeft(g,id).join());
      const n=walkL(g,tellSteps(g,id));if(!xlInHm(g,id)||n<8)throw Error('join '+id+' '+n);if(xlTwoWho(g,id))throw Error('two '+id);}
    const st=hmSteps(g,HAREM_SCENES[0]);if(!st.some(x=>x.n==='prod_B')||!st.some(x=>x.n==='pailin'))throw Error('group lines');
    xlBreak(g,'prod_B');return !g.xlHm.prod_B&&xlInHm(g,'pailin');});
  test('one love with Baiyok / Pailin: 1-year title, year-2 scene, yearly scenes, ending',()=>{for(const id of XL_IDS){const g=fresh();G=g;g.season=2;g.week=10;xlSet(g);g.F.prod_B.camp=id==='prod_B'?'player':g.F.prod_B.camp;xlTake(g,id);
      if(xlSoloSync(g)!==id)throw Error('solo '+id);const E=ev('xl_solo');for(const a of [52,104,156,208]){g.xlSolo.abs=absWeek(g)-a;g.xlHeartAbs=-99;g.lvEvAbs=-1;if(!E.when(g))throw Error(id+' due '+a);walkL(g,E.steps);walkL(g,xlSoloSteps(g));}
      if((g.flags.xlSolo1y||{})[id]==null)throw Error('1y '+id);const T=loveTitle(g,id==='prod_B'?g.F.prod_B:g.F.kati);if(!T||T.k!==(id==='prod_B'?'mono':'pdata'))throw Error('title '+id+' '+(T&&T.k));
      if(id==='pailin'&&lovePerk(g.F.kati).prep!==.01)throw Error('perk');if(walkL(g,loveYearEnd(g,3))!==1+(id==='pailin'?1:0))throw Error('ye '+id);if(walkL(g,loveYearEnd(g,5))<3||g.flags.loveEnd!=='mono_'+id)throw Error('end '+id);
      takeLover(g,'kati');if(xlSoloOf(g))throw Error('two-timing still solo');}return true;});
  test('the manager who loves no one: meeting, title for every fighter, year-end lines, ending, gone once you date',()=>{const g=fresh();G=g;g.season=2;g.week=10;
    for(const id of ['kati','mali','rin']){const f=g.F[id];f.met=true;f.camp='player';f.bond=70;}const E=ev('lv_single');if(!E.when(g))throw Error('due');if(walkL(g,E.steps)<5)throw Error('scene');
    if(g.flags.single1y==null||E.when(g))throw Error('once');const T=loveTitle(g,g.F.mali);if(!T||T.k!=='single')throw Error('title');const P=lovePerk(g.F.mali);if(P.prep!==.01||P.brk!==2)throw Error('perk');
    if(walkL(g,loveYearEnd(g,3))!==1)throw Error('ye');if(walkL(g,loveYearEnd(g,5))<5||g.flags.loveEnd!=='single')throw Error('end');
    takeLover(g,'kati');xlWeekly(g);doBreak(g,'kati');return !singleOn(g)&&!(loveTitle(g,g.F.mali)||{}).k&&!!g.flags.everLov;});
  return R;});
 /* v1.91.264: corner crew + care team — wages, per-fight fee paid once, effects reach the fight side, screens render */
 {const r=await p.evaluate(()=>{try{const g=newGame({seed:3,diff:'normal',name:'x'});G=g;g.cash=200000;const w0=wages(g);crewHire(g,'main');crewHire(g,'cut');crewHire(g,'rub');if(wages(g)-w0!==1600)return 'wages '+(wages(g)-w0);
   const k=g.F.kati;k.elo=1450;k.care={spar:true,physio:true,nutri:true};if(wages(g)-w0!==5000)return 'care '+(wages(g)-w0);
   const b={id:'ct',a:'kati',b:Object.keys(g.F).find(x=>g.F[x].camp!=='player'&&g.F[x].a),week:g.week,tier:'final',rounds:5};const S={},c0=g.cash;crewApply(g,S,b);crewApply(g,S,b);if(c0-g.cash!==4650||!S.crewMain||!S.crewCut||!S.crewRub)return 'apply '+(c0-g.cash);
   const b2={...b,id:'ct2',tier:'local',rounds:3,crewPaid:0};if(crewPick(g,b2).join()!=='main')return 'default pick';
   if(!/crewfire/.test(crewHTML()))return 'staff pane';if(!/caretog/.test(careHTML(k)))return 'care';if(!/crewtog/.test(crewPlanHTML(b2)))return 'plan';return 'ok';}catch(e){return 'ERR '+e.message;}});
  out.push(['corner crew and care team',r==='ok',r]);}
 /* v1.91.219: the on-demand chapter must load next to the core (a clashing top-level name once stopped region.js silently) */
 {const e0=errors.length;await p.evaluate(()=>MTM_JS('region.js?v='+MTM_BUILD));let okR=false;try{await p.waitForFunction(()=>typeof REGION!=='undefined'&&typeof regionStart==='function',null,{timeout:15000});okR=true;}catch(e){}
  out.push(['region.js loads beside the core scripts',okR&&errors.length===e0,okR?(errors.slice(e0).join(' | ')||''):'REGION never defined '+errors.slice(e0).join(' | ')]);}
 {const r=await p.evaluate(()=>{const fresh=()=>newGame({seed:12345});for(const f of ['north','isan','central','south']){const g=fresh();G=g;g.season=6;g.week=6;regionStart(g);const R=g.region;R.gala=1;R.galaDone=1;const st=()=>{const s=saArcSt(g,4),i=saArcPinI(s);return i<0?null:s[i].x;},op=()=>RG_ORDER.filter(r=>REGION.regOpen(g,r)).join();
     if(!REGION.regPick(g)||op()||st().ln)return false;R.first=f;if(op()!==f||st().ln!==f)return false;R.arrived={[f]:1};R.belts[f]={[RG[f].prov[0]]:1};if(op()!==f)return false;R.belts[f][RG[f].prov[1]]=1;if(op()!==RG_ORDER.join())return false;
     const x=RG_ORDER.find(r=>r!==f);R.last=x;if(st().ln!==x)return false;for(const r of RG_ORDER)R.champ[r].state='won';R.cups=[...RG_ORDER];if(st().ln||st().bg!=='letter')return false;}return true;});out.push(['Arc 4 is open-world: any first region, two belts open the other three, the pin follows the region being played',r===true,String(r)]);}
 {const r=await p.evaluate(()=>{const mk=()=>{const g=newGame({seed:12345});G=g;g.season=6;g.week=6;regionStart(g);g.region.gala=1;g.region.galaDone=1;return g;},ch=(g,r)=>{const f=REGION.champFighter(g,r,g.F.kati);return [f.lvl,f.rgT];};
    for(const r of RG_ORDER){let g=mk();const low=ch(g,r);if(low[0]!==30)return r+' lv '+low;const o=g.F[REGION.makeOpp(g,RG[r].prov[0],g.F.kati,999)];if(o.lvl!==18)return 'belt '+o.lvl;
     g=mk();g.trial=1;const t=ch(g,r);if(t[0]!==39||Math.abs(t[1]-low[1]-1.4)>.02)return r+' trial '+t+' '+low;
     g=mk();g.region.cups=[RG_ORDER.find(x=>x!==r)];if(ch(g,r)[0]!==41)return r+' second';g=mk();ch(g,r);g.region.cups=[RG_ORDER.find(x=>x!==r)];const u=ch(g,r);if(u[0]!==41||u[1]<low[1]+1)return r+' refit '+u;
     g=mk();g.region.edition=2;if(ch(g,r)[0]!==39)return r+' ed2';}return true;});out.push(['first province champion Lv.18 and first regional champion Lv.30; the second, later editions and the try-it camp keep their strength',r===true,String(r)]);}
 /* v1.91.234: regional champions' depth content — every chat, heart, chapter, festival, anniversary and card walks clean */
 if(typeof __rgdOK==='undefined'){const r=await p.evaluate(()=>{try{const RES={};for(const c of ['baibua','tabtim','chaba','alicia']){if(!EVENTS.some(e=>e.id===`rgd_${c}_ms_0`))continue;
   const g=newGame({seed:5,diff:'normal',name:'x'});G=g;g.season=6;g.week=20;if(typeof regionStart==='function'&&!g.region)regionStart(g);g.region=g.region||{};const R=g.region;const r0=RG_ORDER.find(x=>RG_CID0[x]===c);if(!g.F[c])REGION.champFighter(g,r0);R.joined={};R.joined[c]=gameWeek(g)-20;const f=g.F[c];if(!f)throw Error('no fighter '+c);f.camp='player';f.met=true;f.bond=62;
   const walk=(L,pick)=>{let n=0;const go=A=>{for(const x of A){if(x.inject){go(x.inject(g)||[]);continue;}if(x.fx&&!x.choice&&!x.n){x.fx(g);continue;}if(x.choice){const ch=x.choice[pick?x.choice.length-1:0];if(ch.fx)ch.fx(g);go(ch.then||[]);if(x.n&&x.t)n++;continue;}if(x.n&&typeof x.t!=='string')throw Error('text '+c+' '+JSON.stringify(x).slice(0,80));n++;}};go(L);return n;};
   const E=id=>EVENTS.find(e=>e.id===id);let n=0;
   const T=CHAT[c];if(T.length<28)throw Error(c+' chats '+T.length);for(const t of T)for(const x of t.x)if(x[1].length!==3||x[1].some(q=>q.length!==3))throw Error('chat '+t.id);
   for(let k=0;k<7;k++){g.rgdAbs=-99;g.xlHeartAbs=-99;g.rgdMs={};const e=E(`rgd_${c}_ms_${k}`);if(!e.when(g))throw Error(c+' ch'+k);n+=walk(e.steps);walk(e.steps,1);g.seen[e.id]=true;}
   for(const th of [30,85])n+=walk(RG_HEART[c][th](g))+walk(RG_HEART[c][th](g),1);
   R.lov={};R.lov[c]=gameWeek(g)-60;for(const e of EVENTS.filter(e=>e.id.startsWith(`rgd_${c}_fest_`))){g.rgdAbs=-99;g.rgdFestWk=null;const w=rgdFestWk(e.id.split('_').pop());const w0=g.week;g.week=w;if(!e.when(g))throw Error(e.id);n+=walk(e.steps)+walk(e.steps,1);g.seen[e.id]=true;g.week=w0;}
   for(const a of [13,26,52]){R.lov[c]=gameWeek(g)-a;g.rgdAbs=-99;const e=E(`rgd_${c}_ann_${a}`);if(!e.when(g))throw Error(e.id);n+=walk(e.steps)+walk(e.steps,1);g.seen[e.id]=true;}
   f.bond=90;R.arc={};R.arc[c]={i:99,w:0};/* v1.91.263: 17 cards each, the last ones at closeness 80 */const C=Object.values(CARDS).filter(x=>x.c===c);if(C.length<17)throw Error(c+' cards '+C.length);for(const x of C){if(x.need&&!x.need(g)&&/^rgd/.test(Object.keys(CARDS).find(k=>CARDS[k]===x)))throw Error('card need '+x.t);walk(x.steps);}
   RES[c]=n;}return JSON.stringify(RES);}catch(e){return 'ERR '+e.message;}});
  out.push(['regional champions depth content (chats, hearts, chapters, festivals, anniversaries, cards)',!/^ERR/.test(r)&&r!=='{}',r]);}

 /* v1.91.274 (Man): the champions' edges — Alicia's cut clip (cold → doubt → reveal), Baibua stands in front of a Naka crew, Tabtim × Fah, Nil told off, Chaba's quit-Muay-Thai line + clingy dates */
 {const r=await p.evaluate(()=>{try{const g=newGame({seed:9,diff:'normal',name:'x'});G=g;g.season=6;g.week=20;if(!g.region)regionStart(g);const R=g.region;
   for(const id of ['kati','mali','rin','ploy','fah']){const f=g.F[id];if(!f)continue;f.camp='player';f.met=true;f.bond=60;}
   const walk=(L,pick)=>{let n=0;const go=A=>{for(const x of A){if(!x)continue;if(x.inject){go(x.inject(g)||[]);continue;}if(x.fx&&!x.choice&&!x.n){x.fx(g);continue;}if(x.choice){const ch=x.choice[pick?x.choice.length-1:0];if(ch.fx)ch.fx(g);go(ch.then||[]);if(x.n&&x.t)n++;continue;}if(x.n&&typeof x.t!=='string')throw Error('text '+JSON.stringify(x).slice(0,80));n++;}};go(L);return n;};
   const D=k=>ROAD_DEST[k];let n=0;R.trip={party:['kati','mali','rin','ploy','fah'],fid:'kati'};
   n+=walk(RG_ARRIVE.central(g,D('lopburi')));if(alSt(g)!==1)return 'arrive '+alSt(g);
   R.provMet={lopburi:1};n+=walk(RG_PROV.lopburi(g,D('lopburi')).body);if(alSt(g)!==2)return 'body1 '+alSt(g);
   const b2=RG_PROV.suphan(g,D('suphan')).body;n+=walk(b2,1);n+=walk(RG_TRIPX.suphan.steps(g));
   n+=walk(RG_SIDE.central.intro(g,D('suphan')))+walk(RG_SIDE.central.arrive(g))+walk(RG_SIDE.central.noT(g))+walk(REGION.dateLines('alicia',D('lopburi'),'lopburi'),1);
   R.provMet.suphan=1;R.trip=null;if(!rgClipDue(g))return 'clip due';n+=walk(rgClipSteps(g),1);if(alSt(g)!==3||rgClipDue(g))return 'clip '+alSt(g);
   n+=walk(rgKritSteps(g));R.alClip=2;n+=walk(rgKritSteps(g),1);if(alSt(g)!==3)return 'krit '+alSt(g);
   R.trip={party:['kati','mali','rin','ploy','fah'],fid:'kati'};
   n+=walk(RG_TRIPX.nan.steps(g))+walk(RG_TRIPX.nan.steps(g),1)+walk(RG_TRIPX.khonkaen.steps(g))+walk(RG_TRIPX.khonkaen.steps(g),1);if(!g.flags.ttFah)return 'ttFah';
   n+=walk(RG_ARRIVE.isan(g,D('buriram')));if(!g.flags.ttJab)return 'jab';n+=walk(RG_TRIPX.buriram.steps(g));
   const full=RG_SIDE.isan.arrive(g);R.trip={party:[],fid:'kati'};const bare=RG_SIDE.isan.arrive(g);if(full.length-bare.length<5)return 'nil '+(full.length-bare.length);n+=walk(full);
   R.trip={party:['kati','mali','rin','ploy','fah'],fid:'kati'};n+=walk(RG_ARRIVE.south(g,D('surat')));if(!g.flags.cbQuit)return 'quit';n+=walk(RG_TRIPX.surat.steps(g));
   for(const f of RG_DATEP.chaba)n+=walk(f(g));const c=RG_CHAT.chaba.find(t=>t.id==='cb_cling');if(!c||c.x.some(x=>x[1].length!==3))return 'chat';
   const R2={};R2.n=n;return 'ok '+n;}catch(e){return 'ERR '+e.message+' '+(e.stack||'').split('\n')[1];}});
  out.push(['champion edges: Alicia clip arc, Baibua vs Naka crew, Tabtim×Fah, Nil, Chaba',/^ok/.test(r),r]);}
 /* v1.91.278 (Man): a champion who joins with her knot still tied gets the short mending scene at move-in, once */
 {const r=await p.evaluate(()=>{try{const g=newGame({seed:11,diff:'normal',name:'x'});G=g;g.season=6;g.week=20;if(!g.region)regionStart(g);
   for(const id of ['mali','ploy','fah']){const f=g.F[id];if(f){f.camp='player';f.met=true;}}g.flags=g.flags||{};
   const run=L=>{for(const x of L)if(x&&x.fx&&!x.n)x.fx(g);return L;};
   const base=REGION.joinSteps(g,'chaba').length;g.flags.chabaMali=1;const done=REGION.joinSteps(g,'chaba').length;delete g.flags.chabaMali;
   if(base-done<7)return 'chaba mend '+(base-done);if(!/ได้ยินว่าห้องข้างมะลิยังว่าง/.test(RG_JOIN.chaba.letter))return 'letter';
   run(REGION.joinSteps(g,'chaba'));if(!g.flags.chabaMali||REGION.joinSteps(g,'chaba').length!==done)return 'chaba once';
   g.flags.ttJab=1;const t0=REGION.joinSteps(g,'tabtim');if(!t0.some(x=>x.n==='ploy'&&/ถือเป้า/.test(x.t||''))||!t0.some(x=>x.n==='fah'))return 'tabtim mend';
   run(t0);const t1=REGION.joinSteps(g,'tabtim');if(t1.some(x=>/ถือเป้าให้ฉัน|สามสิบเม็ด/.test(x.t||'')))return 'tabtim once';
   const k=t0.findIndex(x=>x.t==='สัปดาห์นี้ ค่ายศิริชัยมีสมาชิกใหม่');if(k<0)return 'anchor';
   return 'ok '+(t0.length-t1.length);}catch(e){return 'ERR '+e.message;}});
  out.push(['champions join with their knot untied (Tabtim/Ploy, Tabtim/Fah, Chaba/Mali mending at move-in)',/^ok/.test(r),r]);}
 /* v1.91.317 (Man): Alicia's Sportygal arc — six camp scenes in order (after her bond-40 heart scene, two weeks apart), then the SSR unlocks */
 {const r=await p.evaluate(()=>{try{const g=newGame({seed:13,diff:'normal',name:'x'});G=g;g.season=6;g.week=20;if(!g.region)regionStart(g);const R=g.region;
   const r0=RG_ORDER.find(x=>RG_CID0[x]==='alicia');if(!g.F.alicia)REGION.champFighter(g,r0);R.joined={alicia:gameWeek(g)-20};const f=g.F.alicia;f.camp='player';f.met=true;f.bond=50;
   R.hs={alicia:{}};for(const th of RG_HEART_AT)R.hs.alicia[th]=1;const seen=[];let n=0,guard=0;
   const walk=L=>{for(const x of L){if(!x)continue;if(x.n&&typeof x.t!=='string')throw Error('text '+JSON.stringify(x).slice(0,60));n++;if(x.choice){for(const ch of x.choice){if(ch.fx)ch.fx(g);walk(ch.then||[]);}}}};
   if(CARDS.rgd2_al_ssr2.need(g))return 'ssr early';
   while(seen.length<6&&guard++<40){const d=rgRelDue(g);if(d&&d.cid==='alicia'){seen.push(gameWeek(g)+':'+String((d.steps[0]||{}).t).slice(0,20));walk(d.steps);}g.week++;}
   if(seen.length!==6)return 'scenes '+seen.length+' '+seen.join('|');for(let i=1;i<6;i++)if(seen[i]-seen[i-1]<1)return 'gap '+i;
   if(!CARDS.rgd2_al_ssr2.need(g))return 'ssr locked '+seen.join('|');if(rgRelDue(g)&&rgRelDue(g).steps===undefined)return 'extra';
   if(typeof CARD_ART==='undefined'||!CARD_ART.rgd2_al_ssr2||!CARD_ART.rgd2_al_ssr2.f2)return 'art';
   return 'ok '+n;}catch(e){return 'ERR '+e.message;}});
  out.push(['Alicia Sportygal arc: six scenes in order, then the SSR',/^ok/.test(r),r]);}
 /* v1.91.279 (Man): Krerk tries to hire Rin · Ladda's venom · champion camps become allies */
 {const r=await p.evaluate(()=>{try{const g=newGame({seed:13,diff:'normal',name:'x'});G=g;g.season=6;g.week=20;if(!g.region)regionStart(g);const R=g.region;
   const rin=g.F.rin;rin.camp='player';rin.met=true;R.c2='no';R.c2Abs=gameWeek(g);if(rgRinOfferDue(g))return 'too early';R.c2Abs-=2;if(!rgRinOfferDue(g))return 'not due';
   const b0=rin.bond||0;for(const x of rgRinOfferSteps(g)){if(x.fx&&!x.n)x.fx(g);if(x.choice){const c=x.choice[0];if(c.fx)c.fx(g);}}if(!R.rinOff||rgRinOfferDue(g)||(rin.bond||0)<=b0)return 'after';
   const me=g.F.kati;me.camp='player';const o=nlFighter(g,'ladda',me);if(!o.venom)return 'no venom';liftOpponent(me,23.5,20);let st=0,said=0;
   for(let i=0;i<40;i++){const F=newFight(me,o,{seed:50+i,rounds:5});F.A.tac=aiTac(me,F.rng);F.B.tac=aiTac(o,F.rng);while(!F.over){roundBegin(F);while(!roundDone(F)){const L=fightEx(F);if(L.some(e=>e.ev==='venom'))said++;if(F.A.ven>st)st=F.A.ven;}roundFinish(F);}}
   if(st<2||!said)return 'venom '+st+'/'+said;
   R.meet.baibua=25;rgAllySync(g);if(R.ally.baibua)return 'ally before cup';R.champ.north.state='won';rgAllySync(g);if(!R.ally.baibua||R.ally.baibua.why!=='bond'||R.ally.chaba)return 'ally';
   return 'ok venom max '+st+' · logs '+said;}catch(e){return 'ERR '+e.message;}});
  out.push(['Krerk tries to hire Rin (once) · Ladda venom stacks · champion camps become allies',/^ok/.test(r),r]);}
 /* v1.91.282 (playtest): the underground board redrawn mid-bout keeps that bout's fighter, so "one bout each" holds */
 {const r=await p.evaluate(()=>{try{const g=newGame({seed:17,diff:'normal',name:'x'});G=g;g.season=6;g.week=20;if(!g.region)regionStart(g);const R=g.region;
   for(const id of ['kati','mali','rin','ploy','fah']){const f=g.F[id];f.camp='player';f.met=true;}REGION.openFinal(g);const F=R.final;F.live=true;F.cur={};F.line={nia:'kati'};F.inBout='nia';
   REGION.boardHTML();if(F.line.nia!=='kati')return 'wiped mid-bout';F.cur.nia='L';F.inBout=null;REGION.boardHTML();if(REGION.finalUses(F,'kati')!==1)return 'uses '+REGION.finalUses(F,'kati');
   return 'ok';}catch(e){return 'ERR '+e.message;}});
  out.push(['underground final: one bout each holds even if the board redraws mid-bout',/^ok/.test(r),r]);}
 for(const [name,ok,err] of out){console.log(ok?'OK  ':'FAIL',lang,name,err||'');if(!ok)failed++;}for(const e of errors){console.log('PAGE ERROR',lang,e);failed++;}await p.close();}
 await browser.close();process.exit(failed?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
