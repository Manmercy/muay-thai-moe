const {boot,film}=require('./rig.js');const only=(process.argv[2]||'').split(',').filter(Boolean);const want=n=>only.length?only.includes(n):!/songkhla$|lopburi|nakhonsi|uttaradit|st_alicia|st_chaba/.test(n)||n==='ent_songkhla';
(async()=>{const R=await boot({clock:true});const {p,errs,tick}=R;
await p.evaluate(()=>{const s=document.createElement('style');s.textContent='.vskip{display:none!important}@keyframes rpl{0%{transform:scale(.3);opacity:1}100%{transform:scale(1.6);opacity:0}}.rpl{position:fixed;z-index:9999;width:70px;height:70px;margin:-35px 0 0 -35px;border:6px solid #ffd34d;border-radius:50%;pointer-events:none;animation:rpl .5s ease-out forwards}#cur{position:fixed;z-index:9998;width:0;height:0;pointer-events:none}';document.head.appendChild(s);
 window.__tap=(sel)=>{const e=typeof sel==='string'?document.querySelector(sel):sel;if(!e)return console.log('no',sel);const r=e.getBoundingClientRect(),d=document.createElement('i');d.className='rpl';d.style.left=r.left+r.width/2+'px';d.style.top=r.top+r.height/2+'px';document.body.appendChild(d);};
 window.__clr=()=>{document.querySelectorAll('.mgame,.rpl').forEach(e=>e.remove());ROAD.st=null;RG_SING.st=null;RG_SAIL.st=null;RG_RKT.st=null;RF_GAME.st=null;UI.scene=null;UI.modal=null;if(UI.fight)clearTimeout(UI.fight.timer);UI.fight=null;UI.montage=null;};
 G.region.trip=null;G.arcSeen=99;STORY_ARCS.forEach(A=>{G.arcEnd=G.arcEnd||{};G.arcEnd[A.n]=1;});G.flags=G.flags||{};G.flags.waiSeen=true;});
const warm=async L=>{await p.evaluate(L=>Promise.all(L.map(u=>new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src='a/'+u;}))),L);await new Promise(r=>setTimeout(r,300));};
const settle=async ms=>{await new Promise(r=>setTimeout(r,500));await tick(ms||300);await new Promise(r=>setTimeout(r,300));};
const clr=()=>p.evaluate(()=>__clr());
const J=async(n,setup,secs,ev,o={})=>{if(!want(n))return;try{await clr();await p.evaluate(setup);await settle(o.settle);await film(R,n,secs,ev,o);}catch(e){console.log('FAIL',n,e.message.slice(0,400));}};
/* 1 — plan the trip */
await J('tab',()=>{G.region.belts={north:{nan:1,lampang:1,chiangrai:1,uttaradit:1},isan:{udon:1,khonkaen:1,ubon:1},central:{lopburi:1,suphan:1},south:{}};G.region.cups=['north'];UI.tab='fights';UI.fsub='region';render();UI.modal=null;render();scrollTo(0,0);},3,[[.9,()=>{const b=[...document.querySelectorAll('button')].find(x=>/ออกเดินทาง/.test(x.textContent)&&x.offsetParent);window.__b=b;__tap(b);}],[1.1,()=>{__b.click();}],[1.8,()=>{const b=[...document.querySelectorAll('button')].find(x=>/สงขลา/.test(x.textContent)&&x.offsetParent);window.__b=b;b&&__tap(b);}],[2.0,()=>{__b&&__b.click();}]]);await p.evaluate(()=>{G.region.belts={};G.region.cups=[];});
/* 2 — the drive */
for(const [n,d,car,tm] of [['road_n','lampang','bluevan','day'],['road_s','songkhla','pinkvan','dusk'],['road_i','ubon','minibus','day']])
 await J(n,new Function(`ROAD.open('${d}',{paid:true,plan:roadPlan(G,'${d}','${car}',9),onArrive(){}});ROAD.st.car='${car}';ROAD.drive(roadPlan(G,'${d}','${car}',9),'${tm}',false);ROAD.next();ROAD.next();`),2.4,[],{settle:900});
/* 3 — scenes */
const vn=async(n,js,secs,ev,imgs)=>{if(!want(n))return;if(imgs)await warm(imgs);await J(n,new Function(js),secs,ev||[],{settle:900});};
const nx=()=>{sceneNext();};
await vn('vn_lampang',`const D=ROAD_DEST.lampang;const S=RG_PROV.lampang(G,D);playScene(S.meet.concat(S.body).slice(0,2),()=>{},{bg:RG_RBG[D.r],look:'casual'});`,3,[[.7,nx]]);
await vn('vn_songkhla',`const D=ROAD_DEST.songkhla;const S=RG_PROV.songkhla(G,D);playScene(S.meet.concat(S.body).slice(0,2),()=>{},{bg:RG_RBG[D.r],look:'casual'});`,3,[[.7,nx]]);
await vn('vn_khonkaen',`const D=ROAD_DEST.khonkaen;const S=RG_PROV.khonkaen(G,D);playScene(S.meet.concat(S.body).slice(0,2),()=>{},{bg:RG_RBG[D.r],look:'casual'});`,3,[[.7,nx]]);
await vn('st_rope',`G.region.trip={dest:'chiangrai',abs:9,party:['kati','mali','rin','ploy','fah']};const st=RW_TRIP.w1.s(G,ROAD_DEST.chiangrai,h=>true);playScene(st.slice(1,3),()=>{},{bg:'temple_dusk',look:'casual'});`,3.4,[[1.2,nx]]);
await vn('st_fah',`G.region.trip={dest:'chiangrai',abs:9,party:['kati','mali','rin','ploy','fah']};const st=RW_TRIP.w1.s(G,ROAD_DEST.chiangrai,h=>true);playScene(st.slice(7,11),()=>{},{bg:'temple_dusk',look:'casual'});`,3.4,[[.6,nx],[1.2,nx],[1.7,nx]]);
await vn('st_gala',`const st=rgGala(G);playScene([st[27],st[28]],()=>{},{bg:'gala',look:'casual'});`,3,[[1.3,nx]]);
await vn('st_alicia',`const D=ROAD_DEST.lopburi;const S=RG_PROV.lopburi(G,D);const L=S.meet.concat(S.body);playScene([{...L[0],bg:'lopburi_monkeys'},L[1],L[7]],()=>{},{bg:'lopburi_monkeys',look:'casual'});sceneNext();`,3,[[1.2,nx]]);
await vn('st_chaba',`const D=ROAD_DEST.songkhla;const S=RG_PROV.songkhla(G,D);const L=S.meet.concat(S.body);playScene([L[0],L[6],L[7]],()=>{},{bg:RG_RBG[D.r],look:'casual'});sceneNext();`,3,[[1.2,nx]]);
/* 4 — province champions walk in */
for(const [d,a,b] of [['songkhla',0,2],['phetchaburi',1,3],['buriram',1,3],['lopburi',1,3],['nakhonsi',0,2],['uttaradit',0,2]])
 await vn('ent_'+d,`const L=rfL(G,'${d}',RF_CH['${d}'].e).slice(${a},${b});playScene(L,()=>{},{bg:'rgring_${d}',look:'fight',fig:{sheet:'rgp_${d}_sheet.webp'}});`,2.6,[[.9,nx]],['rgp_'+d+'_sheet.webp','bg_ring_'+d+'.webp']);
/* 5 — the four champions in the ring */
for(const [r,c,me,ring] of [['north','baibua','kati','lampang'],['isan','tabtim','ploy','udon'],['central','alicia','rin','lopburi'],['south','chaba','mali','songkhla']]){
 const n='fight_'+c;if(!want(n))continue;await warm([c+'_sheet.png',c+'_special.png',me+'_sheet.webp',me+'_special.webp','bg_ring_'+ring+'.webp']);
 await J(n,new Function(`const f=REGION.champFighter(G,'${r}',G.F['${me}']);SETTINGS.quick=false;UI.speed=1;const b={id:'z${c}',a:'${me}',b:'${c}',week:G.week,tier:'region',rounds:3,win:0,lose:0,waiDone:true,region:{r:'${r}',dest:'${ring}'},bg:'bg_ring_${ring}.webp'};openFight2(b,()=>{});ACT.fstart();`),4.6,[
  [0,()=>{if(!FS.__p){FS.__p=1;const o=FS.special;FS.special=function(...a){const r=o.apply(this,a);this.banner=null;return r;};}clearTimeout(UI.fight.timer);}],
  [.1,()=>{const now=performance.now(),mv=spList(FS.B.f).find(m=>m.img&&!m.dodge&&!m.td&&!m.awaken&&!m.ph);FS.play({ev:'hit',w:mv.w||'kick',crit:true,side:'B'},now);FS.special({side:'B',mv,name:''},1,now);}],
  [1.7,()=>{const now=performance.now();FS.play({ev:'hit',w:'kick',side:'A'},now);}],
  [2.4,()=>{const now=performance.now(),mv=spList(FS.A.f).find(m=>m.img&&!m.dodge&&!m.td&&!m.awaken&&!m.ph);FS.play({ev:'counter',w:mv.w||'elbow',crit:true,side:'A'},now);FS.special({side:'A',mv,name:''},1,now);}]],{settle:4200});}
/* 6 — folk boxing */
const folk=(r,id)=>J('folk_'+r,new Function(`RF_GAME.open('${r}','${id}',()=>{});`),3.4,[[.15,()=>{__tap('[data-rf=go]');}],[.3,()=>{RF_GAME.turn();}],...[...Array(60)].map((_,i)=>[.55+i/30,()=>{const S=RF_GAME.st;if(!S||S.phase!=='play'||window.__h===S.n+S.r)return;const w=RF_GAME.zw(S.n);if(S.m>S.z+w*.3&&S.m<S.z+w*.7){window.__h=S.n+S.r;__tap('[data-hit]');RF_GAME.hit();}}])]);
if(['north','isan','central','south'].some(r=>want('folk_'+r)))await warm(['bg_fair.webp','bg_fair_fest.webp','bg_night_isan.webp','bg_pier_south.webp','rgp_uttaradit_sheet.webp','rgp_ubon_sheet.webp','rgp_chanthaburi_sheet.webp','rgp_songkhla_sheet.webp']);
await folk('north','kati');await folk('isan','ploy');await folk('central','mali');await folk('south','fah');
/* 7 — region mini-games */
await J('g_sing',()=>{RG_SING.open(()=>{});RG_SING.start();},3,[...Array(85)].map((_,i)=>[i/30,()=>{const S=RG_SING.st;if(!S||S.phase!=='play')return;const now=(performance.now()-S.t0)/1000;for(const n of S.notes)if(!n.done&&Math.abs(n.t-now)<.04){__tap('#sg'+n.l);RG_SING.tap(n.l);}}]),{settle:2600});
await J('g_sail',()=>{RG_SAIL.open(()=>{});RG_SAIL.start();},3,[...Array(85)].map((_,i)=>[i/30,()=>{const S=RG_SAIL.st;if(S)S.dir=Math.sin(performance.now()/420)>0?1:-1;}]),{settle:1500});
await J('g_rkt',()=>{RG_RKT.open(()=>{});RG_RKT.aim();},3.4,[...Array(90)].map((_,i)=>[.25+i/30,()=>{const S=RG_RKT.st;if(!S)return;if(S.phase==='aim'&&Math.abs(S.ang)<4){__tap('[data-rk=lock]');RG_RKT.lock();}else if(S.phase==='pow'&&S.pow>80&&S.pow<92){__tap('[data-rk=lock]');RG_RKT.lock();}}]),{settle:200});
console.log('ERR',errs.slice(0,6));await R.b.close();})();
