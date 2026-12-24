/* v1.91.457 (Man: "camp happenings like Stardew Valley — a card that pops up, not a conversation every time"):
   small camp incidents are one card each — a picture icon, a title, a line or two, what it did — tap once and go on.
   Some offer two buttons. Story scenes that already exist stay as they are; these only add light, wordless moments.
   New saves start them from week 4 (after the first lessons); about one every six or seven weeks. */
const POP_EV=[
 {id:"leak",ic:"🌧",t:"训练场漏雨",d:"昨晚的雨漏在训练场中央，整个早上地板都很滑",ch:[["马上修 ฿3,000",G=>{G.cash-=3000;return "屋顶修得牢牢的，拳馆支出 ฿3,000";}],["先放水桶",G=>{for(const f of roster(G))f.fatigue=Math.min(100,f.fatigue+4);return "绕着水桶训练，全员疲劳 +4";}]]},
 {id:"fan",ic:"💨",t:"训练场的电扇坏了",d:"下午训练到一半，大电扇停了，房间热得像烤箱",ch:[["买新的 ฿1,500",G=>{G.cash-=1500;return "凉风又回来了，拳馆支出 ฿1,500";}],["忍一忍",G=>{for(const f of roster(G))f.morale=Math.max(0,f.morale-3);return "热得全馆都在抱怨，士气 −3";}]]},
 {id:"mango",ic:"🎁",t:"邻居送来水果",d:"隔壁的奶奶在拳馆门口放了一篮芒果：“给孩子们吃，练得很累吧”",fx:G=>{for(const f of roster(G))f.morale=Math.min(100,f.morale+3);return "全员士气 +3";}},
 {id:"rooster",ic:"🏃",t:"隔壁家的斗鸡跑进拳馆了",d:"隔壁大叔心爱的斗鸡在广场上乱跑，抓到的时候全馆都累瘫了",fx:G=>{const R=roster(G),f=R[Math.floor(Math.random()*R.length)];if(!f)return "";f.a.foot=Math.min(stCap(f),f.a.foot+.1);return `${f.name}抓到了，步法 +0.1`;}},
 {id:"dog",ic:"🐾",t:"寺庙的狗来讨饭吃",d:"一只棕色的寺庙狗一大早就在拳馆门口等着，尾巴摇个不停",ch:[["给它饭吃 ฿200",G=>{G.cash-=200;G.rep=Math.round((G.rep+.1)*100)/100;return "邻居看到了，夸奖你们，名望 +0.1";}],["轻轻赶走",G=>"狗慢慢走回寺庙去了"]]},
 {id:"friend",ic:"🏫",t:"学员带朋友来体验",d:"周六班的孩子带朋友来体验一堂课",fx:G=>{G.cash+=500;return "体验费 +฿500";}},
 {id:"rain",ic:"🌧",t:"整天下雨",d:"室外训练场成了水洼，今天在室内轻松练",fx:G=>{for(const f of roster(G))f.fatigue=Math.max(0,f.fatigue-3);return "刚好休息一下，全员疲劳 −3";}},
 {id:"icecream",ic:"🛒",t:"刨冰车停在拳馆门口",d:"刨冰车的铃声在门口响起，大家齐刷刷地回头",ch:[["请大家吃 ฿300",G=>{G.cash-=300;for(const f of roster(G))f.morale=Math.min(100,f.morale+4);return "全员士气 +4";}],["下次再说",G=>"车子慢慢开走了"]]},
 {id:"bags",ic:"🥊",t:"捐来的旧沙袋",d:"市区的拳馆换了新沙袋，把3个旧的送来给你们",fx:G=>{for(const f of roster(G))f.morale=Math.min(100,f.morale+2);return "每个人都有沙袋了，士气 +2";}},
 {id:"brownout",ic:"💡",t:"停电半天",d:"训练场昏昏暗暗的，丹师傅改成练空击",fx:G=>{for(const f of roster(G))f.a.iq=Math.min(stCap(f),f.a.iq+.05);return "整个下午练空击，全员机智 +0.05";}},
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
   ${q.res?`<p class="popres">${esc(q.res)}</p><div class="popbtns"><button class="btn primary" data-act="popok">好的</button></div>`
   :e.ch?`<div class="popbtns">${e.ch.map((c,i)=>`<button class="btn ${i?"":"primary"}" data-act="popch" data-v="${i}">${esc(c[0])}</button>`).join("")}</div>`
   :`<div class="popbtns"><button class="btn primary" data-act="popok">OK</button></div>`}</div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  popch:d=>{const e=popCur(G),q=G.pops[0];if(!e||!e.ch||q.res)return;const c=e.ch[+d.v];if(!c)return;q.res=c[1](G)||"";AU.sfx&&AU.sfx("ui");save();render();},
  popok:()=>{if(G.pops)G.pops.shift();UI.modal=null;save();render();}});
