// v1.91.596: camp fame — a step above needs its part of the story, an older save keeps what it had, and the steps reach purse, students, shop, travel, branches and sponsors
//   python3 -m http.server 8766 &  node tools/rep-test.js
const {chromium}=require('playwright');let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:bad++;if(!c)console.log('FAIL',n,JSON.stringify(x));};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});for(const L of ['th','en','ja','zh']){const p=await b.newPage({viewport:{width:390,height:663}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(u=>!/127\.0\.0\.1/.test(u.href),r=>r.abort());await p.goto('http://127.0.0.1:8766/index.html#regiondev&lang='+L);await p.waitForTimeout(2000);await p.evaluate(()=>MTM_JS('region.js?v='+MTM_BUILD));await p.waitForFunction(()=>typeof REGION!=='undefined'&&typeof brMainRep==='function',null,{timeout:20000});
 const r=await p.evaluate(()=>{const o={},R1=x=>Math.round(x*10)/10;const mk=()=>{G=newGame({seed:5});G=fixSave(G)||G;G.unlocked=true;return G;};
  const up=(g,n)=>{g.rep+=n;repClamp(g);repTierCheck(g);return R1(g.rep);};const A=STORY_ARCS,keep=A.map(a=>[a.open,a.done]);const at=n=>A.forEach((a,i)=>{if(a.soon)return;a.open=()=>i<n;a.done=()=>i<n-1;});
  mk();o.new=[G.repT,R1(repCap(G))];at(1);o.a1=up(G,200);o.a1T=G.repT;o.home1=homeRepHTML().replace(/<[^>]*>/g,'');
  o.bank=G.repBank;at(2);o.paid=up(G,0);G.rep=59.9;o.a2=up(G,200);o.sp2=G.sponsorWk;at(3);o.a3=up(G,200);o.sp3=G.sponsorWk;const p80=repPurse(G),s80=repStu(G);
  at(4);regionStart(G);o.a4=up(G,200);o.a4T=G.repT;const road0=roadPlan(G,'nan',null,gameWeek(G)),br0=brMainRep(G),mb0=merchBoost(G);
  G.region.cups=['north'];o.cup=up(G,200);o.cupT=G.repT;o.offer=(spbOffers(G),SPB.hotel.t);const road1=roadPlan(G,'nan',null,gameWeek(G));o.road=[road0.fame,road1.fame>0&&road1.total<road0.total];o.purse=R1((repPurse(G)-p80)*100);o.stu=R1(repStu(G)-s80);o.shop=R1(merchBoost(G)/mb0);o.br=[br0,brMainRep(G)];
  o.lodge=roadPlan(G,'songkhla',null,gameWeek(G)).lodge>0;spbState(G).deals=[{k:'hotel',abs:gameWeek(G)}];o.free=roadPlan(G,'songkhla',null,gameWeek(G)).lodge;
  A[3].done=()=>true;G.spb={season:G.season,deals:[],offers:['tv']};o.end=up(G,200);o.endT=G.repT;o.clinic=G.spb.offers.includes('clinic');o.homeE=homeRepHTML().replace(/<[^>]*>/g,'');
  o.floor=repFloor(G);G.rep=120;o.name=repTier(G).min;
  /* an older save: fame 118.9 in year two, no cup */ at(2);mk();delete G.repT;G.rep=118.9;G.repBest=118.9;G=fixSave(G)||G;o.old=[G.repT,G.sponsorWk,up(G,5),repTier(G).min];for(let i=0;i<30;i++){G.rep=repFloor(G)+(G.rep-repFloor(G))*.96;up(G,.2);}o.oldLater=[R1(G.rep),G.repT,G.repOver==null];
  /* the quick mode keeps its old five steps */mk();G.casual=1;G.rep=130;repTierCheck(G);o.cas=[G.rep,G.repT,repNext(G)];
  o.goal=(()=>{at(1);mk();G.rep=55;repTierCheck(G);G.sgoal={season:G.season||1,k:'brand',lv:{},bl:{},rep:55,done:0};const a=sgProgress(G);return [a.goal,a.ok];})();
  A.forEach((a,i)=>{a.open=keep[i][0];a.done=keep[i][1];});return o;});
 const e=(n,v)=>T(L+' '+n,JSON.stringify(r[n])===JSON.stringify(v),r[n]);
 e('new',[0,59.9]);e('a1',59.9);e('a1T',2);e('bank',15);e('paid',74.9);e('a2',79.9);e('sp2',2500);e('a3',109.9);e('sp3',4000);e('a4',109.9);e('a4T',4);e('cup',139.9);e('cupT',5);e('road',[0,true]);e('purse',4);e('shop',1.1);e('free',0);e('lodge',true);e('br',[100,120]);e('end',169.9);e('endT',6);e('clinic',true);e('floor',140);e('name',110);e('cas',[130,4,null]);e('goal',[5,false]);
 T(L+' old save keeps its fame',r.old[0]===4&&r.old[1]===4000&&r.old[2]===118.9&&r.old[3]===80,r.old);T(L+' and it wears off',r.oldLater[0]<110&&r.oldLater[0]>=80&&r.oldLater[1]===4,r.oldLater);T(L+' home says what it waits for',/Arc/.test(r.home1)&&/Arc 5/.test(r.homeE),[r.home1,r.homeE]);T(L+' no page errors',!errs.length,errs.slice(0,3));
 if(L==='th'||L==='ja')console.log(L,r.home1,'|',r.homeE,'| stu',r.stu);await p.close();}
 console.log(`OK ${ok} FAIL ${bad}`);await b.close();process.exit(bad?1:0);})();
