/* v1.91.457 (Man: "camp happenings like Stardew Valley — a card that pops up, not a conversation every time"):
   small camp incidents are one card each — a picture icon, a title, a line or two, what it did — tap once and go on.
   Some offer two buttons. Story scenes that already exist stay as they are; these only add light, wordless moments.
   New saves start them from week 4 (after the first lessons); about one every six or seven weeks. */
const POP_EV=[
 {id:"leak",ic:"🌧",t:"Gym roof leak",d:"Last night's rain leaked into the middle of the gym. The floor is slick all morning.",ch:[["Fix it now ฿3,000",G=>{G.cash-=3000;return "The roof is sound again. The camp paid ฿3,000";}],["Put out buckets",G=>{for(const f of roster(G))f.fatigue=Math.min(100,f.fatigue+4);return "Training around buckets: everyone fatigue +4";}]]},
 {id:"fan",ic:"💨",t:"Gym fan broke",d:"The big fan stops mid-afternoon. The gym turns into an oven.",ch:[["Buy a new one ฿1,500",G=>{G.cash-=1500;return "Cool air again. The camp paid ฿1,500";}],["Tough it out",G=>{for(const f of roster(G))f.morale=Math.max(0,f.morale-3);return "The whole camp grumbles in the heat: morale −3";}]]},
 {id:"mango",ic:"🎁",t:"Fruit from the neighbours",d:"Grandma next door leaves a basket of mangoes at the gate. \"For the kids, they work so hard.\"",fx:G=>{for(const f of roster(G))f.morale=Math.min(100,f.morale+3);return "Everyone's morale +3";}},
 {id:"rooster",ic:"🏃",t:"Runaway rooster",d:"The neighbour's prize rooster tears around the yard. Catching it wears out the whole camp.",fx:G=>{const R=roster(G),f=R[Math.floor(Math.random()*R.length)];if(!f)return "";f.a.foot=Math.min(stCap(f),f.a.foot+.1);return `${f.name} caught it: footwork +0.1`;}},
 {id:"dog",ic:"🐾",t:"Temple dog wants food",d:"A brown temple dog has been sitting at the gate since morning, tail wagging nonstop.",ch:[["Feed it ฿200",G=>{G.cash-=200;G.rep=Math.round((G.rep+.1)*100)/100;return "The neighbours notice: reputation +0.1";}],["Shoo it gently",G=>"It trots slowly back to the temple."]]},
 {id:"friend",ic:"🏫",t:"A student brings a friend",d:"A Saturday-class kid brings a friend for a trial lesson.",fx:G=>{G.cash+=500;return "Trial class fee +฿500";}},
 {id:"rain",ic:"🌧",t:"Rain all day",d:"The outdoor yard is flooded, so today is light work indoors.",fx:G=>{for(const f of roster(G))f.fatigue=Math.max(0,f.fatigue-3);return "A built-in rest: everyone fatigue −3";}},
 {id:"icecream",ic:"🛒",t:"Shaved-ice cart outside",d:"The shaved-ice cart rings its bell outside. Every head turns at once.",ch:[["Treat everyone ฿300",G=>{G.cash-=300;for(const f of roster(G))f.morale=Math.min(100,f.morale+4);return "Everyone morale +4";}],["Another day",G=>"The cart rolls slowly past."]]},
 {id:"bags",ic:"🥊",t:"Donated heavy bags",d:"A camp in town got new bags and dropped off three old ones.",fx:G=>{for(const f of roster(G))f.morale=Math.min(100,f.morale+2);return "A bag for everyone: morale +2";}},
 {id:"brownout",ic:"💡",t:"Half-day brownout",d:"The gym is dim, so Kru Daeng switches everyone to shadowboxing.",fx:G=>{for(const f of roster(G))f.a.iq=Math.min(stCap(f),f.a.iq+.05);return "Shadowboxing all afternoon: everyone Ring IQ +0.05";}},
];
function popOn(G){return !!(G&&!G.casual&&(!G.lean||gameWeek(G)>=(G.lean.v>=2?8:4)));}
/* weekly roll (called from the week's training phase): about 15% a week, never two weeks running, never the same card twice in a row */
function popWeek(G,rng){if(!popOn(G))return;G.popWk=G.popWk||0;const now=gameWeek(G);if(now-G.popWk<3)return;if((rng?rng():Math.random())>.15)return;
  const pool=POP_EV.filter(e=>e.id!==G.popLast);const e=pool[Math.floor((rng?rng():Math.random())*pool.length)];if(!e)return;
  G.popWk=now;G.popLast=e.id;const q={id:e.id};if(!e.ch&&e.fx){try{q.res=e.fx(G)||"";}catch(x){q.res="";}}(G.pops=G.pops||[]).push(q);}
const POP_DYN={}; /* v1.91.461: cards built at show time by other files (Alicia's concert weeks) */
function popCur(G){const q=G&&G.pops;if(!q||!q.length)return null;if(q[0].k&&POP_DYN[q[0].k])return POP_DYN[q[0].k](G,q[0]);if(q[0].sp)return typeof sparPopEv==="function"?sparPopEv(G,q[0]):null; /* v1.91.459 sparring level-up */return POP_EV.find(e=>e.id===q[0].id)||null;}
function popHTML(){const e=popCur(G),q=G.pops[0];if(!e){G.pops.shift();return "";}if(e.res&&!q.res)q.res=e.res;
  return `<div class="popc">${e.faces?`<div class="popfaces">${e.faces.map(f=>faceImg(f)).join("")}</div>`:`<div class="popic">${e.ic}</div>`}<h2>${esc(e.t)}</h2><p>${esc(e.d)}</p>
   ${q.res?`<p class="popres">${esc(q.res)}</p><div class="popbtns"><button class="btn primary" data-act="popok">OK</button></div>`
   :e.ch?`<div class="popbtns">${e.ch.map((c,i)=>`<button class="btn ${i?"":"primary"}" data-act="popch" data-v="${i}">${esc(c[0])}</button>`).join("")}</div>`
   :`<div class="popbtns"><button class="btn primary" data-act="popok">OK</button></div>`}</div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  popch:d=>{const e=popCur(G),q=G.pops[0];if(!e||!e.ch||q.res)return;const c=e.ch[+d.v];if(!c)return;q.res=c[1](G)||"";AU.sfx&&AU.sfx("ui");save();render();},
  popok:()=>{if(G.pops)G.pops.shift();UI.modal=null;save();render();}});
