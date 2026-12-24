// v1.91.533: province champions' lines, the four folk bouts and the new chats, in Thai and English. usage: node tools/folk-test.js
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});let bad=0;
for(const L of ['th','en']){const p=await b.newPage({viewport:{width:390,height:760}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route(u=>!/127\.0\.0\.1/.test(u.href),r=>r.abort());
await p.goto('http://127.0.0.1:8766/index.html#lang='+L+'&regiondev');await p.waitForTimeout(3000);await p.evaluate(()=>MTM_JS((window.LANG==='en'?'region-en.js':'region.js')+'?v='+MTM_BUILD));await p.waitForFunction(()=>typeof RF_GAME!=='undefined');
const r=await p.evaluate(L=>{const out=[];let ok=0;const T=(n,c,m)=>{if(c)ok++;else out.push('FAIL '+n+' '+(m||''));};const clean=t=>typeof t==='string'&&t.trim()&&!/undefined|NaN|\[object/.test(t)&&(L!=='en'||!/[ก-๙]/.test(t));
 G=newGame({seed:5});fixSave(G);G.season=5;G.week=10;for(const id of ['kati','mali','rin','ploy','fah']){G.F[id].camp='player';}regionStart(G);const P=RG_ORDER.flatMap(r=>RG[r].prov);
 T('16 champions',P.length===16&&P.every(d=>RF_CH[d]),P.filter(d=>!RF_CH[d]).join());
 for(const d of P)for(const k of ['e','r','w','l','aw','al']){const S=RF_CH[d][k];T(d+'.'+k,S&&S.length&&S.every(clean),JSON.stringify(S));if(/e|r|aw|al/.test(k)&&k!=='w'&&k!=='l')T(d+'.'+k+' steps',rfL(G,d,S).every(s=>clean(s.t)&&s.t[0]!=='@'&&(s.n!=='npc'||clean(s.who))));}
 for(const r of RG_ORDER){const X=RF_FOLK[r];T(r+' text',[X.name,X.tip,X.prize,...X.hit,...X.miss].every(clean));T(r+' scenes',[...rfT(X.ask),...rfT(X.arr)].every(s=>clean(s.t)&&!/^[a-z]+:[a-z]+:/.test(s.t)&&(s.n==='nar'||s.n===X.cid)),JSON.stringify(rfT(X.ask)));for(const id of ['kati','mali','rin','ploy','fah'])T(r+' '+id,clean(X.win[id])&&clean(X.lose[id]));
  T(r+' first night',(()=>{G.region.belts[r]={a:1,b:1};const q=rfDue(G,{dest:RG[r].prov[0],abs:5});G.region.belts[r]={};return !!q&&!rfDue(G,{dest:RG[r].prov[0],abs:5});})());
  T(r+' bg',!!X.bg);}
 let n=0;for(const c in RF_CHATS)for(const a of RF_CHATS[c]){const t=CHAT[c].find(x=>x.id===a[0]);T(a[0],!!t&&t.x.length===2);for(const q of a.slice(1)){n++;T(a[0]+' q',clean(q[0])&&q.length===4&&q.slice(1).every(z=>clean(z[0])&&[0,1,2].includes(z[1])&&clean(z[2])),JSON.stringify(q));}}
 T('trial intro',trialIntro().every(s=>clean(s.t)));T('trial on title',twItems(null).some(x=>x.k==='trial'&&clean(x.t)&&clean(x.s)));
 return {ok,out,n};},L);
bad+=r.out.length+errs.length;console.log(L,'ok',r.ok,'chat turns',r.n,r.out.slice(0,12).join('\n'),errs.slice(0,3));await p.close();}
console.log(bad?'BAD '+bad:'ALL OK');await b.close();})();
