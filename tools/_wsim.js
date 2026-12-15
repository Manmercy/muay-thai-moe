const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8766/index.html#lang=th');await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{G=newGame({seed:9,diff:'normal',name:'x'});const out={};
 const pool=Object.values(G.F).filter(f=>f.camp!=="player"&&!f.canon&&f.a).slice(0,40);
 const sc=(o,t)=>{const c=JSON.parse(JSON.stringify(o));const m=ovr(t.a)/Math.max(1,ovr(c.a));for(const k in c.a)c.a[k]=Math.min(20,c.a[k]*m);c.lvl=t.lvl;c.camp="npc";return c;};
 for(const id of ['kati','mali','rin','ploy','fah']){const f=G.F[id];f.camp='player';f.lvl=8;for(const k in f.a)f.a[k]=Math.min(20,f.a[k]+3);
  let S={n:0,win:0,ko:0,cut:0,land:0,crit:0,ctr:0,ctrC:0,big:0};
  for(let s=0;s<500;s++){const o=sc(pool[s%pool.length],f);o.id='o'+s;const F=newFight(f,o,{seed:900+s,rounds:5,tier:'local'});F.A.tac=aiTac(f,F.rng);F.B.tac=aiTac(o,F.rng);let g=0;const L=[];
   while(!F.over&&g<30){g++;fightRound(F);L.push(...(F.rlog||[]));}
   S.n++;const R=F.result||{};if(R.win==='A'){S.win++;if(/KO/.test(R.type||''))S.ko++;if(/แพทย์/.test(R.type||''))S.cut++;}
   for(const x of L){if(x.s!=='A')continue;if(x.ev==='hit'){S.land++;if(x.crit)S.crit++;if(x.combo>=3)S.cmb=(S.cmb||0)+1;}if(x.ev==='counter'){S.ctr++;if(x.crit)S.ctrC++;}if(x.k==='big')S.big++;}}
  const n=S.n;out[id]={win:Math.round(S.win/n*100),ko:Math.round(S.ko/n*100),cut:+(S.cut/n*100).toFixed(1),crit:+(S.crit/S.land*100).toFixed(1),ctr:+(S.ctr/n).toFixed(1),ctrCrit:+(S.ctrC/n).toFixed(2),big:+(S.big/n).toFixed(1),combo3:+((S.cmb||0)/n).toFixed(1)};}
 return out;});
for(const k in r)console.log(k,JSON.stringify(r[k]));console.log(errs.slice(0,2));await b.close();})();
