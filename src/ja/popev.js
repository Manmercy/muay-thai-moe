/* v1.91.457 (Man: "camp happenings like Stardew Valley — a card that pops up, not a conversation every time"):
   small camp incidents are one card each — a picture icon, a title, a line or two, what it did — tap once and go on.
   Some offer two buttons. Story scenes that already exist stay as they are; these only add light, wordless moments.
   New saves start them from week 4 (after the first lessons); about one every six or seven weeks. */
const POP_EV=[
 {id:"leak",ic:"🌧",t:"練習場の雨漏り",d:"昨夜の雨が練習場の真ん中に漏れて、朝じゅう床が滑る",ch:[["すぐ直す ฿3,000",G=>{G.cash-=3000;return "屋根はしっかり直った。ジムの出費 ฿3,000";}],["とりあえずバケツを置く",G=>{for(const f of roster(G))f.fatigue=Math.min(100,f.fatigue+4);return "バケツをよけながら練習。全員の疲労 +4";}]]},
 {id:"fan",ic:"💨",t:"練習場の扇風機が故障",d:"午後の練習中に大きな扇風機が止まった。部屋はオーブンのような暑さ",ch:[["新しいのを買う ฿1,500",G=>{G.cash-=1500;return "涼しい風が戻ってきた。ジムの出費 ฿1,500";}],["がまんする",G=>{for(const f of roster(G))f.morale=Math.max(0,f.morale-3);return "暑くてジムじゅうが不満たらたら。士気 −3";}]]},
 {id:"mango",ic:"🎁",t:"近所の人が果物を持ってきた",d:"隣のおばあさんがマンゴーのかごをジムの前に置いていった。「子どもたちに。練習で疲れてるだろうから」",fx:G=>{for(const f of roster(G))f.morale=Math.min(100,f.morale+3);return "全員の士気 +3";}},
 {id:"rooster",ic:"🏃",t:"隣の家の闘鶏がジムに逃げこんだ",d:"隣のおじさんの自慢の闘鶏が広場を走り回り、捕まえるころにはジムじゅうへとへと",fx:G=>{const R=roster(G),f=R[Math.floor(Math.random()*R.length)];if(!f)return "";f.a.foot=Math.min(stCap(f),f.a.foot+.1);return `${f.name}捕まえた。フットワーク +0.1`;}},
 {id:"dog",ic:"🐾",t:"お寺の犬がご飯をねだりに来た",d:"茶色いお寺の犬が朝からジムの門の前で待っている。しっぽが止まらない",ch:[["ご飯をあげる ฿200",G=>{G.cash-=200;G.rep=Math.round((G.rep+.1)*100)/100;return "近所の人が見てほめてくれた。名声 +0.1";}],["そっと追い払う",G=>"犬はゆっくりお寺へ帰っていった"]]},
 {id:"friend",ic:"🏫",t:"練習生が友達を体験に連れてきた",d:"土曜クラスの子が友達を1回体験に誘ってきた",fx:G=>{G.cash+=500;return "体験料 +฿500";}},
 {id:"rain",ic:"🌧",t:"一日じゅう雨",d:"屋外の練習場が水たまりに。今日は室内で軽めの練習",fx:G=>{for(const f of roster(G))f.fatigue=Math.max(0,f.fatigue-3);return "ちょうどいい休養になった。全員の疲労 −3";}},
 {id:"icecream",ic:"🛒",t:"かき氷屋台がジムの前に",d:"かき氷屋台の鈴がジムの前で鳴り、みんな一斉に振り向いた",ch:[["みんなにおごる ฿300",G=>{G.cash-=300;for(const f of roster(G))f.morale=Math.min(100,f.morale+4);return "全員の士気 +4";}],["また今度",G=>"屋台はゆっくり通り過ぎていった"]]},
 {id:"bags",ic:"🥊",t:"古いサンドバッグの寄付",d:"街のジムがサンドバッグを新調したので、古いのを3つ持ってきてくれた",fx:G=>{for(const f of roster(G))f.morale=Math.min(100,f.morale+2);return "全員分のサンドバッグがそろった。士気 +2";}},
 {id:"brownout",ic:"💡",t:"半日停電",d:"練習場が薄暗いので、クルー・デーンはシャドーに切り替えた",fx:G=>{for(const f of roster(G))f.a.iq=Math.min(stCap(f),f.a.iq+.05);return "午後じゅうシャドー。全員の機転 +0.05";}},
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
