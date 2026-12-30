// ================= MUAY THAI MOE v1.23 — MAILBOX, SIDE QUESTS, ODD FIGHTS, CALENDAR, GRAPHS, NEWS BAR =================
// ---------- odd opponents (sprite sheets in a/<sprite>_sheet.webp, same 6-row layout as the girls) ----------
const QK={
  gang1:{fst:"pressure",name:"Red-Helmet Grunt",sprite:"gang1",lvl:-1.6,tilt:{punch:1.5,power:1,iq:-2,guard:-1.5,comp:-1},color:"#c8283c",grp:"gang"},
  gang2:{fst:"pressure",name:"Black Jacket, Red Helmet",sprite:"gang2",lvl:-.8,tilt:{punch:1.5,kick:1,iq:-1.5,comp:-1},color:"#a01f2f",grp:"gang"},
  gang3:{fst:"inside",name:"Red-and-Black Cap Lieutenant",sprite:"gang3",lvl:.1,tilt:{punch:1.5,knee:1,power:1,iq:-1},color:"#5a1420",grp:"gang"},
  gang4:{fst:"power",name:"Silver Helmet Chief",sprite:"gangsilver",lvl:.8,tilt:{power:2,punch:1.5,dur:1,foot:-1},color:"#c9ced8",grp:"gang"}, /* v1.89.24: the silver chief gets his own silver sprite */
  gang6:{fst:"power",name:"Gold-Black Helmet Right Hand",sprite:"gang4",lvl:1.2,tilt:{power:2,kick:1.5,guard:1,dur:1,foot:-1},color:"#d9a520",grp:"gang"}, /* v1.89.24: the boss's gold-and-black right hand (the old gang4 sheet) */
  gang5:{fst:"inside",name:"Boss Gold Cap",sprite:"gang5",lvl:1.6,tilt:{power:2,punch:2,dur:1.5,comp:1,foot:-1},color:"#f7d24a",grp:"gang"},
  rooster1:{fst:"pressure",name:"Hot-Headed Bantam",sprite:"rooster1",lvl:-.9,tilt:{speed:2.5,kick:2,dur:-2,power:-1},color:"#e8a23a",grp:"rooster"},
  rooster2:{fst:"footwork",name:"Singburi Gray Rooster",sprite:"rooster2",lvl:-.2,tilt:{speed:2,kick:2,foot:1,dur:-1.5},color:"#8a8f9a",grp:"rooster"},
  rooster3:{fst:"counter",name:"Temple-Boxing White Rooster",sprite:"rooster3",lvl:.4,tilt:{speed:2,kick:2.5,counter:1,dur:-1.5},color:"#f4f1ea",grp:"rooster"},
  rooster4:{fst:"footwork",name:"Black Red-Tail",sprite:"rooster4",lvl:.9,tilt:{speed:2,kick:2,power:1,guard:1,dur:-1},color:"#c8283c",grp:"rooster"},
  rooster5:{fst:"counter",name:"Golden Rooster Godfather",sprite:"rooster5",lvl:1.5,tilt:{speed:2,kick:2.5,power:1.5,comp:1,dur:-.5},color:"#f7d24a",grp:"rooster"},
  bull1:{fst:"inside",name:"Fresh Milk, the Runaway Cow",sprite:"bull1",lvl:-.6,tilt:{power:2,dur:2.5,clinch:1,speed:-2,iq:-1},color:"#f4f1ea",grp:"bull"},
  bull2:{fst:"pressure",name:"Red Curved-Horn",sprite:"bull2",lvl:.7,tilt:{power:2.5,dur:2,knee:1.5,speed:-1.5},color:"#a0522d",grp:"bull"},
  bull3:{fst:"inside",name:"Mafia Buffalo",sprite:"bull3",lvl:1.4,tilt:{power:3,dur:2.5,clinch:2,speed:-1.5,foot:-1},color:"#2b2530",grp:"bull"},
};
const BELT_WEEKS=[10,18,26,34,42];
const STADIUMS={
 tha:{name:"Tha Phae Stadium",scene:"district",bg:"bg_district.webp",weeks:[10,18,26,34,42],minYear:1,win:15000,defend:10000},
 ping:{name:"Ping Riverside Stadium",scene:"loy_ring",bg:"bg_loy_ring.webp",weeks:[15,30,45],minYear:2,win:18000,defend:12000},
 lanna:{name:"Lanna Stadium",scene:"hall",bg:"bg_hall.webp",weeks:[22,38,48],minYear:3,win:22000,defend:14000}
};
function beltStore(G,venue="tha"){if(venue==="tha")return G.belt=G.belt||{};G.venueBelts=G.venueBelts||{};return G.venueBelts[venue]=G.venueBelts[venue]||{};}

function beltHolder(G,div,venue="tha"){const B=beltStore(G,venue);if(!B[div]||!G.F[B[div].id]){const c=Object.values(G.F).filter(f=>f.div===div&&f.camp!=="player"&&!ourKid(f)&&f.camp!=="free"&&!f.canon&&f.injury===0).sort((a,b)=>ovr(b.a)-ovr(a.a));const chosen=c[Math.min(venue==="tha"?0:venue==="ping"?1:2,c.length-1)];if(!chosen)return null;B[div]={id:chosen.id,def:2,since:G.week};}return G.F[B[div].id];}
function beltChallenger(G,div,not){let ids=Object.values(G.F).filter(f=>f.div===div&&f.camp!=="player"&&!ourKid(f)&&f.camp!=="free"&&f.camp!=="quest"&&f.id!==not&&!f.injury&&!isBooked(G,f.id,G.week)).sort((a,b)=>ovr(b.a)-ovr(a.a)).slice(0,8).map(f=>f.id);let round=0;
  while(ids.length>1){const next=[];for(let i=0;i<ids.length;i+=2){if(!ids[i+1]){next.push(ids[i]);continue;}const F=quickFight(G.F[ids[i]],G.F[ids[i+1]],G.seed+gameWeek(G)*313+round*17+i,5);next.push(dmWinFrom(F)==="A"?ids[i]:ids[i+1]);}ids=next;round++;}return G.F[ids[0]]||null;}
// A title is earned through the division bracket; defenses remain one bout.
function beltTournament(G,m,fid){if(G.dm&&!G.dm.done)return null;const me=G.F[fid],venue=m.venue||"tha",holder=beltHolder(G,m.div,venue);
  if(!me||me.div!==m.div||!holder||holder.camp==="player"||!dmCanEnter(me)||isBooked(G,holder.id,G.week))return null;
  const pool=Object.values(G.F).filter(f=>f.id!==fid&&f.div===m.div&&f.camp!=="player"&&!ourKid(f)&&f.camp!=="quest"&&f.camp!=="free"&&!f.injury&&!isBooked(G,f.id,G.week));
  const ids=[holder.id,...pool.filter(f=>f.id!==holder.id).sort((a,b)=>ovr(b.a)-ovr(a.a)).slice(0,6).map(f=>f.id)];
  const slots=Array(8).fill(null);slots[0]=fid;slots[7]=holder.id;[1,2,3,4,5,6].forEach((slot,i)=>slots[slot]=ids[i+1]||null);
  return {wk:G.week,absWeek:gameWeek(G),slots,w:[[],[],[]],r:0,mine:[fid],out:{},done:false,belt:{venue,div:m.div,pay:m.pay||STADIUMS[venue].win,holder:holder.id}};}
function beltTournamentFinish(D){const S=D.belt,champ=D.champ,won=dmMine(champ);beltStore(G,S.venue)[S.div]={id:champ,def:0,since:G.week};D.best=won?4:(D.out[D.mine[0]]||1);D.prize=won?S.pay:0;
  if(won){G.cash+=D.prize;G.wkFight=(G.wkFight||0)+D.prize;G.rep+=3;G.F[champ].belts=(G.F[champ].belts||0)+1;const rival=D.w[1].find(id=>id!==champ);recordHonor(G,"belt",champ,S.div,D.wk,S.venue==="tha"?null:S.venue,G.F[rival]?.name,rival);}save();}
/* v1.91.213 (Man: the belt bracket had no motion when someone advanced) — same pair layout as the Death Match bracket (won / out / ?),
   the holder marked 👑, and names that just moved up a round slide in once */
/* v1.91.214 (Man: real bracket lines that light up as the winner moves on) — an SVG layer joins each pair to its next slot;
   the winner's path turns gold, and a path just won draws itself in ("วื้บ") right before the name lands */
function bracketLines(){if(typeof document==="undefined")return;const box=document.querySelector(".dmb");if(!box||!box.querySelector("[data-ri]"))return;
  let svg=box.querySelector("svg.dmlines");if(!svg){svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("class","dmlines");box.prepend(svg);}
  const W=box.clientWidth,H=box.clientHeight;svg.setAttribute("width",W);svg.setAttribute("height",H);svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
  /* layout offsets, not screen rects: a name still mid-whoosh is transformed, its slot is not */
  const at=(r,i)=>box.querySelector(`[data-ri="${r}:${i}"]`),rc=e=>{let x=0,y=0,n=e;while(n&&n!==box){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent;}return {l:x,r:x+e.offsetWidth,y:y+e.offsetHeight/2};};
  const rm=typeof JUICE_RM==="function"&&JUICE_RM();let out="";
  for(let r=0;r<3;r++){const n=[8,4,2][r];for(let i=0;i<n;i+=2){const a=at(r,i),b=at(r,i+1),t=at(r+1,i/2);if(!a||!b||!t)continue;
    const A=rc(a),Bc=rc(b),T=rc(t),mx=Math.round((Math.max(A.r,Bc.r)+T.l)/2),win=t.dataset.id&&(t.dataset.id===a.dataset.id?A:t.dataset.id===b.dataset.id?Bc:null);
    const seg=P=>`M${P.r},${P.y} H${mx} V${T.y} H${T.l}`;
    out+=`<path class="dml" d="${seg(A)}"/><path class="dml" d="${seg(Bc)}"/>`;
    if(win){const isNew=t.classList.contains("new"),len=Math.abs(mx-win.r)+Math.abs(T.y-win.y)+Math.abs(T.l-mx)+2,d=((r+1)-1)*.22;
      out+=`<path class="dml win ${isNew&&!rm?"lnew":""} ${t.classList.contains("mine")?"mine":""}" d="${seg(win)}" style="--len:${len};--d:${d}s"/>`;}}}
  svg.innerHTML=out;}
if(typeof window!=="undefined")window.addEventListener("resize",()=>bracketLines());
/* whoosh in, then a thump: shake the bracket, buzz, and a punchy sound as each name lands (ours louder; a title gets the champ sting) */
function bracketJuice(){if(typeof document==="undefined")return;const rm=typeof JUICE_RM==="function"&&JUICE_RM();const box=document.querySelector(".dmb");if(!box)return;
  document.querySelectorAll(".dmb .dmc.new[data-r]").forEach(el=>{const r=+el.dataset.r,land=((r-1)*.22+.42)*1000,mine=el.classList.contains("mine");
    setTimeout(()=>{if(!el.isConnected)return;if(!rm){box.classList.remove("shake");void box.offsetWidth;box.classList.add(mine?"shake":"shake sm");}
      try{AU.sfx&&AU.sfx(mine?(r===3?"champ":"kd"):"pop");}catch(e){}if(mine&&typeof buzz==="function")buzz(r===3?[40,60,40]:[25]);},rm?0:land);});}
function beltBracketHTML(D){const title=STADIUMS[D.belt.venue].name+" · "+D.belt.div,nm=id=>id&&G.F[id]?esc(G.F[id].name):"…",nx=dmNextMatch();
  const seen=UI.dmSeen&&UI.dmSeen.k===D.wk+":"+D.belt.venue?UI.dmSeen:(UI.dmSeen={k:D.wk+":"+D.belt.venue,s:{}}),fresh=[];
  const cell=(id,r,ix)=>{if(!id||!G.F[id])return `<div class="dmc tbd" data-ri="${r}:${ix}">?</div>`;const won=r<3&&(D.w[r]||[]).includes(id),src=r===0?D.slots:D.w[r-1],lost=r<3&&!won&&D.w[r]&&D.w[r].length*2>src.indexOf(id);
    const k=r+":"+id,isNew=r>0&&!seen.s[k];if(isNew)fresh.push(k);
    const st=isNew&&dmMine(id)?`<i class="dmstamp">${r===3?"champion!":"Through!"}</i>`:"";
    return `<div class="dmc ${dmMine(id)?"mine":""} ${won?"won":""} ${lost?"lost":""} ${isNew?"new":""}" style="--d:${(r-1)*.22}s" data-ri="${r}:${ix}" data-id="${id}" ${isNew?`data-r="${r}"`:""}>${G.F[id].canon?`<img src="${faceSrc(id,"happy")}" alt="">`:""}<b>${nm(id)}${id===D.belt.holder?" 👑":""}</b>${st}</div>`;};
  const col=(L,r,t)=>`<div class="dmcol"><h4>${t}</h4>${Array.from({length:L.length/2},(_,i)=>`<div class="dmm">${cell(L[i*2],r,i*2)}${cell(L[i*2+1],r,i*2+1)}</div>`).join("")}</div>`;
  const pad=(L,n)=>[...L.slice(0,n),...Array(Math.max(0,n-L.length)).fill(null)];
  setTimeout(bracketLines,0);if(fresh.length){setTimeout(()=>fresh.forEach(k=>seen.s[k]=1),1600);setTimeout(bracketJuice,30);}
  const action=D.done?`<p class="center goldt">🏆 ${nm(D.champ)} · ${fmt(D.prize||0)}</p><button class="btn primary" data-act="dmclose">Back to camp</button>`:nx?`<button class="btn primary" data-act="dmgo" data-id="${dmMine(nx[0])?nx[0]:nx[1]}" data-v="${dmMine(nx[0])?nx[1]:nx[0]}">${nm(nx[0])} vs ${nm(nx[1])} ▸</button>`:"";
  return `<h2>Belt Tournament ${title}</h2><p class="meta">Same division · single elimination · five rounds a bout · 👑 current champion</p><div class="dmb">${col(D.slots,0,"Last 8")}${col(pad(D.w[0],4),1,"Semis")}${col(pad(D.w[1],2),2,"Final")}<div class="dmcol"><h4>🏆</h4><div class="dmm">${D.w[2][0]?cell(D.w[2][0],3,0):'<div class="dmc tbd" data-ri="3:0">?</div>'}</div></div></div>${action}`;}
const QGRP_BG={gang:"bg_market.webp",rooster:"bg_rooster.webp",bull:"bg_farm.webp"};
/* v1.91.83 (Man): the quest foes kept pace with her stats only, so a late-game girl with a full skill tree outgrew even the bosses.
   They now read a fifth of her hidden edge (the season bonus halved to make room) (skills, perks, level) like the Loy thief, carry whatever the stat ceiling cannot hold as ring craft,
   and fight with their own signature skills (cut-in + burst, like the Naka League) — minions one, lieutenants two, bosses three */
const Q_EDGE=.35,Q_VET_MAX=12; /* v1.91.112 (Man): a little easier than .5; past 2 points the edge counts half — the mirror test rates Mali's kit higher than it plays against these lopsided foes, so a straight read doubled her penalty */
const qEdge=e=>e<=2?e:2+(e-2)*.5;
const QSK={
  gang:[{id:"q_g_debt",name:"Debt-Collector Punch",k:"atk",w:"punch"},{id:"q_g_guard",name:"Big Bro's Guard",k:"def"},{id:"q_g_knee",name:"Protection-Money Knee",k:"atk",w:"knee"}],
  rooster:[{id:"q_r_spur",name:"Fighting-Cock Spur Kick",k:"atk",w:"kick"},{id:"q_r_flap",name:"Wing-Flap Dodge",k:"def"},{id:"q_r_peck",name:"Pecking Elbow",k:"atk",w:"elbow"}],
  bull:[{id:"q_b_horn",name:"Raging Horn Gore",k:"atk",w:"knee"},{id:"q_b_hide",name:"Buffalo Hide",k:"def"},{id:"q_b_cud",name:"Cud-Chew Recharge",k:"rec"}]};
const qSkN=K=>K.lvl<-.3?1:K.lvl<1?2:3;
function qTarget(G,fid){const f=fid&&G.F[fid];if(f)return ovr(f.a)+(f.camp==="player"&&typeof hiddenEdge==="function"?Q_EDGE*qEdge(hiddenEdge(f)):0);const R=roster(G);return R.length?R.reduce((s,x)=>s+ovr(x.a),0)/R.length:9;}
function makeQ(G,kind,fid,tag){const K=QK[kind],t=qTarget(G,fid)+K.lvl+Math.min(.75,((G.season||1)-1)*.125),rng=mulberry32((G.seed^(G.week*977))+kind.length*31);const a={};
  for(const [k] of ATTRS)a[k]=clamp(t+(K.tilt[k]||0)+(rng()*1.6-.8),3,19.5);
  const d=t-ovr(a);for(const [k] of ATTRS)a[k]=clamp(a[k]+d,3,19.5);
  const id=`q_${kind}_${tag||G.week}`;const f=baseFighter(id,{name:K.name,full:K.name,div:"X",camp:"quest",color:K.color,potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)f.vet=+Math.min(Q_VET_MAX,short).toFixed(2);} /* past the stat ceiling: ring craft */
  if(K.sk||QSK[K.grp])f.nlsk=(K.sk||QSK[K.grp]).slice(0,qSkN(K)); /* v1.91.616: K.sk = moves of her own (foesk.js) */
  if(K.fst)f.fstyle=K.fst; /* v1.91.112 (Man): every quest foe fights in its own style — thugs, bulls and the gold boss rush or clinch (Mali's footwork beats them), the silver chief and his right hand hit heavy and the temple roosters wait to counter (Kati's inside game beats them) */
  f.sprite=K.sprite;f.kind=kind;f.grp=K.grp;f.lvl=clamp(Math.round(t-6),1,10);f.fatigue=0;f.morale=70;G.F[id]=f;syncFighterAges(G);return id;}
function qCleanup(G){const keep=new Set([...G.bookings.map(b=>b.b),...G.offers.map(o=>o.b),...(G.mail||[]).filter(m=>!m.done&&m.qid).map(m=>m.qid)]);
  for(const id of Object.keys(G.F))if(id.startsWith("q_")&&!keep.has(id)&&(G.F[id].lastFightAbs==null||gameWeek(G)-G.F[id].lastFightAbs>2))delete G.F[id];}

// ---------- mail ----------
let MAILN=0;
function addMail(G,m){if(typeof casualOn==="function"&&casualOn(G))return m;/* v1.91.418 (Man): no letters in Quick Mode */G.mail=G.mail||[];m.id="m"+G.week+"_"+(++MAILN)+"_"+Math.floor(Math.random()*1e4);m.wk=G.week;m.season=G.season||1;if(m.exp!=null)m.expAbs=gameWeek(G)+(m.exp-G.week);m.read=false;G.mail.unshift(m);for(let i=G.mail.length-1;G.mail.length>40&&i>=0;i--)if(!mailKeep(G.mail[i]))G.mail.splice(i,1);if(G.mail.length>60)G.mail=G.mail.slice(0,60);return m;}
/* v1.91.165 (Man): a daily/weekly event letter whose fight can no longer be taken (played today, or the event window has closed) settles as done — no blinking frame, no red dot, no badge */
function evSettle(m){if(m&&!m.done&&m.kind==="event"&&((m.ev==="tuy"&&typeof tuyReady==="function"&&!tuyReady(G))||(m.ev==="thief"&&typeof thiefReady==="function"&&!thiefReady(G))))m.done=true;return m;}
const mailOpen=m=>(evSettle(m),!m.done)&&!m.expired&&(["take","pay","quiz","quest","camp","pduel"].includes(m.kind)||(m.kind==="spb"&&m.psp)||(m.kind==="dm"&&dmOfferOn(G))||(m.kind==="lg"&&leagueOn(G)&&!((G.spTut||{}).league&&ladMS(G).best))||(m.kind==="event"&&(m.ev==="kongka"||m.ev==="thief"||m.ev==="tuy"||m.ev==="xtum"||m.ev==="dress"||m.ev==="qshow"||m.ev==="xdraw"||m.ev==="rgfix")));
/* v1.91.32: the player may delete letters — never an event invitation, and only once a letter no longer waits on an answer */
function mailKeep(m){if(!m)return "";evSettle(m);if(m.kind==="event"&&(m.ev==="loy"||m.ev==="xmas"))return "event";if(m.bk&&!m.done)return "event";if(m.lg)return "event";if(m.done||m.expired)return "";if(mailOpen(m))return "act";
  if(m.kind==="lotto"){try{const [s,i]=String(m.draw).split("_").map(Number),d=lottoSt(G).draws.find(x=>x.season===s&&x.i===i);return d&&d.res&&!d.done?"act":"";}catch(e){return "";}}
  if(m.kind==="loan")return typeof loanOk==="function"&&loanOk(G)?"act":"";if(m.kind==="job"||m.kind==="event")return "act";return "";}
const mailDelN=()=>(G.mail||[]).filter(m=>m.read&&!mailKeep(m)).length;
/* v1.91.583 (Man, 29 Dec: "event letters can be deleted, and a week or two on show is enough, so they don't get in the way of the normal game") — any event letter can be deleted on its own
   (only a gift not taken yet is held back); the "delete all read" button still leaves them. What was opened is played from Settings, like an event opened with its code. */
const evDelOK=m=>!!m&&m.kind==="event"&&!(["dress","kongka","xgrt","rgfix"].includes(m.ev)&&!m.done)&&!(m.ev==="xdraw"&&xdOwes());
function mailDel(ids,one){const S=new Set(ids);const n0=(G.mail||[]).length;G.mail=(G.mail||[]).filter(m=>!S.has(m.id)||(!(one&&evDelOK(m))&&mailKeep(m)));return n0-G.mail.length;}
/* not interested = not sent again this time round: the krathong thieves for this year, Kru Nuch's reminder for this Christmas */
function evDelNote(m){if(!evDelOK(m))return;const L=loyOf(G),X=typeof xmasOf==="function"&&xmasOf(G);if(L&&m.ev==="thief")L.noThief=G.season||1;if(L&&m.ev==="tuy")L.noTuy=todayStr().slice(0,4);if(X&&m.ev==="xrem")X.noRem=xmasYr();
  evTrack("event_mail_delete",{ev:m.ev,week:G.week,season:G.season||1});}
/* the counter lives in stats.js as MTM_STATS.track; a bare track() is not visible here, so v1.91.580 counted nothing */
function evTrack(e,p){try{if(window.MTM_STATS)MTM_STATS.track(e,p);}catch(x){}}
function mailDelRow(m){const ev=evDelOK(m),kp=ev?"":mailKeep(m),kept=ev&&EV_SHOWN.includes(m.ev)&&!["inv","fav","dc","want"].includes(m.ev)&&(loyOf(G)||(typeof xmasOf==="function"&&xmasOf(G)));
  return kp?`<small class="mlock">🔒 ${kp==="event"?"Event letter — can't be deleted":"Can be deleted once this letter is dealt with"}</small>`:`<button class="btn sm ghost" data-act="mdel" data-v="${m.id}">🗑 Delete</button>${UI.mdelAsk===m.id?mdelPop("Delete this letter?",kept?"Festivals you opened stay in Settings":"",`<button class="btn primary" data-act="mdelok" data-v="${m.id}">Delete</button>`):""}`;}
/* v1.91.512 (Man): festival letters leave the mailbox by themselves once their time is up — Loy Krathong 8 game weeks after it arrived,
   Christmas once the real festival window has closed. Scores, outfits and rewards stay in the save; only the letter goes. */
const EV_MAIL_WEEKS=2,EV_SHOWN=["old","loy","xmas"]; /* v1.91.583: was 8 */
function evMailSweep(G){if(!G||!G.mail||!G.mail.length)return;const now=gameWeek(G);
  /* v1.91.514 (Man: "โจรลอยกระทงไม่ยอมหายไป"): Tum/Tuy letters leave once caught or their window has passed, and dress/wish letters already claimed go after 8 weeks (unclaimed ones stay so no reward is lost) */
  const age=m=>now-(((m.season||1)-1)*52+(m.wk||1));
  for(const m of G.mail)if(EV_SHOWN.includes(m.ev)&&mailHid(m)){m.wk=G.week+1;m.season=G.season||1;} /* kept out of sight in a new camp: the two weeks start when it shows */
  const gone=m=>((m.kind==="dm"||m.kind==="lg")&&m.expAbs!=null&&now>m.expAbs)||m.kind==="event"&&(((EV_SHOWN.includes(m.ev)||(m.ev==="xfun"&&m.read)||m.ev==="xrem"||m.ev==="xtum"||m.done||m.expired)&&age(m)>=EV_MAIL_WEEKS)||
    (m.ev==="thief"&&(m.done||m.expired||(m.expAbs!=null&&now>m.expAbs)||!(typeof thiefReady==="function"&&thiefReady(G)))&&age(m)>=1)||
    (m.ev==="tuy"&&(m.done||m.expired||!(typeof tuyReady==="function"&&tuyReady(G)))&&age(m)>=1)||(m.ev==="xmas"&&typeof xmasOn==="function"&&typeof XMAS_FEST!=="undefined"&&!evTest()&&(todayStr()>XMAS_FEST.to||todayStr()>(((G.ev&&G.ev.xmas&&G.ev.xmas.yr)||2026)+1)+"-01-04")));
  if(G.mail.some(gone))G.mail=G.mail.filter(m=>!gone(m));}
/* v1.91.571 (Man, 28 Dec: "event letters confuse newcomers, keep them closed until about week 10–15"): festival letters are kept but not shown before week 12 of a camp's first year.
   A player who asks for the event (types its code, opens its poster) or has already played it sees them at once. */
const EV_OPEN_WK=12,EV_FEST=["xmas","xtum","xrem","xfun","xcard","xgrt","loy","thief","tuy","dress","kongka"];
function evOpen(G){return !G||(G.season||1)>1||(G.week||1)>=EV_OPEN_WK||!!(G.flags&&G.flags.evAsk)||!!(G.ev&&((G.ev.xmas&&G.ev.xmas.runs&&!G.ev.xmas.old)||(G.ev.loy&&G.ev.loy.runs&&!G.ev.loy.old)));}
const mailHid=m=>m.kind==="event"&&EV_FEST.includes(m.ev)&&!evOpen(G);
function mailBadge(){evMailSweep(typeof G!=="undefined"?G:null);if(!G||!G.mail||(typeof casualOn==="function"&&casualOn(G)))return 0;return G.mail.filter(m=>!m.read&&!m.expired&&!mailHid(m)).length;} /* v1.91.517 (Man): once a letter has been opened its mark goes away */
const MAILBOX_PX=pxIcon(["....kkkk....","...kffffk...","..krrrrrrk..",".krrrrrrrrk.",".krwwwwwwrk.",".krwkkkkwrk.",".krwwwwwwrk.",".krrrrrrrrk.",".kkkkkkkkkk.",".....kk.....",".....kk.....","....kkkk...."],{k:"#2a1a10",r:"#c8283c",w:"#f4ead8",f:"#f7d24a"});
const BILLS=[["Subdistrict Municipality",G=>`Fine: ${petIntro(G,"rooster")} crowing above the legal limit at 4 a.m. (14 complaints)`,300,G=>hasPet(G,"rooster")],
 ["Uncle Wang, motorbike taxi","Windshield repair: a kick knocked something off the bag and over the fence",800],
 ["Jae Tim's Chicken Rice","Invoice: your fighters ate 46 plates on credit (countersigned by Coach Daeng)",1840],
 ["Tube Ice Cooperative","This month's ice: your ice baths use more than every fish factory in the district",900],
 ["Auntie Taew, som tam","Broken mortar: someone from your camp 'demonstrated a spinning elbow' on Auntie's mortar",450],
 ["Signage Office","Sign tax: your camp sign is bigger than the temple's, extra fee",600,G=>G.fac.brand>=1],
 ["Provincial Electricity Authority","Special electricity charge: your camp floodlights are so bright birds are flying the wrong way",1200,G=>(G.fac.lights||0)>=1],
 ["Temple Route Songthaew Association","Songthaew parking fee at the temple (your students were cheering inside the vehicle)",350,G=>(G.fac.van||0)>=1],
 ["Subdistrict Animal Clinic",G=>`Vet bill for ${petIntro(G,"cat").trim()}: ate too many khanom khrok`,500,G=>hasPet(G,"cat")],
 /* v1.91.208 (Man: more pet trouble, it's funny) — each only arrives if the camp has that pet */
 ["Mae Klong Mackerel, Morning Market",G=>`1 basket of mackerel: ${petIntro(G,"cat")} sat by the stall making big eyes, so customers bought it fish… on your camp's tab`,380,G=>hasPet(G,"cat")],
 ["Pia's Motorbike Repair",G=>`3 side mirrors: ${petIntro(G,"rooster")} saw itself in the mirrors and fought them until they broke`,540,G=>hasPet(G,"rooster")],
 ["Moo Ping Stall by the School",G=>`23 grilled pork skewers: ${petIntro(G,"dog")} made off with the whole tray while auntie was making change`,460,G=>hasPet(G,"dog")],
 ["Subdistrict Post Office",G=>`Postman's trousers: ${petIntro(G,"dog")} chased him from the end of the lane to the camp gate (one trouser leg lost)`,350,G=>hasPet(G,"dog")],
 ["Subdistrict Temple",G=>`Temple lotus pond: ${petIntro(G,"turtle")} snuck into the pond and ate every lotus grown for the monks`,400,G=>hasPet(G,"turtle")],
 ["Subdistrict Traffic Office",G=>`Traffic warden fee: ${petIntro(G,"turtle")} crossed the road outside the camp. It took 40 minutes. Traffic backed up to the temple`,300,G=>hasPet(G,"turtle")],
 ["Uncle Hem's Fish Pond",G=>`9 tilapia: ${petIntro(G,"otter")} went into the pond at 3 a.m. and came out with a round belly`,650,G=>hasPet(G,"otter")],
 ["Auntie Jum's Laundry",G=>`Re-wash of the whole pile: ${petIntro(G,"otter")} climbed out of the canal and rolled all over the freshly ironed whites`,300,G=>hasPet(G,"otter")]];
const QUIZ=[["Before a fight, what ritual do Muay Thai fighters perform in the ring?",["Wai khru ram muay","Sing the national anthem","Show-off push-ups"],0],
 ["Muay Thai is known as the art of how many limbs?",["Six limbs","Eight limbs","Ten limbs"],1],
 ["What is the headpiece fighters wear during the wai khru called?",["Mongkhon headband","Prajiad armband","A headband"],0],
 ["What is the cloth tied around a fighter's upper arm called?",["Mongkhon headband","Prajiad armband","Sai sin (sacred thread)"],1],
 ["Per the Muay Thai verse 'Heavy fists of Korat, clever Lopburi, fine form of Chaiya…', which city's style is known for cleverness?",["Korat","Lopburi","Chaiya"],1],
 ["Which legendary fighter, captured and taken to Burma, defeated many Burmese boxers?",["Nai Khanom Tom","Nai Khanom Khrok","Nai Khanom Chan"],0],
 ["What instruments are central to the music played during Muay Thai fights?",["Pi chawa, khaek drums, ching","Guitar, drum kit","Ranat, khim"],0],
 ["Under standard professional rules, how many rounds is a Muay Thai fight?",["3 rounds","5 rounds","12 rounds"],1],
 ["What is the person in the ring who enforces the rules called?",["The referee","The cornerman","The promoter"],0],
 ["On what date is National Muay Thai Day?",["February 6","March 17","April 1"],0],
 ["Which body part does the 'sok' strike use?",["Elbow","Knee","Heel"],0],
 ["What is the liniment rubbed on fighters before a bout called?",["Muay oil (namman muay)","Coconut oil","Vegetable oil"],0],
 ["What kind of strike is 'Crocodile Sweeps Its Tail'?",["Spinning back kick","Flying knee","Straight punch"],0],
 ["In Muay Thai, grabbing the opponent's neck and kneeing is part of what?",["Plam (clinch)","Throw","Arm lock"],0],
 ["In professional Muay Thai, what do fighters wear on their hands?",["Boxing gloves","Socks","Oven mitts"],0],
 ["What does Coach Daeng say matters most before fight day?",["Getting enough sleep","Eating moo kratha","Watching the evening soap opera"],0],
 ["What does Sirichai Camp's orange cat love eating most? (listener question)",["Khanom khrok","Mackerel","Chicken rice"],0],
 ["Which king is famed for disguising himself to box with commoners?",["King Suea (the Tiger King)","King Chang Phueak","King Prasat Thong"],0]];

const WIN_BONUS=[
 ["Jae Tim's Chicken Rice","Win bonus!","Last night customers cheered for your camp so hard they forgot to pay, but today was a record day. Here's a share for the camp (the 46-plate tab still stands)"],
 ["The District Gas Station","Winner of the week award","The station awards a bonus to yesterday's winning camp, plus one car-wash coupon (Tuesdays only)"],
 ["Our Women's Muay Thai Fan Club","A whip-round for the winners","Everyone in the LINE group chipped in a little. So happy to see a small camp win. Don't forget to go live sometimes"],
 ["Auntie Taew's Som Tam","A share of sales","Customers flocked in for 'fighter-level spicy som tam' after yesterday's fight. Here's a share of the profit. Still haven't bought a new mortar, by the way"],
 ["Market moto-taxi stand","The moto-taxi guys chip in","We backed your camp and won. Here's a cut for the camp. Call it fuel for the heart"],
 ["Tube Ice Cooperative","Ice bill refund","Congratulations on the win. The co-op is refunding part of this month's ice bill, since your camp got the whole district taking ice baths"]];
const GIG_WEEKS=[10,15,20,25,30,35];
const GIGS=[
 ["New convenience store","Ribbon-cutting appearance fee","Thank you, Sirichai fighters, for the bag-kicking show outside our store. The crowd jammed the whole soi. Here's the agreed fee"],
 ["Ban Nong Faek School","Self-defense demo fee","The kids loved it. Now the whole school does wai khru all day. The principal sends the camp this fee"],
 ["Provincial Red Cross Fair","Stage show fee","Your camp's ram muay show drew a bigger crowd than the beauty pageant. The organizers are very grateful"],
 ["YouTube channel 'Eat & Fight'","Viral clip ad revenue","The clip of your fighters eating moo kratha after training hit a million views. Here's your ad-revenue share (the restaurant really did run out of pork)"],
 ["Riverside Ping Hotel","Tourist Muay Thai class fee","The foreign guests loved it. They want to book another class, and a photo with the orange cat"],
 ["Provincial Football Club","Fitness training fee","The whole squad's legs shook for three days after training with your camp. The coach says it was worth every baht"]];
// story & flavour letters (once each)
const STORY_MAIL=[
 {id:"ml_landlord",when:G=>G.week>=3,from:"Jae Muay (landlady)",title:"About the camp's debt",body:"To the new manager: Grandpa Chai's debt is still outstanding, dear. The system deducts it every 4 weeks automatically, don't panic. P.S. Next time you come to pay at my house, please bring a pack of green-tea KitKats. Not mandatory (mandatory)"},
 {id:"ml_kidfan",when:G=>G.flags&&G.flags.firstWin,from:"Nam Wan, Grade 3",title:"To the fighter",body:"Dear fighter, I watched you fight at the temple fair, you're so good. I drew you a picture too (attached: a round fighter with horns… probably a mongkhon). When I grow up I'll be a fighter like you, or else sell meatballs"},
 {id:"ml_district",when:G=>G.week>=21&&G.flags.qualDone,from:"District Muay Thai Association",title:"Welcome to the district round",body:"Congratulations on passing the subdistrict round. Points reset for the district round; the top 4 go to the provincial semis in week 44. Please dress respectfully. No fighting roosters in the stadium (we remember)"},
 {id:"ml_ploy",when:G=>G.flags&&G.flags.beat_ploy>=1,from:"Ploy, Golden Tiger Camp",title:"(very neat handwriting)",body:"Congratulations. This one belongs to Kati, I admit it. But thank you too… no one has made me afraid to lose in a long time. From tonight I'll train like someone who has never won. See you in the final — Ploy"},
 {id:"ml_fah",when:G=>G.flags&&G.flags.beat_fah>=1,from:"Fah, Golden Tiger Camp",title:"READ THIS!!",body:"Pure luck!! (crossed out) …Fine, you're good. But Fah will run up the mountain every morning until she wins it back. Tell Mali not to celebrate yet!! P.S. The snacks you sent were tasty (not a compliment)"},
 {id:"ml_semis",when:G=>G.week>=41&&G.flags.finalDone,from:"Provincial Muay Thai Association",title:"Invitation to the provincial semifinals",body:"You are invited to the provincial semifinals in week 44. Winners fight for the belt in week 49. Streamed live on the association page (312 views last year, aiming for 400 this year)"},
 {id:"ml_grandpa_fan",when:G=>G.rep>=20,from:"Uncle Chan, Grandpa Chai's old friend",title:"News of the camp reached Uncle",body:"Uncle read it in the seniors' LINE group: Sirichai is really back. Grandpa Chai must be smiling up there. Uncle has no money to help, but sends you an amulet. They say it protects from harm (Uncle isn't sure)"}];
// earned money — sponsors only write after real results
const SPONSOR_MAIL=[
 {id:"sp_moo",when:G=>roster(G).some(f=>f.form&&f.form.slice(0,3).join("")==="WWW"),from:"Auntie Sri's Grilled Pork",title:"Auntie Sri sent an envelope to cheer",body:"Saw the camp's fighter win three in a row — Auntie got so excited she burned two skewers of moo ping. This envelope's for drinks for the kids. Don't pay it back, and don't put up any sign either.",amt:1500},
 {id:"sp_oil",when:G=>(G.cal||[]).filter(c=>c.res==="W").length>=8,from:"Three-Headed Elephant Muay Oil",title:"Award for a winning streak",body:"The company awards this to any camp that reaches eight wins. One-off, no contract. (A bottle of boxing oil is enclosed. Strong smell — apologies in advance.)",amt:4000},
 {id:"sp_pump",when:G=>G.week>=41&&[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].some(id=>G.F[id]&&G.F[id].camp==="player"),from:"The District Gas Station",title:"Cheering our district's semifinalists",body:"The station would like to support our district's representative camp. Fill up 500 baht, get free drinking water (customers only). The camp receives the following sponsorship",amt:8000},
 {id:"sp_beatploy",when:G=>G.flags&&G.flags.beat_ploy>=1,from:"Women's Muay Thai Fan Club",title:"The Giant-Slayer Award",body:"A prize for the camp that finally beat Ploy, for the first time in two seasons. The fans chipped in",amt:5000}];

/* v1.91.198 (Man: give the runners more story) — Suea Dam keeps score. His letters answer the last result; three wins over him bring a last dare at full tilt,
   and once he is beaten in that one he tips his cap and turns up at sports day as Golden Tiger's anchor instead. */
const RUN_DARE={first:["A 100 m dare","Heard Sirichai Camp trains its running every week. Come race me once at the temple yard? No shame in losing — everyone loses to me."],
  won:[["One more?","My legs weren't awake last time, doesn't count. Saturday, temple yard, same as before. It's {w} to {l} — I'm not done."],["I've drilled my start","Sia Tong's putting up a crate of red soda for the winner. I've drilled my start every morning all week. {w} to {l} — this time I take it back."]],
  lost:[["The temple yard's buzzing again","The temple folk haven't stopped talking about last time. {l} to {w}, I'm ahead. Want a rematch? Auntie Taew's already set up her som tam table."],["Still got the nerve?","Heard Kru Daeng's got you running extra every morning. Won't help. Suea Dam's legs never lose to a boxer. I lead {l} to {w}."]],
  final:["The last dare","Lost to you three times. This time I'm going all out. Lose again and I'll never write to you again. But if I win… be ready."]};
function runDareLetter(){const D=G.dare=G.dare||{w:0,l:0,n:0};const f=t=>t.replace("{w}",D.w).replace("{l}",D.l);
  if(!D.n)return {t:RUN_DARE.first[0],b:RUN_DARE.first[1]};if(D.w>=3)return {t:RUN_DARE.final[0],b:RUN_DARE.final[1],final:1};
  const P=D.last==="W"?RUN_DARE.won:RUN_DARE.lost,x=P[D.n%P.length];return {t:x[0],b:f(x[1])};}
/* always Suea Dam, the one who wrote the letter — a touch quicker than our quickest, a little more on the last dare */
function runDareRival(final){const R=roster(G).slice().sort((a,b)=>runVmax(b)-runVmax(a))[0],y=G.season||1;
  /* v1.91.517: he used to be 1.2 faster than our fastest with a perfect start, so a perfect race still lost. Now a full gauge and a clean start beat him */
  const base=R?Math.max(6,Math.min(20,(R.a.speed||10)*(1-Math.min(.08,(R.fatigue||0)/1000))-(final?.3:1))):11;return runNpc("dare_suea","Suea Dam, Golden Tiger",base,Math.min(20,12+y),46);}
const TAM_MAIL=[["Stall's packed, come help!","There's a temple fair this weekend and the line reaches the chapel. I can't pound fast enough alone. Send me a fighter with heavy hands, dear. Pay depends on skill, and you take som tam home."],
 ["Tour buses at my stall!","Three tour buses pulled up at once and every one of them ordered mild Thai som tam. My arms are about to fall off, please come help!"],
 ["My helper called in sick","The girl who helps me pound has a fever, but the stall still has to open. Anyone free for half a day? I'll pay well."],
 ["New dish: crab & pla ra som tam","I came up with a new dish and want Sirichai fighters to pound the launch batch. Big crowd, good promo for your camp too."]];
const LOAN_MAIL=[
 ["Gold Helmet's goon","Fast cash. No guarantor. No waiting.","A gold business card tucked in the mailbox. \"Camp short on cash? Gold Helmet can help! Borrow ฿20,000 today, just 10% every four weeks. Call now!\""],
 ["Gold Helmet's goon","Heard money's tight lately","A flyer folded in four, in messy handwriting. \"Camp's gone quiet, boss. Twenty grand cash is waiting. We'll talk interest later. Really, later.\""],
 ["Boss Gold Helmet (Marketing Dept.)","Special offer for boxing camps","A glossy full-colour brochure, the boss grinning with a thumbs-up. \"New members borrow easy, repay whenever!* (*interest rises every four weeks)\""],
 ["Gold Helmet's goon","For the manager of Sirichai Camp","A brown envelope with engine-oil stains. \"We know the power bill isn't paid this month. We've got twenty thousand. No guarantor, no questions. Just one: when do you pay it back?\""],
 ["Gold Helmet's goon","Loan coupon (cut and keep)","Paper cut into a coupon, the edges jagged like it was done with nail clippers. \"Redeem for ฿20,000 cash, instantly. Never expires. The interest, however, goes up.\""]];
const LOAN_COACH=["Not yet. Check the job letters and temple-fair fights first.","Grandpa Chai got this exact same card once.","If you really must, borrow. But pay it back fast. The interest grows faster than Kati did.","I kept it so you could see it. Not so you'd call.","Read the small print by the asterisk."];
function mailWeekly(G){G.mail=G.mail||[];if(typeof thiefMail==="function"){thiefMail(G);tuyMail(G);}if(typeof regionWeek==="function")regionWeek(G);G.gang=G.gang||{st:0,next:0};G.mailSeen=G.mailSeen||{};const rng=mulberry32(G.seed+G.week*4441);
  if(typeof lottoWeekly==="function")lottoWeekly(G);
  for(const m of G.mail)if(m.expAbs!=null&&gameWeek(G)>m.expAbs&&!m.done)m.expired=true;
  dmMail(G);if(typeof leagueMail==="function")leagueMail(G);
  // v1.88: every time cash dips low, the helmet gang slips a gold card into the mailbox
  if(typeof loanOk==="function"){const low=loanOk(G);
    if(low&&!G.loanMailArm){G.loanMailArm=1;const n=G.loanMailN=(G.loanMailN||0)+1,L=LOAN_MAIL[(n-1)%LOAN_MAIL.length],C=LOAN_COACH[(n-1)%LOAN_COACH.length];
      addMail(G,{kind:"loan",from:L[0],title:L[1],body:`${L[2]} (On the back, in Coach Daeng's handwriting: "${C}")`});}
    else if(!low&&(G.loan>0||G.cash>=LOAN_LOW+4000))G.loanMailArm=0;}
  for(const M of STORY_MAIL)if(!G.mailSeen[M.id]&&M.when(G)){G.mailSeen[M.id]=1;addMail(G,{kind:"letter",from:M.from,title:M.title,body:M.body});}
  for(const M of SPONSOR_MAIL)if(!G.mailSeen[M.id]&&M.when(G)){G.mailSeen[M.id]=1;addMail(G,{kind:"take",from:M.from,title:M.title,body:M.body,amt:M.amt});}
  // v1.89.24: win against the gang often enough and they call you out to their own warehouse
  if((G.gang.beat||0)-(G.gang.hqAt||0)>=3&&G.week<=48&&!G.mail.some(m=>m.q==="gang"&&!m.done&&!m.expired)){const i=G.gang.hqN||0,k=["gang4","gang6","gang3"][i%3],year=G.season||1;G.gang.hqN=i+1;G.gang.hqAt=G.gang.beat;
    addMail(G,{kind:"quest",q:"gang",qk:k,hq:1,from:"The Helmet Gang (slipped under the door)",title:"Challenge: Meet Us at the Warehouse",
      body:`Red paper, scrawled handwriting: "Sirichai camp has knocked down my boys too many times. If you're for real, come to the warehouse behind the morning market. ${QK[k].name} is waiting. Win and I'll pay your fee. Lose, and never set foot in the market again."`,exp:G.week+3,pay:4000+year*1000});}
  // gang: after the first market fight, the next tier writes in every few weeks
  if(G.gang.st>=1&&G.gang.st<5&&gameWeek(G)>=(G.gang.nextAbs||0)&&!G.mail.some(m=>m.q==="gang"&&!m.done&&!m.expired)&&G.week<=48){const early=G.gang.st===3&&G.loan>0,k=early?"gang5":"gang"+(G.gang.st+1);
    if(early){addMail(G,{kind:"quest",q:"gang",qk:k,early:1,from:"Morning-market vendors (unsigned)",title:"Big Boss Golden Helmet shows up himself!",body:`His goons lost to Sirichai Camp three times in a row. Big Boss Golden Helmet lost face, so he's running the market himself, and he knows your camp owes him. Word is, whoever knocks him down wipes out the whole market's debts.`,exp:G.week+3});G.gang.nextAbs=gameWeek(G)+5;}
    else addMail(G,{kind:"quest",q:"gang",qk:k,from:"Morning-market vendors (unsigned)",title:G.gang.st>=4?"Big Boss Golden Helmet is coming himself!":"The helmet gang is back",
      body:[`They're back collecting interest again. This time "${QK[k].name}" is in charge. Anyone who doesn't pay twenty percent gets their stall wrecked. Can you help us one more time?`,`${QK[k].name} threatened to seize Grandma Waew's meatball cart. If Sirichai doesn't stop him, no one can`,`The whole market has gone silent, because "${QK[k].name}" has been sitting guard since five a.m. Please`,`They say the big boss "${QK[k].name}" is coming to collect himself. The whole market owes him. Take this one down and the gang is finished`][G.gang.st-1],exp:G.week+3});G.gang.nextAbs=gameWeek(G)+5;}
  // The helmet gang keeps returning; escaped-animal challenges are sent by mail below.
  if(G.week>=7&&G.week<=50){const year=G.season||1;
    if(G.gang.st>=5&&gameWeek(G)>=(G.gang.loopNextAbs||0)&&!G.mail.some(m=>m.q==="gang"&&!m.done&&!m.expired)){
      const i=G.gang.loopN||0,k=["gang2","gang3","gang4","gang6","gang5"][i%5];G.gang.loopN=i+1;G.gang.loopNextAbs=gameWeek(G)+Math.max(3,10-year);
      addMail(G,{kind:"quest",q:"gang",qk:k,repeat:1,from:"Aunt Sri at the Market",title:"The helmet gang is back",body:`${QK[k].name} is causing trouble at the market again. They have trained harder this year. Can your gym help?`,exp:G.week+3,pay:3000+year*500});}}
  // Stadium titles: Tha Phae saves keep their original G.belt slots.
  for(const [venue,V] of Object.entries(STADIUMS))if((G.season||1)>=V.minYear&&V.weeks.includes(G.week))
    for(const div of [...new Set(roster(G).map(f=>f.div))]){const h=beltHolder(G,div,venue);if(!h)continue;
      const ours=h.camp==="player",op=ours?beltChallenger(G,div,h.id):h;if(!op)continue;const B=beltStore(G,venue)[div];
      addMail(G,{kind:"quest",q:"belt",venue,bg:V.bg,npc:op.id,div,defend:ours?h.id:null,from:`The promoter ${V.name}`,title:ours?`Defend the ${V.name} Div ${div}`:`Challenge for the ${V.name} Div ${div}`,
        body:ours?`${op.name} came through the qualifiers to challenge for the belt of ${h.name}${V.name}. One defense, five rounds. Accept within two weeks. Win and take ${fmt(V.defend)}`:`${V.name} opens a tournament in division ${div} including champion ${op.name}. Single elimination, five rounds a bout. The winner takes ${fmt(V.win)} with the belt. Lose it and you'll have to enter a new tournament`,exp:G.week+2,pay:ours?V.defend:V.win});}
  // v1.69: Auntie Taew writes in for help at her som tam stall every few weeks (a minigame that does not use the camp activity)
  if(G.week>=4&&G.week<=49&&gameWeek(G)>=(G.tamNextAbs||4)&&!G.mail.some(m=>m.kind==="job"&&!m.done&&!m.expired)){G.tamNextAbs=gameWeek(G)+3+Math.floor(rng()*2);
    const T=TAM_MAIL[(G.mailN_tam=(G.mailN_tam||0)+1)%TAM_MAIL.length];addMail(G,{kind:"job",job:"somtam",exp:G.week+1,from:"Auntie Taew, som tam stall by the temple",title:T[0],body:T[1]});}
  // v1.91.195 (Man): a runner from Golden Tiger turns up to challenge the camp to a 100 m race now and then — stakes are pride, morale and a little fame
  if(G.week>=10&&G.week<=48&&!rgTripSoon(G)&&gameWeek(G)>=(G.runDuelNextAbs||10+Math.floor(rng()*4))&&roster(G).length&&!(G.dare&&G.dare.done)&&!G.mail.some(m=>m.job==="run"&&!m.done&&!m.expired)){G.runDuelNextAbs=gameWeek(G)+7+Math.floor(rng()*4);
    const L=runDareLetter();addMail(G,{kind:"job",job:"run",exp:G.week+2,from:"Suea Dam, Golden Tiger Camp",title:L.t,body:L.b,final:L.final||0});}
  // First escaped-animal letters; later escapes use the same mailbox route.
  if(!G.mailSeen.cow&&gameWeek(G)>=(G.runawayAny||0)&&G.week>=9&&rng()<.6){G.mailSeen.cow=1;G.runawayAny=gameWeek(G)+4;G.runawayLast="cow";addMail(G,{kind:"quest",q:"cow",qk:"bull1",from:"Uncle Chaloem, dairy farm",title:"Help! The cow's loose!!",body:"Fresh Milk, the fiercest cow on the farm, broke out of her pen. She watches Muay Thai on TV every night and now she can hold a guard! She's blocking the road in front of the market and kicks anyone who comes near. Send a fighter, please. Uncle will pay, plus a bucket of fresh milk",exp:G.week+2,pay:1500});}
  if(!G.mailSeen.rooster&&gameWeek(G)>=(G.runawayAny||0)&&G.week>=5&&rng()<.6){G.mailSeen.rooster=1;G.runawayAny=gameWeek(G)+4;G.runawayLast="rooster";addMail(G,{kind:"quest",q:"rooster",qk:"rooster1",from:"Sia Tong, rooster arena",title:"My rooster flew into your camp",body:"My hot-headed bantam flew over the fence and has been pecking your heavy bag since morning. It squares up at anyone who comes close. Please catch it for me. I'll pay, plus two trays of eggs",exp:G.week+2,pay:1000});}
  G.runawayNext=G.runawayNext||{};
  if(G.runawayCadence!==3){for(const q of ["rooster","cow"])if(G.runawayNext[q]!=null){const last=G.mail.find(m=>m.q===q);G.runawayNext[q]=Math.min(G.runawayNext[q],last?.expAbs!=null?last.expAbs+1:gameWeek(G)+2);}G.runawayCadence=3;}
  for(const q of ["rooster","cow"])if(G.mailSeen[q]&&G.runawayNext[q]==null){const first=G.mail.find(m=>m.q===q&&!m.repeat);G.runawayNext[q]=first?.expAbs!=null?first.expAbs+1:gameWeek(G)+2;}
  /* v1.91.499 (Man, cognitive-load pass): rooster and cow share one queue — one escape about every 4 weeks, taking turns */
  if(G.week>=5&&G.week<=48&&gameWeek(G)>=(G.runawayAny||0))for(const q of (G.runawayLast==="cow"?["rooster","cow"]:["cow","rooster"])){
    if(!G.mailSeen[q]||gameWeek(G)<(G.runawayAny||0)||gameWeek(G)<G.runawayNext[q]||G.mail.some(m=>m.q===q&&!m.done&&!m.expired))continue;
    /* v1.91.271 (playtest): at most one escaped-animal letter a week, and none in a week that already brought three quest letters (belt weeks) — it simply comes next week */
    {const qw=G.mail.filter(m=>m.kind==="quest"&&m.wk===G.week&&(m.season||1)===(G.season||1));if(qw.length>=3||qw.some(m=>m.q==="rooster"||m.q==="cow"))continue;}
    const cow=q==="cow",year=G.season||1;
    const k=cow?(year>=4?"bull3":"bull2"):(year>=4?"rooster5":"rooster3");
    G.runawayNext[q]=gameWeek(G)+3;G.runawayAny=gameWeek(G)+4;G.runawayLast=q;
    addMail(G,{kind:"quest",q,qk:k,repeat:1,from:cow?"Uncle Chaloem, dairy farm":"Sia Tong, rooster arena",title:cow?"The cow's loose again!":"The rooster's loose again!",body:cow?`I shut the pen tight, I swear, but ${QK[k].name} kicked the gate open and is blocking the market road again. Please send a fighter to stop it`:`${QK[k].name} got loose from the cockpit and is pecking the camp's heavy bags again. This time it's better at guarding and dodging whoever tries to catch it. Please help!`,exp:G.week+2,pay:(cow?1500:1000)+Math.min(1000,(year-1)*200)});}
  // rivals we keep ignoring write in to taunt us
  /* v1.91.237 (Man): only someone we really keep turning down — five lapsed offers since we last took one, and never in a trip week */
  const sn=rgTripSoon(G)?null:Object.entries(G.snub||{}).filter(([id,n])=>n>=5&&G.F[id]&&!G.F[id].injury&&!G.F[id].canon&&(G.F[id].camp==="npc"||G.F[id].camp==="rival")&&!G.mailSeen["ch_"+(G.season||1)+"_"+id]&&!isBooked(G,id)).sort((a,b)=>b[1]-a[1])[0];
  if(sn&&rng()<.5&&G.week<=46){const op=G.F[sn[0]];G.mailSeen["ch_"+(G.season||1)+"_"+op.id]=1;
    addMail(G,{kind:"quest",q:"challenge",npc:op.id,from:op.name,title:"Why won't you take my fight?",body:[`I sent offers ${sn[1]} times and Sirichai never accepted once. Scared? If you've got guts, meet me behind the fresh market. No referee, no points, just pride`,`I hear your camp picks its opponents well. Only the ones you can beat. I'm challenging you right here: an exhibition in front of the temple, packed crowd. If you don't show, I'll tell the whole subdistrict you ran`,`I've been on your offers list for ${sn[1]} weeks. Like a menu item nobody orders. Today I'm ordering myself: an exhibition, against anyone in your camp`][sn[1]%3],exp:G.week+3,pay:1500});}
  // v1.33: temple-fair purses arrive by mail the week after
  for(const p of (G.fairPay||[]))addMail(G,{kind:"take",from:"Temple fair committee",title:p.res==="W"?"Temple fair purse (win)":"Temple fair purse",body:p.res==="W"?`Purse from the temple fair. You beat ${p.op}, the crowd loved it and added a little extra`:`Purse from the temple fair. Even though you lost to ${p.op}, the crowd still applauded`,amt:p.amt});
  G.fairPay=[];
  // quiz from the community radio
  // v1.26: mid-season income — sponsors reward a win, paid appearances every few weeks
  const won=(G.cal||[]).some(c=>c.absWeek!=null&&c.absWeek>=gameWeek(G)-1&&c.res==="W"&&G.F[c.a]&&G.F[c.a].camp==="player"&&!(TIER[c.tier]&&TIER[c.tier].off));
  if(won&&G.week>=6&&G.week<=42&&rng()<.2){const B=WIN_BONUS[(G.week+G.seed)%WIN_BONUS.length];addMail(G,{kind:"take",from:B[0],title:B[1],body:B[2],amt:Math.round((300+G.week*10)/50)*50});}
  const gi=GIG_WEEKS.indexOf(G.week);if(gi>=0&&G.campUsed===["promo","kids","fightnight","clip","tourist","class"][gi]){const g=GIGS[gi%GIGS.length];addMail(G,{kind:"take",from:g[0],title:g[1],body:g[2],amt:Math.round((500+G.week*15)/50)*50});}
  if(G.week%3===1&&G.week>=4&&G.week<=49){const q=typeof qbWeekly==="function"?qbWeekly(G):QUIZ[(Math.floor(G.week/3)+G.seed)%QUIZ.length];addMail(G,{kind:"quiz",qid:q[3],from:"Community radio 'Our Muay Thai'",title:"Weekly prize quiz",body:"Answer correctly to win prize money from the show's sponsor (one answer only)",q:q[0],opts:q[1],ans:q[2],amt:Math.round((800+Math.min(2200,G.week*45))/10)*10,exp:G.week+2});}
  // odd bills
  if(G.week>=5&&rng()<.22){const L=BILLS.filter(b=>!b[3]||b[3](G));const b=L[Math.floor(rng()*L.length)];addMail(G,{kind:"pay",from:b[0],title:"Invoice",body:typeof b[1]==="function"?b[1](G):b[1],amt:Math.round(b[2]*(1+G.week/60)/10)*10,exp:G.week+2});}
  // odd fights posted to the offers board (rare, pays well)
  beastOffer(G,rng);
  qCleanup(G);}
const BEAST_WEEKS=[7,11,15,19,23,27,31,35,39,43,47];
/* v1.91.237 (Man): the cow/rooster invitations came every two weeks late in the game and again after every one we skipped —
   now about once a month, a skipped invitation pushes the next one back, and none lands on a regional trip */
function rgTripSoon(G,wk){const T=G.region&&G.region.trip;if(!T)return false;const w=wk==null?G.week:wk;return Math.abs((T.wk||0)-w)<=1;}
function beastOffer(G,rng){const year=G.season||1,gap=year>=4?4:6;if(year===1?!BEAST_WEEKS.includes(G.week):G.week<5||G.week>49||(G.week-5)%gap!==0)return;
  if(gameWeek(G)<(G.beastNextAbs||0)||(G.offers||[]).some(o=>o.beast)||rgTripSoon(G,G.week+2))return;const R=roster(G).filter(f=>!f.injury);if(!R.length)return;
  const i=year===1?BEAST_WEEKS.indexOf(G.week):Math.floor((G.week-5)/gap);const kinds=["rooster2","bull2","rooster3","bull2","rooster4","bull3","rooster4","rooster5","bull3","rooster5","bull3"];const kind=year>=4?["rooster4","bull3","rooster5","bull2","rooster3","bull3"][i%6]:kinds[i%kinds.length];const f=R[Math.floor(rng()*R.length)];
  const wk=G.week+2;if(G.bookings.some(b=>b.a===f.id&&Math.abs(b.week-wk)<=1))return;const qid=makeQ(G,kind,f.id,"o"+G.week);const K=QK[kind];
  const win=Math.round((6000+G.week*180)*(1+K.lvl*.2)/100)*100,lose=Math.round(win*.35/100)*100;
  G.beastNextAbs=gameWeek(G)+3;G.offers.unshift({id:`ob${G.week}_${f.id}`,a:f.id,b:qid,week:wk,tier:"beast",beast:kind,bg:QGRP_BG[K.grp],win,lose});
  const ev=K.grp==="rooster"?["Ban Pong Temple Fair","Human vs Fighting Rooster"]:["District Annual Fair","Bull Wrestling (Muay Thai edition)"];
  addMail(G,{kind:"letter",from:ev[0],title:`Invitation: "${ev[1]}"`,body:`We invite ${f.name} to a special bout with "${K.name}" in week ${wk}. Better purse than a normal fight (doesn't affect record or rankings). The offer is on the Fights page; accept it this week`});}

// ---------- quest fights ----------
function questFighters(){return roster(G).filter(f=>!f.injury);}
function startQuest(spec,fid,done){const f=G.F[fid];if(!f){done&&done();return;}
  const opp=spec.npc||makeQ(G,spec.qk,fid,spec.tag||("w"+G.week));const tier="quest";
  const b={id:"q"+G.week+"_"+fid+"_"+Math.floor(Math.random()*1e4),a:fid,b:opp,week:G.week,tier,rounds:spec.rounds||3,win:spec.purse||0,lose:0,quest:spec};
  b.title=spec.q==="belt"?STADIUMS[spec.venue||"tha"].name+" · "+spec.div:spec.q==="gang"?"Market Stall Brawl":spec.q==="rooster"||spec.q==="cow"||spec.q==="bull"?"Wild bout":null;
  b.bg=spec.bg||(spec.rematch||spec.hq?"bg_gang_hideout.webp":spec.q==="belt"?STADIUMS[spec.venue||"tha"].bg:spec.npc?"bg_food.webp":QGRP_BG[QK[spec.qk].grp]);
  if(typeof questPlan==="function"){questPlan(b,()=>openFight(b,()=>questAfter(b,done)));return;}
  openFight(b,()=>questAfter(b,done));}
const GANG_HQ_TAUNT={gang3:"At the market you're tough, but this is my turf!",gang4:"Finally! No market aunties to cheer for you here. The Silver Helmet will teach you some manners.",gang6:"The boss said you don't walk out of this warehouse easily."};
function questAfter(b,done){const S=b.quest,res=(G.cal||[]).slice(-1)[0];const win=res&&res.b===b.b&&res.res==="W";const me=G.F[b.a],op=G.F[b.b]||{name:"Opponent"};
  const fin=()=>{save();render();done&&done();};
  if(S.q==="gang"){G.gang=G.gang||{st:0,next:0};if(win)G.gang.beat=(G.gang.beat||0)+1;
    if(S.hq){if(win){G.rep+=.4;addMail(G,{kind:"take",from:"The Helmet Gang",title:"Fight Fee from the Warehouse",body:"A crumpled red envelope tossed through the window: \"I keep my word … don't tell the boss I lost.\"",amt:S.pay||5000});}
      playScene(win?[{n:"npc",who:op.name,t:"…Take it, your fee! I keep my word — just don't tell the boss I lost."},{n:b.a,f:"happy",l:"fight",t:"Thank you! I won't lose next time either!"}]:[{n:"npc",who:op.name,t:"Ha! My turf stays mine!"},{n:b.a,f:"sad",l:"fight",t:"I'll come back next time!"}],fin,{bg:"gang_hideout",look:"fight"});return;}
    if(S.rematch){if(win){G.goldHelmetWins=(G.goldHelmetWins||0)+1;G.rep+=.2;}playScene([{n:"npc",who:"Boss Gold Cap",t:win?"I lost again! I will be back.":"I won this time! But your camp has grown stronger."},{n:b.a,f:win?"happy":"sad",l:"fight",t:win?"Sirichai Camp is always ready.":"We will win next time."}],fin,{bg:"gang_hideout",look:"fight"});return;}if(win){if(S.qk==="gang5")G.goldHelmetWins=(G.goldHelmetWins||0)+1;G.gang.st=Math.max(G.gang.st,+S.qk.slice(4));G.gang.nextAbs=gameWeek(G)+(G.loan>0?2:4);if(S.qk==="gang5"&&G.loan>0){G.loan=0;G.flags.loanWiped=1;}G.rep+=S.qk==="gang5"?2:.5;
      const amt=S.qk==="gang5"?12000:S.qk==="gang6"?8000:S.qk==="gang4"?5000:S.qk==="gang3"?2000:200+Math.floor(srand(G,7)*7)*50;
      addMail(G,{kind:"take",from:"(sender unknown)",title:S.qk==="gang5"?"The morning market thanks Sirichai":"A brown envelope with no name",body:S.qk==="gang5"?"The helmet gang has disbanded. The whole market's loan-shark debts are void. Every stall chipped in for the camp. Thank you for not just standing by":"Inside: money and a note in shaky handwriting: 'Thank you for helping the market. We sold out today'",amt});
      playScene([{n:"npc",who:"Auntie Sri, the vegetable seller",t:S.qk==="gang5"?(G.flags.loanWiped===1?(G.flags.loanWiped=2,"Gold Helmet Boss is down!! The whole market is free! His debt book got burned, and the camp's loan is gone too!"):"The Golden Helmet boss is down!! The whole market is free!"):"They're gone! They rode off on their bikes! Thank you, dear"},{n:b.a,f:"happy",l:"fight",t:S.qk==="gang5"?"This market has protection now. Its name is Sirichai Camp!":"Anyone who bullies this market goes through Sirichai first!"},{n:"nar",t:"By evening, a brown envelope with no sender is tucked into the camp mailbox"}],fin,{bg:"market_morning",look:"fight"});return;}
    playScene([{n:"npc",who:op.name,t:"Ha! Some fight camp! Tell the vendors to get the interest ready!"},{n:b.a,f:"sad",l:"fight",t:"…I'm sorry, auntie. Next time I won't lose"},{n:"nar",t:"The vendor says it's okay. They'll be back, and the camp will get another chance"}],()=>{G.gang.nextAbs=gameWeek(G)+3;fin();},{bg:"market_morning",look:"fight"});return;}
  if(win&&S.pay){addMail(G,{kind:"take",from:S.from||"Client",title:"Fee as agreed",body:S.q==="cow"?"Your fee plus a bucket of fresh milk (the milk was gone within ten minutes, courtesy of the camp's fighters)":S.q==="rooster"?"Your fee plus two trays of eggs. The bantam went home to sulk; the owner says it had never lost before":"Ringside bets pooled by the crowd. The whole subdistrict is talking about this fight",amt:S.pay});G.rep+=.6;}
  if(S.q==="challenge")op&&(win?G.rep+=1:0);
  if(S.q==="belt"){const venue=S.venue||"tha",V=STADIUMS[venue],slot=beltStore(G,venue),B=slot[S.div];
    if(win&&!S.defend){slot[S.div]={id:me.id,def:0,since:G.week};G.rep+=3;me.belts=(me.belts||0)+1;
      recordHonor(G,"belt",me.id,S.div,G.week,venue==="tha"?null:venue,op?op.name:null,op?op.id:null);playHonorQueue(fin);return;}
    if(win&&S.defend){B.def++;G.rep+=1.5;recordHonor(G,"defense",me.id,S.div,G.week,venue==="tha"?null:venue,op?op.name:null,op?op.id:null);playHonorQueue(fin);return;}
    if(!win&&S.defend){slot[S.div]={id:op.id,def:0,since:G.week};playScene([{n:"nar",t:`The ${V.name} belt changes hands to ${op.name}`},{n:me.id,f:"sad",l:"fight",t:"I will win it back"}],fin,{bg:V.scene,look:"fight"});return;}
    if(!win&&!S.defend&&B)B.def++;}
  fin();}

// first time — the market scene, then straight into the ring
function gangEventSteps(){const R=questFighters();const steps=[{n:"nar",t:"Saturday morning, the fresh market by the temple. Shouting comes from a vegetable stall"},
  {n:"npc",who:"Auntie Sri, the vegetable seller",t:"I really don't have it, young man. Half my vegetables rotted this month, let me pay next week…"},
  {n:"npc",who:"Red-Helmet Grunt",t:"Twenty percent a month, auntie! Don't pay today and tomorrow this stall is gone!"},
  {n:"coach",t:"The helmet gang… loan sharks charging twenty percent a month, bleeding the market dry for years"},
  {n:"kati",f:"angry",l:"train",t:"Manager! Muay Thai is for protecting people who can't fight back. We can't just stand here!"},
  {choice:[...R.slice(0,3).map(f=>({t:`Send ${f.name} to handle it (fight now · fatigue ${Math.round(f.fatigue)})`,fx:()=>{UI.qpend={q:"gang",qk:"gang1",fid:f.id};},then:[{n:"npc",who:"Red-Helmet Grunt",t:`Huh? A girl fighter? ${f.name}? Bring it, you'll learn these helmets aren't just for show!`}]})),
    {t:"Call the police instead (no fight)",fx:()=>{UI.qpend=null;G.gang={st:0,nextAbs:gameWeek(G)+6,skip:1};},then:[{n:"nar",t:"The police arrive fifteen minutes too late. The helmet gang is gone. Auntie Sri lets out a long sigh"},{n:"kati",f:"sad",l:"train",t:"…Next time I see them, I won't let it go"}]}]}];return steps;}
function questExtra(done,rng){if(!G||G.ended)return false;G.gang=G.gang||{st:0,next:0};
  const again=G.gang.skip&&G.gang.st===0&&!G.seen.q_gang_again&&gameWeek(G)>=(G.gang.nextAbs||0);
  const ok=(!G.seen.q_gang_first||again)&&G.week>=6&&G.week<=44&&questFighters().length;
  if(!ok||rng()>=(G.loan>0?[.5,.5,.6,.7][loanTier(G)]:.2))return false;if(G.seen.q_gang_first)G.seen.q_gang_again=true;G.seen.q_gang_first=true;
  UI.qpend=null;playScene(gangEventSteps(),()=>{const p=UI.qpend;UI.qpend=null;if(!p){done();return;}G.gang.st=Math.max(G.gang.st,0);startQuest({q:"gang",qk:"gang1"},p.fid,done);},{bg:"market_morning",look:"train"});return true;}

// ---------- modals ----------
/* v1.89.24: the Loy Krathong invitation glows green until it is read and the gauntlet has been played once */
function loyMailHot(m){evSettle(m);if(m.kind==="event"&&(m.ev==="kongka"||m.ev==="thief"||m.ev==="tuy"||m.ev==="xtum"||m.ev==="dress"||m.ev==="qshow"))return !m.done&&!m.expired;if(m.kind==="event"&&m.ev==="xmas")return !!(typeof xmasOf==="function"&&xmasOf(G)); /* v1.91.318 (Man): the Christmas letter always has the green event frame; it blinks while something is left today (xmasHot), then goes calm */return m.kind==="event"&&m.ev==="loy";} /* v1.90.4: the Loy invitation always glows green so it is easy to find again */
/* v1.91.72 (Man): Naka League letters are green with a blinking green frame, regional letters have a blinking blue frame, the black card is black with a blinking red frame */
function mailTone(m){if(m.tone)return m.tone;const f=String(m.from||"");if(/ไม่มีชื่อผู้ส่ง|no sender/i.test(f))return "black";if(/นาคา|Naka|ไม่ลงชื่อ|Unsigned/i.test(f))return "naka";if(/แชมป์ภาค|regional champ/i.test(f))return "region";return "";}
/* v1.91.517 (Man): deleting asks in its own small popup — how many, can't be undone, a red button */
const mdelPop=(t,sub,btn)=>`<div class="skpop-ov"><div class="px skpop mdelp" role="alertdialog" aria-modal="true" aria-label="${t}"><h3>${t}</h3><p>This can't be undone ${sub?` · ${sub}`:""}</p><div class="mdelb"><button class="btn" data-act="mdelno">Keep</button>${btn}</div></div></div>`;
function mailListHTML(){evMailSweep(G);dmMail(G);const L=(G.mail||[]).filter(m=>!mailHid(m));
  /* v1.91.517 (Man: "too full, make it a small popup like the gift box") — what still needs an answer comes first, two short lines a letter, the list scrolls inside the box, delete sits at the foot */
  const nd=mailDelN();const bulk=nd?`<div class="mdelbar"><button class="btn sm ghost" data-act="mdelall">🗑 Delete read (${nd})</button></div>${UI.mdelAll?mdelPop(`Delete read letters: ${nd}?`,"Event and unanswered letters are kept",`<button class="btn primary" data-act="mdelallok">Delete ${nd}</button>`):""}`:"";
  /* v1.91.587 (Man, 29 Dec): the four-region invitation stays on top of bills and runaway roosters until it is read and the first road trip is planned */const rg1=m=>m.rgi&&G.region&&(!m.read||!G.region.trip&&!Object.values(G.region.belts||{}).some(b=>b&&Object.keys(b).length));
  const rank=m=>m.done||m.expired?3:rg1(m)?-1:!m.read?0:mailOpen(m)?1:2,S=[-1,0,1,2,3].flatMap(r=>L.filter(m=>rank(m)===r));
  return `<h2 class="mailh">${MAILBOX_PX} Mailbox</h2>${S.length?`<div class="mlist2">${S.map(m=>`<button class="mrow2 ${m.read?"":"unread"} ${mailOpen(m)?"act":""} ${m.done||m.expired?"old":""} ${loyMailHot(m)?"loyev"+((m.ev==="loy"&&(loyOf(G)||{}).runs)||m.read?" calm":""):""} ${(t=>t?"t"+t+(t==="black"&&!m.done?" hot":""):"")(mailTone(m))}" data-act="mopen" data-v="${m.id}"><span class="mt"><b>${esc(m.title)}</b><small><i class="mk ${m.kind}">${m.ev==="inv"?"Invite":m.ev==="dc"?"Community":m.ev==="fav"||m.ev==="want"?"Vote":{letter:"Letter",take:"Money",pay:"Invoice",quiz:"Quiz",quest:"Request",job:"Job",event:"Event",loan:"Loan",lotto:"Lottery",dm:"Special event",lg:"Special event",spb:"Sponsors"}[m.kind]||"Letter"}</i>${!m.done&&!m.expired&&m.expAbs!=null?`<em>By week ${((m.expAbs-1)%52)+1}</em>`:m.kind==="event"&&EV_SHOWN.includes(m.ev)?`<em>By week ${((m.wk||1)%52)+1}</em>`:""}<span>${m.expired?"Expired · ":m.done?"Handled · ":""}${esc(m.from)}</span></small></span>${!m.read&&!m.expired?'<i class="dot"></i>':""}</button>`).join("")}</div>`:`<p class="lead">No mail yet</p>`}${bulk}`;}
function letterHTML(m){m.read=true;let act="";
  if(m.kind==="take")act=m.done?`<p class="meta center">Received ${fmt(m.amt)}</p>`:`<button class="btn primary" data-act="mtake" data-v="${m.id}">Collect ${fmt(m.amt)}</button>`;
  if(m.kind==="pay")act=m.done?`<p class="meta center">${m.paid?"Paid":"Didn't pay (fame −0.3)"}</p>`:m.expired?"":`<button class="btn" data-act="mskip" data-v="${m.id}">Don't pay (fame −0.3)</button><button class="btn primary" data-act="mpay" data-v="${m.id}" ${G.cash<m.amt?"disabled":""}>Pay ${fmt(m.amt)}</button>`;
  if(m.kind==="quiz")act=m.done?`<p class="meta center">${m.ok?`Correct! You won ${fmt(m.amt)}`:`Wrong! The answer was "${esc(m.opts[m.ans])}"`}</p>`:m.expired?"":`<p class="qz"><b>${esc(m.q)}</b></p><div class="qopts">${m.opts.map((o,i)=>`<button class="btn" data-act="mquiz" data-v="${m.id}" data-k="${i}">${esc(o)}</button>`).join("")}</div>`;
  if(m.kind==="job"&&m.job==="run")act=m.done?`<p class="meta center">${m.declined?"Didn't take the dare":m.won?"Beat Suea Dam at the temple yard!":"Lost at the temple yard"}</p>`:m.expired?`<p class="meta center">Expired</p>`:`<span class="mgtag">${JOY_PX}MINIGAME</span><button class="btn" data-act="mrdecl" data-v="${m.id}">Decline</button><button class="btn primary" data-act="mrplay" data-v="${m.id}">${JOY_PX} Accept</button>`;
  else if(m.kind==="job")act=m.done?`<p class="meta center">${m.declined?"Didn't go":m.grade?`Helped out · grade ${m.grade}`:"Sent someone to help: ฿550"}</p>`:m.expired?`<p class="meta center">Expired</p>`:`<span class="mgtag">${JOY_PX}MINIGAME</span><button class="btn" data-act="mjdecl" data-v="${m.id}">Too busy</button><button class="btn" data-act="mjskip" data-v="${m.id}">Send someone (฿550)</button><button class="btn primary" data-act="mjplay" data-v="${m.id}">${JOY_PX} Help in person</button>`;
  if(m.kind==="dm"){if(!UI.dmSel)UI.dmSel=roster(G).filter(dmCanEnter).slice(0,1).map(f=>f.id);act=dmLetterAct(m);}
  if(m.kind==="lg")act=leagueOn(G)?`<button class="btn primary" data-act="ladopen" data-v="month">See the stages ▸</button>`:`<p class="meta center">Expired</p>`;
  if(m.kind==="event")act=evMailAct(m);
  if(m.kind==="pduel")act=pdMailAct(m);
  if(m.kind==="camp")act=campMailAct(m);
  if((m.bk||m.lg)&&typeof REGION!=="undefined"&&REGION.letterAct)act=REGION.letterAct(m); /* v1.91.72: Krerk's black card is the way into the warehouse */
  if(m.rgi&&!act&&G.region)act=`<button class="btn primary" data-act="rgfromletter">${"Open the Four Regions page ▸"}</button>`; /* v1.91.578: the invitation only said where to go; now it opens the page */
  if(m.kind==="loan")act=m.done?`<p class="meta center">${m.took?"Loan taken":"Card binned"}</p>`:!loanOk(G)?`<p class="meta center">${loanTier(G)>=LOAN_TIERS?"All 3 tiers used — pay back before borrowing again":"Cash is out of the danger zone. No need for this card."}</p>`:`<button class="btn" data-act="mloanno" data-v="${m.id}">Bin the card</button><button class="btn red" data-act="mloan" data-v="${m.id}">See loan ${fmt(loanAmt(G))}</button>`;
  if(m.kind==="lotto")act=lottoLetterAct(m);
  if(m.kind==="quest")act=m.done?`<p class="meta center">${m.declined?"Declined":"Fighter sent"}</p>`:m.expired?`<p class="meta center">Expired</p>`:`<button class="btn" data-act="mdecl" data-v="${m.id}">Not going</button><button class="btn primary" data-act="macc" data-v="${m.id}">Take the job · choose a fighter</button>`;
  const opp=m.qk?QK[m.qk]:m.npc?G.F[m.npc]:null;
  return `<div class="letter px ${(t=>t?"tl-"+t:"")(mailTone(m))}"><div class="lhead"><small>From</small><b>${esc(m.from)}</b><small>Week ${m.wk}</small></div><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p>${m.kind==="dm"?dmLetterPick(m):m.kind==="pduel"?pdPickHTML(m):""}
   ${m.kind==="take"||m.kind==="pay"?`<p class="lamt ${m.kind}">${m.kind==="take"?"+":"−"}${fmt(m.amt)}</p>`:""}
   ${opp&&m.kind==="quest"?`<div class="qopp">${m.qk?`<canvas width="96" height="96" data-qsprite="${QK[m.qk].sprite}"></canvas>`:faceImg(opp)}<span><b>${esc(opp.name)}</b><small>${m.q==="belt"?`5 rounds · opponent power ${ovr(opp.a).toFixed(1)}`:m.q==="challenge"?"Exhibition, off the record":"Fight now · off the record and rankings · extra fatigue"}${m.pay?` · fee ${fmt(m.pay)}`:m.q==="gang"?" · reward arrives by mail":""}</small></span></div>`:""}</div>
   <div class="mfoot lact">${act}</div><div class="mdelrow">${mailDelRow(m)}</div>`;}
/* v1.91.126 (player report): a belt defense always lists its holder, even one whose division no longer matches the belt (old saves let a fighter take another division's belt); fighters who cannot go now are greyed with the reason instead of tapping to nothing */
const qpickOK=(m,f)=>!m||m.q!=="belt"||(m.defend?m.defend===f.id:f.div===m.div);
function qpickWhy(f){return f.injury?`Injured ${f.injury} weeks`:isBooked(G,f.id,G.week)?"has a bout this week":"";}
function qpickHTML(mid){const m=(G.mail||[]).find(x=>x.id===mid);const R=roster(G).filter(f=>qpickOK(m,f));
  return `<h2>Who will you send?</h2><p class="meta">${m?esc(m.title):""} · fight right now, extra fatigue, off the record</p><div class="qpick">${R.length?R.map(f=>{const why=qpickWhy(f);return `<button class="qpf px" data-act="qsend" data-id="${f.id}" data-v="${mid}" ${why?"disabled":""}>${faceImg(f,"sm")}<span><b>${esc(f.name)} Lv.${f.lvl}</b><small>${why||`Fatigue ${Math.round(f.fatigue)} · readiness ${condition(f)}`}</small></span></button>`;}).join(""):`<p class="meta">${m&&m.defend?"The belt holder is no longer in the camp — tap \"Decline\" on the letter":m&&m.q==="belt"?`The camp has no fighter in division ${esc(m.div)}`:"No fighter can go right now"}</p>`}</div>`;}
// cash flow & fame graphs
function lineSVG(pts,key,col,fmtY){if(pts.length<2)return `<p class="meta">Not enough data yet, play another week`;const W=320,H=130,P=26;const ys=pts.map(p=>p[key]);let mn=Math.min(0,...ys),mx=Math.max(...ys);if(mx===mn)mx=mn+1;
  const x=i=>P+(W-P-6)*i/(pts.length-1),y=v=>H-16-(H-28)*(v-mn)/(mx-mn);const d=pts.map((p,i)=>`${i?"L":"M"}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join("");
  const z=mn<0?`<line x1="${P}" x2="${W-6}" y1="${y(0)}" y2="${y(0)}" class="g0"/>`:"";
  return `<svg class="lsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Chart"><line x1="${P}" x2="${W-6}" y1="${H-16}" y2="${H-16}" class="gax"/>${z}<path d="${d}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round"/>
   ${pts.map((p,i)=>`<rect x="${x(i)-2}" y="${y(p[key])-2}" width="4" height="4" fill="${col}"><title>Week ${p.w}: ${fmtY(p[key])}</title></rect>`).join("")}
   <text x="${P-4}" y="${y(mx)+4}" text-anchor="end" class="gt">${fmtY(mx)}</text><text x="${P-4}" y="${y(mn)+4}" text-anchor="end" class="gt">${fmtY(mn)}</text>
   <text x="${x(0)}" y="${H-3}" class="gt">Wk ${pts[0].w}</text><text x="${x(pts.length-1)}" y="${H-3}" text-anchor="end" class="gt">Wk ${pts[pts.length-1].w}</text></svg>`;}
const kfmt=v=>Math.abs(v)>=1000?(v<0?"-":"")+"฿"+(Math.abs(v)/1000).toFixed(Math.abs(v)>=10000?0:1)+"k":fmt(v);
function cashflowHTML(){const H=(G.history||[]);const inc=classIncome(G),up=upkeep(G),wg=wages(G),sp=G.sponsorWk||0,debt=G.debt>0&&(G.week%4===0)?Math.min(5000,G.debt):0,net=inc+sp-up-wg;
  const tip=net<0?(G.cash/-net<6?`Regular costs exceed income. Cash lasts about ${Math.max(1,Math.floor(G.cash/-net))} weeks. Take a fight or check the mailbox for income`:`Regular costs exceed income. You'll rely on fight purses, more students, or lower wages`):`Regular income covers costs, leaving per week ${fmt(net)} you can save for camp upgrades`;
  const full=studentDemand(G)>studentCap(G),dis=G.disaster&&G.disaster.untilAbs!=null&&gameWeek(G)<G.disaster.untilAbs;
  const why=dis?`Tuition income is down because ${esc(G.disaster.name)}`:full?`Students wanting to join: ${studentDemand(G)} but the camp only takes ${studentCap(G)} · ${capWayText(G)?capWayText(G)+" for more students":"the camp is at its student limit"}`:`Tuition per student ${fmt(studentFee(G))} per week`;
  const row=(l,v)=>v?`<div class="kv-row"><span>${l}</span><b class="num ${v<0?"neg":"pos"}">${v<0?"−":"+"}${fmt(Math.abs(Math.round(v)))}</b></div>`:"";
  const R=H.slice(-5).map((h,i,a)=>i?{...h,d:h.cash-a[i-1].cash}:null).filter(Boolean).reverse();
  return `<h2>Finances</h2><div class="bigcash"><small>Cash right now</small><b class="num">${fmt(G.cash)}</b><span class="num ${net<0?"negt":"post"}">${net<0?"−":"+"}${fmt(Math.abs(net))} per week</span></div>
   <div class="ctip"><img src="${ASSET}coach.webp" alt=""><span>${tip}</span></div>
   <h3>Regular weekly money</h3>${row(`Tuition: ${students(G)} students`,inc)}${row("Sponsor",sp)}${row("Camp upkeep",-up)}${row("Fighter and coach wages",-wg)}${debt?row("Grandpa Chai's debt payment (every 4 weeks)",-debt):""}
   <p class="meta">${why} · Upkeep grows with each upgrade · Fight purses and events are counted when they happen</p>
   ${G.merch?merchMonthHTML(G):""}
   <h3>Last 4 weeks</h3>${R.length?R.map(h=>`<details class="cfw"><summary><span>Week ${h.w}${h.fight?" · fight purse":""}</span><b class="num ${h.d<0?"negt":"post"}">${h.d<0?"−":"+"}${fmt(Math.abs(Math.round(h.d)))}</b></summary>
     ${row("Tuition",h.inc)}${row("Sponsor",h.sponsor||0)}${row("Fight purses",h.fight||0)}${row("Camp upkeep",-(h.up||0))}${row("Wages",-(h.wg||0))}${row("Debt payment",-(h.debt||0))}${row("Merch sales",h.mr||0)}${h.frn?row("Foreign students (net)",h.frn):""}${row("Merch production",-(h.mc||0))}${row("Events, upgrades and other",(h.oth||0)-(h.mr||0)+(h.mc||0))}</details>`).join(""):`<p class="meta">No history yet. Finish your first week to see entries</p>`}`;}
/* what fame does right now, one tile per system it reaches */
function repLinks(G){const L=[["Fight purses",`+${Math.round((repPurse(G)-1)*100)}%`],["Want to join",`+${Math.round(repStu(G))}`]];
  if(G.fac&&G.fac.shop)L.push(["Shop speed",`+${Math.round(((.8+Math.min(.4,(G.rep||0)/150))/.8*(1+repMore(G,"shop"))-1)*100)}%`]);
  if(G.sponsorWk)L.push(["Sponsor / week",fmt(G.sponsorWk)]);
  if(!G.casual&&G.branch&&Object.keys(G.branch).length&&typeof brMainRep==="function")L.push(["Branch students",`+${Math.round(brMainRep(G)*.12)}`]);
  if(repMore(G,"road"))L.push(["Regional trips",`−${Math.round(repMore(G,"road")*100)}%`]);
  return L;}
function repgraphHTML(){const r=G.rep||0,S=repSteps(),N=repNext(G),ix=repIx(G),st=S.find(([n])=>r<n),nx=N&&(!st||st[0]>=N.T.min)?[N.T.min,N.T.n]:st,pv=[...S].reverse().find(([n])=>r>=n),lo=Math.max(pv?pv[0]:0,REP_TIERS[ix].min),hi=nx?nx[0]:Math.max(lo+1,r),hold=N&&N.hold;
  const TT=G.casual?REP_TIERS.slice(0,5):REP_TIERS,row=(T,k)=>{const cur=k===ix,got=k<=(G.repT||0)||k<ix,lk=!got&&!cur&&!repOpen(G,k);return `<div class="rl ${cur?"cur":""} ${got?"got":""} ${k>ix+1?"far":""}"><b class="num">${T.min}</b><span><i>${T.n}${cur?`<em>Now</em>`:lk?`<em class="lk">${T.lk.t}</em>`:""}</i>${T.p&&!cur?`<small>${T.p}</small>`:""}</span></div>`;}; /* the step we are on: its effects are the tiles above */
  /* v1.91.617 (Man, 31 Dec 2026, 01:34: "is this confusing, or is it right?"): when the story is what holds the step back, say so and lead there; a full bar that cannot move is not drawn */
  const LK=repLinks(G),rgo=hold&&N.k>=5&&G.region&&REGION_LIVE;
  return `<h2>Camp fame <small class="meta">· ${repTier(G).n}</small></h2><div class="repg"><div class="repg-h"><b class="num">${r.toFixed(1)}</b><span>${hold?"This step is full":nx?`${(nx[0]-r).toFixed(1)} more to unlock: ${nx[1]}`:"Everything unlocked"}</span></div>
    ${hold?`<button class="replock" data-act="${rgo?"arcgo":"arcmap"}" ${rgo?`data-v="region"`:""}><i>🔒</i><span><small>One thing left</small><b>${N.T.lk.t}</b>${G.repBank>=.1?`<small>Added after that: +${G.repBank.toFixed(1)}</small>`:""}</span><em>${rgo?"Go there":"Story map"} ▸</em></button>`
    :`<div class="gauge" role="img" aria-label="Fame ${r.toFixed(1)}"><i style="width:${Math.round(100*clamp((r-lo)/(hi-lo),0,1))}%"></i></div><div class="repg-f"><small class="num">${lo}</small><small class="num">${nx?hi:""}</small></div>`}</div>
   <div class="replk n${LK.length}">${LK.map(([l,v])=>`<span><b class="num">${v}</b><small>${l}</small></span>`).join("")}</div>
   <h3>Camp steps</h3><div class="replad">${TT.map((T,k)=>k<ix?"":row(T,k)).join("")}</div>
   <p class="meta">Comes from wins, camp activities, hosting shows and full decor sets · without wins it slowly drops to ${repFloor(G)}</p>
   ${(()=>{const R=([n,t])=>`<div class="${r>=n?"on":""}"><b>${r>=n?"✓":n}</b><span>${t}</span></div>`,dn=S.filter(([n])=>r>=n&&n!==60&&n!==80),up=S.filter(([n])=>r<n&&n!==60&&n!==80);/* what is still ahead stays open, what is done folds away; 60 and 80 are steps of the ladder above */
     return `${up.length?`<div class="replist">${up.map(R).join("")}</div>`:""}${dn.length?`<details class="repdone"><summary>Unlocked <b class="num">${dn.length}</b></summary><div class="replad">${TT.slice(0,ix).map(row).join("")}</div><div class="replist">${dn.map(R).join("")}</div></details>`:""}`;})()}`;}
// fight calendar under the rankings
/* v1.87: the calendar also shows birthdays, festivals and the camp beauty contest */
function calEvents(w){const E=[],S=G.season||1;
  for(const id of (typeof BDAY_DM!=="undefined"?Object.keys(BDAY_DM):["kati","mali","rin","ploy","fah"])){const f=G.F[id];if(f&&(f.camp==="player"||f.met)&&typeof bdayWeek==="function"&&bdayWeek(id)===w)E.push({ic:"🎂",t:`Birthday: ${f.name}`});}
  const FE={26:["🏮","Loy Krathong"],32:["🎆","New Year"],37:["🙏","Annual wai kru"],47:["💦","Songkran"]};if(FE[w])E.push({ic:FE[w][0],t:FE[w][1]});if(typeof LOTTO_WK!=="undefined"&&LOTTO_WK.some(x=>x+2===w))E.push({ic:"🎟️",t:"Lottery results"});
  /* v1.88 yearly theme marks */const yk=typeof ytKey==="function"&&ytKey(G);if(yk){const T=YEAR_THEMES[yk];if(T.from!=null&&w>=T.from&&w<=T.to)E.push({ic:T.ic,t:T.name});
    if(yk==="sponsor"&&G.yt.acc&&w===40)E.push({ic:"💼",t:"Sponsor deadline: 8 wins"});}
  if(typeof CONTEST_WEEK!=="undefined"&&w===CONTEST_WEEK){const c=G.contests&&G.contests[S];E.push({ic:"🌸",t:c&&c.rank?`Camp beauty contest · placed #${c.rank}`:"Camp beauty contest: the District Chief inspects the camp"});}
  return E;}
function calendarHTML(){const past={},next={};for(const c of G.cal||[])if(c.season===(G.season||1)||c.absWeek>=gameWeek(G)-G.week+1)(past[c.wk]=past[c.wk]||[]).push(c);for(const b of G.bookings)if(G.F[b.a]&&G.F[b.a].camp==="player")(next[b.week]=next[b.week]||[]).push(b);
  const mark={20:"Subdistrict cut",40:"District cut",44:"Semifinal",49:"Final"};
  return `<section class="px card cal"><div class="card-h"><h3>Calendar · Year ${G.season||1}</h3><span class="legend"><i class="cw"></i>Win <i class="cl"></i>Loss <i class="cn"></i>Upcoming</span></div>
   <div class="calg">${Array.from({length:52},(_,i)=>i+1).map(w=>{const p=past[w],n=next[w];const r=p?(p.some(c=>c.res==="W")?(p.every(c=>c.res==="W")?"w":"m"):p.some(c=>c.res==="D")?"d":"l"):"";
     const ev=calEvents(w);return `<button class="cday ${w<G.week?"gone":""} ${w===G.week?"now":""} ${p?"has "+r:""} ${n?"nx":""} ${mark[w]?"mk":""} ${ev.length?"ev":""}" data-act="calday" data-v="${w}" ${p||n||ev.length?"":"tabindex=\"-1\""} title="${[mark[w]||""].concat(ev.map(e=>e.t)).filter(Boolean).join(" · ")}" aria-label="Week ${w}${p?" has fight results":n?" has a booked fight":""}${ev.map(e=>" "+e.t).join("")}">${ev.length?`<u>${ev.slice(0,2).map(e=>e.ic).join("")}</u>`:""}<b>${w}</b>${p||n?`<i>${p?p.length:""}${n?"●":""}</i>`:""}${mark[w]?`<s></s>`:""}</button>`;}).join("")}</div>
   <p class="meta">Tap a week for fight results and events · 🎂 birthday · 🏮🎆💦 festival · 🌸 camp beauty contest · gold underline = cut-off weeks (20, 40) and semi-final/final (44, 49)</p></section>`;}
function caldayHTML(w){const p=(G.cal||[]).filter(c=>c.wk===w&&(c.season===(G.season||1)||c.absWeek>=gameWeek(G)-G.week+1)),n=G.bookings.filter(b=>b.week===w&&G.F[b.a]&&G.F[b.a].camp==="player");
  const ev=calEvents(w);return `<h2>Week ${w}${typeof weekDateLabel==="function"?` <small class="meta">· ${weekDateLabel(w)}</small>`:""}</h2>${ev.map(e=>`<div class="calres px ev"><b>${e.ic} ${esc(e.t)}</b></div>`).join("")}${p.map(c=>{const me=G.F[c.a];return `<div class="calres px ${c.res==="W"?"w":c.res==="L"?"l":"d"}"><b>${esc(me?me.name:c.a)} ${c.res==="W"?"Win":c.res==="L"?"Loss":"Draw"} ${esc(c.bn)}</b><span class="meta">${TIER[c.tier]?(c.tierName||TIER[c.tier].name):""} · ${esc(c.type||"")} · earned ${fmt(c.pay||0)}</span><span class="cards">${(c.cards||[]).map((k,i)=>`<i>R${i+1} ${k[0]}–${k[1]}</i>`).join("")}</span></div>`;}).join("")}
   ${n.map(b=>`<div class="calres px nx"><b>${esc(G.F[b.a].name)} vs ${esc(G.F[b.b].name)}</b><span class="meta">Booked · ${(b.tierName||TIER[b.tier].name)} · ${b.rounds} rounds</span></div>`).join("")}${!p.length&&!n.length?`<p class="meta">No camp fights this week</p>`:""}`;}
const RANK_HELP=`<ul class="fp-list"><li><b>Win = 3 points</b> (beat a stronger fighter +1) · draw 1 · loss 0 — only "subdistrict/district" fights count</li><li><b>Weeks 1–20, subdistrict round:</b> the top 4 of each division advance to the district round</li><li><b>Weeks 21–40, district round:</b> points reset, the top 4 go to the provincial semis</li><li><b>Week 44 semis · week 49 provincial final</b>: big prize money and top fame</li><li>Temple-fair, special and off-the-books fights <b>give no points</b>, but do give money, EXP and fame</li></ul>`;
const XMODAL={
  mail:()=>({body:mailListHTML(),foot:false}),
  letter:m=>{const x=(G.mail||[]).find(y=>y.id===m.id);return x?{body:letterHTML(x),foot:false}:{body:mailListHTML(),foot:true};},
  qpick:m=>({body:qpickHTML(m.id),foot:true}),
  cashflow:()=>({body:cashflowHTML(),foot:true}),
  repgraph:()=>({body:repgraphHTML(),foot:true}),
  calday:m=>({body:caldayHTML(m.w),foot:true}),
  rankhelp:()=>({body:`<h2>How do rankings work?</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span>${G.casual?`<b>${coachNm()}:</b> this year, take ${esc(casName(G,casPick(G)))} into the division's <b>top 4</b>, through both qualifiers, then go for the provincial title`:`<b>Kru Daeng:</b> this season's goal is to take Kati ${G.F.mali.camp==="player"?" and Mali":""} into the division's <b>top 4</b>, through both cuts, then face Golden Tiger in the final`}</span></div>${RANK_HELP}`,foot:true}),
  declo:m=>{const o=G.offers.find(x=>x.id===m.id);if(!o)return {body:"",foot:true};return {body:`<h2>Decline this offer?</h2><p>${esc(G.F[o.a].name)} vs ${esc(G.F[o.b].name)} · Week ${o.week} · ${(o.tierName||TIER[o.tier].name)}</p><p class="meta">The offer will disappear from the list (decline the same person often and they may write you a challenge)</p><div class="mfoot"><button class="btn ghost" data-act="closeModal">No</button><button class="btn primary" data-act="declyes" data-v="${o.id}">Decline</button></div>`,foot:false};}};
Object.assign(ACT,{
  mail:()=>{UI.mdelAsk=null;UI.mdelAll=0;UI.modal={type:"mail"};render();},
  mopen:d=>{UI.dmSel=null;UI.mdelAsk=null;UI.mdelAll=0;UI.modal={type:"letter",id:d.v,box:1};render();save();},
  mdel:d=>{UI.mdelAsk=d.v;render();},
  mdelno:()=>{UI.mdelAsk=null;UI.mdelAll=0;render();},
  mdelok:d=>{UI.mdelAsk=null;const m=(G.mail||[]).find(x=>x.id===d.v);if(mailDel([d.v],1)){evDelNote(m);toast("Letter deleted");}UI.modal={type:"mail"};render();save();},
  mdelall:()=>{UI.mdelAll=1;render();},
  mdelallok:()=>{UI.mdelAll=0;const n=mailDel((G.mail||[]).filter(m=>m.read).map(m=>m.id));toast(`Deleted ${n} letters`);render();save();},
  mtake:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;G.cash+=m.amt;m.done=true;AU.sfx("gift");toast(`Received ${fmt(m.amt)}`);save();render();},
  mpay:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done||G.cash<m.amt)return;G.cash-=m.amt;m.done=true;m.paid=true;AU.sfx("ui");save();render();},
  mskip:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;G.rep=Math.max(0,G.rep-.3);m.done=true;save();render();},
  mquiz:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;m.ok=+d.k===m.ans;if(m.ok){G.cash+=m.amt;AU.sfx("level");}else AU.sfx("miss");save();render();},
  mjdecl:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;m.declined=true;save();render();},
  mjskip:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;G.cash+=550;G.dust=(G.dust||0)+1;roster(G).forEach(f=>f.morale=clamp(f.morale+3,0,100));AU.sfx("ui");toast("Auntie Taew says thanks: ฿550 · ✦ +1");save();render();},
  mrdecl:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;m.declined=true;save();render();},
  mrplay:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done||m.expired)return;UI.modal=null;render();const o=runDareRival(m.final);
    BAG.st={phase:"run",mode:"run",practice:true};BAG.mount();
    RUN.pick({race:{canBack:true,label:"Temple-yard race",intro:m.final?"Suea Dam: \"Last time. No holding back!\"":"Suea Dam: \"So you came. Let's go!\"",say:won=>({n:"Suea Dam",t:m.final?(won?"…I give in. Your legs are the real thing. I'm running Yellow at sports day this year — see you on the track.":"Knew it! Suea Dam never loses to boxers three times running."):(won?"Fluke! It won't be this easy next time.":"Like I said, everyone loses to me.")}),note:`${m.final?"Last dare · ":""}${o.name} of Golden Tiger dares you to 100 m · Win = fame +1 and camp morale · Lose = a dent in your runner's morale`,dist:100,
      lanes:me=>[runLane(o,{c:"#e8b62c",eff:m.final?.94:.92,react:m.final?.24:.3}),runLane(me,{me:true,c:"#e2443c"})],
      cb:res=>{m.done=true;m.won=res.win;const D=G.dare=G.dare||{w:0,l:0,n:0};D.n++;if(res.win)D.w++;else D.l++;D.last=res.win?"W":"L";if(m.final&&res.win)D.done=true;const f=RUN.runner(),out=[];if(res.win){G.rep=(G.rep||0)+1;roster(G).forEach(x=>x.morale=clamp((x.morale||0)+4,0,100));G.dust=(G.dust||0)+3;out.push("Fame +1 · whole camp morale +4 · ✦ +3");G.flags.runDareW=(G.flags.runDareW||0)+1;}
        else if(f&&G.F[f.id]){f.morale=clamp((f.morale||0)-3,0,100);out.push(`Morale ${f.name} -3`);}
        if(f&&G.F[f.id])f.fatigue=Math.min(100,(f.fatigue||0)+5);RUN.st.res.rw=`<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;save();},
      next:()=>BAG.close()}});},
  mjplay:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done||m.expired)return;UI.modal=null;render();BAG.openMode("somtam",null,m.id);},
  mloan:d=>{ACT.loan();},
  mloanno:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;save();render();toast("Coach Daeng gives a quiet nod");},
  mdecl:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m)return;m.done=true;m.declined=true;if(m.q==="gang"&&G.gang)G.gang.nextAbs=gameWeek(G)+(G.loan>0?2:4);save();render();},
  macc:d=>{UI.modal={type:"qpick",id:d.v};render();},
  qsend:d=>{const m=G.mail.find(x=>x.id===d.v),f=G.F[d.id];if(!m||m.done||m.expired||!f||f.camp!=="player")return;{const why=qpickWhy(f);if(why){toast(`${f.name} ${why}`);return;}}if(!qpickOK(m,f))return;if(m.q==="belt"&&!m.defend){const D=beltTournament(G,m,d.id);if(!D)return;G.dm=D;m.done=true;UI.modal={type:"dm"};dmAdvance();save();render();return;}if(m.q==="belt"&&m.defend&&beltHolder(G,m.div,m.venue||"tha")?.id!==d.id)return;if(m.q==="belt"&&m.defend&&(!G.F[m.npc]||G.F[m.npc].div!==m.div||G.F[m.npc].injury||isBooked(G,m.npc,G.week))){const nc=beltChallenger(G,m.div,m.defend);if(!nc){toast("The challenger can't fight this week — try again next week");return;}m.npc=nc.id;}m.done=true;UI.modal=null;
    const spec=m.q==="belt"?{q:"belt",npc:m.npc,pay:m.pay,from:m.from,div:m.div,defend:m.defend,venue:m.venue||"tha",bg:STADIUMS[m.venue||"tha"].bg,rounds:5}:m.q==="challenge"?{q:"challenge",npc:m.npc,pay:m.pay,from:m.from}:{q:m.q,qk:m.qk,hq:m.hq,pay:m.pay,from:m.from,rounds:m.qk==="gang5"?4:3};
    const intro=m.q==="gang"&&m.hq?[{n:"nar",t:"The warehouse behind the morning market, dimly lit. Red-helmet goons sit around a table with a map. The moment Sirichai camp walks in, they all jump to their feet."},{n:"npc",who:QK[m.qk].name,t:GANG_HQ_TAUNT[m.qk]||"Finally! No market aunties to cheer for you here."},{n:d.id,f:"angry",l:"fight",t:"Here as promised!"}]
      :m.q==="gang"?[{n:"nar",t:"Morning market… more than ten motorbikes are lined up in front of the vegetable stalls"},{n:"npc",who:QK[m.qk].name,t:m.early?"My boys lost to you again and again. My name's mud! And your camp still owes me. Today I handle you myself!":m.qk==="gang5"?"I hear some fight camp is meddling in my business. Today the big boss came down himself!":m.qk==="gang4"?"My red-helmet boys got chased off by camp kids? This Silver Helmet will teach you some manners.":m.qk==="gang6"?"The boss needn't waste his strength. His right hand can handle this.":"So who chased off my boys? Come on out!"},{n:d.id,f:"angry",l:"fight",t:"Me!"}]
      :m.q==="belt"?[{n:"nar",t:`${STADIUMS[m.venue||"tha"].name}. Spotlights hit the center of the ring as the announcer calls both corners.`},{n:"npc",who:G.F[m.npc].name,t:m.defend?"That belt should be mine. Today I'm taking it back.":"Want the belt? You'll have to get through me first."},{n:d.id,f:"angry",l:"fight",t:m.defend?"Come and take it, then!":"That's exactly why I'm here!"}]
      :m.q==="challenge"?[{n:"nar",t:"The yard behind the fresh market. Crowds on both sides; someone has set up a table taking bets in red soda"},{n:"npc",who:G.F[m.npc].name,t:"So you finally came. I thought you'd run all season"},{n:d.id,f:"angry",l:"fight",t:"I wasn't running, I was busy. Now I'm free!"}]
      :(m.q==="cow"||m.q==="rooster")?runawayIntro(G,m,d.id)
      :[{n:"nar",t:"A small bantam stands on the heavy bag, chest puffed, neck feathers bristling"},{n:"npc",who:"Sia Tong",t:"Don't underestimate him. He once chased every big dog on the street"},{n:d.id,f:"happy",l:"fight",t:"Come on, chicken! I'm not a dog!"}];
    playScene(intro,()=>startQuest(spec,d.id,()=>{}),{bg:m.q==="gang"?(m.hq?"gang_hq":"market_morning"):m.q==="belt"?STADIUMS[m.venue||"tha"].scene:m.q==="challenge"?"food":m.q==="rooster"?"rooster":m.q==="cow"||m.q==="bull"?"farm":"fair",look:"fight"});},
  cashflow:()=>{UI.modal={type:"cashflow"};render();},
  repgraph:()=>{UI.modal={type:"repgraph"};render();},
  calday:d=>{const w=+d.v;if(!(G.cal||[]).some(c=>c.wk===w&&(c.season===(G.season||1)||c.absWeek>=gameWeek(G)-G.week+1))&&!G.bookings.some(b=>b.week===w)&&!calEvents(w).length)return;UI.modal={type:"calday",w};render();},
  rankhelp:()=>{UI.modal={type:"rankhelp"};render();},
  declo:d=>{UI.modal={type:"declo",id:d.v};render();},
  declyes:d=>{const o=G.offers.find(x=>x.id===d.v);if(o){G.offers=G.offers.filter(x=>x.id!==o.id);G.declAbs=gameWeek(G);if(!o.beast&&!o.fair&&!o.lab&&o.status!=="conflict"&&!isBooked(G,o.b)){G.snub=G.snub||{};G.snub[o.b]=(G.snub[o.b]||0)+1;}}UI.modal=null;save();render();},
});
// a quest sprite preview canvas (in letters)
function mountQSprites(){document.querySelectorAll("canvas[data-qsprite]").forEach(cv=>{const x=cv.getContext("2d");const sh=img(cv.dataset.qsprite+"_sheet.webp");
  LOOPS.add(t=>{if(!cv.isConnected)return;x.clearRect(0,0,cv.width,cv.height);const fr=Math.floor(t/200)%4;x.imageSmoothingEnabled=true;drawFrame(x,sh,ROW.guard,fr,cv.width/2,cv.height*.97,cv.height*.95,true);});});startLoops();}

// ---------- news bar on the camp picture ----------
/* v1.91.517 (Man: "the boxing news is gone — it should keep coming: real news, funny news, Thai-ness"): it used to stop for the whole week as soon as
   the player left the home page. Now one item passes, the band fades, and the next one comes a little later for as long as the camp is on screen.
   Camp news, a true fact, village life and a joke take turns; the label says which. × rests it until next week. Facts checked 23 Dec 2026. */
const NEWS_REAL=["February 6 is National Muay Thai Day, the day King Suea took the throne",
 "Rajadamnern Stadium held its first fights on 23 December 1945",
 "Lumpinee Stadium officially opened on 8 December 1956",
 "Women fought at Rajadamnern Stadium for the first time on 5 August 2022",
 "The International Olympic Committee gave Muay Thai full recognition in 2021",
 "Muay Thai joined the World Games for the first time in 2017, in Poland",
 "UNESCO listed Khon masked dance in 2018 and Thai massage in 2019",
 "UNESCO listed Nora, the southern Thai dance drama, in 2021",
 "UNESCO listed Songkran in 2023 and Tom Yum Kung in 2024",
 "Muay Thai is the art of eight limbs: two fists, two feet, two knees, two elbows",
 "The ringside band plays the pi chawa, klong khaek and ching, faster as the last round nears",
 "Kard chuek means fighting with rope-wrapped hands, before modern rings brought in gloves"];
const NEWS_THAI=["Temple fair tonight: fights, mor lam and a Ferris wheel. Auntie Taew saved a front spot at 3 p.m.",
 "Rain fell during the wai khru. The whole crowd opened umbrellas and the fighter danced to the end",
 "The fair announcer is looking for flip-flop owners. Three found so far, none of them match",
 "Village papaya salad contest: the winner gets a stone mortar, the loser washes it",
 "At 6 a.m. the village speakers cheered for Sirichai Gym, then moved on to fertilizer news",
 "Villagers bought lottery numbers based on fighter rankings. The first stall sold out by noon",
 "Grilled pork skewers went up one baht. Fighters asked for extra training to make it count",
 "A word from Luang Pho: the mongkhon won't fix your clinch. Go train",
 "A songthaew is covered in stickers of the girls. The driver says riders keep missing their stops",
 "Saturday market: a vegetable seller did the wai khru to loosen up, and customers lined up to learn"];
const NEWS_FUN=["Black rooster Red Tail crowed at 4 a.m. and the whole gym went running. Kru Daeng paid him in rice",
 "An old punching bag has retired. Colleagues say, 'He took a lot'",
 "The gym's third scale has broken. The fighters insist every one of them was wrong",
 "The referee counted to eight, then paused to think. The whole crowd helped with nine",
 "The orange cat has taken the red corner. The bout is delayed 20 minutes",
 "Asked for the secret of winning, a fighter said 'bed before ten'. The press room fell silent",
 "A schoolkid's essay: 'When I grow up I want to be the red corner.' Full marks",
 "The laundry by the gym now has a hand-wrap bundle, with 100 free clothes pegs"];
const NEWS_LAB={radio:"Muay radio",camp:"Boxing news",real:"True story",thai:"Village news",fun:"Funny news"},NEWS_GAP=14000;
var NEWS={el:null,q:[],i:0,wk:0,at:0};
function newsResults(){return (G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&c.wk<G.week&&c.wk>=G.week-2&&G.F[c.a]&&G.F[c.a].camp==="player"&&G.F[c.b]&&(c.res==="W"||c.res==="L")).slice(-3).map(c=>c.res==="W"?`Result: ${G.F[c.a].name} Win ${G.F[c.b].name}`:`Result: ${G.F[c.a].name} Loss ${G.F[c.b].name}`);}
function newsFeed(){const w=gameWeek(G)*5+(G.seed||0)%17,rot=(L,n)=>L.map((_,i)=>L[(w*n+i)%L.length]),fun=[...NEWS_FUN,...FUNNY_NEWS];
  const T=[...(typeof qbRadio==="function"&&typeof evOpen==="function"&&evOpen(G)&&!G.casual?[["radio",qbRadio(G)]]:[]),["camp",[...new Set([...newsResults(),...newsItems()])].filter(t=>!FUNNY_NEWS.includes(t))],["real",rot(NEWS_REAL,1)],["fun",rot(fun,3)],["thai",rot(NEWS_THAI,1)]],o=[];
  for(let i=0;i<10;i++)for(const [k,L] of T)if(L[i])o.push([k,L[i]]);return o;}
function newsDrop(quiet){const el=NEWS.el;NEWS.el=null;clearTimeout(NEWS.tm);document.body.classList.remove("hasnews");if(!el)return;if(quiet){el.remove();return;}el.classList.add("out");setTimeout(()=>el.remove(),400);}
function newsSync(){if(!NEWS)return;const box=!!document.querySelector(".camp-wrap .cvbox");
  const want=G&&!UI.ending&&UI.tab==="home"&&!UI.scene&&!UI.fight&&!UI.montage&&!UI.modal&&UI.spot==null&&UI.newsWeek!==G.week&&!!document.querySelector(".hud")&&(typeof obOpen!=="function"||obOpen("news"))&&!document.querySelector(".obnew"); /* v1.91.357: waits until the "what's unlocked" card is closed, so it never covers it */
  clearTimeout(NEWS.nx);
  if(!want){if(NEWS.el){NEWS.i++;newsDrop(true);}return;}
  if(box&&typeof nfLive==="function"&&nfLive()){if(NEWS.el){NEWS.at=Date.now()+4000;newsDrop();}NEWS.nx=setTimeout(()=>newsSync(),6000);return;} /* v1.91.618: fireworks first, news after */
  const hud=document.querySelector(".hud"),top=Math.round(hud.getBoundingClientRect().bottom)+6;
  if(NEWS.el){NEWS.el.style.top=top+"px";document.body.classList.add("hasnews");return;}
  if(NEWS.wk!==gameWeek(G)){NEWS.wk=gameWeek(G);NEWS.q=newsFeed();NEWS.i=0;NEWS.at=0;}
  if(!NEWS.q.length||(!box&&NEWS.i>=3)){UI.newsWeek=G.week;return;} /* Quick Mode has no camp picture: three items, then quiet, so the page doesn't keep moving */
  const wait=NEWS.at-Date.now();if(wait>0){NEWS.nx=setTimeout(()=>newsSync(),wait+30);return;}
  const [k,t]=NEWS.q[NEWS.i%NEWS.q.length],el=document.createElement("div");if(k==="radio")qbHeard(G,t); /* v1.91.582: what the radio said may come up on the show */el.className="newsbar nk-"+k;el.setAttribute("role","status");el.style.top=top+"px";
  el.innerHTML=`<b class="nlab">${NEWS_LAB[k]}</b><div class="ntrack"><span class="ncr">${esc(t)}</span></div><button class="nclose" aria-label="Close news">×</button>`;document.body.appendChild(el);NEWS.el=el;document.body.classList.add("hasnews");
  el.querySelector(".nclose").onclick=e=>{e.stopPropagation();UI.newsWeek=G.week;newsDrop();};
  const sp=el.querySelector(".ncr"),reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,dur=reduce?6:Math.min(16,Math.max(8,t.length/6));sp.style.animation=reduce?"none":`ncr ${dur}s linear 1 forwards`;
  NEWS.tm=setTimeout(()=>{NEWS.i++;NEWS.at=Date.now()+(box?NEWS_GAP:600);newsDrop();newsSync();},dur*1000);}

// ---------- rivals answer a loss: one scene each, then the surge shows up in their growth ----------
EVENTS.push(
 {id:"ploy_surge",look:"fight",bg:"night",when:G=>G.flags&&G.flags.beat_ploy>=1&&G.F.ploy.camp==="rival",steps:[
  {n:"nar",t:"Eleven at night. All the lights at Golden Tiger are off except in one gym"},
  {n:"nar",t:"The heavy bag has thudded at the same rhythm for three hours, not slowing one bit"},
  {n:"ploy",f:"sad",t:"…So this is how losing hurts. It's been so long I'd forgotten"},
  {n:"ploy",f:"angry",t:"Thank you, Kati. From tonight I'm no longer a prodigy. I'll be the hardest-training fighter in the province"},
  {n:"coach",t:"(word from inside the scene) Ploy asked the boss to let her sleep at the camp, training three times a day… this final won't be easy"},
  {fx:G=>{G.F.ploy.morale=Math.min(100,G.F.ploy.morale+20);}}]},
 {id:"fah_surge",look:"fight",bg:"night",when:G=>G.flags&&G.flags.beat_fah>=1&&G.F.fah.camp==="rival",steps:[
  {n:"nar",t:"Five a.m., the hill path behind Golden Tiger. A figure runs up and down for the tenth time"},
  {n:"fah",f:"angry",t:"Hngh… one more! Who said stop! Fah didn't lose because Fah's weak, Fah lost because Fah was lazy!"},
  {n:"fah",f:"sad",t:"…Next time we meet, she won't land a single punch. Just watch"},
  {n:"coach",t:"Word is Fah's a different person now, up before everyone at Golden Tiger. Watch out"}]},
 {id:"ploy_surge2",look:"fight",bg:"final",when:G=>G.flags&&G.flags.beat_ploy>=2&&G.F.ploy.camp==="rival",steps:[
  {n:"ploy",f:"angry",t:"That's twice now… the third time will be the final, and I won't leave anything to regret"},
  {n:"kati",f:"angry",t:"Me too! This time I'll beat Ploy on the day she's at her best!"}]});

// =====================================================================================
// v1.36 DEATH MATCH — a special 8-fighter knockout offer every ~10 weeks, all divisions mixed,
// fought back to back the same week. The player runs every one of the camp's fights.
// =====================================================================================
const DM_WEEKS=[6,10,14,18,22,26,30,34,38,42,46,50];
const DM_PRIZE=[0,3000,8000,18000,40000];   // by how far our best fighter got: out in QF / SF / final / champion
const DM_STAGE=["Quarterfinal","Semifinal","Final"];
const dmOfferOn=G=>!(G.dm&&!G.dm.done)&&DM_WEEKS.includes(G.week)&&!(G.dmSeenSeason===(G.season||1)&&(G.dmSeen||{})[G.week])&&!G.ended;
const dmMine=id=>G.F[id]&&G.F[id].camp==="player";
const dmCanEnter=f=>!!f&&f.camp==="player"&&!f.injury&&!isBooked(G,f.id,G.week);
function dmBuild(G,mine){mine=[...new Set(mine)].filter(id=>G.F[id]&&G.F[id].camp==="player"&&!G.F[id].injury&&!isBooked(G,id,G.week)).slice(0,3);if(!mine.length)return null;const pool=Object.values(G.F).filter(f=>!mine.includes(f.id)&&f.camp!=="player"&&!ourKid(f)&&f.camp!=="quest"&&f.camp!=="free"&&!f.injury&&f.div!=="X"&&!isBooked(G,f.id,G.week));
  /* v1.91.512: matched on real ring strength (stats + ring craft / our hidden edge), not raw stats — late-game fields carry their edge as ring craft */
  const avg=mine.reduce((s,id)=>s+effOvr(G,G.F[id]),0)/mine.length;
  const stars=["ploy","fah"].filter(id=>pool.some(f=>f.id===id));
  const rest=pool.filter(f=>!stars.includes(f.id)).map(f=>[f,Math.abs(effOvr(G,f)-(avg+.4))]).sort((a,b)=>a[1]-b[1]).map(x=>x[0].id);
  let others=[...stars,...rest].slice(0,8-mine.length);

  const slots=Array(8).fill(null);[0,4,2,6].slice(0,mine.length).forEach((p,i)=>slots[p]=mine[i]);
  const order=[7,3,5,1,6,2,4,0].filter(p=>!slots[p]);others.forEach((id,i)=>slots[order[i]]=id);
  return {wk:G.week,absWeek:gameWeek(G),slots,w:[[],[],[]],r:0,mine:[...mine],out:{},done:false};}
const dmList=D=>D.r===0?D.slots:D.w[D.r-1];
function dmWinFrom(F){const r=F.result;if(r.win==="A"||r.win==="B")return r.win;const s=F.cards.reduce((x,c)=>x+c[0]-c[1],0);return s>0?"A":s<0?"B":(F.A.landed>=F.B.landed?"A":"B");}
// play every match until it is one of ours, then stop and let the player fight it
function dmAdvance(){const D=G.dm;if(!D||D.done)return;
  while(D.r<3){const L=dmList(D);const m=D.w[D.r].length;if(m*2>=L.length){D.r++;if(D.r<3)for(const id of D.w[D.r-1])if(dmMine(id))G.F[id].fatigue=Math.max(0,G.F[id].fatigue-6);continue;}
    const a=L[m*2],b=L[m*2+1];
    if(!G.F[a]||!G.F[b]){D.w[D.r].push(G.F[a]?a:G.F[b]?b:a);continue;}/* bye */
    if(dmMine(a)||dmMine(b)){save();return;}
    const F=quickFight(G.F[a],G.F[b],(G.seed^(G.week*313))+D.r*17+m,3);D.w[D.r].push(dmWinFrom(F)==="A"?a:b);}
  D.done=true;dmFinish();}
function dmNextMatch(){const D=G.dm;if(!D||D.done||D.r>=3)return null;const L=dmList(D),m=D.w[D.r].length;return [L[m*2],L[m*2+1]];}
function dmFight(meId,opId){const D=G.dm;if(!D||D.done)return;const next=dmNextMatch();if(!next||!next.includes(meId)||!next.includes(opId)||!dmMine(meId))return;if(!G.F[opId]){D.w[D.r].push(meId);dmAdvance();UI.modal={type:"dm"};save();render();return;}const b={id:"dm"+G.week+"_"+D.r+"_"+meId,a:meId,b:opId,week:G.week,tier:"dm",rounds:D.belt?5:3,win:0,lose:0,dm:1,title:D.belt?STADIUMS[D.belt.venue].name+" · "+D.belt.div:null,bg:D.belt?STADIUMS[D.belt.venue].bg:D.qq?"bg_hall.webp":"bg_dm.webp"};
  UI.modal=null;const go=()=>openFight(b,()=>{const w=b.result;const winner=w==="A"?meId:opId,loser=w==="A"?opId:meId;D.w[D.r].push(winner);if(dmMine(loser))D.out[loser]=D.r+1;
    dmAdvance();UI.modal={type:"dm"};save();render();});
  /* v1.91.213 (Man: couldn't set a plan for bracket bouts) — the plan sheet comes up before each bout, like letter fights */
  if(typeof questPlan==="function")questPlan(b,go);else go();}
function dmFinish(){const D=G.dm;if(!D||D.paid)return;const champ=D.w[2][0];if(!champ||!G.F[champ]){D.done=true;D.paid=true;D.prize=0;save();return;}D.champ=champ;if(D.qq&&typeof qqFinish==="function"){qqFinish(D);return;}D.paid=true;if(D.belt){beltTournamentFinish(D);return;}
  let best=0;for(const id of D.mine){const lv=id===champ?4:(D.out[id]||1);best=Math.max(best,lv);}D.best=best;
  const prize=DM_PRIZE[best]||0;G.cash+=prize;G.wkFight=(G.wkFight||0)+prize;D.prize=prize;
  if(best===4){G.rep+=4;roster(G).forEach(f=>f.morale=Math.min(100,f.morale+10));recordHonor(G,"dm",champ,G.F[champ].div,D.wk,null,null,D.w[1].find(id=>id!==champ));}else if(best===3)G.rep+=1.5;
  G.dmLog=(G.dmLog||[]).concat([{wk:D.wk,champ,best,prize}]);save();}
function dmBracketHTML(){const D=G.dm;if(!D)return "";if(D.qq&&typeof qqBracketHTML==="function")return qqBracketHTML();if(D.belt)return beltBracketHTML(D);const nm=id=>id&&G.F[id]?esc(G.F[id].name):"…";
  const cell=(id,r)=>{if(!id||!G.F[id])return `<div class="dmc tbd">…</div>`;const won=(D.w[r]||[]).includes(id),lost=r<3&&D.w[r]&&D.w[r].length*2>((r===0?D.slots:D.w[r-1]).indexOf(id))&&!won;
    return `<div class="dmc ${dmMine(id)?"mine":""} ${won?"won":""} ${lost?"lost":""}">${G.F[id].canon?`<img src="${faceSrc(id,"happy")}" alt="">`:""}<b>${nm(id)}</b><small>${G.F[id].div==="A"?"Div A":"Div B"}</small></div>`;};
  const col=(L,r,title)=>`<div class="dmcol"><h4>${title}</h4>${Array.from({length:L.length/2},(_,i)=>`<div class="dmm">${cell(L[i*2],r)}${cell(L[i*2+1],r)}</div>`).join("")}</div>`;
  const pad=(L,n)=>[...L.slice(0,n),...Array(Math.max(0,n-L.length)).fill(null)];
  const nx=dmNextMatch();let foot="";
  if(D.done){const lab=["","out in the last 8","out in the semis","finished runner-up","champion!"][D.best];
    foot=`<div class="dmend ${D.best===4?"champ":""}"><b>${D.best===4?`🏆 ${nm(D.champ)} wins the Death Match!`:`Champion: ${nm(D.champ)} · our camp ${lab}`}</b><span>Prize ${fmt(D.prize||0)}${D.best===4?" · Fame +4 · whole camp morale +10":D.best===3?" · Fame +1.5":""}</span></div><button class="btn primary big" data-act="dmclose">Back to camp</button>`;}
  else if(nx){const [a,b]=nx;const both=dmMine(a)&&dmMine(b);
    foot=both?`<p class="meta center">Our own fighters meet! Choose who to control; Coach Daeng corners the other</p><div class="row2"><button class="btn gold" data-act="dmgo" data-id="${a}" data-v="${b}">Control ${nm(a)}</button><button class="btn gold" data-act="dmgo" data-id="${b}" data-v="${a}">Control ${nm(b)}</button></div>`
      :`<button class="btn primary big" data-act="dmgo" data-id="${dmMine(a)?a:b}" data-v="${dmMine(a)?b:a}">Fight! ${nm(dmMine(a)?a:b)} vs ${nm(dmMine(a)?b:a)} ▸</button><p class="meta center">${DM_STAGE[D.r]} · energy lost carries into the next round</p>`;}
  return `<h2>Death Match</h2><p class="meta">8 fighters, all divisions, knockout · not ranked · all fought this week</p>
   <div class="dmb">${col(D.slots,0,"Last 8")}${col(pad(D.w[0],4),1,"Semis")}${col(pad(D.w[1],2),2,"Final")}<div class="dmcol"><h4>Champ</h4><div class="dmm">${D.w[2][0]?cell(D.w[2][0],3):'<div class="dmc tbd">?</div>'}</div></div></div>${foot}`;}
/* v1.91.517 (Man: "ให้กดรับ และเลือกสู้ผ่านทางจดหมาย"): the offer arrives as a letter, the fighters are picked inside it */
const dmLetter=G=>(G.mail||[]).find(m=>m.kind==="dm"&&m.wk===G.week&&m.season===(G.season||1));
function dmMail(G){if(!G||G.casual||!dmOfferOn(G))return null;const m=dmLetter(G);if(m)return m;
  return addMail(G,{kind:"dm",from:"Death Match promoter",title:"An invitation to Death Match",body:"I have eight strong fighters from every division tonight. Lose and you're out, straight through to a champion, no ranking points. I'd like someone from your camp in it",exp:G.week});}
function dmLetterAct(m){if(m.done)return G.dm&&!G.dm.done&&G.dm.wk===G.week&&!G.dm.belt?`<button class="btn primary" data-act="dmopen">Continue ▸</button>`:`<p class="meta center">${m.declined?"Did not compete":"Entered"}</p>`;if(m.expired||!dmOfferOn(G))return `<p class="meta center">Expired</p>`;
  const sel=UI.dmSel||[];return `<button class="btn" data-act="dmno">Skip it</button><button class="btn primary" data-act="dmstart" ${sel.length?"":"disabled"}>${sel.length?`Enter ${sel.length} ▸`:"Pick a fighter first"}</button>`;}
const dmRows=(R,sel)=>R.map(f=>`<button class="dmpick ${sel.includes(f.id)?"on":""}" data-act="dmsel" data-id="${f.id}" ${dmCanEnter(f)?"":"disabled"}>${faceImg(f,"sm")}<span><b>${esc(f.name)} Lv.${f.lvl}</b><small>${f.injury?"Injured":isBooked(G,f.id,G.week)?"has a bout this week":`Fatigue ${Math.round(f.fatigue)} · morale ${Math.round(f.morale)}`}</small></span><i>${sel.includes(f.id)?"✓":""}</i></button>`).join("");
function dmLetterPick(m){return m.done||m.expired||!dmOfferOn(G)?"":dmPickHTML(true);}
function dmPickHTML(inLetter){const R=roster(G);const sel=UI.dmSel||[];
  if(inLetter)return `<div class="dmprize"><span>Out in round 1 ${fmt(DM_PRIZE[1])}</span><span>Out in semis ${fmt(DM_PRIZE[2])}</span><span>Runner-up ${fmt(DM_PRIZE[3])}</span><b>Champion ${fmt(DM_PRIZE[4])}</b></div><p class="dmask">Who goes in? <small>Up to 3</small></p><div class="list">${dmRows(R,sel)}</div>`;
  return `<h2>Death Match</h2><p class="meta">The promoter gathers 8 strong fighters from every division, knockout, all in one day. Who will ${"Sirichai"} Camp send? (up to 3)</p>
   <div class="dmprize"><span>Out in first round ${fmt(DM_PRIZE[1])}</span><span>Out in semis ${fmt(DM_PRIZE[2])}</span><span>Runner-up ${fmt(DM_PRIZE[3])}</span><b>Champion ${fmt(DM_PRIZE[4])}</b></div>
   <div class="list">${dmRows(R,sel)}</div>
   <div class="row2"><button class="btn" data-act="dmno">Skip</button><button class="btn primary" data-act="dmstart" ${sel.length?"":"disabled"}>Enter: ${sel.length} ▸</button></div>`;}
function dmCardHTML(){if(G.dm&&!G.dm.done&&G.dm.belt)return `<section class="px card dmcard"><b>${STADIUMS[G.dm.belt.venue].name} · ${G.dm.belt.div}</b><button class="btn primary" data-act="dmopen">▸</button></section>`;if(G.dm&&!G.dm.done&&G.dm.wk===G.week)return `<section class="px card dmcard"><div><b>Death Match in progress</b><span class="meta">${DM_STAGE[Math.min(2,G.dm.r)]}</span></div><button class="btn primary" data-act="dmopen">Continue ▸</button></section>`;
  if(!G.casual||!dmOfferOn(G))return "";/* v1.91.517: outside Quick Mode the offer is a letter */return `<section class="px card dmcard"><span class="ribbon">Special offer</span><div><b>8-fighter cross-division Death Match</b><span class="meta">All fought this week · not ranked · champion ${fmt(DM_PRIZE[4])}</span></div><button class="btn gold" data-act="dmpick">Details</button></section>`;}
Object.assign(ACT,{
  dmpick:()=>{UI.dmSel=roster(G).filter(dmCanEnter).slice(0,1).map(f=>f.id);UI.modal={type:"dmpick"};render();},
  dmsel:d=>{const s=UI.dmSel||[];UI.dmSel=s.includes(d.id)?s.filter(x=>x!==d.id):s.length<3?[...s,d.id]:s;render();},
  dmno:()=>{if(G.dmSeenSeason!==(G.season||1)){G.dmSeen={};G.dmSeenSeason=G.season||1;}G.dmSeen[G.week]=1;const m=dmLetter(G);if(m){m.done=true;m.declined=true;}UI.modal=UI.modal&&UI.modal.type==="letter"?{type:"mail"}:null;save();render();},
  dmletter:()=>{const m=dmMail(G);if(!m)return;UI.dmSel=null;ACT.mopen({v:m.id});},
  dmstart:()=>{const sel=(UI.dmSel||[]).filter(id=>dmMine(id)&&dmCanEnter(G.F[id]));if(!sel.length)return;if(G.dmSeenSeason!==(G.season||1)){G.dmSeen={};G.dmSeenSeason=G.season||1;}G.dmSeen[G.week]=1;{const m=dmLetter(G);if(m)m.done=true;}
    G.dm=dmBuild(G,sel);UI.modal=null;save();
    const dmOld=((G.vary||{}).dm1||0)>0; /* v1.91.535: after the first Death Match only the announcer speaks */
    playScene([{n:"npc",who:"Ring announcer",img:"caster_shout",t:vary("dm1",["Ladies and gentlemen! Tonight there is no tomorrow! Eight fighters from every division, fighting until one is left! DEATH MATCH!!","We're back! The fight with no rest! Eight go in, one comes out! DEATH MATCH!!","If you're tired, go home now! Tonight we fight straight through to a champion! DEATH MATCH!!","The tent's packed so tight it might burst! Eight of the best women fighters from every division, the Death Match is here!!"])},
      ...(dmOld?[]:[{n:"coach",t:G=>`${ME(G)}, listen. Win and you fight again right away. The energy you spend won't come back in time. Don't waste it in the early rounds`},
      {n:sel[0],f:"angry",l:"fight",t:"Everyone here is strong… but our camp came to win!"}])],()=>{dmAdvance();UI.modal={type:"dm"};render();},{bg:"dm",look:"fight"});},
  dmopen:()=>{dmAdvance();UI.modal={type:"dm"};render();},
  dmgo:d=>dmFight(d.id,d.v),
  dmclose:()=>{UI.modal=null;playHonorQueue(()=>render());},
});

// ===== v1.64: MINIGAME — kick the heavy bag to the khong khaek drum (rhythm, taiko-style) =====
// self-contained overlay: its own DOM + animation loop, so the main render() never touches it mid-song
const BAG_DIFF={easy:{name:"Easy",bpm:92,bars:8,dens:0,mul:1},normal:{name:"Normal",bpm:108,bars:10,dens:1,mul:1.25},hard:{name:"It is",bpm:124,bars:12,dens:2,mul:1.6}};
const BAG_PAT=[["L...L...","L...R...","R...R...","L.L.R...","L...R.R.","R...L..."],["L.R.L.R.","LLR.L...","L.RRL...","R.L.R.L.","L.L.RR.."],["LRLRL.R.","L.LRR.L.","RRL.RRL.","LLRRL.R.","LRRLLRR."]];
const BAG_WIN={perfect:.06,great:.12,ok:.19},BAG_WIN_E={perfect:.08,great:.15,ok:.23};/* v1.91.538 (Man: must not be too hard to play): the easy songs forgive a late thumb a little more */
const bagWin=S=>S.dk==="easy"&&!S.duel?BAG_WIN_E:BAG_WIN;
function bagChart(G,dk,salt=0,song=null){const D0=BAG_DIFF[dk],D=song?{...D0,bpm:song.bpm,bars:song.bars}:D0,beat=60/D.bpm,half=beat/2,N=[];let t=4*beat;/* one bar of count-in */
  const R=song?mulberry32(song.seed*7919):null;
  for(let b=0;b<D.bars;b++){const pool=[].concat(...BAG_PAT.slice(0,D.dens+1));const p=b===D.bars-1?"L.......":pool[Math.floor((R?R():srand(G,700+salt+b*13+D.dens*101+G.week))*pool.length)];
    for(let i=0;i<8;i++){if(p[i]!==".")N.push({t:t+i*half,k:p[i],j:null});}t+=4*beat;}
  return {notes:N,end:t+beat,beat};}
/* v1.91.188 (Man: the bag drill and the somtam stall need new songs — easy/normal/hard, 3–4 each, own backgrounds, rotating, a best score per song to chase).
   Nine songs, each a fixed chart (same notes every time, so a score means something) and its own backing track synthesised in the browser:
   a phin/pi lead in a Thai pentatonic, a bass line, ching on the beat, klong accents — slow and airy on easy, driving with arpeggios on hard. */
/* v1.91.540 (Man: "do the somtam and kick-bag backgrounds even fit?" — they didn't: a mortar in the ring, a bag on the river). bg = where the bag hangs, bgT = where the stall stands */
const BAG_SONGS=[
 {id:"ping",dk:"easy",n:"Cool Breeze on the Ping",sub:"A slow tune by the river at dawn",bpm:88,bars:8,bg:"bg_river_dawn.webp",bgT:"bg_somtam_stall.webp",root:62,prog:[0,4,5,3],seed:11,lead:"triangle",col:"#7fd4ff"},
 {id:"talat",dk:"easy",n:"Holy-Day Morning Market",sub:"The vendor sings while making change",bpm:96,bars:8,bg:"bg_temple.webp",bgT:"bg_market_morning.webp",root:60,prog:[0,5,3,4],seed:23,lead:"square",col:"#ffd36a"},
 {id:"waikru",dk:"easy",n:"Wai Kru Mid-Morning",sub:"The pi chawa leads, the klong khaek follows",bpm:92,bars:8,bg:"bg_camp_day.webp",bgT:"bg_market.webp",root:57,prog:[0,3,0,4],seed:37,lead:"square",col:"#ffb3c8"},
 {id:"ngarnwat",dk:"normal",n:"Temple Fair Klong Khaek",sub:"A ring in the middle of a full-moon temple fair",bpm:108,bars:10,bg:"bg_fair.webp",bgT:"bg_fair.webp",root:62,prog:[0,4,5,4],seed:41,lead:"square",col:"#ff8a5a"},
 {id:"samlor",dk:"normal",n:"Samlor Rush on Walking Street",sub:"Street lights, roadside stalls, cool wind",bpm:114,bars:10,bg:"bg_gym_night.webp",bgT:"bg_night_north.webp",root:59,prog:[0,5,3,4],seed:53,lead:"square",col:"#c89bff"},
 {id:"fontok",dk:"normal",n:"Rain at Camp",sub:"Training under a tin roof",subT:"Pounding away to the rain on the awning",bpm:110,bars:10,bg:"bg_camp_rain.webp",bgT:"bg_food.webp",root:57,prog:[0,3,4,0],seed:67,lead:"triangle",col:"#7ab4ff"},
 {id:"songkran",dk:"hard",n:"Songkran, No Mercy",sub:"Water guns, bass and chalk paste",bpm:126,bars:12,bg:"bg_songkran.webp",bgT:"bg_sea_day.webp",root:62,prog:[0,4,5,3],seed:71,lead:"square",col:"#5ad8ff"},
 {id:"loy",dk:"hard",n:"Loy Krathong Drum Roll",sub:"Lanterns fill the sky, the drums won't stop",bpm:132,bars:12,bg:"bg_camp_night.webp",bgT:"bg_night_isan.webp",root:60,prog:[0,5,3,4],seed:83,lead:"square",col:"#ffcf5a"},
 {id:"final",dk:"hard",n:"Title Night",sub:"The whole arena cheering · final round",subT:"The fight crowd is out, and everyone's hungry",bpm:140,bars:12,bg:"bg_backstage.webp",bgT:"bg_night_central.webp",root:57,prog:[0,4,3,4],seed:97,lead:"sawtooth",col:"#ff5a6a"}];
const BAG_SCALE=[0,2,4,7,9];
const songBg=(x,mode)=>mode==="somtam"&&x.bgT||x.bg,songSub=(x,mode)=>mode==="somtam"&&x.subT||x.sub;
function songsOf(dk){return BAG_SONGS.filter(x=>x.dk===dk);}
function songBest(G,mode,id){return ((G.mini||{}).song||{})[mode+":"+id]||null;}
/* the song of the week: rotates through each difficulty so there is always a "new" one to try */
function songPickDefault(G,dk){const L=songsOf(dk);return L[((G.week||1)+(G.season||1)*3)%L.length];}
const MG_MODES={
 bag:{icon:"🥁",title:"Bag Kicks to the Khong Khaek Drum",L:"Dum",R:"Tek",Ls:"Kick",Rs:"Punch",note:"Kick/punch rhythm training · stats, morale, stardust",open:G=>G.week>=2},
 somtam:{icon:"🥗",title:"Som Tam at Auntie Taew's",L:"Pound",R:"Toss",Ls:"Pestle",Rs:"Spoon",note:"Help Auntie Taew's stall at rush hour · earn pay and a little fame",open:G=>G.week>=4}};
const MG_ACT={bag:"drum",somtam:"somtam",live:"live"};
function mgPlayed(G,m){return !!G.campUsed;}/* v1.68: a minigame is the week's camp activity — once one is used, replays are practice */
function bagPlayed(G){return mgPlayed(G,"bag");}
function mgChipText(G){return Object.entries(MG_MODES).filter(([k,M])=>M.open(G)).map(([k,M])=>M.icon+(mgPlayed(G,k)?"✓":"")).join(" ");}
function bagFighters(G){return roster(G).filter(f=>f.camp==="player"&&!f.injury);}
const BAG={st:null,
  clock(){return AU.ctx?AU.ctx.currentTime:performance.now()/1000;},
  drum(k,t){if(!AU.ctx||AU.muted)return;try{if(k==="L"){AU.tone(t,{f:150,to:55,type:"sine",dur:.28,peak:.9,bus:AU.sfxBus});AU.noiseHit(t,{f:420,dur:.08,peak:.5});}
    else{AU.noiseHit(t,{f:2600,type:"bandpass",q:2.2,dur:.07,peak:.7});AU.tone(t,{f:340,to:300,type:"triangle",dur:.09,peak:.35,bus:AU.sfxBus});}}catch(e){}},
  wood(k,t){if(!AU.ctx||AU.muted)return;try{if(k==="L"){AU.noiseHit(t,{f:700,dur:.06,peak:.8});AU.tone(t,{f:240,to:120,type:"triangle",dur:.12,peak:.6,bus:AU.sfxBus});}
    else{AU.noiseHit(t,{f:5200,type:"highpass",q:.7,dur:.09,peak:.35,sweep:.6});}}catch(e){}},
  ching(t,open){if(!AU.ctx||AU.muted)return;try{AU.tone(t,{f:open?2350:2100,type:"sine",dur:open?.5:.08,peak:open?.16:.12,bus:AU.sfxBus});AU.tone(t,{f:open?3130:2900,type:"sine",dur:open?.35:.06,peak:.07,bus:AU.sfxBus});}catch(e){}},
  /* backing track for a song, scheduled up front on its own bus so it can be cut when the drill ends */
  music(song,t0,beat,bars){if(!AU.ctx||AU.muted)return;try{const c=AU.ctx,bus=c.createGain();bus.gain.value=.8;bus.connect(AU.sfxBus);this.st.bus=bus;
    const R=mulberry32(song.seed),dk=song.dk,hz=m=>440*Math.pow(2,(m-69)/12),sc=d=>song.root+12+BAG_SCALE[((d%5)+5)%5]+12*Math.floor(d/5);
    const T=(t,o)=>AU.tone(t,{...o,bus});
    /* a 2-bar motif from the song's seed, answered by a variation — the tune repeats so it is learnable */
    const mot=[];let d=4;for(let i=0;i<16;i++){const rest=R()<(dk==="easy"?.4:dk==="normal"?.28:.18);if(rest){mot.push(null);continue;}d=Math.max(0,Math.min(9,d+[-2,-1,-1,0,1,1,2][Math.floor(R()*7)]));mot.push(d);}
    const var2=mot.map((x,i)=>x==null?null:i>=12?Math.max(0,x-((i%2)+1)):x);
    for(let b=0;b<bars+1;b++){const bt=t0+b*4*beat,ch=song.prog[b%song.prog.length],rootHz=hz(song.root-12+BAG_SCALE[ch%5]+(ch>=5?12:0));
      for(let q=0;q<4;q++){const tq=bt+q*beat;
        T(tq,{f:q%2?2100:2350,type:"sine",dur:q%2?.08:.4,peak:q%2?.1:.13});
        if(b>0){T(tq,{f:rootHz,type:"triangle",dur:beat*.45,peak:.32});T(tq+beat/2,{f:rootHz*2,type:"triangle",dur:beat*.35,peak:.2});
          if(q===0||q===2)T(tq,{f:120,to:50,type:"sine",dur:.18,peak:.28});
          if(dk!=="easy"&&q===3)AU.noiseHit(tq+beat/2,{f:1800,type:"bandpass",q:1.5,dur:.05,peak:.18,bus});
          if(dk==="hard")for(let k=0;k<4;k++)T(tq+k*beat/4,{f:rootHz*[2,3,4,3][k],type:"square",dur:beat/4*.8,peak:.035});}}
      if(b>=1&&b<bars){const M=(b%4===3)?var2:mot;const half=beat/2;for(let i=0;i<8;i++){const n=M[(b%2)*8+i];if(n==null)continue;const tt=bt+i*half;
        T(tt,{f:hz(sc(n)),type:song.lead,dur:half*(i%2?0.8:1.4),peak:song.lead==="triangle"?.22:.09});}}}
    /* last hit */const te=t0+bars*4*beat;T(te,{f:hz(song.root),type:"triangle",dur:1.2,peak:.3});T(te,{f:2350,type:"sine",dur:.8,peak:.16});}catch(e){}},
  /* v1.91.188 live calls: Auntie Taew at the stall (with a rival stall across the lane racing for customers), Kru Daeng at the bag */
  say(t){const e=document.getElementById("mbcomt");if(!e||e.textContent===t)return;e.textContent=t;const b=document.getElementById("mbcom");if(b){b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop");}},
  calls(t){const S=this.st;if(S.duel)return;const tam=S.mode==="somtam",P=tam?"Auntie Taew: ":"Kru Daeng: ",F=S.cf=S.cf||{},once=(k,x)=>{if(!F[k]){F[k]=1;this.say(P+x);}};
    const pass=S.notes.filter(n=>n.t<t).length,tot=S.notes.length;
    if(tam){S.rival=pass*72;const me=Math.floor(S.score/220),op=Math.floor(S.rival/220),a=document.getElementById("tamme"),b=document.getElementById("tamop"),u=document.querySelector("#tambar u");
      if(a)a.textContent=me;if(b)b.textContent=op;if(u)u.style.width=Math.round(100*(S.score+200)/(S.score+S.rival+400))+"%";
      const lead=S.score>=S.rival?1:-1;if(pass>6&&S.lead&&lead!==S.lead&&t-(S.leadT||0)>2.5){S.leadT=t;this.say(P+(lead>0?"The customers came over to us! Jae Pla looks sour":"Jae Pla is stealing our queue! Faster, dear!"));}S.lead=lead;}
    if(S.combo>=10)once("c10",tam?"Hands are warm! The whole market can hear that mortar":"Good! You've found the beat, don't lose it");
    if(S.combo>=20)once("c20",tam?"Twenty mortars, no misses! The queue is down the street":"Twenty in a row! Those are a fighter's legs");
    S.mstreak=S.lastMiss!==S.c.miss?(S.mstreak||0)+(S.c.miss-(S.lastMiss||0)):S.mstreak;S.lastMiss=S.c.miss;
    if(S.c.miss>0&&S.combo===0&&S.mstreak>=3&&t-(S.missT||0)>3){S.missT=t;S.mstreak=0;this.say(P+(tam?"Easy, dear, the papaya is flying out of the mortar":"Lost it! Listen to the ching, count from one"));}
    if(S.combo>0)S.mstreak=0;
    if(pass>=tot/2)once("half",tam?"Halfway. Customers keep coming":"Halfway there. Keep those legs going");
    if(tot-pass<=8&&pass>8)once("last",tam?"Last plate! Pound it with everything!":"Last set! Empty the tank!");},
  stopMusic(){const S=this.st;if(S&&S.bus){try{const g=S.bus;g.gain.setTargetAtTime(0,AU.ctx.currentTime,.05);setTimeout(()=>{try{g.disconnect()}catch(_){}},400);}catch(e){}S.bus=null;}},
  open(){const F=bagFighters(G);if(!F.length){toast("No fighter is fit to train");return;}
    const pick=(G.mini&&G.mini.bagLast&&F.find(f=>f.id===G.mini.bagLast))||F.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
    this.st={phase:"hub",mode:"bag",id:pick.id,dk:(G.mini&&G.mini.bagDk)||"normal",practice:false};this.mount();this.draw();},
  openMode(m,act,mail){const F=bagFighters(G);if(!F.length){toast("No fighter is fit to train");return;}try{AU.startMusic("mini");}catch(e){}const pick=(G.mini&&G.mini.bagLast&&F.find(f=>f.id===G.mini.bagLast))||F.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
    this.st={phase:"pick",mode:m,act,mail,id:pick.id,dk:(G.mini&&G.mini.bagDk)||"normal",practice:false};this.mount();if(m==="live"){LIVE.pick();LIVE.st.practice=false;LIVE.st.act=act;LIVE.draw();}else if(m==="run"){RUN.pick();RUN.st.practice=false;RUN.st.act=act;RUN.draw();}else this.draw();},
  mount(){let el=document.getElementById("minibag");if(!el){el=document.createElement("div");el.id="minibag";el.className="mgame";document.body.appendChild(el);}
    el.onclick=e=>{const lv=e.target.closest("[data-lv]");if(lv&&typeof LIVE!=="undefined"){LIVE.act(lv.dataset.lv,lv.dataset.v);return;}const rn=e.target.closest("[data-rn]");if(rn&&typeof RUN!=="undefined"){if(rn.dataset.rn!=="L"&&rn.dataset.rn!=="R")RUN.act(rn.dataset.rn,rn.dataset.v);return;}const sp=e.target.closest("[data-sp]");if(sp&&typeof SPORTS!=="undefined"){SPORTS.act(sp.dataset.sp);return;}const du=e.target.closest("[data-du]");if(du&&typeof DUEL!=="undefined"){DUEL.act(du.dataset.du,du.dataset.v);return;}const b=e.target.closest("[data-mb]");if(!b)return;const a=b.dataset.mb,v=b.dataset.v;
      if(a==="mode"&&MG_MODES[v]&&MG_MODES[v].custom){this.st.mode=v;if(v==="run")RUN.pick();else LIVE.pick();}else if(a==="mode"){this.st.mode=v;this.st.phase="pick";this.st.practice=mgPlayed(G,v);this.draw();}else if(a==="hub"){this.st.phase="hub";this.draw();}else if(a==="pick"){this.st.id=v;this.draw();}else if(a==="dk"){this.st.dk=v;this.st.song=null;this.draw();}else if(a==="song"){const sg=BAG_SONGS.find(x=>x.id===v);if(sg){this.st.song=v;this.st.dk=sg.dk;}this.draw();}else if(a==="go")this.start();else if(a==="close")this.close();else if(a==="claim")this.claim();else if(a==="again"){this.st.phase="pick";this.st.practice=true;this.draw();}};
    if(!this.keyH){this.keyH=e=>{if(!e.repeat&&typeof TUG!=="undefined"&&TUG.st&&!TUG.st.done){const k=e.key.toLowerCase();if(k==="f"||k==="d"||k==="arrowleft"){e.preventDefault();TUG.tap();return;}if(k==="j"||k==="k"||k==="arrowright"||k===" "){e.preventDefault();TUG.heave();return;}}if(!e.repeat&&typeof RELAY!=="undefined"&&RELAY.st&&(e.key===" "||/^[jk]$/i.test(e.key)||e.key==="ArrowRight")){e.preventDefault();RELAY.pass();return;}if(typeof LIVE!=="undefined"&&LIVE.st&&LIVE.st.phase==="play"&&/^[123]$/.test(e.key)){const d=LIVE.st.cur;if(d){e.preventDefault();LIVE.answer(d.ord[+e.key-1]);}return;}if(typeof RUN!=="undefined"&&RUN.st&&(RUN.st.phase==="race"||RUN.st.phase==="set")){const k=e.key.toLowerCase();if(e.repeat)return;if(k==="enter"||k==="arrowup"){e.preventDefault();RUN.pass();return;}if(k==="f"||k==="d"||k==="arrowleft"||k==="j"||k==="k"||k==="arrowright"||k===" "){e.preventDefault();RUN.tap("L");}return;}
      if(!this.st||this.st.phase!=="play")return;const k=e.key.toLowerCase();if(e.repeat)return;
      if(k==="f"||k==="d"||k==="arrowleft"){e.preventDefault();this.hit("L");}else if(k==="j"||k==="k"||k==="arrowright"){e.preventDefault();this.hit("R");}else if(k==="escape")this.close();};
      document.addEventListener("keydown",this.keyH);
      document.addEventListener("visibilitychange",()=>{if(document.hidden&&typeof LIVE!=="undefined"&&LIVE.st&&LIVE.st.phase==="play"){LIVE.st.dur=0;}if(document.hidden&&this.st&&this.st.phase==="play"){this.stopMusic();this.st.phase="abort";cancelAnimationFrame(this.raf);this.draw();}if(document.hidden&&typeof RUN!=="undefined"&&RUN.st&&(RUN.st.phase==="race"||RUN.st.phase==="set")){RUN.stop();RUN.st.phase="pick";RUN.draw();}});}},
  close(){cancelAnimationFrame(this.raf);this.stopMusic&&this.stopMusic();if(typeof LIVE!=="undefined"&&LIVE.st){cancelAnimationFrame(LIVE.raf);LIVE.st=null;}if(typeof SPORTS!=="undefined"&&SPORTS.st){SPORTS.close();return;}if(typeof RUN!=="undefined"&&RUN.st){RUN.stop();RUN.st=null;}const dz=typeof DUEL!=="undefined"&&DUEL.st;if(dz){DUEL.abort();}const el=document.getElementById("minibag");if(el)el.remove();this.st=null;try{AU.startMusic("hub");}catch(e){}if(typeof merchTutMaybe==="function"&&merchTutMaybe())return;if((G.cardPend||[]).length&&!UI.modal)UI.modal={type:"cardnew"};render();},
  draw(){const S=this.st,el=document.getElementById("minibag");if(!S||!el)return;if(S.phase==="live")return LIVE.draw();if(S.phase==="run")return RUN.draw();if(S.phase==="duel"&&typeof DUEL!=="undefined")return DUEL.draw();if(S.phase==="sports"&&typeof SPORTS!=="undefined")return SPORTS.draw();const F=bagFighters(G),f=G.F[S.id];
    const M=MG_MODES[S.mode];
    if(S.phase==="hub"){el.innerHTML=`<div class="mbox px"><h2>${JOY_PX} Minigames</h2><p class="meta center">Each game gives a reward once a week · replay as practice anytime</p>
       <div class="mghub">${Object.entries(MG_MODES).map(([k,X])=>{const op=X.open(G),pl=mgPlayed(G,k);return `<button class="mgitem ${pl?"done":""}" data-mb="mode" data-v="${k}" ${op?"":"disabled"}><span class="mi">${X.icon}</span><span><b>${X.title}</b><small>${op?(pl?"Reward claimed this week ✓":X.note):"Not open yet"}</small></span><span class="chev">▸</span></button>`;}).join("")}</div>
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">Back to camp</button></div></div>`;return;}
    if(S.phase==="pick"){const best=((G.mini&&G.mini.best)||{})[S.mode]||{};
      el.innerHTML=`<div class="mbox px mbpk"><h2>${M.icon} ${M.title}</h2>
       <p class="meta">Hit when a note reaches the circle · <b class="mbL">${M.L}</b> = ${M.Ls} (left button / F) · <b class="mbR">${M.R}</b> = ${M.Rs} (right button / J)</p>
       <div class="mbpick">${F.map(x=>`<button class="mbf ${x.id===S.id?"on":""}" data-mb="pick" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small></button>`).join("")}</div>
       <div class="sgtabs">${Object.entries(BAG_DIFF).map(([k,d])=>`<button class="${k===S.dk?"on":""}" data-mb="dk" data-v="${k}">${d.name}</button>`).join("")}</div>
       <div class="songs">${songsOf(S.dk).map(x=>{const b=songBest(G,S.mode,x.id),on=(S.song||songPickDefault(G,S.dk).id)===x.id,rec=songPickDefault(G,S.dk).id===x.id;
         return `<button class="songc ${on?"on":""}" data-mb="song" data-v="${x.id}" style="--bg:url(a/${songBg(x,S.mode)});--sc:${x.col}"><span class="sgt"><b>${esc(x.n)}</b><small>${esc(songSub(x,S.mode))}</small><em>${x.bpm} BPM${rec?` · <i>Song of the week</i>`:""}</em></span>
           <span class="sgb">${b?`<b class="g${b.g}">${b.g}</b><small>${b.s.toLocaleString()}</small>${b.fc?`<i>FC</i>`:""}`:`<small>Not played yet</small>`}</span></button>`;}).join("")}</div>
       <p class="meta center">${S.card?(S.practice?"Card minigame · practise as often as you like":"Card minigame · your first clear earns stardust ✦ by grade"):S.practice?"Already played this week · this run is practice, no rewards":S.mode==="bag"?"Weekly reward: kick/punch · morale · stardust ✦ · an S unlocks a card":"Weekly reward: pay from Auntie Taew · fame · stardust ✦ · an S unlocks a card"}</p>
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">Later</button><button class="btn primary" data-mb="go">Start! ▸</button></div></div>`;return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mplay mbx"><div class="mhud"><b>${esc(f.name)}</b><span>Combo <b id="mbc">0</b></span><span>Score <b id="mbs">0</b></span><button class="xbtn" data-mb="close" aria-label="Exit">✕</button></div>
       ${S.songObj?`<div class="mbsong" style="--sc:${S.songObj.col}"><b>${esc(S.songObj.n)}</b><small>${BAG_DIFF[S.songObj.dk].name} · ${S.songObj.bpm} BPM</small></div>`:""}
       ${S.mode==="somtam"&&!S.duel?`<div class="tamvs"><span class="me">Auntie Taew <b id="tamme">0</b> plates</span><i id="tambar"><u style="width:50%"></u></i><span class="op"><b id="tamop">0</b> plates Jae Pla</span></div>`:""}
       <canvas id="mbcv" width="360" height="300"></canvas>
       ${S.duel?"":`<div class="rncom" id="mbcom"><img src="${S.mode==="somtam"?"a/npc_vendor_red.webp":faceSrc("coach")}" alt="" class="${S.mode==="somtam"?"tall":""}"><span id="mbcomt">${S.mode==="somtam"?"Auntie Taew: Customers are here! Keep up, dear":"Kru Daeng: Listen to the drum, then kick with it"}</span></div>`}
       <div class="mbtns"><button class="mbtn L ${S.mode}" id="mbL"><b>${M.L}</b><small>${M.Ls} · F</small></button><button class="mbtn R ${S.mode}" id="mbR"><b>${M.R}</b><small>${M.Rs} · J</small></button></div></div>`;
      const pd=k=>e=>{e.preventDefault();this.hit(k);};document.getElementById("mbL").addEventListener("pointerdown",pd("L"));document.getElementById("mbR").addEventListener("pointerdown",pd("R"));return;}
    if(S.phase==="abort"){el.innerHTML=`<div class="mbox px"><h2>Stopped</h2><p class="meta center">You switched apps or the screen turned off, so the song stopped · this week's reward is still available</p><div class="mfoot roadbtns"><button class="btn" data-mb="close">Close</button><button class="btn primary" data-mb="again">Play again</button></div></div>`;return;}
    if(S.phase==="result"){const R=S.res,sb=R.song?songBest(G,S.mode,R.song.id):null;
      el.innerHTML=`<div class="mbox px mres">${R.song?`<div class="mbsong big" style="--sc:${R.song.col};--bg:url(a/${songBg(R.song,S.mode)})"><b>${esc(R.song.n)}</b><small>${BAG_DIFF[R.song.dk].name} · ${R.song.bpm} BPM</small></div>`:`<h2>Training result</h2>`}
       ${S.mode==="somtam"&&R.rival!=null?`<p class="center tamres">${R.score>=R.rival?`<b class="goldt">Beat Jae Pla's stall!</b>&nbsp; Sold ${Math.floor(R.score/220)} plates to ${Math.floor(R.rival/220)}`:`Jae Pla's stall sold more · ${Math.floor(R.score/220)} to ${Math.floor(R.rival/220)} plates`}</p>`:""}
       ${R.songBest&&R.prev&&R.prev.s?`<p class="center"><b class="newrec">New best for this song!</b> Was ${R.prev.s.toLocaleString()}</p>`:R.song&&sb&&!R.songBest?`<p class="center meta">Song best ${sb.s.toLocaleString()} · grade ${sb.g||"-"}</p>`:""}<div class="mgrade g${R.grade}">${R.grade}</div>
       ${R.c.miss===0&&R.maxc>0?`<div class="fullcombo">FULL COMBO!</div>`:""}<p class="center"><b>${R.score}</b> pts · Max combo ${R.maxc} · Accuracy ${Math.round(R.acc*100)}%</p>
       <p class="center meta">Perfect ${R.c.perfect} · Great ${R.c.great} · OK ${R.c.ok} · Miss ${R.c.miss}${R.best?" · <b class=\"goldt\">New record!</b>":""}</p>
       ${S.practice?`<p class="center meta">Practice mode · no rewards</p>`:`<p class="center">${R.rw}</p>`}
       <div class="mfoot roadbtns">${shpKey("song")}<button class="btn" data-mb="again">Play again (practice)</button><button class="btn primary" data-mb="close">Back to the gym</button></div></div>`;}},
  start(){const S=this.st;AU.resume&&AU.resume();try{AU.stopMusic();}catch(e){}
    G.mini=G.mini||{};G.mini.bagLast=S.id;G.mini.bagDk=S.dk;
    const song=S.duel?null:(BAG_SONGS.find(x=>x.id===S.song)||songPickDefault(G,S.dk));S.songObj=song;const C=bagChart(G,S.dk,S.mode==="somtam"?5000:0,song);if(S.duel){const cut=C.beat*4*(1+S.duel.bars);C.notes=C.notes.filter(n=>n.t<cut);C.end=cut+C.beat;}S.notes=C.notes;S.end=C.end;S.beat=C.beat;S.phase="play";S.cf={};S.lead=0;S.mstreak=0;S.lastMiss=0;S.missT=0;S.leadT=0;S.score=0;S.combo=0;S.maxc=0;S.c={perfect:0,great:0,ok:0,miss:0};S.fx=[];S.hitT=-9;S.hitK="L";S.shk=null;S.cpop=null;S.rings=[]; /* v1.91.535: a miss in the last round kept shaking the next one (up to 500 px) */
    this.draw();S.t0=this.clock()+.6;if(song){this.music(song,S.t0,S.beat,Math.round((S.end-S.beat)/(4*S.beat)));S.bgN=songBg(song,S.mode);S.bgImg=img(S.bgN);}else{const nb=Math.round(S.end/S.beat);for(let i=0;i<nb;i++)this.ching(S.t0+i*S.beat,i%2===0);}
    const loop=()=>{if(!this.st||this.st.phase!=="play")return;this.frame();this.raf=requestAnimationFrame(loop);};this.raf=requestAnimationFrame(loop);},
  /* v1.91.538: the song keeps the sound card's time. If the phone holds the sound back for over a second (a call, a silent start on iOS) the drill used to freeze on "พร้อม" for good;
     now it carries on by the page's clock, without the backing track */
  now(){const S=this.st,c=this.clock();if(AU.ctx){const p=performance.now()/1000;if(c!==S.cc){S.cc=c;S.cp=p;S.lp=null;}else if(p-S.cp>1.2){if(S.lp==null){S.lp=S.cp+1.2;this.stopMusic();}S.t0-=p-S.lp;S.lp=p;}}return c-S.t0;},
  judge(n,q){const S=this.st;n.j=q;S.c[q]++;if(q==="miss"){S.combo=0;}else{S.combo++;S.maxc=Math.max(S.maxc,S.combo);S.score+=({perfect:100,great:70,ok:40})[q]+Math.min(50,S.combo*2);}
    S.fx.push({q,t:this.now()});if(q!=="miss"){(S.rings=S.rings||[]).push({q,t:this.now()});if(S.combo>=10&&S.combo%10===0)S.cpop={n:S.combo,t:this.now()};}else S.shk=this.now();if(q==="perfect"||q==="great")RMK.punch({st:S},q==="perfect"?.8:.5);const c=document.getElementById("mbc"),s=document.getElementById("mbs");if(c){c.textContent=S.combo;c.classList.remove("cb");void c.offsetWidth;if(S.combo>1)c.classList.add("cb");}if(s)s.textContent=S.score;},
  hit(k){const S=this.st;if(!S||S.phase!=="play")return;const t=this.now();if(S.mode==="somtam")this.wood(k,this.clock());else this.drum(k,this.clock());S.hitT=t;S.hitK=k;
    const btn=document.getElementById(k==="L"?"mbL":"mbR");if(btn){btn.classList.remove("hit");void btn.offsetWidth;btn.classList.add("hit");}
    const BW=bagWin(S);let best=null,bd=9;for(const n of S.notes){if(n.j)continue;const d=Math.abs(n.t-t);if(d<bd){bd=d;best=n;}if(n.t-t>BW.ok)break;}
    if(!best||bd>BW.ok)return;/* stray tap: no penalty */
    if(best.k!==k){this.judge(best,"miss");return;}
    this.judge(best,bd<=BW.perfect?"perfect":bd<=BW.great?"great":"ok");},
  /* v1.91.538: the stage is painted by MGA (src/mgart.js) at the screen's own size; the lane, notes and timing are the same as before */
  frame(){const S=this.st,t=this.now();
    for(const n of S.notes){if(!n.j&&t-n.t>bagWin(S).ok)this.judge(n,"miss");}
    if(t>S.end+.4){this.finish();return;}
    if(t>0)this.calls(t);
    const cv=document.getElementById("mbcv"),V=cv&&RMK.stage(cv,360,300);if(!V)return;const {x,W,H}=V;
    /* v1.91.185 rhythm juice (from the 4-lane rhythm demo): the whole screen pulses on the beat, a miss jolts it, the drum lights up when pressed,
       good hits burst a ring at the drum, PERFECT/GREAT pop big and settle, every 10 in a row a combo pop-up, full combo celebrated at the end */
    const calm=RMK.calm(),SH=H-78,tam=S.mode==="somtam";
    x.save();if(!calm&&S.shk!=null&&t>=S.shk&&t-S.shk<.18){const k2=1-(t-S.shk)/.18;x.translate((Math.random()-.5)*8*k2,(Math.random()-.5)*6*k2);}
    const bph=t>0?((t%S.beat)/S.beat):1,pul=calm?0:Math.pow(1-bph,3);x.fillStyle="#1b1530";x.fillRect(-10,-10,W+20,H+20);
    const pt=performance.now(),rush=t>4*S.beat&&S.notes.filter(n=>!n.j).length<=8;S.heat=Math.min(1,Math.max(S.combo/22,rush&&S.combo?.7:0));x.save();x.beginPath();x.rect(-10,-10,W+20,SH+10);x.clip();RMK.cam(S,x,W,SH,pt);MGA.stage(this,x,W,H,t,pul,bph);x.restore();RMK.over(S,x,W,SH,pt,0);
    // judgement pop
    const last=S.fx[S.fx.length-1],jx=W/2+(tam?0:44),jy=Math.max(34,SH*.15);if(last&&t-last.t<.6){const a=(t-last.t)/.6,p=Math.min(1,(t-last.t)/.12),sc=last.q==="miss"?1:1+.6*(1-p)+.08*Math.sin(p*Math.PI);x.save();x.globalAlpha=Math.max(0,1-Math.max(0,a-.5)*2);
      x.translate(jx,jy-a*8);x.scale(sc,sc);x.textBaseline="middle";const T={perfect:["PERFECT!","#ffd34a"],great:["GREAT!","#8ef0a0"],ok:["OK","#fff"],miss:["MISS","#ff6a6a"]}[last.q];MGA.txt(x,T[0],0,0,last.q==="perfect"?30:24,T[1],"#000",6);x.restore();}
    if(S.cpop&&t-S.cpop.t<.9){const a=(t-S.cpop.t)/.9,p=Math.min(1,(t-S.cpop.t)/.15);x.save();x.globalAlpha=Math.max(0,1-Math.max(0,a-.6)/.4);x.translate(Math.max(92,W*.24),Math.max(70,SH*.3));x.rotate(-.12);x.scale(1+.7*(1-p),1+.7*(1-p));MGA.txt(x,S.cpop.n+" COMBO!",0,0,30,"#ff7a3a","#4a0a18",7);x.restore();}
    // note lane (taiko style: notes slide in from the right to the drum circle)
    const ly=H-48,hx=W>520?90:46,sp=250;RMK.grad(x,0,ly-30,W,60,"#1c1436","#120e22");x.fillStyle="#4a3f6b";x.fillRect(0,ly-30,W,3);x.fillRect(0,ly+27,W,3);
    const bt=S.beat;for(let b=Math.ceil((t-.5)/bt)*bt;b<t+W/sp;b+=bt){const bx2=hx+(b-t)*sp;if(bx2>0&&bx2<W){x.fillStyle="rgba(255,255,255,.1)";x.fillRect(bx2,ly-26,2,52);}}
    {const pr=(t-S.hitT);if(pr>=0&&pr<.15){x.fillStyle=S.hitK==="L"?`rgba(226,68,60,${.5*(1-pr/.15)})`:`rgba(60,139,226,${.5*(1-pr/.15)})`;x.fillRect(0,ly-27,W,54);x.beginPath();x.arc(hx,ly,26,0,7);x.fill();}}
    x.fillStyle="#2a1f48";x.beginPath();x.arc(hx,ly,22,0,7);x.fill();x.lineWidth=3+2*pul;x.strokeStyle="#ffd34a";x.beginPath();x.arc(hx,ly,22+2*pul,0,7);x.stroke();x.lineWidth=2;x.strokeStyle="rgba(255,211,74,.45)";x.beginPath();x.arc(hx,ly,14,0,7);x.stroke();
    S.rings=(S.rings||[]).filter(r=>t-r.t<.4);for(const r of S.rings){const e=(t-r.t)/.4;x.strokeStyle=r.q==="perfect"?`rgba(255,211,74,${1-e})`:r.q==="great"?`rgba(142,240,160,${1-e})`:`rgba(255,255,255,${.7*(1-e)})`;x.lineWidth=4*(1-e)+1;x.beginPath();x.arc(hx,ly,22+e*34,0,7);x.stroke();
      if(r.q==="perfect")for(let i=0;i<8;i++){const a=i/8*6.283;x.fillStyle=`rgba(255,240,170,${1-e})`;x.fillRect(hx+Math.cos(a)*(26+e*40)-2,ly+Math.sin(a)*(26+e*40)-2,4,4);}}
    for(let i=S.notes.length-1;i>=0;i--){const n=S.notes[i];if(n.j&&n.j!=="miss")continue;const nx=hx+(n.t-t)*sp;if(nx<-30||nx>W+30)continue;
      const L=n.k==="L";x.globalAlpha=n.j==="miss"?.35:1;RMK.put(x,MGA.note(L),nx,ly,1);MGA.txt(x,L?MG_MODES[S.mode].L:MG_MODES[S.mode].R,nx,ly+(L?5:4),L?14:11.5,"#fff",L?"#7a1c18":"#173f78",3);x.globalAlpha=1;}
    // count-in
    if(t<4*bt){const n=4-Math.floor(Math.max(0,t)/bt),e=t<0?0:(t%bt)/bt,sc=calm?1:1.5-.5*Math.min(1,e*4);x.save();x.translate(W/2,SH*.45);x.scale(sc,sc);x.textBaseline="middle";MGA.txt(x,t<0?"Ready":String(n),0,0,t<0?40:56,"#fff","#000",7);x.restore();}
    x.restore();
    // progress
    x.fillStyle="#2c2448";x.fillRect(0,H-5,W,5);x.fillStyle="#ffd34a";x.fillRect(0,H-5,W*Math.min(1,Math.max(0,t/S.end)),5);},
  finish(){const S=this.st;cancelAnimationFrame(this.raf);this.stopMusic();S.phase="result";const n=S.notes.length,c=S.c;
    const acc=(c.perfect+c.great*.75+c.ok*.4)/Math.max(1,n);const grade=acc>=.92&&c.miss===0?"S":acc>=.78?"A":acc>=.6?"B":"C";
    if(S.duel&&typeof DUEL!=="undefined"){S.res={acc,grade,score:S.score,maxc:S.maxc,c,best:false,rw:""};DUEL.done({score:acc,win:null},S);return;}
    G.mini=G.mini||{};G.mini.best=G.mini.best||{};if(typeof G.mini.best.easy==="number"){G.mini.best={bag:G.mini.best};}const B=G.mini.best[S.mode]=G.mini.best[S.mode]||{};const isBest=S.score>(B[S.dk]||0);if(isBest)B[S.dk]=S.score;
    let sb=null,songBestNew=false;if(S.songObj){const key=S.mode+":"+S.songObj.id;G.mini.song=G.mini.song||{};const o=G.mini.song[key]||{s:0,g:null,a:0,fc:false,n:0};sb={...o};o.n=(o.n||0)+1;if(S.score>o.s){o.s=S.score;o.g=grade;o.a=Math.round(acc*1000)/1000;songBestNew=true;}if(c.miss===0)o.fc=true;G.mini.song[key]=o;}
    S.res={acc,grade,score:S.score,maxc:S.maxc,c,best:isBest,rw:"",song:S.songObj,prev:sb,songBest:songBestNew,rival:S.mode==="somtam"?S.notes.length*72:null};
    if(!S.practice)S.res.rw=this.reward(grade,acc);save();this.draw();AU.sfx&&AU.sfx(grade==="S"||grade==="A"?"level":"ui");},
  /* v1.86: a card's Lv.3 minigame — rewards on the first clear only, then free practice */
  openCard(m,cid){const o=(G.cards||{})[cid];if(!o)return;this.openMode(m,null,null);if(this.st){this.st.card=cid;this.st.practice=!!o.mgDone;this.draw();}},
  rewardCard(grade){const S=this.st,o=(G.cards||{})[S.card],C=CARDS[S.card];if(!o)return "";o.mgDone=1;o.mgGrade=grade;const du={S:8,A:6,B:4,C:2}[grade]||2;G.dust=(G.dust||0)+du;return `<b class="goldt">✦ +${du}</b> · ${esc(C?C.t:"")}`;},
  reward(grade,acc){const S=this.st;if(S.card)return this.rewardCard(grade);if(S.mail){const ml=(G.mail||[]).find(x=>x.id===S.mail);if(ml){ml.done=true;ml.grade=grade;}}else{G.campUsed=S.act||MG_ACT[S.mode];G.campNote=`${CAMP_ACTIONS[G.campUsed].name} · grade ${grade}`;}return S.mode==="somtam"?this.rewardTam(grade,acc):this.rewardBag(grade,acc);},
  rewardTam(grade,acc){const S=this.st,f=G.F[S.id],D=BAG_DIFF[S.dk],out=[];
    const pay=Math.round({S:1200,A:850,B:550,C:250}[grade]*D.mul/50)*50;G.cash+=pay;out.push(`<b class="goldt">฿${pay.toLocaleString()}</b>`);
    if(grade==="S"||grade==="A"){G.rep=Math.round(((G.rep||0)+(grade==="S"?.3:.15))*100)/100;out.push(`Fame +${grade==="S"?.3:.15}`);}
    f.fatigue=Math.min(100,(f.fatigue||0)+2);f.morale=Math.min(100,(f.morale||0)+3);out.push("Morale +3");
    const du=Math.max(1,Math.round({S:3,A:2,B:1,C:1}[grade]*D.mul));G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
    out.push(esc(TAM_LINE[grade]));
    if(grade==="S"){G.flags.tamS=(G.flags.tamS||0)+1;}
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 New card ×${got.length}`);}}
    return `<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;},
  rewardBag(grade,acc){const S=this.st,f=G.F[S.id],D=BAG_DIFF[S.dk],out=[];
    const g=Math.round(acc*.3*D.mul*100)/100;const up=k=>{const cap=Math.min(stCap(f),(f.potential||14)+1.5);const before=f.a[k];f.a[k]=Math.min(cap,Math.round((f.a[k]+g/2)*100)/100);return f.a[k]>before;};
    if(g>0){const a=up("kick"),b=up("punch");if(a||b)out.push(`Kick/punch +${(g/2).toFixed(2)}`);else out.push("Kick/punch already at potential");}
    const mo={S:8,A:5,B:3,C:1}[grade];f.morale=Math.min(100,(f.morale||0)+mo);out.push(`Morale +${mo}`);
    f.fatigue=Math.min(100,(f.fatigue||0)+4);out.push("Fatigue +4");
    const du=Math.max(1,Math.round({S:6,A:4,B:2,C:1}[grade]*D.mul));G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
    if(grade==="S"||grade==="A"){add(G,f.id,"bond",2);out.push(`${esc(f.name)} grew closer`);}
    if(grade==="S"){G.flags.bagS=(G.flags.bagS||0)+1;if(S.dk==="hard")G.flags.bagSH=(G.flags.bagSH||0)+1;}
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 New card ×${got.length}`);}}
    return `<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;},
  claim(){this.close();}};
Object.assign(ACT,{minibag:()=>BAG.open()});
const TAM_LINE={S:"Auntie Taew: \"Heavy hands but right on target! Come help me every week, dear.\"",A:"Auntie Taew: \"Not bad, not bad. Customers say the papaya isn't mushy.\"",B:"Auntie Taew: \"The mortar's still in one piece. That's a pass.\"",C:"Auntie Taew: \"Half the papaya flew out of the mortar… It's fine, keep practicing.\""};
Object.assign(CARDS,{
 m_bag:{c:"kati",r:"R",t:"Grandpa's Rhythm",hint:"Get an S in the bag-kick drum minigame",bg:"camp",need:G=>(G.flags.bagS||0)>=1,steps:[
  {n:"nar",t:"The khong khaek drum blares from the old speaker across the camp. Kati kicks the bag on every beat without missing a single note."},
  {n:"coach",t:"Grandpa Chai played this song for morning training. When I was young I never kept up, not once."},
  {n:"kati",f:"happy",l:"fight",t:"I've heard this song since before I could walk properly. Dum, tek, dum, dum, tek… my body just remembers."},
  {n:"kati",f:"flustered",l:"fight",t:"Did you see, Manager? Every single beat! …If Grandpa were here, he'd be playing the drum himself."}]},
 m_tam:{c:"mali",r:"R",t:"The Hundredth Mortar",hint:"Get an S in the som tam minigame at Auntie Taew's stall",bg:"market",need:G=>(G.flags.tamS||0)>=1,steps:[
  {n:"nar",t:"Friday evening. Auntie Taew's line stretches to the temple gate. Today's mortar has pounded almost a hundred plates."},
  {n:"mali",f:"happy",l:"casual",t:"Pounding like this is just like Mom. Pound three times, toss once, pound three times, toss once… I grew up with this sound."},
  {n:"nar",t:"Auntie Taew hands over a special plate piled with blue crab. It isn't on the menu."},
  {n:"mali",f:"flustered",l:"casual",t:"You eat first, Manager. I pounded this one myself… Is it spicy? I only put in seven chilies~"}]},
 m_baghard:{c:"rin",r:"SR",t:"A Record With No Gaps",hint:"Get an S on Hard",bg:"camp",need:G=>(G.flags.bagSH||0)>=1,steps:[
  {n:"nar",t:"Rin stands by the bag with her clipboard the whole round. Her three-color pen never moves once."},
  {n:"rin",f:"surprised",l:"casual",t:"…124 BPM, every note, and not a single gap for me to log a mistake."},
  {n:"rin",f:"flustered",l:"casual",t:"I usually like a full table. Today the whole sheet is empty, and I like it even more."},
  {n:"rin",f:"flustered",l:"casual",t:"Don't smile like that, Manager… I'm pinning this page on my wall. Not because I'm proud. Just… a little proud."}]}});

// ===== v1.67: MINIGAME — camp merch live stream (answer comments in time) =====
const LIVE_ITEMS=[
 {k:"shirt",name:"Sirichai Camp shirt",price:290,margin:120,open:G=>true},
 {k:"wrap",name:"Camp hand wraps",price:150,margin:60,open:G=>true},
 {k:"oil",name:"Grandpa Chai's boxing liniment",price:120,margin:55,open:G=>G.week>=12||(G.season||1)>=2},
 {k:"key",name:"Camp pet keychain",price:89,margin:40,open:G=>(G.pets||[]).length>0},
 {k:"shorts",name:"Camp-pattern Muay Thai shorts",price:450,margin:180,open:G=>(typeof campLevel==="function"&&campLevel(G)>=3)||(G.season||1)>=2}];
const LIVE_HOST={kati:"Regulars love Kati · good replies draw more viewers",mali:"Sweet talker, closes sales · +20% sales",rin:"Answers fast · +1.5 s to reply",fah:"TikTok star · 40% more viewers",ploy:"Unfazed by drama · trolls don't scare viewers off"};
const LIVE_NAMES=["MotorbikeTaxiBro","Uncle Khiao","Kati Fanclub #1","Auntie Taew","camp_student","office_girl","GymBro","SchoolTeacher","market_auntie","vocational_kid"]/* the regulars (ลุงหมวกทอง · บัญชีปลอม123 · น้องแพรว) only show up as themselves */;
/* each comment: kind, text, answers [label, score] — score 1 = right, 0 = meh, -1 = wrong. "sale" adds orders when answered well */
const LIVE_POOL=[
 {k:"price",t:"How much is the ITEM?",a:[["Clear price, free shipping",1],["DM us",0],["Pricey but worth it",-1]],sale:1},
 {k:"size",t:"What sizes? Fits bigger folks?",a:[["S–XXL, measure it on camera",1],["One size fits all",-1],["Not sure",0]],sale:1},
 {k:"ship",t:"Do you ship upcountry? I'm in Phuket",a:[["Ships nationwide in 2–3 days",1],["Pick it up at the camp",-1],["Let me ask Coach first",0]],sale:1},
 {k:"order",t:"CF 2 please!!",a:[["Thank you! DM to confirm",1],["Hold on a sec",0],["Forgot to write it down",-1]],sale:2},
 {k:"order",t:"Three please, one's for my nephew",a:[["Take the order, add free stickers",1],["Isn't three a lot?",-1],["Sure… I think",0]],sale:3},
 {k:"bargain",t:"Discount if I buy two?",a:[["Throw in a keychain instead",1],["Half price, go!",-1],["No discounts",0]],sale:2},
 {k:"hype",t:"Will I kick harder wearing this lol",a:[["Kick the bag to show them!",1],["Not really",0],["Depends on your luck",-1]]},
 {k:"waikru",t:"Show us the wai khru!",a:[["Do a short wai khru",1],["Another day",0],["Too shy, no thanks",-1]]},
 {k:"fan",t:"Love HOST!! Came from the temple-fair fight",a:[["Thank you! Sending hearts",1],["(ignore and keep selling)",-1],["Too shy… no reply",0]]},
 {k:"fan",t:"Your last fight was amazing!",a:[["Retell the fight and pitch the shirt",1],["It was a fluke",0],["Who?",-1]]},
 {k:"troll",t:"What can a tiny camp even sell",a:[["Thanks for stopping by 🙏",1],["Argue back at length",-1],["End the live and run",-1]],troll:1},
 {k:"troll",t:"Who'd even wear this color lol",a:[["Walk around wearing it",1],["Gets upset and goes quiet",-1],["You would!",0]],troll:1},
 {k:"poach",t:"Heard a big camp is poaching you??",a:[["Laugh: not going anywhere, this is home",1],["Ignore it",0],["Trash that camp back",-1]],troll:1},
 {k:"loss",t:"Why did you lose yesterday? So disappointed",a:[["Thanks for cheering, we'll be back",1],["The judges cheated",-1],["I'd rather not talk about it",0]],troll:1},
 {k:"pet",t:"Show us the camp dog!",a:[["Carry it to the camera",1],["Sorry, can't",-1],["Hold on",0]],need:G=>(G.pets||[]).some(p=>p.k==="dog")},
 {k:"pet",t:"Where's the orange cat!!",a:[["Go fetch it to show",1],["It's asleep",0],["What cat?",-1]],need:G=>(G.pets||[]).some(p=>p.k==="cat")},
 {k:"coach",t:"Bring Coach Daeng on camera!",a:[["Drag Coach in to wave",1],["Coach is busy",0],["Coach is shy",0]]},
 {k:"q",t:"Can the ITEM go in the washing machine?",a:[["Yes, cold water, inside out",1],["No idea",-1],["Hand-wash is better",0]],sale:1}];
/* v1.91.217 (Man): every host talks in her own voice — lines are "mood|text" (h happy · s shy · d sad · a angry · u startled); r = reaction by comment kind (g good · b bad), meh for a so-so answer */
const LIVE_VOICE={"kati":{"greet":["h|Hi everyone! Kati from Sirichai Camp is here, and I brought something good today!","h|We're live~ Anyone from yesterday's temple fair, raise your hand!","s|Uh… is the camera on, manager? Um, hi everyone!"],"idle":["h|Just joined? Say hi to Kati!","h|Grandpa would've loved this {I}. He'd have shown it off for sure.","s|The manager's making a nervous face behind the camera. I can sell, don't worry!","h|Spam those hearts! Kati gets more punching power!"],"meh":["d|Uh… yes. I'll answer that properly later.","s|Oops, I'm not great at answering. Sorry!","d|Yes… (glances at the manager)"],"og":["h|Thank you all so much! Grandpa must be smiling.","h|See you next live! I'll practise talking better!"],"ob":["d|Didn't sell much today… but Kati doesn't give up.","d|Sorry, manager. I'll do better next time."],"r":{"price":{"g":["h|{I}, this price, free shipping! Grandpa said good stuff gets an honest price.","h|Cheaper than the shoes I lose every month!"],"b":["u|Ah… I said it wrong, hang on, waah"]},"size":{"g":["h|S to XXL! Kati wears M, I'll measure it for you!","h|The biggest fits Coach Daeng, the smallest fits the camp cat!"],"b":["u|One size… wait, no, I remembered wrong!"]},"ship":{"g":["h|Anywhere in Thailand! Phuket gets it in two or three days!","h|Wrapped with love. Wrapped so tight it's hard to open, sorry in advance."],"b":["d|Pick up at camp… Phuket's too far? Oh…"]},"order":{"g":["h|Thank you! Kati wrote it down, confirm in chat!","h|Yay, an order! Manager, did you see?!","h|For this order I'll handwrite a thank-you card… my handwriting's awful though."],"b":["u|Huh, who ordered… I lost the note!"]},"bargain":{"g":["h|Can't discount, but I'll add a keychain. Grandpa haggled better than me!","s|Grandpa said a discount takes half an hour of haggling… want to try?"],"b":["u|Half off!… huh, the manager's shaking his head."]},"hype":{"g":["h|Watch! (thwack on the bag) Wear it and you'll kick harder!","h|(kicks the bag, knocks over a box of shirts) …see the power?!"],"b":["d|Depends on luck… I don't know either."]},"fan":{"g":["s|Thanks for cheering! Kati's blushing. Hearts for you!","h|That fight was exhausting, but your cheering kept me going!","s|I'll write all your names on my first gloves… wait, they're full."],"b":["d|Uh… who was that?"]},"troll":{"g":["h|Small camp, big heart! Thanks for stopping by!","h|Thank you! Grandpa said the ones complaining are still watching."],"b":["a|How can you say that?! Grandpa's camp isn't small!"]},"poach":{"g":["h|Kati isn't going anywhere. This is my home.","h|Big camps pay more, but they don't have Auntie Daeng's khao soi. End of story."],"b":["a|Who's saying that?! I'd never leave Grandpa's camp!"]},"loss":{"g":["d|Thanks for cheering. Next time Kati will come back and win!","d|I hugged my gloves and cried one night, then got up and ran at 5 a.m."],"b":["a|The judges were unfair!… oops, shouldn't have said that."]},"waikru":{"g":["h|Sure! (a short wai kru) Grandpa taught me this one first.","h|(finishes the wai kru, bows to the camera) This one's for all of you."],"b":["s|Too shy… watch it at a real fight."]},"mgr":{"g":["s|The manager?… (turns the camera away) Let's look at the goods!","s|Is the manager cute… I won't answer. But I'm not shaking my head."],"b":["s|H-he's cute! …wait, what did I just say?"]},"pet":{"g":["h|Here! (holds it up to the camera) Say hi to everyone!","h|It just ate, there's rice on its face. Cute, right?"],"b":["d|Not today, it ran off."]},"coach":{"g":["h|Coach Daeng! Come wave! (he gives a thumbs-up)","h|Coach says he's sixty-eight with the knees of a fifty-year-old. He's flexing too!"],"b":["d|Coach is busy… coach is asleep."]},"q":{"g":["h|Machine-wash cold, inside out. Grandpa taught me.","h|Washable, just don't let Mali do it. She's shrunk two of mine."],"b":["u|How do you wash it… Auntie Daeng always does mine."]},"love":{"g":["s|A boyfriend?… (glances behind the camera) Let's look at the {I} instead!","s|Kati's boyfriend is… the punching bag! (ears red)"],"b":["s|The manager? I-I never said that!"]},"rival":{"g":["h|That camp's good too, but every Sirichai piece is made with heart.","h|Buy there, get a discount. Buy here, get hearts from Kati."],"b":["a|That camp?! We'll settle it in the ring!"]},"food":{"g":["h|Auntie Daeng's khao soi out front! Works every time.","h|Three of Auntie's khanom krok, one water, and Grandpa's encouragement."],"b":["u|What did I eat… three trays of khanom krok, oops."]},"foreign":{"g":["h|Hello! Ship to Japan… yes! Um, yes!","h|Thank you! Arigato! Xie xie! …that's all I know."],"b":["u|H-hello? Manager, help me!"]},"dare":{"g":["s|A cat pose?… meow (covers face) That's enough!","s|Meow… (cat paws, then a reflex jab) …boxer cat."],"b":["a|No! Kati's a boxer!"]},"gift":{"g":["h|Wow, thank you for the flowers! I'll put them by Grandpa's photo.","h|Beautiful flowers! I'll put them by Grandpa's photo and send you a picture."],"b":["d|Oh… I missed it, sorry!"]},"night":{"g":["h|Bed right after the live. Running at 5 a.m. tomorrow!","s|Coach Daeng's yelling at me to sleep. Last five minutes!"],"b":["d|Not sleepy at all… (yawns)"]},"kid":{"g":["h|Bring them to the Saturday kids' class. Kati teaches it!","h|Bring them Saturday. Wai kru first, kicks later."],"b":["u|A boxer?… it hurts, think it over."]},"quality":{"g":["h|Thick but breathable. I trained in it all month.","h|Watch me pull (pulls hard) …it holds! My hands hurt though."],"b":["d|Is it thin?… I never noticed."]},"spam":{"g":["h|No selling other stuff here~ but you can buy the {I}!","a|Only Sirichai stuff here, or Kati kicks!"],"b":["a|I messaged them… wait, no!"]},"complain":{"g":["d|I'm so sorry. Kati'll check the tracking number right now.","d|I'll go chase the courier myself. If it's not there tomorrow, I'll run it over!"],"b":["a|That can't be, I sent it!"]},"color":{"g":["h|Camp red and black. The manager vetoed pink."]},"ev_pet":{"g":["h|Got it! (scoops up pet and all) Today's deal: buy one, get free teeth marks!"]},"ev_coach":{"g":["h|Coach, try this on! …look, it fits sixty-eight-year-old muscles!"]},"ev_power":{"g":["u|(torch under chin) Last night, punches on the bag at 3 a.m.… turned out Coach couldn't sleep. Anyway, buy stuff."]},"ev_lag":{"g":["s|Screenshot away! …just don't send it to the manager!"]},"ev_bug":{"g":["a|(swat!) …gone. That's the punch Grandpa taught me."]},"ev_rack":{"g":["h|(head pops out of the pile) See? So many shirts, you have to help buy them!"]},"ev_auntie":{"g":["h|Coming, Auntie! …everyone, show your receipt at her shop for a khao soi discount!"]},"ev_leak":{"g":["h|(sets a basin, drip… drip…) Today's sales go to fixing the roof!"]}}},"mali":{"greet":["h|Hi everyone~ Mali's here, good stuff at sweet prices today~","h|Live from Sirichai! Anyone from the south? Type Chaiya~","s|Is Mom watching?… Mali's selling out today~"],"idle":["h|Mali wears this {I} every day. Makes your skin glow~ kidding~","h|Share the live and Mali will remember your name~","s|Manager, smile a little~ people can see you.","h|So quiet~ should Mali sing while we wait~?"],"meh":["d|Hmm~ Mali's not sure, I'll check~","s|Um, can we skip that one~?","d|Okay~ (smiles it off)"],"og":["h|Sold out~ Mali can send money home tonight. Thank you~","h|Love you all~ see you next live~"],"ob":["d|A bit quiet today~ it's fine, Mali keeps smiling~","d|Sorry manager~ Mali will be sweeter next time~"],"r":{"price":{"g":["h|Free shipping at this price~ better value than ten trays of khanom krok~","h|This price~ every sale goes home to Mom. She says thanks~"],"b":["u|Expensive~? Mali thinks so too… oops!"]},"size":{"g":["h|S to XXL~ let Mali measure, big sizes fit comfy~","h|Get a big one and sleep in it~ Mali's slept in Coach Daeng's~"],"b":["u|One size fits all~ …probably"]},"ship":{"g":["h|Ships everywhere~ even down south to Mali's hometown~","h|Mali writes every label herself, with a heart~"],"b":["d|Pick up at camp… too far~? Oh."]},"order":{"g":["h|Thank you~ Mali adds a sticker too~","h|Confirmed~ no changing your mind~","h|Confirmed~ no running away, Mali knows your profile pic~"],"b":["u|Huh, whose name did I write~ help~"]},"bargain":{"g":["h|No discount, but Mali adds a smile and a keychain~","h|No discount~ but sing a Chaiya song and Mali adds two~"],"b":["u|Half off~… the manager just went pale."]},"hype":{"g":["h|Watch the Chaiya stance~ (steps in front of the camera) pretty~?","h|(spin kick, hair everywhere) …that's the Chaiya stance, with hair effects~"],"b":["d|Kick harder~? Who knows~"]},"fan":{"g":["s|Eek~ thank you, Mali's blushing~","h|Mali cried backstage after that one~ thanks for cheering~","s|Mali's saving this comment for tired days~"],"b":["d|Mali didn't catch that~ sorry"]},"troll":{"g":["h|Thanks for dropping by~ chill, want a snack~?","h|So mean~ but here's a heart~ one~ no, two~"],"b":["a|So what if it's small~ don't come at Mali!"]},"poach":{"g":["h|Not going anywhere~ the people Mali loves are here~","h|Big camps don't have Coach Daeng flexing~ Mali's staying~"],"b":["a|Who started that rumour~? Mali remembers!"]},"loss":{"g":["d|Thanks for still cheering~ Mali will come back, promise~","d|Mali ate twenty khanom krok after… then went back to training~"],"b":["a|The judges cheated~ …oops, Mali's joking~"]},"waikru":{"g":["h|Sure~ (a Chaiya-style wai kru) Dad taught Mali himself~","h|(wai kru, smiles at the camera mid-move) …sorry, teacher~"],"b":["s|Too shy~ watch it in the ring"]},"mgr":{"g":["s|The manager~? Cute… oops, back to the goods~","s|Of course he's cute~ but he forgets to eat, Mali has to bring snacks~"],"b":["s|(turns the camera on him) There~ …why is everyone screaming?"]},"pet":{"g":["h|Here~ (holds it up) cute like Mali, right~?","h|It's licking Mali's hand~ thinks I'm a snack~"],"b":["d|It's out~ gone to the market."]},"coach":{"g":["h|Coach Daeng~ come wave (he runs off, embarrassed)","h|Coach is camera-shy, but he's waving from behind the door~ see~?"],"b":["d|Coach won't come~ he's camera-shy."]},"q":{"g":["h|Machine-wash cold, inside out~","s|Machine-washable~ just don't let Mali, I've shrunk two of Kati's~"],"b":["u|How to wash… Mali always hand-washes~"]},"love":{"g":["s|A boyfriend~? Secret~ buy the {I} and maybe I'll tell~","s|Mali's boyfriend is… khanom krok~ sweet and loyal~"],"b":["s|The manager~? Ah, I didn't say that!"]},"rival":{"g":["h|Every camp's nice~ but Mali's comes with a smile~","h|That camp's cheaper, but no Mali smiles~"],"b":["a|That camp~? They lost to Mali!"]},"food":{"g":["h|Chaiya salted eggs~ Mom sends them, so good~","h|Mom sent Chaiya salted fish too~ makes you punch three percent harder~ Rin said~"],"b":["u|Before a fight… twenty khanom krok, oops~"]},"foreign":{"g":["h|Hello~ ship to Japan, yes yes~ arigato~","h|Welcome~ we ship anywhere~ might take a while though~"],"b":["u|Hello~ um… you… good morning~?"]},"dare":{"g":["s|Cat pose~? Meow~ (paws up) that's it~","s|Meow~ (both paws, a wink) …Mali's embarrassed now~"],"b":["a|No way~ Mali's shy!"]},"gift":{"g":["h|Thank you for the flowers~ Mali will string them into a garland for Mom~","h|So many flowers, Mali could string three garlands~"],"b":["d|Oh, Mali missed it~ sorry"]},"night":{"g":["h|Bedtime~ Mali sleeps right after, sweet dreams~","s|Mali stays up doing the camp books~ the manager's still up too~"],"b":["d|Not yet… Mali's still doing the books~"]},"kid":{"g":["h|Bring them~ Mali will teach the Chaiya stance~","h|Send them~ Chaiya stance lessons, khanom krok after class~"],"b":["u|A boxer~? It's tiring… think it over~"]},"quality":{"g":["h|Good fabric~ cool even in the sun~","h|Soft fabric~ Mali's used one as a blanket already~"],"b":["d|Hot~? Hmm… a little, maybe~"]},"spam":{"g":["h|No selling cream here~ buy Mali's {I} instead~","h|No cream, thanks~ Mali glows from smiling~ kidding~"],"b":["a|Messaged them~ …wait, that's spam!"]},"complain":{"g":["d|So sorry~ Mali checks right now, with a little extra~","d|Mali's really sorry~ sending a new one, with snacks~"],"b":["a|Not true~ Mali sent it!"]},"color":{"g":["h|Red and black for now~ Mali asked for pink, the manager hasn't replied~"]},"ev_pet":{"g":["h|{P}~ give it back~ …everyone, this item is pet-tested~"]},"ev_coach":{"g":["h|Coach Daeng~ pose for us~ (he flexes for real) comments are exploding~"]},"ev_power":{"g":["u|(torch under chin) In Chaiya there's a ghost that shops in blackouts~ …want to be that ghost~?"]},"ev_lag":{"g":["h|Pretty, huh~ use it as your profile pic~"]},"ev_bug":{"g":["a|(swat!) …Mali's not scared~ ours at home are bigger~"]},"ev_rack":{"g":["h|(pops out) Mali in a pile of shirts~ buy the one I'm wearing~"]},"ev_auntie":{"g":["h|Auntie Daeng's khao soi is the best in Chiang Mai~ come eat with us~"]},"ev_leak":{"g":["h|(drip…) Free background music~ buy something to fix the camp roof~"]}}},"rin":{"greet":["h|Live started. I'm Rin. One product today, full data.","h|Hello. Last live averaged thirty-two viewers. Today's target is plus twenty percent.","s|…The camera's on. You don't need to wave at me, manager."],"idle":["h|Data says most orders come around minute thirty. Stay.","h|This {I} survived twelve wash tests. No fading. I logged it.","s|Manager, stop smiling at the camera. It's distracting me.","h|Comments per minute are dropping… questions welcome."],"meh":["d|Insufficient data for that one.","d|…Skipping that for now.","s|I'll answer later. Noted."],"og":["h|Sales above target. Thank you. …I'm a little happy.","s|I'll log this live as a case study… not proud. Just slightly."],"ob":["d|Below target. I'll analyse why.","d|Ugly data today. But data doesn't lie."],"r":{"price":{"g":["h|{I}, shipping included, fifteen percent under the market average.","h|Per day of wear it's under one baht. I did the maths."],"b":["u|The price… I got a number wrong. That never happens."]},"size":{"g":["h|S to XXL. Size chart on screen. Forty-two inch chest, go XL.","h|Unsure? Send your chest size, I'll calculate it. Error margin one inch."],"b":["u|One size… no, wrong data. Sorry."]},"ship":{"g":["h|Nationwide. Phuket averages two point three days.","h|This courier's on time ninety-four percent. Six months of data."],"b":["d|Pick-up only… nine hundred kilometres. That's not reasonable at all."]},"order":{"g":["h|Order logged. Confirm in chat within ten minutes.","h|Running total updated. Thank you.","h|Order thirteen this live. Not unlucky. The data doesn't support that."],"b":["u|I forgot to log it… impossible."]},"bargain":{"g":["h|No discount, but a free keychain. Worth more than five percent off.","h|A discount cuts camp profit, no profit means no new lenses… keychain it is."],"b":["u|Fifty percent off… did I really say that?"]},"hype":{"g":["h|No data says you'll kick harder, but confidence goes up for sure. (one kick on the bag)","h|(one kick) Same impact. Plus five viewers. Effective."],"b":["d|Depends on luck… I shouldn't have said that word."]},"fan":{"g":["s|…Thank you. I've added you to the supporters list.","h|I had three plans for that fight. Used the second.","s|…I'll put your name in my black notebook. On a page without opponents."],"b":["d|Who? I have no data."]},"troll":{"g":["h|Thanks for watching. You added one to the viewer count.","h|Thanks for watching seven minutes. Longer than the average viewer."],"b":["a|That claim has no supporting data. And I don't like it."]},"poach":{"g":["h|I already left a big camp once. Not going back. Here, they listen to data.","h|Big camps have data but don't listen to it. Here they do. I'm staying."],"b":["a|That story has no source. Who started it?"]},"loss":{"g":["h|My guard dropped twice in round three. Fixed it. Watch the next one.","d|I've watched that fight forty times… maybe the forty-first stops hurting."],"b":["a|The judges got three rounds wrong, I have clips… not the time."]},"waikru":{"g":["h|A sixty-second wai kru. Every move means something. (slow dance)","h|(slow, precise wai kru) …exactly sixty seconds."],"b":["d|No time. Less than a minute left."]},"mgr":{"g":["s|…Insufficient data to assess. Moving on.","s|The manager… works fourteen-hour days. I'm more worried than rating looks."],"b":["s|His looks rate at… I'm not answering!"]},"pet":{"g":["h|Here. (holds it up) Up two hundred grams from last month.","h|It's asleep, breathing normal. Statistically significant cuteness."],"b":["d|It's out of frame."]},"coach":{"g":["h|Coach Daeng, ten seconds. (he waves) Thank you.","h|Coach, a few words? (Coach: 'buy lots') Thank you. Very brief."],"b":["d|Coach is busy."]},"q":{"g":["h|Machine-washable, under thirty degrees, inside out.","h|Machine-washable. Don't let Mali, sixty percent shrink rate."],"b":["u|…I never tested that."]},"love":{"g":["s|That's unrelated to the product. …Skip.","s|Status: undisclosed. Back to the {I}.","s|Love isn't a variable I can measure. …Next question."],"b":["s|M-manager? No data! None!"]},"rival":{"g":["h|That camp's eight percent cheaper, but the fabric's twenty percent worse.","h|I have a twelve-point comparison table. We win eleven."],"b":["a|I used to work there. I don't want to talk about it."]},"food":{"g":["h|Brown rice, chicken breast, two eggs. Carbs three hours before.","h|Brown rice, chicken, and one of Mali's khanom krok. …Don't log the last one."],"b":["u|…twelve of Mali's khanom krok. Don't tell anyone."]},"foreign":{"g":["h|Yes, we ship to Japan. About five to seven days.","h|Shipping to Japan takes five to seven days. I tracked it."],"b":["d|Um… sorry, out of stock. …not true, I panicked."]},"dare":{"g":["s|A cat pose… once. (meow) …No screenshots.","s|Meow. …The first and last time in my life."],"b":["a|No statistical value. Not doing it."]},"gift":{"g":["s|Thank you. Gift number eleven this month. Logged.","s|…I'll keep these flowers. Not touched. Data just says keep them."],"b":["d|I missed it. Sorry."]},"night":{"g":["h|Bed at ten-thirty. Short sleep cuts punch accuracy twelve percent.","h|Bed in twelve minutes. Timer's set."],"b":["d|Not yet… still watching opponent footage."]},"kid":{"g":["h|Start with the basics class and log your stats from day one. That's how I started.","h|Get them a notebook to log every fight they watch. That's how I started, at eight."],"b":["u|A boxer… injury odds are high."]},"quality":{"g":["h|Hundred-and-eighty gram cotton. Breathes better than average.","h|Stretch-tested two hundred times. Seams held. Results in my spreadsheet."],"b":["d|Hot?… data incomplete."]},"spam":{"g":["h|Ninety percent spam profile. Skip.","a|Reported. Took four seconds."],"b":["a|…I accidentally clicked it. Shouldn't have."]},"complain":{"g":["d|Sorry. Send the order number, I'll check today.","d|Send the tracking number. I'll call the courier myself and log every step."],"b":["a|The system says shipped. The problem is on your end."]},"color":{"g":["h|Votes say forty percent want navy. I've proposed it to the manager."]},"ev_pet":{"g":["h|About twelve km/h. And the {I} didn't tear. Proven durable."]},"ev_coach":{"g":["h|Coach, thirty seconds, put it on and turn. …plus forty viewers. Clear data."]},"ev_power":{"g":["u|(torch under chin) Statistics say sales rise in blackouts… I just made that up. Buy anyway."]},"ev_lag":{"g":["s|That'll be the data I most want deleted in my life… but go ahead."]},"ev_bug":{"g":["a|(one swat) Reaction time zero point three seconds. Moving on."]},"ev_rack":{"g":["h|(pops out, glasses crooked) The rack held less than calculated… clearance sale, now."]},"ev_auntie":{"g":["h|Auntie sells about ninety bowls a day. Come before noon for an extra egg."]},"ev_leak":{"g":["h|A drip every three seconds. Each sale fixes zero point two square metres of roof."]}}},"ploy":{"greet":["h|Hello, it's Ploy. I'm selling for the camp today, so listen up.","h|We're live. Come in and sit down, no rush.","s|…I'm not great at this, but I'll try."],"idle":["h|Whoever just joined, have you eaten?","h|I wore this {I} for 5 a.m. hill runs. It holds up.","s|Manager, you don't have to hover. I've got this.","h|You don't all have to buy. Just staying is enough."],"meh":["d|Hmm… I'll ask and get back to you.","d|Not sure about that one, sorry.","s|…(slow nod)"],"og":["h|Thanks, everyone. The camp can fix the roof now.","s|…more fun than I thought. I'll be back next time."],"ob":["d|Not good today. Sorry, manager.","d|It's fine. Fall, get up. I've done that my whole life."],"r":{"price":{"g":["h|{I}, this price, free shipping. Not a baht extra.","h|I negotiated this price with the factory myself. Until they got scared."],"b":["d|Pricey but worth it… that came out wrong."]},"size":{"g":["h|S to XXL. Big sizes fit fine, even I fit.","h|The biggest is a bit loose on me. So it's really big."],"b":["u|One size… no, I got it wrong."]},"ship":{"g":["h|Nationwide. Phuket in two or three days.","h|Live near the camp? I'll deliver it myself on my 5 a.m. run."],"b":["d|Pick up at camp… yeah, that's too far."]},"order":{"g":["h|Thanks, I wrote it down. Confirm in chat.","h|Send me a photo when you wear it.","h|Thanks. I'll fold it as neatly as I've ever folded anything."],"b":["u|Wait… I wrote the wrong name."]},"bargain":{"g":["h|Can't discount, but I'll add a keychain.","h|No discount. But keep up with me for five kilometres and I'll consider it."],"b":["u|Half off… why's the manager making that face?"]},"hype":{"g":["h|Watch. (knee slams the bag) The shirt won't help, but it won't rip.","h|(knees the bag, the chain rattles) …won't make you stronger. Makes you look it."],"b":["d|Kick harder?… probably not."]},"fan":{"g":["s|Thank you… I don't hear that much. It makes me happy.","h|My knee held up that fight because people were cheering.","s|People don't often tell me that… really, thank you."],"b":["d|Who?… I don't remember."]},"troll":{"g":["h|Small camp, big people. Thanks for stopping by.","h|It's fine. I've heard worse since I was ten."],"b":["a|Say that again. I'm listening."]},"poach":{"g":["h|I moved camps once. Not again. This is where I chose.","h|I've been at a big camp. The food's better here, and nobody makes you fight hurt."],"b":["a|Don't ask about my old camp."]},"loss":{"g":["d|A loss is a loss. I'll train harder. Thanks for still cheering.","d|After a loss I run hills till my legs shake. Then I start again."],"b":["a|The judges… forget it. Better I don't say."]},"waikru":{"g":["h|Okay. (slow wai kru) My dad said wai kru is a thank-you.","h|(Korat-style wai kru) My mom's favourite."],"b":["s|My knee can't do the kneeling part yet. Later."]},"mgr":{"g":["s|The manager's a good person… that's all. Back to the goods.","s|The manager works hard… I just want him to eat on time."],"b":["s|(turns the camera) …he's hiding. Don't tease, kids."]},"pet":{"g":["h|Come here. (holds it up) Say hi to everyone.","h|It likes my lap. I sit stiller than anyone in camp."],"b":["d|It's asleep. Not waking it."]},"coach":{"g":["h|Coach Daeng, come out please. (he smiles)","h|Coach won't come on, but he says: 'keep your guard up.'"],"b":["d|Coach is busy. Let him rest."]},"q":{"g":["h|Machine-wash cold, inside out first.","h|Machine or hand wash. I hand-wash. I like the quiet."],"b":["u|How to wash… my mom always did mine."]},"love":{"g":["s|A boyfriend?… I'd rather not answer. Let's look at the {I}.","s|…I'll pass. My cheeks are hot."],"b":["s|The manager… no. Don't tease me, kids."]},"rival":{"g":["h|Every camp has good stuff. I chose this one.","h|That camp's cheaper. This one has me checking the fabric."],"b":["a|I know that camp well… don't compare."]},"food":{"g":["h|Oolong my mom brews, and rice soup.","h|Mom's three-tier tiffin. The bottom tier's always dessert."],"b":["u|I don't eat before fights… bad idea, don't copy me."]},"foreign":{"g":["h|Yes, ship to Japan. Thank you.","h|Thank you. Ship… yes. (glances at the manager) Right?"],"b":["u|Sorry… no English. (turns to the manager)"]},"dare":{"g":["s|A cat pose… (raises a hand) meow. That's it, I'm embarrassed.","s|…meow. Don't tell the kids at camp."],"b":["a|No."]},"gift":{"g":["s|Thank you. You didn't have to give me this much.","s|Thank you… I'll put them in the vase next to Grandpa Chai's gloves."],"b":["d|I missed it, sorry."]},"night":{"g":["h|Bedtime, everyone. I'm waking you at 5 for a run.","h|Bed, everyone. I'm counting to three."],"b":["d|Not yet. Still doing camp paperwork."]},"kid":{"g":["h|Start them on running and skipping. Heart comes before fists.","h|Have them run around the house at 5 a.m. Three days in a row, then bring them to camp."],"b":["u|A boxer?… it hurts a lot."]},"quality":{"g":["h|Just thick enough. Three months of training, not a tear.","h|Three months of hill runs, still good. I sweat a lot though, wash it often."],"b":["d|Thin?… a little, I think."]},"spam":{"g":["h|No selling other things here. Do it on your own live.","h|I'll delete this one. Thanks for understanding."],"b":["a|…I accidentally messaged them."]},"complain":{"g":["d|Sorry. Send the order number, I'll chase it myself.","d|I'm sorry. Send the number, I'll go to the post office myself tomorrow morning."],"b":["a|I sent it. I'm not lying."]},"color":{"g":["h|Two colours for now. If anyone wants purple, I'll ask the manager."]},"ev_pet":{"g":["h|(one-handed catch) Done. Item's fine, pet's fine."]},"ev_coach":{"g":["h|Coach, a shirt please… this one. Thank you."]},"ev_power":{"g":["u|(torch under chin) Scared of ghosts? Stay with me… and buy something."]},"ev_lag":{"g":["s|I made that face?… fine, it's a freebie."]},"ev_bug":{"g":["a|(swats without looking) …back to selling."]},"ev_rack":{"g":["h|(lifts the rack one-handed) …see? Sturdy, both of us."]},"ev_auntie":{"g":["h|Auntie, save me two bowls… anyone who visits the camp, khao soi's on me."]},"ev_leak":{"g":["h|(sets a basin without a word) …carry on. The goods are dry."]}}},"fah":{"greet":["h|…It's on? It's Fah. Buy or don't, just stay and watch!","h|Welcome to Fah's live. Don't you dare leave!","s|I'm not nervous! …where's the camera?"],"idle":["h|Fah sees who leaves!","h|Fah picked this {I} design herself. Cool, right?","s|You, stop looking at Fah like that behind the camera!","h|So quiet… Fah'll draw a tiger while we wait."],"meh":["d|What? That's a hard one.","d|Don't know!","s|Uh… skip!"],"og":["h|Sold out! …not happy. Just a little.","s|Thanks, everyone… don't forget to come next time!"],"ob":["d|Didn't sell… whatever, Fah doesn't care.","d|…You, don't say anything yet."],"r":{"price":{"g":["h|{I}, this price, free shipping. Doesn't get cheaper!","h|Cheaper than twenty sticks of Isan sausage. Think about it!"],"b":["a|Pricey but worth it! Don't like it, don't buy!"]},"size":{"g":["h|S to XXL. Big sizes fit. Fah can measure if you want.","h|Don't know your size? Buy two! Easy."],"b":["a|One size. Squeeze in!"]},"ship":{"g":["h|Nationwide, Phuket too. Don't worry.","h|Nationwide. If it's late, Fah'll deliver it on Grandma's motorbike!"],"b":["a|Come get it! …too far? Whatever."]},"order":{"g":["h|Fah wrote it down. Confirm in chat, don't forget!","s|That's a lot… thanks. Not touched or anything.","s|…Fah'll draw a tiny tiger on the box. Not on purpose. Hands were free."],"b":["u|Eh, forgot to write it down!"]},"bargain":{"g":["h|No discount! …fine, a keychain.","a|Haggling?! …fine, five baht off. Don't tell anyone!"],"b":["u|Half off! …why are you making that face?"]},"hype":{"g":["h|Watch! (head-height kick) You'll look cooler, guaranteed.","h|(high kick, the bag swings into the camera) …on purpose! Special angle."],"b":["d|Depends on luck… whatever."]},"fan":{"g":["s|Y-you like Fah?… well… thanks.","h|That fight? Fah thought it was cool too!","s|Fah isn't crying! …dust in my eye."],"b":["a|Who? Don't know you!"]},"troll":{"g":["h|Thanks for stopping by. Fine if you don't buy!","h|Insult Fah all you want, but buy something. Fair's fair."],"b":["a|What are you saying?! Get out!"]},"poach":{"g":["s|Fah's not going anywhere… people here don't leave me.","s|…Fah's not going. There are people here who… whatever! Not going, end of story!"],"b":["a|Fake news! Who said that?!"]},"loss":{"g":["d|…a loss is a loss. Fah gets it back next fight!","a|So I lost! Next fight Fah kicks so hard the ref has to duck!"],"b":["a|I didn't lose! The judges are blind!"]},"waikru":{"g":["h|Fine! (quick wai kru) Cool, right?","h|(wai kru, ending in a tiger pose) …Fah made this part up. Cool?"],"b":["s|Embarrassing! …I'm not embarrassed!"]},"mgr":{"g":["s|H-him? Cute where?! …a little.","s|Not cute! …not ugly either, just… whatever!"],"b":["a|Not cute at all! Not at all!"]},"pet":{"g":["h|Here! (holds it up) Cuter than all of you.","h|See? It only lets Fah hold it. Everyone else gets scratched."],"b":["d|Not showing you!"]},"coach":{"g":["h|Coach Daeng, come out! (he waves) See?","h|Coach Daeng! Out! …he waved. See? He's scared of Fah."],"b":["d|Coach is busy. Go ask him yourself."]},"q":{"g":["h|Machine-wash cold, inside out. Super easy.","h|Machine-washable. Grandma sun-dried it, didn't fade."],"b":["u|How to wash… Grandma always does it."]},"love":{"g":["s|B-boyfriend?! Just buy the {I}!","s|Fah doesn't have a boyfriend! Doesn't want one! …just buy the {I}."],"b":["s|No! Fah and him aren't… aren't anything!"]},"rival":{"g":["h|That camp? Ours is way cooler.","h|That camp has cheap stuff. This one has Fah. Choose."],"b":["a|Tell that camp to fight us in the ring!"]},"food":{"g":["h|Isan sausage! Don't steal mine.","h|Three sticks of Isan sausage and sticky rice, two hours before. Don't copy me!"],"b":["u|Before a fight… ten sausage sticks, oops."]},"foreign":{"g":["h|Yes! Ship to Japan. …did I say it right?","h|Ship to Japan! …Fah's English is good, right?"],"b":["u|H-huh? English? Didn't hear!"]},"dare":{"g":["s|A cat pose?… fine. Meow! No screenshots!","s|Meow! …anyone who screenshotted that, Fah's coming to your house!"],"b":["a|Not doing it!"]},"gift":{"g":["s|Flowers for Fah?… well… thanks.","s|…Fah's giving these to Grandma. Not keeping them or anything."],"b":["d|I don't see anything."]},"night":{"g":["h|Go to sleep! Don't worry about Fah.","h|You lot sleep first. Fah's drawing one more tiger."],"b":["d|Not yet… it's raining out, can't sleep."]},"kid":{"g":["h|Send them over, Fah'll teach kicks. No crying though.","h|Send them! Fah'll teach high kicks. No crying when they fall."],"b":["u|A boxer… it hurts, aren't they scared?"]},"quality":{"g":["h|Good fabric. Rode Grandma's motorbike all day in it, not hot.","h|Fah wore it riding in the rain. Still in one piece. Tougher than this chat."],"b":["d|Hot?… dunno."]},"spam":{"g":["h|Sell your cream somewhere else! This is the {I} shop.","a|Go away! Blocked!"],"b":["a|Messaged them… dammit!"]},"complain":{"g":["d|…Sorry. Send the order number, Fah'll chase it.","d|…Send the number. Fah'll chase it at the post office on Grandma's bike."],"b":["a|I sent it! Believe it or not!"]},"color":{"g":["h|Fah asked for black tiger-print. The manager said too expensive. Unfair!"]},"ev_pet":{"g":["h|Get back here! …see? Even {P} wants one. You lot won't buy?"]},"ev_coach":{"g":["h|Coach Daeng! Put it on! …okay, you're Fah's live model now."]},"ev_power":{"g":["u|(torch under chin) Not scared of the dark! …buy now and Fah remembers your name."]},"ev_lag":{"g":["a|No memes! …if you do, tag Fah."]},"ev_bug":{"g":["a|(swat!) Not scared! …it's scared of me."]},"ev_rack":{"g":["h|(pops out) On purpose! It's the toppled-rack sale, embarrassment discount!"]},"ev_auntie":{"g":["h|Auntie! Two eggs! …everyone, drop by and eat. It's really good."]},"ev_leak":{"g":["h|A little rain doesn't faze me! …buy lots, the camp needs a new roof."]}}},"alicia":{"greet":["h|Hello everyone! Alicia here, selling exclusive Sirichai merch today!","h|Welcome~ Sportygal fans, where are you from? Type it!","s|A sales live… never done one without a script, but okay!"],"idle":["h|This {I} is very premium. Wear it and feel like a champion.","s|Manager, stop laughing! I can hear you.","h|Want Alicia's autograph? Buy two… just kidding~"],"meh":["d|Hmm… next question please","s|I'm not sure… let me check"],"og":["h|Sold out! Better than a concert, thank you so much!"],"ob":["d|Not my best day… but I'll come back stronger."],"r":{"price":{"g":["h|This price, free shipping. Very reasonable."]},"order":{"g":["h|Thank you, darling~ confirm in chat!"]},"hype":{"g":["h|Watch this! (high kick) Princess style~"]},"fan":{"g":["s|Oh my… thank you, sending hearts!"]},"troll":{"g":["h|Thank you for watching~ haters make me stronger."],"b":["a|Excuse me?! Say that again!"]},"love":{"g":["s|Boyfriend? That's classified~ let's see the {I}."],"b":["s|The manager? N-no! It's not like that!"]},"foreign":{"g":["h|Yes, we ship worldwide! Japan five to seven days~"]},"dare":{"g":["s|Cat pose? …meow. Don't post that!"]},"gift":{"g":["h|Roses! Thank you~ I love them."]}}},"baibua":{"greet":["s|Hello… it's Baibua. I'm selling camp goods today.","h|We're live. Anyone in Chiang Mai, say hi."],"idle":["h|Baibua can wear this {I} helping Mom at the spa.","s|…So many people. Baibua's hands are shaking."],"meh":["s|N-not sure…","d|Sorry, let's skip that one."],"og":["h|Thank you so much. Baibua's so happy."],"ob":["d|Didn't sell much… Baibua will try again."],"r":{"price":{"g":["h|This price, free shipping. Nothing extra."]},"order":{"g":["s|Thank you. Baibua wrote it down."]},"hype":{"g":["h|(a soft-looking knee, very loud thud) Like this."]},"fan":{"g":["s|Thank you… Baibua's so embarrassed."]},"troll":{"g":["h|Thanks for watching. Take it easy."],"b":["a|That's not nice at all, talking like that."]},"love":{"g":["s|A boyfriend… no… could you not ask?"]},"food":{"g":["h|Hang le curry and sticky rice."]},"dare":{"g":["s|A cat pose… meow (hides face)"]}}},"tabtim":{"greet":["h|Helloooo! Tabtim's here, let's have fun!","h|We're live, folks! Anyone from Korat, type it!"],"idle":["h|This {I}: good for pounding som tam, good for kicking!","h|Why so quiet?! Type something, Tabtim's lonely!"],"meh":["d|Oof, Tabtim doesn't know either.","s|Skip it for now, haha"],"og":["h|Sold out! That's my sibling's tuition, thanks a lot!"],"ob":["d|Didn't sell today… no worries, again next time!"],"r":{"price":{"g":["h|This price, free shipping. Great value!"]},"order":{"g":["h|Thanks a lot! Message me to confirm!"]},"hype":{"g":["h|Look! (thwack) Long legs, hard kicks!"]},"fan":{"g":["s|Aww thanks, Tabtim's blushing."]},"troll":{"g":["h|No worries, come eat som tam first!"],"b":["a|What did you say?! Come to the ring!"]},"love":{"g":["s|No boyfriend… Tabtim's busy putting the kids through school."]},"food":{"g":["h|Som tam with pickled crab! Tabtim makes it herself."]},"dare":{"g":["h|A cat pose? They already call Tabtim 'Orange Cat'. Meow!"]}}},"chaba":{"greet":["h|…Chaba. Live. Selling. Go.","s|Hi… lots of viewers. I'm not much of a talker."],"idle":["h|Wear this {I} sailing. Doesn't flap in the wind.","s|…Manager, write me a script."],"meh":["d|Dunno.","d|…Skip."],"og":["h|Sold out. Good. Sweet."],"ob":["d|Didn't sell… we'll set sail again."],"r":{"price":{"g":["h|This price. Free shipping. Done."]},"order":{"g":["h|Noted. Thanks."]},"hype":{"g":["h|(ten-punch flurry on the pads) Like that."]},"fan":{"g":["s|…Thanks. (ears turn red)"]},"troll":{"g":["h|Thanks for watching."],"b":["a|Come to the pier. We'll talk."]},"pet":{"g":["s|Cute… so cute. (hugs it tight)"]},"food":{"g":["h|Fish-kidney curry. Delicious."]},"dare":{"g":["s|…meow"]}}},"_":{"greet":["h|Hello, live from Sirichai Camp. Let's look at the goods."],"idle":["h|Just joined? Say hi.","h|This {I} really is good stuff."],"meh":["d|Hmm… I'll answer later.","s|Skip for now."],"og":["h|Thank you all so much!"],"ob":["d|Not great today. Next time."],"r":{"price":{"g":["h|{I}, this price, free shipping."],"b":["u|Oops, wrong price."]},"size":{"g":["h|S to XXL."],"b":["u|One size… no."]},"ship":{"g":["h|Nationwide."],"b":["d|Pick up only… too far?"]},"order":{"g":["h|Thank you, confirm in chat."],"b":["u|Huh, forgot to note it."]},"bargain":{"g":["h|No discount, but a free keychain."],"b":["u|Half off… huh."]},"hype":{"g":["h|Watch! (kicks the bag)"],"b":["d|Depends on luck."]},"fan":{"g":["s|Thanks for cheering."],"b":["d|Who?"]},"troll":{"g":["h|Thanks for stopping by."],"b":["a|How can you say that?!"]},"poach":{"g":["h|Not going anywhere. This is home."],"b":["a|Who spread that?!"]},"pet":{"g":["h|Here! (holds it up)"],"b":["d|It's not here."]},"coach":{"g":["h|Coach Daeng's waving."],"b":["d|Coach is busy."]},"q":{"g":["h|Machine-wash cold, inside out."],"b":["u|No idea."]},"love":{"g":["s|Secret. Let's look at the {I}."],"b":["s|It's not like that!"]},"rival":{"g":["h|Ours are made with heart."],"b":["a|See you in the ring!"]},"loss":{"g":["d|Thanks for cheering. I'll be back next time."],"b":["a|The judges cheated!"]},"waikru":{"g":["h|(a short wai kru) Like this."],"b":["s|Too shy, another day."]},"mgr":{"g":["s|The manager?… let's look at the goods."],"b":["s|Not answering!"]},"color":{"g":["h|Three colours for now, pre-orders open soon for new ones."],"b":["u|Every colour… wait, no."]},"food":{"g":["h|The khao soi out front."],"b":["u|Ate a bit too much."]},"foreign":{"g":["h|Yes, ship to Japan!"],"b":["u|H-hello?"]},"dare":{"g":["s|Meow… that's it."],"b":["a|No!"]},"gift":{"g":["h|Thanks for the gift."],"b":["d|I missed it."]},"night":{"g":["h|Bed right after this."],"b":["d|Not sleepy yet."]},"kid":{"g":["h|Bring them to the kids' class."],"b":["u|It hurts, think it over."]},"quality":{"g":["h|Good, breathable fabric."],"b":["d|A little hot, maybe."]},"spam":{"g":["h|No selling other stuff here."],"b":["a|Messaged them by accident."]},"complain":{"g":["d|Sorry, send the order number."],"b":["a|I sent it!"]},"ev_pet":{"g":["h|Got it! Pet-tested merchandise!"],"b":["a|{P}!! Drop it!"]},"ev_coach":{"g":["h|Coach, model it for us! (he flexes)"],"b":["u|Coach!! Shirt on!!"]},"ev_power":{"g":["u|(torch under chin) The live continues in the dark… whoever buys now is brave."],"b":["d|Ending it… (screen goes black)"]},"ev_lag":{"g":["s|Screenshot it, consider it a bonus."],"b":["u|Please delete it, I'm begging!"]},"ev_bug":{"g":["a|(swat!) Done."],"b":["u|Eeeek!! (empty frame for five seconds)"]},"ev_rack":{"g":["h|(pops out of the pile) Special deal: toppled-rack sale!"],"b":["a|Who put the rack here?!"]},"ev_auntie":{"g":["h|Auntie Daeng's khao soi out front. You have to try it!"],"b":["d|(empty chair… distant slurping)"]},"ev_leak":{"g":["h|(sets a basin) The live goes on. Sales fix the roof!"],"b":["a|This roof's leaked for three years! Who's fixing it?!"]}}}};
/* host-only comments (k:"mine", r = her reaction per score) and more shared comment kinds */
LIVE_POOL.push(...[{"k":"mine","host":"kati","t":"Grandpa Chai must be so proud of you, dear.","a":[["Smile, thank them, a short word about Grandpa",1],["Go quiet for a long time",0],["Change the subject abruptly",-1]],"r":{"1":"s|…Thank you. Grandpa said a good punch must land in the right place. Today I'm using it to sell shirts.","0":"d|……(smiles with red eyes)","-1":"d|Ah… let's get back to the goods."}},{"k":"mine","host":"kati","t":"Do you teach the Saturday kids' class? My kid wants to learn.","a":[["Invite them, give the time",1],["Say it's full",-1],["Tell them to ask Coach Daeng",0]],"r":{"1":"h|Yes! Saturdays at nine. Bring them, I'll teach the wai kru first.","0":"d|Better ask Coach Daeng… I might get the time wrong.","-1":"d|It's full… (it's actually not)"}},{"k":"mine","host":"kati","t":"Do you still have the first gloves Grandpa bought you?","a":[["Bring them out on camera",1],["Say it's private",0],["Say you threw them out",-1]],"r":{"1":"s|Right here, under my pillow every night (holds them up). Grandpa haggled half an hour for these.","0":"s|Those I keep to myself.","-1":"u|Threw them…? No no no, I misspoke! Never!"}},{"k":"mine","host":"mali","t":"Mali~ Mom's watching, dear.","a":[["Wave to Mom, say you're well",1],["Pretend not to see",-1],["Just smile",0]],"r":{"1":"s|Mom~! Mali's fine, I've eaten, don't worry~ (voice wobbling a little)","0":"s|(big smile, red eyes)","-1":"d|……let's keep going~"}},{"k":"mine","host":"mali","t":"Do you sell khanom krok too? I want some.","a":[["Tell them about the khanom krok shop dream",1],["Say no",0],["Say khanom krok isn't tasty",-1]],"r":{"1":"h|Not yet~ but one day Mali will open a shop next to Mom's. Come eat~","0":"d|No~ but there are keychains~","-1":"u|Not tasty…? What did Mali just say?!"}},{"k":"mine","host":"mali","t":"Any Chaiya salted eggs for sale?","a":[["Recommend a shop back home",1],["Say they're gone",0],["Eat one on camera by yourself",-1]],"r":{"1":"h|No, but an auntie in Chaiya ships them~ Mali will pass it on~","0":"d|Gone~ Mali ate them all~","-1":"h|(eats on camera) Sooo good~ …huh, people are leaving?"}},{"k":"mine","host":"rin","t":"Why do you wear glasses on live but not in fights?","a":[["Tell the story of the glasses Mom bought",1],["Say it's personal",0],["Take them off",-1]],"r":{"1":"s|Mom bought them when I passed my exams. Only the lenses change, the frame stays. …I don't want them broken in a fight.","0":"d|Personal.","-1":"u|(takes them off) …I can't read the comments now."}},{"k":"mine","host":"rin","t":"Give us your last fight's stats, Rin!","a":[["Give the numbers, then pitch the item",1],["Send a ten-page file",0],["Refuse",-1]],"r":{"1":"h|Sixty-three strikes, forty-one landed, sixty-five percent. Wore this {I} for it.","0":"d|File sent, ten pages… three viewers left.","-1":"d|Not disclosed."}},{"k":"mine","host":"rin","t":"Can you smile once, Rin? Just once.","a":[["One shy smile",1],["Say you're already smiling",0],["Stay deadpan",-1]],"r":{"1":"s|…(smiles) That's it. That was the one.","0":"d|I am smiling. Zero point five millimetres.","-1":"a|……"}},{"k":"mine","host":"ploy","t":"Tall Big Sister!! Remember me? I took your class!","a":[["Warm hello, ask how training's going",1],["Say you don't remember",-1],["Just smile",0]],"r":{"1":"s|Of course… still training? Keep that guard up.","0":"s|(soft smile)","-1":"d|I'm sorry… I really don't remember."}},{"k":"mine","host":"ploy","t":"Is your knee better now, Ploy?","a":[["Answer honestly, thank them for caring",1],["Say it never hurt",-1],["Change the subject",0]],"r":{"1":"h|Better now. Physio every morning. Thanks for worrying.","0":"d|Let's look at the goods.","-1":"a|Never hurt… (fist clenched)"}},{"k":"mine","host":"ploy","t":"What tea do you drink every day?","a":[["Tell them about Mom's tea",1],["Say it's just tea",0],["Say it's coffee",-1]],"r":{"1":"s|Oolong my mom brews. She sends a flask every time, so I'm never out.","0":"d|Just tea.","-1":"u|Coffee… I don't even drink coffee."}},{"k":"mine","host":"fah","t":"Is the tiger tattoo on your arm real?","a":[["Show the tiger and tell a little",1],["Say it's a sticker",0],["Cover it and snap",-1]],"r":{"1":"s|Sure is. Grandma took me to get it at fifteen. She said a tiger means protecting, not being fierce.","0":"h|A sticker! …kidding.","-1":"a|None of your business!"}},{"k":"mine","host":"fah","t":"It's thundering. Are you scared, Fah?","a":[["Take a breath, keep going",1],["Say you're not scared at all",0],["End the live and run",-1]],"r":{"1":"s|(flinches) …It's okay. Lots of you are here. I'm not alone.","0":"u|N-not scared! (boom) Eek!","-1":"u|(screen goes black for three seconds)"}},{"k":"mine","host":"fah","t":"Can you draw a tiger for us?","a":[["Draw it on camera",1],["Say you're busy",0],["Draw a cat instead",-1]],"r":{"1":"h|Number fifty-seven. (holds up the paper) Cool, huh?","0":"d|Next time.","-1":"u|Oops… it came out a cat."}},{"k":"mine","host":"alicia","t":"When is Sportygal coming back?!","a":[["Smile and hint 'soon'",1],["Say you don't know",0],["Say the group split",-1]],"r":{"1":"h|Soon~ Mabelle and Minnie say hi!","0":"d|You'd have to ask the label… sorry","-1":"u|W-wait, no! Kidding! Sportygal sticks together!"}},{"k":"mine","host":"baibua","t":"Is your family's spa open to the public?","a":[["Invite them, mention the lotus pond",1],["Say you don't know",0],["Say it closed",-1]],"r":{"1":"h|It is! Come for a massage. The lotus pond's lovely in the morning.","0":"s|I'd have to ask Mom…","-1":"u|Closed… no! It's not closing, ever!"}},{"k":"mine","host":"tabtim","t":"Orange Cat!! Show us some som tam pounding!","a":[["Pound it on camera",1],["Say there's no mortar",0],["Pound so hard the mortar cracks",-1]],"r":{"1":"h|You got it! (pok pok) Korat style, super spicy!","0":"d|The mortar's at Mom's.","-1":"u|(crack) …mortar's broken, haha, sorry."}},{"k":"mine","host":"chaba","t":"Can you show us some sailing, Chaba?","a":[["Talk about sailing with family",1],["Say you're not at the sea",0],["Say the boat sank",-1]],"r":{"1":"h|Been sailing with Dad since five. The south wind, I can read it.","0":"d|In Chiang Mai… no sea.","-1":"d|…not funny."}},{"k":"love","t":"HOST, do you have a boyfriend?","a":[["Smile, steer back to selling",1],["Answer at length",0],["Tease the manager on camera",-1]]},{"k":"mgr","t":"Is the person behind the camera the manager? Cute?","a":[["Laugh it off, back to the goods",1],["Turn the camera on the manager",0],["Blush and freeze",-1]]},{"k":"rival","t":"Golden Tiger Camp sells it cheaper.","a":[["Point out what makes ours better",1],["Say you don't know",0],["Trash that camp",-1]],"sale":1,"troll":1},{"k":"food","t":"HOST, what do you eat before a fight?","a":[["Tell the real menu",1],["Say it's a secret",0],["List every snack",-1]]},{"k":"foreign","t":"Hello! Do you ship to Japan?","a":[["Answer in English: yes",1],["Let the manager answer",0],["Rattle off Thai",-1]],"sale":2},{"k":"dare","t":"Do a cat pose for the camera!","a":[["Do a shy cat pose",1],["Say maybe later",0],["Flat-out refuse",-1]]},{"k":"gift","t":"Sent 🌹x10","a":[["Thank the sender by name",1],["Just nod",0],["Don't notice",-1]],"sale":1},{"k":"night","t":"It's late, still not asleep?!","a":[["Cutely promise bed after the live",1],["Yawn at the camera",0],["Say you sleep at 3 every night",-1]]},{"k":"kid","t":"My kid wants to be a boxer like HOST.","a":[["Invite them to the kids' class",1],["Short encouragement",0],["Say it hurts, don't",-1]],"sale":1},{"k":"quality","t":"Is the ITEM thin? Hot to wear?","a":[["Stretch it on camera, explain the fabric",1],["Say you don't know",-1],["Say it depends",0]],"sale":1},{"k":"spam","t":"Whitening cream for sale, DM me💋","a":[["Laugh and move on",1],["Read it out loud",0],["DM them for the price",-1]],"troll":1},{"k":"complain","t":"Ordered last week, still nothing!!","a":[["Apologise, take it on right away",1],["Ask them to wait a bit",0],["Argue you shipped it",-1]],"troll":1},{"k":"order","t":"CF 1, a birthday gift for my partner.","a":[["Thank them, say happy birthday",1],["Just take the order",0],["Ask their partner's name",-1]],"sale":1},{"k":"order","t":"Five pieces for my school team!","a":[["Take it, add a team gift",1],["Take it, slowly",0],["Say there isn't enough stock",-1]],"sale":5},{"k":"hype","t":"Show us a bag kick!","a":[["Kick it for real",1],["A light tap",0],["Kick and fall over",-1]]},{"k":"fan","t":"Your last fight made me tear up. Cheering for you!","a":[["Heartfelt thanks",1],["Just say thanks",0],["Don't notice",-1]]},{"k":"poach","t":"Heard the camp's closing??","a":[["Confirm the camp is fine",1],["Say you don't know",-1],["Stay silent",0]],"troll":1},{"k":"color","t":"Does the ITEM come in other colours?","a":[["List colours, invite a pre-order",1],["Say one colour only",0],["Say every colour",-1]],"sale":1}]);
/* v1.91.218 (Man): something goes wrong mid-stream ({P} a camp pet) · a camp-mate walks into frame · regular viewers whose story carries on from live to live */
const LIVE_EV=[{"k":"ev_pet","ev":1,"t":"⚡ {P} runs past the camera with the {I} in its mouth!","a":[["Chase it on camera",1],["Pretend you didn't see",0],["Yell at it",-1]],"need":"pet","sale":1},{"k":"ev_coach","ev":1,"t":"⚡ Coach Daeng walks past behind the camera with his shirt off","a":[["Get Coach to model the item",1],["Cover the lens",0],["Scream",-1]],"sale":2},{"k":"ev_power","ev":1,"t":"⚡ Power cut! Only a phone torch left","a":[["Torch under the chin, tell a ghost story, keep selling",1],["Wait for the power",0],["End the stream",-1]],"sale":1},{"k":"ev_lag","ev":1,"t":"⚡ The stream freezes… on a weird face","a":[["Laugh at yourself, invite screenshots",1],["Quietly refresh",0],["Beg people to delete it",-1]]},{"k":"ev_bug","ev":1,"t":"⚡ A cockroach flies onto the camera!","a":[["One swat, done",1],["Gently shoo it",0],["Run out of frame",-1]]},{"k":"ev_rack","ev":1,"t":"⚡ The clothes rack topples over on her!","a":[["Pop out posing and keep selling",1],["Ask for a minute to tidy",0],["Complain and forget to sell",-1]],"sale":2},{"k":"ev_auntie","ev":1,"t":"⚡ Auntie Daeng shouts from her shop: \"Khao soi's ready!\"","a":[["Invite viewers to Auntie Daeng's khao soi",1],["Shout back 'coming!'",0],["Run off to eat, leaving the live running",-1]]},{"k":"ev_leak","ev":1,"t":"⚡ Heavy rain, the roof drips on her head","a":[["Put a basin under it, keep selling",1],["Move to another corner",0],["Rant about the roof",-1]],"sale":1}];
const LIVE_CAMEO={in:{"kati":["h|Kati's crashing the stream! {H}, selling well?","s|(peeks into frame) The manager told me to help…"],"mali":["h|Mali's borrowing the camera~ scoot over, {H}~","h|Everyone~ buy from {H} and Mali throws in a smile~"],"rin":["h|{H}, sales are seven percent under target. I'm here to help.","s|…I was just passing. Didn't mean to be in frame."],"ploy":["h|{H}, evening training in ten… oh, you're live?","h|Kids, buy from {H} for me, okay?"],"fah":["h|{H}, you're bad at this. Fah'll show you!","s|Not here to help! Just passing!"]},pair:{"mali>kati":"h|Kati~ you go red every time someone mentions the manager~","kati>mali":"h|Mali! Your khanom krok are burning!","fah>rin":"a|Rin, smile for once, everyone's falling asleep!","rin>fah":"h|Fah, you average three snaps at viewers per minute.","kati>ploy":"h|Ploy! Smile, the viewers love it!","ploy>fah":"h|Fah, be nice to the viewers.","mali>rin":"h|Rin~ try saying 'buy now~' like Mali~","fah>kati":"a|Kati, stop looking behind the camera, the manager's not going anywhere!","rin>mali":"h|Mali, you've said 'naa~' forty-two times this live.","ploy>kati":"h|Kati, after this you're running with me."},a:[["Team up and sell together",1],["Let her take over the camera",0],["Shoo her out of frame",-1]],host:{"kati":{"g":"h|{G}'s here to help! Sales are going up!","b":"a|Out, {G}! This is my live!"},"mali":{"g":"h|{G}~ stand next to Mali, double the viewers~","b":"a|{G}, don't steal Mali's scene~"},"rin":{"g":"s|…{G} helps. Viewers up thirty percent since you came in.","b":"a|{G}, you're not in the plan. Out."},"ploy":{"g":"h|{G}, come here, help me sell.","b":"d|{G}, go train, I'll follow."},"fah":{"g":"s|{G}… fine, you can stay. Not that I asked!","b":"a|Out, {G}! This is Fah's live!"},"_":{"g":"h|{G}'s here to help!","b":"a|Out for now, {G}."}},meh:"u|(camera hijacked by {G}) …that's my live."};
const LIVE_REG=[{"who":"Uncle Gold Hat","st":[{"t":"Can you knock a bit off, kid? I come every live.","a":[["Flatter him, throw in a keychain",1],["Give five baht off",0],["Absolutely no discount",-1]],"r":{"1":"h|Uncle Gold Hat again! Hat's shiny today. Have a keychain.","0":"d|Five baht off, Uncle… (he types 'I'll take it')","-1":"a|No discount, Uncle! (he types 😢 ten times)"},"sale":1},{"t":"Got a keychain last time. A little more off today…","a":[["Dare him to pay full price for a song",1],["Another keychain",0],["Call him stingy",-1]],"r":{"1":"h|Pay full price, Uncle, and you get a song. Deal?","0":"d|Another one, Uncle… your house must be full of them.","-1":"a|Stingy! (he changes his profile picture to a crying face)"}},{"t":"Full price, paid! Where's my song?","a":[["Actually sing for him",1],["Just say thanks",0],["Pretend you forgot",-1]],"r":{"1":"s|(sings a line of luk thung, slightly off-key) …that's it, Uncle! So embarrassing!","0":"h|Thank you, Uncle!","-1":"u|What song?… (he types 'I wrote it down, you know')"},"sale":2},{"t":"Brought five friends to buy! No discount needed!","a":[["Thank him, Uncle Gold Hat forever",1],["Ask who the friends are",0],["Ask him to haggle like old times",-1]],"r":{"1":"h|Uncle Gold Hat forever! Everyone, thank him!","0":"h|Do all your friends wear gold hats?","-1":"u|Huh, haggle, Uncle, it feels weird… (he's confused)"},"sale":5}]},{"who":"FakeAccount123","st":[{"t":"Overpriced junk lol","a":[["Thank them for coming every live",1],["Ignore it",0],["Insult them back",-1]],"r":{"1":"h|FakeAccount123, you never miss a live. Thanks!","0":"d|……","-1":"a|Junk where?! Try it first!"}},{"t":"…it's not THAT bad.","a":[["Invite them to try one",1],["Tease that they changed their mind",0],["Demand an apology",-1]],"r":{"1":"h|Want to try one? Return it if you don't like it.","0":"h|Oh~ softening up~?","-1":"a|Apologise first!"}},{"t":"Bought one… wore it running this morning. It's actually good.","a":[["Heartfelt thanks",1],["Say 'told you so'",0],["Bring up the insults",-1]],"r":{"1":"s|Thank you, really… that makes me so happy.","0":"h|Told you~","-1":"a|You called it junk before!"},"sale":1},{"t":"I changed my name to 'Fanclub123'.","a":[["Welcome them to the gang",1],["Say the old name was better",0],["Don't believe it",-1]],"r":{"1":"h|Welcome to the gang, Fanclub123!","0":"h|FakeAccount123 sounded cooler.","-1":"d|Really?… don't believe it."},"sale":1}]},{"who":"Auntie Next Door","st":[{"t":"Kids, have you seen one of my flip-flops?","a":[["Search for it on camera",1],["Say no",0],["Tell her this is a sales live",-1]],"r":{"1":"h|(searches under the table) …not here, Auntie! Everyone, check behind your screens!","0":"d|Haven't seen it, Auntie.","-1":"d|Auntie, this is a sales live… (she types 'and my flip-flop?')"}},{"t":"Found it! The camp dog had it by the toilets.","a":[["Apologise on the dog's behalf",1],["Laugh",0],["Say it wasn't the camp dog",-1]],"r":{"1":"s|Sorry on its behalf, Auntie. I'll get you a new pair.","0":"h|Haha, it must like your smell.","-1":"u|What dog?… (the camp dog walks past with the other one)"}},{"t":"I made hang le curry for you. Who's picking it up?","a":[["Thank her, make viewers jealous",1],["Say you'll collect it",0],["Say you're cutting weight",-1]],"r":{"1":"h|Thank you, Auntie! Everyone, jealous? Next-door hang le curry!","0":"h|Coming to get it, Auntie.","-1":"d|Cutting weight, Auntie… (she types 'then Coach Daeng gets it')"}},{"t":"I'm ordering shirts for every grandkid on the street!","a":[["Thank her, she's a hero",1],["Ask how many grandkids",0],["Say it's sold out",-1]],"r":{"1":"h|Auntie, you're the camp's hero!","0":"h|How many grandkids?… (she types 'lost count')","-1":"u|Sold out… wait, no, we have some!"},"sale":4}]},{"who":"Little Praew","st":[{"t":"I started boxing! But I can't reach the bag yet.","a":[["Teach an easy move on camera",1],["Say she'll get there",0],["Say her legs are short",-1]],"r":{"1":"h|Watch: knee up first, then kick, like this! Try it!","0":"h|You'll get there, keep going!","-1":"u|Sh-short legs… I mean, lots of growing left!"}},{"t":"I KICKED THE BAAAG!!","a":[["Celebrate with her on camera",1],["Say well done",0],["Ask if it was a small bag",-1]],"r":{"1":"h|Yay!! Everyone, a round of applause for Praew!","0":"h|Well done!","-1":"d|Was it a small bag?… (Praew types 😭)"}},{"t":"I won at school!! Mom said I can buy a camp shirt","a":[["Invite her to visit the camp",1],["Short congrats",0],["Ask how old her opponent was",-1]],"r":{"1":"h|Congratulations! Come on Saturday, I'll take you to the kids' class!","0":"h|Congrats!","-1":"d|How old was… sorry, didn't mean it."},"sale":1},{"t":"When I grow up I'll fight for this camp!","a":[["Promise each other",1],["Say 'we'll wait'",0],["Warn her it hurts a lot",-1]],"r":{"1":"s|Promise. (pinky up) …this camp will wait for you.","0":"h|We'll wait!","-1":"d|It hurts a lot… but it's worth it."},"sale":1}]}];
const LIVE={st:null,
  played(G){return mgPlayed(G,"live");},
  items(G){return LIVE_ITEMS.filter(i=>i.open(G));},
  pick(){const S=BAG.st;const F=bagFighters(G).filter(f=>f.canon);const host=(G.mini&&G.mini.liveHost&&F.find(f=>f.id===G.mini.liveHost))||F[0];
    this.st={phase:"pick",host:host?host.id:"kati",item:(G.mini&&G.mini.liveItem)||"shirt",look:(G.mini&&G.mini.liveLook)||"casual",practice:this.played(G)};if(!this.items(G).some(i=>i.k===this.st.item))this.st.item="shirt";S.phase="live";this.draw();},
  act(a,v){const S=this.st;if(!S)return;
    if(a==="host"){S.host=v;this.draw();}else if(a==="item"){S.item=v;this.draw();}else if(a==="look"){S.look=v;this.draw();}else if(a==="go")this.start();
    else if(a==="stock"){S.phase="stock";S.msel=S.item;this.draw();}else if(a==="msel"){S.msel=v;this.draw();}else if(a==="mbuyq"){merchBuyQ(G,v);this.draw();}else if(a==="pick"){S.phase="pick";this.draw();}
    else if(a==="ans")this.answer(+v);else if(a==="again"){S.phase="pick";S.practice=true;this.draw();}
    else if(a==="hub"){cancelAnimationFrame(this.raf);clearTimeout(this.to);this.st=null;BAG.st.phase="hub";BAG.draw();}},
  el(){return document.getElementById("minibag");},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const F=bagFighters(G).filter(f=>f.canon);
    if(S.phase==="pick"){const best=((G.mini&&G.mini.best)||{}).live||0;
      /* v1.91.222 (Man): a cleaner pre-live screen — the host on camera up top, then who / outfit / what to sell as inventory slots */
      const it=this.item(),st=merchOf(G).st[it.k]||0,M=merchOf(G),w=gameWeek(G),ch=[];if(!S.practice){if(M.hype&&w<=M.hype.until)ch.push(`🔥 Post-win buzz, viewers ×${M.hype.m}`);if(M.promo&&M.promo.live)ch.push("📣 Ad viewers +30%");}
      el.innerHTML=`<div class="mbox px mfull lvpick"><div class="lvhero"><img class="lvhs" src="${this.src("h")}" alt=""><div class="lvhero-t"><span class="lvlive">● LIVE</span><b>${esc(G.F[S.host].name)}</b><small>${esc(LIVE_HOST[S.host]||"")}</small>${ch.map(x=>`<span class="lvchip">${x}</span>`).join("")}</div></div>
       <div class="lvsec"><b>Host</b><div class="mbpick">${F.map(x=>`<button class="mbf ${x.id===S.host?"on":""}" data-lv="host" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small></button>`).join("")}</div></div>
       <div class="lvsec"><b>Outfit</b><div class="seg lvseg">${[["casual","👕 Casual"],["fight","🥊 Fight kit"]].map(([k,n])=>`<button data-lv="look" data-v="${k}" aria-pressed="${k===S.look}">${n}</button>`).join("")}</div></div>
       <div class="lvsec"><b>What to sell <button class="linkbtn" data-lv="stock">📦 Stockroom / order</button></b>${merchGridHTML(G,S.item,k=>`data-lv="item" data-v="${k}"`)}
        <p class="lvitline">${merchImg(it.k)}<span><b>${it.name}</b> ฿${it.price}<small class="${st?"":"negt"}">${st?`In stock ${st} sold`:"Out of stock · pre-orders only"}</small></span></p></div>
       <p class="meta center">${S.practice?"Already streamed this week · this is practice: no income, no stock used":"One live a week · comments pop up one at a time, answer in time (keys 1/2/3 work too)"}${best?` · record ${best} sold`:""}</p>
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">Not now</button><button class="btn primary big" data-lv="go">● Go live!</button></div></div>`;return;}
    if(S.phase==="stock"){const sel=merchItem(S.msel||S.item).open(G)?(S.msel||S.item):"shirt";el.innerHTML=`<div class="mbox px mfull"><h2>📦 Camp Stockroom <small class="meta">Cash ฿${Math.round(G.cash).toLocaleString()}</small></h2>${merchPageHTML(G,sel,k=>`data-lv="msel" data-v="${k}"`,`data-lv="mbuyq" data-v="${sel}"`)}<div class="mfoot roadbtns"><button class="btn primary" data-lv="pick">◂ Back to the picker</button></div></div>`;return;}
    if(S.phase==="play"){const h=G.F[S.host];
      el.innerHTML=`<div class="mplay lv"><div class="lvphone"><img class="lvstand" id="lvst" src="${this.src("h")}" alt=""><img class="lvguest" id="lvg" alt=""><div class="lvsay" id="lvsay"></div>
        <div class="lvtop"><span class="lvlive">● LIVE</span><span>👁 <b id="lvv">0</b></span><span>🛒 <b id="lvs">0</b></span><span id="lvt">40</span></div>
        <div class="lvname">${esc(h.name)} · ${esc(this.item().name)}</div><div class="lvhearts" id="lvh"></div>
        <div class="lvfeed" id="lvfeed"></div></div>
        <div class="lvq" id="lvq"></div></div>`;this.showQ();return;}
    if(S.phase==="result"){const R=S.res;
      /* v1.91.222 (Man): results — host + closing line, number tiles, and a chart of viewers with sales per 5 seconds */
      const oL=this.split(R.out||"h|"),m=S.money||{},T=(ic,l,v,c="")=>`<div class="lvt ${c}"><small>${ic} ${l}</small><b class="num">${v}</b></div>`;
      el.innerHTML=`<div class="mbox px mfull lvres"><div class="lvres-h"><h2>Live Ended</h2><div class="mgrade g${R.grade}">${R.grade}</div></div>
       <div class="lvend"><img src="${this.src(oL.m)}" alt=""><p>${esc(oL.t)}</p></div>
       <div class="lvtiles">${T("🛒","Sold",`${S.sold} sold`)}${S.practice?"":T("💰","Revenue",`฿${(m.rev||0).toLocaleString()}`,"gold")}${S.practice?"":T("📈","Profit ~",`฿${(m.profit||0).toLocaleString()}`,"gold")}${T("👀","Peak viewers",S.peak)}${T("✅","Good answers",`${S.good}/${S.asked}`)}</div>
       ${this.chart()}${R.best?`<p class="center"><b class="goldt">🏆 New record!</b></p>`:""}
       ${S.practice?`<p class="center meta">Practice · no income, no stock used</p>`:`<div class="center">${R.rw}</div>`}
       <div class="mfoot roadbtns"><button class="btn" data-lv="again">Go live again (practice)</button><button class="btn primary" data-mb="close">Back to camp</button></div></div>`;}},
  chart(){const S=this.st,V=S.vh||[],D=S.dur||45000;if(V.length<2)return "";const W=320,H=120,P=24,mx=Math.max(10,...V.map(v=>v[1])),sbm=Math.max(1,...(S.sb||[0]).map(x=>x||0)),x=t=>P+(W-P-6)*t/D,y=v=>8+(H-38)*(1-v/mx);
    const line=V.map(([t,v],i)=>`${i?"L":"M"}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join(""),bins=Math.ceil(D/5000);
    const bars=Array.from({length:bins},(_,i)=>{const n=(S.sb||[])[i]||0;if(!n)return "";const h=22*n/sbm;return `<rect x="${(x(i*5000)+2).toFixed(1)}" y="${(H-6-h).toFixed(1)}" width="${(x(5000)-P-4).toFixed(1)}" height="${h.toFixed(1)}" class="lvcb"><title>${n}</title></rect><text x="${(x(i*5000+2500)).toFixed(1)}" y="${(H-8-h).toFixed(1)}" class="lvcn">${n}</text>`;}).join("");
    const mk=(S.mk||[]).map(([t,ic])=>`<text x="${x(t).toFixed(1)}" y="12" class="lvcm">${ic}</text><line x1="${x(t).toFixed(1)}" x2="${x(t).toFixed(1)}" y1="15" y2="${H-6}" class="lvcl"/>`).join("");
    return `<div class="lvchart"><div class="lvchart-h"><span><i class="k1"></i>Viewers</span><span><i class="k2"></i>Sales per 5 s</span></div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Viewers and sales during the stream">
      <text x="${P-4}" y="${y(mx)+4}" class="lvca" text-anchor="end">${mx}</text><text x="${P-4}" y="${H-28}" class="lvca" text-anchor="end">0</text>${mk}
      <path d="${line}L${x(V[V.length-1][0]).toFixed(1)},${y(0)}L${x(V[0][0]).toFixed(1)},${y(0)}Z" class="lvcf"/><path d="${line}" class="lvcv"/>${bars}
      <text x="${P}" y="${H}" class="lvca">0s</text><text x="${W-6}" y="${H}" class="lvca" text-anchor="end">${Math.round(D/1000)} s</text></svg></div>`;},
  item(){return LIVE_ITEMS.find(i=>i.k===this.st.item)||LIVE_ITEMS[0];},
  /* v1.91.217 (Man): the host on camera — half-body portrait whose face follows what she says */
  src(m){const S=this.st,id=S.host,look=S.look==="fight"?"fight":"casual";
    const mood=look==="casual"?{h:"normal",s:"flustered",u:"flustered",d:"pout",a:"pout"}[m]||"normal":{h:"happy",s:"happy",u:"surprised",d:"sad",a:"angry"}[m]||"happy";
    try{return castId(id)?stand(id,look,mood):faceSrc(id,"happy");}catch(e){return faceSrc(id,"happy");}},
  split(l){const i=String(l||"").indexOf("|");return i===1?{m:l[0],t:l.slice(2)}:{m:"h",t:String(l||"")};},
  fill(t){const S=this.st;return t.replace(/\{I\}/g,this.item().name).replace(/\{P\}/g,S.pet||"the camp dog").replace(/\{H\}/g,G.F[S.host].name);},
  /* a camp-mate walks into frame: her half-body slides in from the right and she says her line */
  cameo(g){const S=this.st,el=document.getElementById("lvg"),pair=LIVE_CAMEO.pair[g+">"+S.host],l=this.split(pair||this.fresh(LIVE_CAMEO.in[g]));
    if(el){const look=S.look==="fight"?"fight":"casual",mood=look==="casual"?{h:"normal",s:"flustered",u:"flustered",d:"pout",a:"pout"}[l.m]:{h:"happy",s:"happy",u:"surprised",d:"sad",a:"angry"}[l.m];el.src=stand(g,look,mood||"normal");el.classList.add("in");}
    const b=document.getElementById("lvsay");if(b){b.innerHTML=`<b>${esc(G.F[g].name)}</b> ${esc(this.fill(l.t))}`;b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop");}},
  voice(){return LIVE_VOICE[this.st.host]||LIVE_VOICE._;},
  /* a line nobody has heard yet this live, if there is one */
  fresh(arr){const S=this.st;if(!arr||!arr.length)return null;const left=arr.filter(x=>!S.said.has(x)),l=(left.length?left:arr)[Math.floor(Math.random()*(left.length||arr.length))];S.said.add(l);return l;},
  pickLine(kind,mood){const v=this.voice(),l=this.fresh(v[kind])||this.fresh(LIVE_VOICE._[kind])||"h|";return mood?mood+"|"+this.split(l).t:l;},
  react(c,sc){if(c.r&&c.r[sc])return c.r[sc];
    if(c.ev&&sc===0)return "u|……(freezes for three seconds, then carries on)";
    if(c.k==="cameo"){const h=LIVE_CAMEO.host[this.st.host]||LIVE_CAMEO.host._,l=sc>0?h.g:sc<0?h.b:LIVE_CAMEO.meh;return l.replace(/\{G\}/g,G.F[c.guest].name);}const v=this.voice(),k=sc>0?"g":"b";
    if(sc===0)return this.pickLine("meh");
    return this.fresh(((v.r||{})[c.k]||{})[k])||this.fresh(((LIVE_VOICE._.r||{})[c.k]||{})[k])||this.pickLine(sc>0?"idle":"meh",sc>0?"h":"d");},
  /* orders past what is in stock become pre-orders (said once, in the feed) */
  sale(n){const S=this.st;S.sold+=n;S.sb=S.sb||[];const bi=Math.floor((performance.now()-S.t0)/5000);S.sb[bi]=(S.sb[bi]||0)+n;this.pushFeed(`🛒 +${n} sold`,"sale");if(!S.preSaid&&S.sold>S.stock0){S.preSaid=1;this.pushFeed("📝 Out of stock! From here on it's pre-orders","bad");}},
  face(m){const im=document.getElementById("lvst");if(!im)return;const src=this.src(m);if(im.getAttribute("src")!==src){im.setAttribute("src",src);im.classList.remove("bob");void im.offsetWidth;im.classList.add("bob");}},
  say(line){const S=this.st;if(!S)return;const L=this.split(line);if(!L.t)return;S.sayT=performance.now();const t=this.fill(L.t),b=document.getElementById("lvsay"),im=document.getElementById("lvst");
    if(b){b.innerHTML=`<b>${esc(G.F[S.host].name)}</b> ${esc(t)}`;b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop");}
    if(im){const src=this.src(L.m);if(im.getAttribute("src")!==src){const pre=new Image();pre.src=src;(pre.decode?pre.decode():Promise.resolve()).catch(()=>{}).then(()=>{if(document.getElementById("lvst")===im){im.setAttribute("src",src);im.classList.remove("bob");void im.offsetWidth;im.classList.add("bob");}});}}},
  start(){const S=this.st;AU.resume&&AU.resume();G.mini=G.mini||{};G.mini.liveHost=S.host;G.mini.liveItem=S.item;
    G.mini.liveLook=S.look;const pool=LIVE_POOL.filter(c=>(!c.need||c.need(G))&&(!c.host||c.host===S.host));const R=(i)=>srand(G,3100+i*17+(G.mini.liveN||0)*7);
    /* v1.91.217: a shuffled run through the whole pool (no repeats until it is used up), with one of the host's own comments early on */
    const order=pool.filter(c=>!c.host).map((c,i)=>[c,R(i+400)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]),mine=pool.filter(c=>c.host).map((c,i)=>[c,R(i+700)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
    mine.forEach((c,i)=>order.splice(Math.min(order.length,1+i*5),0,c));
    S.deck=[];for(let i=0;i<40;i++){const c=order[i%order.length];const ord=[0,1,2].sort((a,b)=>R(i*3+a+50)-R(i*3+b+50));S.deck.push({c,ord,who:LIVE_NAMES[Math.floor(R(i+200)*LIVE_NAMES.length)]});}
    for(const m of "hsdau")new Image().src=this.src(m);S.said=new Set();
    /* v1.91.218: one or two incidents, maybe a camp-mate walking in, and two regulars at their current chapter */
    const pets=(G.pets||[]);S.pet=pets.length?petName(G,pets[Math.floor(R(900)*pets.length)].k):"";
    const evs=LIVE_EV.filter(e=>e.need!=="pet"||pets.length).map((e,i)=>[e,R(i+910)]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]).slice(0,R(930)<.45?2:1);
    const at=(pos,d)=>S.deck.splice(Math.min(S.deck.length,pos),0,d);
    evs.forEach((e,i)=>at(3+i*4+Math.floor(R(940+i)*2),{c:e,ord:[0,1,2].sort((x,y)=>R(950+i*3+x)-R(950+i*3+y)),who:"⚡"}));
    const mates=Object.keys(LIVE_CAMEO.in).filter(id=>id!==S.host&&inCamp(G,id));
    if(mates.length&&R(960)<.6){const g=mates[Math.floor(R(961)*mates.length)];at(5+Math.floor(R(962)*3),{c:{k:"cameo",guest:g,t:"🎬 "+G.F[g].name,a:LIVE_CAMEO.a},ord:[0,1,2].sort((x,y)=>R(970+x)-R(970+y)),who:"🎬"});}
    G.mini.lvReg=G.mini.lvReg||{};const regs=LIVE_REG.map((r,i)=>[i,R(i+980)]).sort((x,y)=>x[1]-y[1]).slice(0,2).map(x=>x[0]);
    /* a customer whose pre-order came late is back to complain */
    if(!S.duel&&!S.practice&&merchOf(G).angry>0){merchOf(G).angry--;const cp=LIVE_POOL.find(c=>c.k==="complain");if(cp)at(1,{c:cp,ord:[0,1,2].sort((x,y)=>R(1001+x)-R(1001+y)),who:"Pre-order customer"});}
    regs.forEach((ri,j)=>{const r=LIVE_REG[ri],st=r.st[Math.min(r.st.length-1,G.mini.lvReg[ri]||0)];at(2+j*5,{c:Object.assign({k:"reg",reg:ri},st),ord:[0,1,2].sort((x,y)=>R(990+j*3+x)-R(990+j*3+y)),who:r.who});});
    S.i=0;S.view=Math.round(25+(G.rep||5)*3)*(S.host==="fah"?1.4:1);
    if(!S.duel&&!S.practice){const M=merchOf(G),w=gameWeek(G);if(M.hype&&w<=M.hype.until){S.view=Math.round(S.view*M.hype.m);S.boost=(S.boost||[]).concat(`🔥 Post-win buzz, viewers ×${M.hype.m}`);}if(M.promo&&M.promo.live){M.promo.live=0;S.view=Math.round(S.view*1.3);S.boost=(S.boost||[]).concat("📣 Viewers from the ad +30%");}}
    S.stock0=S.duel||S.practice?1e9:(merchOf(G).st[S.item]||0);S.peak=S.view;S.sold=0;S.good=0;S.asked=0;S.feed=[];S.cur=null;S.phase="play";S.t0=performance.now();S.dur=S.duel?30000:40000;S.next=S.t0+900;
    this.draw();this.say(this.pickLine("greet"));for(const b of S.boost||[])this.pushFeed(b,"sale");AU.lsfx&&AU.lsfx("live");if(!S.duel){try{AU.setHeat(0);AU.startMusic("live");}catch(e){}}const loop=()=>{if(!this.st||this.st.phase!=="play")return;this.tick();this.raf=requestAnimationFrame(loop);};this.raf=requestAnimationFrame(loop);},
  qTime(){return (this.st.host==="rin"?6000:4500);},
  showQ(){const S=this.st;const q=document.getElementById("lvq");if(!q)return;if(!S.cur){q.innerHTML=`<p class="meta center">Waiting for the next comment…</p>`;return;}
    const d=S.cur,c=d.c,txt=this.fill(c.t.replace("ITEM",this.item().name).replace("HOST",G.F[S.host].name));
    q.innerHTML=`<div class="lvc${c.ev?" ev":c.k==="cameo"?" cam":c.k==="reg"?" reg":""}"><b>${esc(c.ev?"⚡ Something happened!":c.k==="cameo"?"🎬 Someone walked into frame!":d.who)}</b><span>${esc(txt)}</span><div class="lvbar"><i id="lvbar"></i></div></div>
      <div class="lvans">${d.ord.map((ai,j)=>`<button class="btn" data-lv="ans" data-v="${ai}"><small>${j+1}</small> ${esc(c.a[ai][0])}</button>`).join("")}</div>`;},
  pushFeed(t,cls){const S=this.st;S.feed.push({t,cls});if(S.feed.length>5)S.feed.shift();const f=document.getElementById("lvfeed");if(f)f.innerHTML=S.feed.map(x=>`<div class="${x.cls||""}">${x.t}</div>`).join("");},
  heart(){const h=document.getElementById("lvh");if(!h)return;const s=document.createElement("i");s.textContent=["❤","💖","🔥","👏"][Math.floor(Math.random()*4)];s.style.left=(60+Math.random()*30)+"%";h.appendChild(s);setTimeout(()=>s.remove(),1200);},
  answer(ai){const S=this.st;if(!S||S.phase!=="play"||!S.cur)return;const d=S.cur,c=d.c,sc=c.a[ai][1];S.asked++;
    this.say(this.react(c,sc));
    if(c.k==="reg"&&sc>0){G.mini.lvReg=G.mini.lvReg||{};G.mini.lvReg[c.reg]=Math.min(LIVE_REG[c.reg].st.length-1,(G.mini.lvReg[c.reg]||0)+1);}
    if(c.k==="cameo"){if(sc>0)S.view+=12;setTimeout(()=>{const g=document.getElementById("lvg");if(g)g.classList.remove("in");},sc>0?2600:900);}
    if(sc>0){S.good++;const gain=Math.round((8+Math.random()*7)*(S.host==="kati"?1.3:1)*(S.host==="fah"?1.2:1));S.view+=gain;
      if(c.sale){const n=Math.max(1,Math.round(c.sale*(S.host==="mali"?1.2:1)+S.view/120));this.sale(n);}
      for(let i=0;i<3;i++)setTimeout(()=>this.heart(),i*120);AU.lsfx&&AU.lsfx("good");if(c.sale)setTimeout(()=>AU.lsfx&&AU.lsfx("sale"),260);}
    else if(sc<0){AU.lsfx&&AU.lsfx("bad");if(!(c.troll&&S.host==="ploy"))S.view=Math.max(5,Math.round(S.view*.85));this.pushFeed("💨 Some viewers left","bad");}
    else{AU.lsfx&&AU.lsfx("meh");S.view=Math.max(5,Math.round(S.view*.97));}
    S.cur=null;S.next=performance.now()+(Math.random()<.14?1500:520);this.showQ();},
  tick(){const S=this.st,now=performance.now(),el=now-S.t0;
    if(el>=S.dur&&!S.cur){this.finish();return;}
    if(!S.cur&&(!S.next||now>=S.next)&&el<S.dur-1500){const d=S.deck[S.i++%S.deck.length];S.cur=d;S.qT=now;const tx=esc(this.fill(d.c.t.replace("ITEM",this.item().name).replace("HOST",G.F[S.host].name)));
      if(d.c.ev||d.c.k==="cameo"||d.c.k==="reg"){S.mk=S.mk||[];S.mk.push([el,d.c.ev?"⚡":d.c.k==="cameo"?"🎬":"★"]);}
      AU.lsfx&&AU.lsfx(d.c.ev?d.c.k:d.c.k==="cameo"?"cameo":d.c.k==="reg"?"reg":"cmt");
      if(d.c.ev){this.pushFeed(tx,"ev");this.face("u");}
      else if(d.c.k==="cameo")this.cameo(d.c.guest);
      else this.pushFeed(`<b>${esc(d.who)}:</b> ${tx}`,d.c.k==="reg"?"reg":"");this.showQ();}
    if(S.cur){const left=1-(now-S.qT)/this.qTime();const b=document.getElementById("lvbar");if(b)b.style.width=Math.max(0,left*100)+"%";if(left<.3&&left>0&&(!S.hz||now-S.hz>330)){S.hz=now;AU.lsfx&&AU.lsfx("hurry");}
      if(left<=0){AU.lsfx&&AU.lsfx("late");S.asked++;S.view=Math.max(5,Math.round(S.view*.93));this.pushFeed("⌛ Too slow","bad");this.say(this.pickLine("meh","u"));S.cur=null;S.next=now+450;this.showQ();}}
    if(!S.cur&&S.next&&S.next-now>500&&now-(S.sayT||0)>1500&&!S.idleAt){S.idleAt=1;this.say(this.pickLine("idle"));}if(S.cur)S.idleAt=0;
    /* passive trickle of orders from a big audience */
    if(!S.pt||now-S.pt>3000){S.pt=now;if(Math.random()<Math.min(.8,S.view/150)){this.sale(1);AU.coin&&AU.coin(2);}}
    if(!S.duel){const rem=S.dur-el,h=rem<8000?2:(rem<15000||S.view>=200)?1:0;if(h!==S.heat){S.heat=h;try{AU.setHeat(h);}catch(e){}}}
    if(!S.vh)S.vh=[];if(!S.vh.length||el-S.vh[S.vh.length-1][0]>=500)S.vh.push([el,Math.round(S.view)]);
    S.peak=Math.max(S.peak,S.view);
    const v=document.getElementById("lvv"),s=document.getElementById("lvs"),t=document.getElementById("lvt");if(v)v.textContent=Math.round(S.view);if(s)s.textContent=S.sold;if(t)t.textContent=Math.max(0,Math.ceil((S.dur-el)/1000));},
  finish(){const S=this.st;cancelAnimationFrame(this.raf);S.phase="result";const acc=S.good/Math.max(1,S.asked);
    if(S.duel&&typeof DUEL!=="undefined"){S.res={grade:"",best:false,rw:""};DUEL.done({score:S.sold+acc,win:null},S);return;}
    const grade=S.sold>=30&&acc>=.85?"S":S.sold>=20&&acc>=.7?"A":S.sold>=10?"B":"C";
    G.mini=G.mini||{};G.mini.best=G.mini.best||{};if(typeof G.mini.best.easy==="number")G.mini.best={bag:G.mini.best};G.mini.liveN=(G.mini.liveN||0)+1;
    const isBest=S.sold>(G.mini.best.live||0);if(isBest)G.mini.best.live=S.sold;
    if(AU.lsfx){if(grade==="S"||grade==="A")AU.lsfx("end");else AU.sfx("lose");}try{AU.setHeat(0);AU.startMusic("hub");}catch(e){}
    S.res={grade,best:isBest,rw:"",out:this.pickLine(grade==="S"||grade==="A"?"og":"ob")};if(!S.practice)S.res.rw=this.reward(grade);save();this.draw();AU.sfx&&AU.sfx(grade==="S"||grade==="A"?"level":"ui");},
  reward(grade){const S=this.st,it=this.item(),f=G.F[S.host],out=[];G.campUsed=S.act||"live";G.campNote=`${CAMP_ACTIONS.live.name} · grade ${grade}`;
    /* v1.91.220: sold pieces leave the stockroom; anything past it is a pre-order due in two weeks */
    const M=merchOf(G),have=M.st[it.k]||0,fromSt=Math.min(S.sold,have),pre=S.sold-fromSt,rev=S.sold*it.price,cogs=fromSt*MERCH_COST[it.k]+pre*merchUnit(it.k,50);
    M.st[it.k]=have-fromSt;merchNote(G,{[it.k]:S.sold});if(pre>0)M.pre.push({k:it.k,n:pre,due:gameWeek(G)+2});G.cash+=rev;M.wk.rev+=rev;
    S.money={rev,profit:Math.max(0,rev-cogs),pre};if(pre>0)out.push(`<span class="negt">📝 Pre-orders ${pre} pcs · ship within 2 weeks</span>`);
    if(M.tut===0&&(pre>0||M.st[it.k]<=15)){M.tut=1;M.tutK=it.k;}
    const rp={S:.4,A:.25,B:.1,C:0}[grade];if(rp){G.rep=Math.round(((G.rep||0)+rp)*100)/100;out.push(`Fame +${rp}`);}
    const du={S:5,A:3,B:2,C:1}[grade];G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
    if(grade==="S"||grade==="A"){add(G,f.id,"bond",2);out.push(`${esc(f.name)} grew closer`);}
    f.morale=Math.min(100,(f.morale||0)+3);out.push("Morale +3");
    G.flags.liveN=(G.flags.liveN||0)+1;if(grade==="S")G.flags.liveS=(G.flags.liveS||0)+1;
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 New card ×${got.length}`);}}
    return `<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;}};
MG_MODES.live={icon:"📱",title:"Camp Merch Live",note:"Answer comments in time · earn profit from sales, fame",open:G=>G.week>=8||(G.season||1)>=2,custom:true};

// ===== v1.89.13: MINIGAME — 1:1 sprint, 100 m (also the regional champions' duel and, later, the district sports day) =====
/* Drag the runner into the blocks, wait for the gun, then alternate left/right as fast as you can.
   Same side twice = a stumble · tapping before the gun = a false start (the second one loses the race). */
/* v1.91.195 (Man: line the races up — a time trial on your own, a one-on-one, 400 m with four, and the sports day with lanes and a 4×100 relay where the baton is handed over by tapping in time;
   the rivals are the people of the district, and how fast anyone runs comes from their stats).
   One engine runs them all. Every runner has a top speed (from SPEED, a little less when tired) and a tank (from STAMINA):
   running near the top drains the tank, cruising refills it a little, an empty tank caps you at 78 % of top speed.
   The player's thumb sets the effort — about eight taps a second reaches top speed, faster does nothing, slower runs slower —
   so the stats decide what is possible and the thumb decides how much of it you get. Over 100 m only a weak tank fades;
   over 400 m flooring it from the gun empties the tank by the last bend, and holding the green "cruise" band until 120 m out wins. */
const RUN_LEN=100,RUN_STRIDE=1.1;
const RUN_FULL=3.6; /* v1.91.517 (Man: tapped flat out and still lost, and his hand hurt): under four taps a second is full speed (was 7.5), faster adds nothing */
const hz2=m=>440*Math.pow(2,(m-69)/12);
const runVmax=f=>{if(!f||!f.a)return 8.6;const sp=f.a.speed||10,fa=f.fatigue||0;return (7.3+.105*sp)*(1-Math.min(.08,fa/1000));};
const runCap=f=>f&&f.a?16+.9*(f.a.stamina||10):25;
const runMult=f=>f?runVmax(f)/8.35:1; /* kept for old callers */
const RUN_LINE={S:"Kru Daeng stops the watch and goes quiet for two seconds. \"…Was there a tailwind or what?\"",A:"Kru Daeng nods. \"Good legs today. Now go kick the bag.\"",B:"\"You can run, just don't fade in the middle,\" Kru Daeng laughs",C:"\"Don't let those legs stop! All the way to the line!\" Kru Daeng shouts from the side of the track"};
const RUN_MODES={solo:{n:"100 m trial",d:"Run alone against the ghost of your own best",dist:100},
  duel:{n:"1-on-1",d:"One-on-one over 100 m · challenge a camp mate, or climb the ladder of five townsfolk",dist:100},
  m400:{n:"400 m · 4 runners",d:"One lap · keep the gauge full all the way, she paces herself until the last 120 m",dist:400}};
const RACE_TEAMS={me:{c:"#e2443c",n:"Red",hue:0},tiger:{c:"#e8b62c",n:"Yellow",hue:46},teach:{c:"#3a8ee0",n:"Blue",hue:214},obt:{c:"#3aa65a",n:"Green",hue:128}};
/* people of the district who turn up to run: the morning running club, the school, the sub-district office */
const RUN_LOCALS=[["loc_ton","Ton, morning running club",13,15],["loc_praew","Little Praew",11,10],["loc_wang","Uncle Wang, motorbike taxi",9,13],["loc_fai","Fai, school athlete",14,11]];
/* v1.91.198 each colour keeps its anchor every year (they get quicker), the rest of the team changes year to year */
const SP_SQUADS={teach:[["sp_t1","Coach Nui, PE teacher"],["sp_t2","Teacher Somchai"],["sp_t3","Teacher Ann"],["sp_t4","Principal Prayoon"],["sp_t5","Teacher Beer, new hire"],["sp_t6","Teacher Jum, Thai"],["sp_t7","Teacher Oat, computers"],["sp_t8","Uncle Choet, school janitor"]],
  obt:[["sp_o1","Deputy Ton"],["sp_o2","Sgt. Sombat"],["sp_o3","Fern from the TAO"],["sp_o4","Village Head Chaloem"],["sp_o5","TAO Chief Somsak"],["sp_o6","Em, rescue crew"],["sp_o7","Auntie Boonmee, health volunteer"],["sp_o8","Uncle Joy, garbage truck"]]};
/* v1.91.198 (Man: more people to race) — the district ladder: five runners from the slow to the fast, each with a way of running and something to say.
   fast = flies off the line and fades after 60 m · steady = the same all the way · kick = starts slow and finishes like a train */
const RUN_LADDER=[
 {id:"loc_wang",n:"Uncle Wang, motorbike taxi",sp:8,st:8,style:"fast",react:.1,hue:30,tag:"Quick off the line, fades late",pre:"Uncle rides a motorbike taxi all day, but the legs are still quick. Watch the start.",win:"Ha ha, the start's what counts! Remember that, kid.",lose:"Tired now… Uncle's going to sit down at the bike stand."},
 {id:"loc_praew",n:"Little Praew",sp:11,st:10,style:"steady",hue:280,tag:"Runs even",pre:"Don't go easy on me! Praew's trained with Coach Nui all term.",win:"Praew beat a boxer! I'm telling the whole class tomorrow.",lose:"Praew'll be taller next year! Then I'm coming back to challenge you!"},
 {id:"loc_ton",n:"Ton, morning running club",sp:13,st:15,style:"steady",hue:190,tag:"Tireless, never fades",pre:"Our club runs round the moat at 5:30 every morning. Sleep in and don't bother coming.",win:"Breathing rhythm is everything. Come run with the club.",lose:"OK, OK — boxers' legs are the real deal. I'll give you that."},
 {id:"loc_fai",n:"Fai, school athlete",sp:15,st:13,style:"kick",react:.24,hue:330,tag:"Slow start, big finish",pre:"Fai runs the 100 m for the district. Nobody's ever beaten me on the run-in.",win:"The home straight belongs to Fai!",lose:"…Could I have Kru Daeng's number? I'd love to train at your camp."},
 {id:"dare_suea",n:"Suea Dam, Golden Tiger",sp:16,st:13,style:"fast",react:.11,hue:46,tag:"Fast at both ends",suea:true,pre:"Climbing the ladder all the way to me is no joke. But this is where it ends.",win:"Like I said, everyone loses to me.",lose:"…Not bad. I'll be back."}];
function ladderNpc(i){const L=RUN_LADDER[i],y=(G.season||1)-1,R=roster(G).slice().sort((a,b)=>runVmax(b)-runVmax(a))[0];
  const sp=L.suea?Math.min(21,Math.max(L.sp+y*.2,R?(R.a.speed||10)+.3:L.sp)):Math.min(19,L.sp+y*.2);return runNpc(L.id,L.n,sp,Math.min(20,L.st+y*.2),L.hue);}
/* v1.91.206 (Man: men's names on girls' sprites look odd) — until hand-drawn men exist, the men in the races are drawn in code from the
   manager chibi (24x32) and laid out as a normal 4x6 sheet; each gets clothes that fit the job. */
const NPC_MEN={
  loc_wang:{outfit:"tee",outfitColor:"#e8862a",hair:"#9a9a9a",hat:"cap",hatColor:"#2c5fb3",pantsColor:"#2c3e6b"},
  loc_ton:{outfit:"tee",outfitColor:"#2f8a4f",hair:"#1b1410",hat:"none",pants:"shorts",pantsColor:"#1f1f24"},
  sp_t2:{outfit:"polo",outfitColor:"#f2f2f2",hair:"#1b1410",hat:"none",pantsColor:"#1f1f24"},
  sp_t4:{outfit:"suit",outfitColor:"#3a3a48",hair:"#cfcfcf",hat:"none",pantsColor:"#2a2a34"},
  sp_t7:{outfit:"polo",outfitColor:"#2c5fb3",hair:"#2a1c14",hat:"none",pantsColor:"#5a4a3a"},
  sp_t8:{outfit:"tee",outfitColor:"#6a8a9a",hair:"#8a8a8a",hat:"bucket",hatColor:"#5a6a3a",pantsColor:"#3a3a3a"},
  sp_o1:{outfit:"suit",outfitColor:"#c9a96a",hair:"#1b1410",hat:"none",pantsColor:"#6b5a3a"},
  sp_o2:{outfit:"polo",outfitColor:"#6b5a3a",hair:"#1b1410",hat:"cap",hatColor:"#3a3020",pantsColor:"#3a3020"},
  sp_o4:{outfit:"polo",outfitColor:"#c9a96a",hair:"#9a9a9a",hat:"none",pantsColor:"#6b5a3a"},
  sp_o5:{outfit:"suit",outfitColor:"#1f1f24",hair:"#2a1c14",hat:"none",pantsColor:"#1f1f24"},
  sp_o8:{outfit:"hoodie",outfitColor:"#e0a91b",hair:"#777777",hat:"bucket",hatColor:"#e07020",pantsColor:"#2f6a3a"},
  sp_stu3:{outfit:"tee",outfitColor:"#c8283c",hair:"#1b1410",hat:"none",pants:"shorts",pantsColor:"#2c5fb3"}};
function runNpc(key,name,sp,st,hue){const m=NPC_MEN[key];return {id:key,name,a:{speed:sp,stamina:st},sprite:npcBase(key).base,tintHue:m?null:hue,manLook:m||null,fake:true,fatigue:0};}
function runLocal(i){const L=RUN_LOCALS[i%RUN_LOCALS.length];return runNpc(L[0],L[1],L[2],L[3],[30,280,190,330][i%4]);}
/* a runner on the track */
function runLane(f,o={}){return {f,name:(f&&f.name)||o.name||"",team:o.team||null,c:o.c||(o.team?RACE_TEAMS[o.team].c:"#ffffff"),me:!!o.me,ai:!o.me,ghost:o.ghost||null,
  vmax:o.vmax||runVmax(f),cap:(o.cap||runCap(f))*(o.me?1.15:1),/* v1.91.517 (Man: "check every run can really be won"): rivals start like people and run a little under flat out, so a full gauge and a clean start beat anyone of about our speed (win rates per mode in the project log) */
  react:o.react??(.26+Math.random()*.12),eff:o.eff??(.89+Math.random()*.05),cruise:o.cruise??(.79+Math.random()*.05),
  style:o.style||null,legs:o.legs||null,leg:0,legX:0,x:0,v:0,sta:1,done:false,t:0,wait:0,passQ:null};}
/* what a runner would clock flat out (100 m) or well paced (400 m) — the "par" a grade is measured against */
function runPar(f,dist){const L=runLane(f,{react:.18,eff:1});const c=runCruise(L,dist);let t=0;const dt=.02;while(L.x<dist&&t<120){runStep(L,dist<=100?1:(L.x<dist-120?c:Math.pow(runHold(L,dist),1/.85)),dt);t+=dt;}return t+.18;}
/* the fastest steady effort this runner's tank can hold until the last 120 m, keeping a quarter for the kick — the green band on the 400 m pace meter */
const RUN_PACE_HZ=152/60; /* one tap per drum beat (152 bpm) */
function runCruise(L,dist){const rem=Math.max(0,dist-120-L.x);if(rem<=0)return 1;let best=.78;for(let q=.78;q<=1.001;q+=.01){const cost=Math.pow(Math.max(0,q-.72)/.28,3)/L.cap*(rem/(q*L.vmax));if(cost<=L.sta-.25)best=q;}return best;}
/* v1.91.517: the last 120 m — as fast as what is left in her tank can carry to the line, so tapping all the way never leaves her walking at the end */
function runHold(L,dist){const rem=Math.max(1,dist-L.x);let best=.78;for(let q=.78;q<=1.001;q+=.01)if(Math.pow(Math.max(0,q-.72)/.28,3)/L.cap*(rem/(q*L.vmax))<=L.sta)best=q;return best;}
function runStep(L,e,dt){let want=L.vmax*Math.pow(Math.max(0,Math.min(1,e)),.85);if(L.sta<=0)want=Math.min(want,L.vmax*.78);
  const q=want/L.vmax;if(q>.72)L.sta=Math.max(0,L.sta-Math.pow((q-.72)/.28,3)/L.cap*dt);else L.sta=Math.min(1,L.sta+(.72-q)*.06*dt);
  L.v+=(want-L.v)*Math.min(1,dt*(L.v<want?2.4:3));L.x+=L.v*dt;}
const RUN={st:null,
  el(){return document.getElementById("minibag");},
  played(G){return mgPlayed(G,"run");},
  /* opts.duel = {opp:{id,name,f,pace}, label, note, cb, next} — the regional duel; opts.race = a ready race (sports day, story challenge) */
  pick(opts){const F=bagFighters(G);const me=(G.mini&&G.mini.runLast&&F.find(f=>f.id===G.mini.runLast))||F[0];
    const lad=(G.mini&&G.mini.ladder)||0;const S={phase:"pick",dsub:"camp",rung:Math.min(lad,RUN_LADDER.length-1),md:(G.mini&&G.mini.runMd)||"solo",id:me?me.id:null,opp:null,practice:this.played(G),duel:null,race:null,act:null,...(opts||{})};
    if(S.duel||S.race)S.md="duel";if(F.length<2)S.dsub="town";
    if(!S.duel&&!S.race){const o=F.find(f=>f.id!==S.id);S.opp=o?o.id:null;}
    this.st=S;if(BAG.st)BAG.st.phase="run";this.draw();},
  act(a,v){const S=this.st;if(!S)return;
    if(a==="me"){S.id=v;if(S.opp===v)S.opp=(bagFighters(G).find(f=>f.id!==v)||{}).id||null;this.draw();}
    else if(a==="opp"){S.opp=v;this.draw();}
    else if(a==="dsub"){S.dsub=v;this.draw();}
    else if(a==="rung"){const i=+v;if(i<=((G.mini||{}).ladder||0)){S.rung=i;this.draw();}}
    else if(a==="md"){S.md=v;G.mini=G.mini||{};G.mini.runMd=v;this.draw();}
    else if(a==="go")this.set();
    else if(a==="pass")this.pass();
    else if(a==="again"){S.phase="pick";S.practice=true;this.draw();}
    else if(a==="next"&&(S.duel||S.race)){const nx=(S.duel||S.race).next;if(nx)nx();else if(typeof DUEL!=="undefined")DUEL.next();}
    else if(a==="hub"){this.stop();this.st=null;BAG.st.phase="hub";BAG.draw();}},
  stop(){cancelAnimationFrame(this.raf);clearTimeout(this.to);this.musStop&&this.musStop(false);},
  runner(){return G.F[this.st.id]||(this.st.race&&this.st.race.me)||null;},
  /* the field for the camp modes */
  field(){const S=this.st,me=this.runner(),F=bagFighters(G).filter(f=>f.id!==S.id);
    if(S.race)return S.race.lanes(me);
    if(S.duel){const O=S.duel.opp,of=O.f||(O.id&&G.F[O.id])||runNpc(O.id||"duel_opp",O.name,14,14,200);
      return [runLane(of,{name:O.name,c:"#ffd34a",vmax:O.pace?Math.min(O.pace*1.32,runVmax(me)*(O.pace>=7.2?1.015:O.pace>=6.8?1:.985)):undefined,eff:.93}),runLane(me,{me:true,c:"#e2443c"})];}
    if(S.md==="solo"){const g=((G.mini||{}).runGhost||{})[S.id];const L=[runLane(me,{me:true,c:"#e2443c"})];if(g)L.unshift(runLane(me,{name:"Record ghost",ghost:g,c:"#9fd8ff"}));return L;}
    if(S.md==="duel"&&S.dsub==="town"){const i=Math.min(S.rung||0,RUN_LADDER.length-1),L=RUN_LADDER[i];return [runLane(ladderNpc(i),{c:"#ffd34a",style:L.style,react:(L.react??.17)+.12,eff:.92}),runLane(me,{me:true,c:"#e2443c"})];}
    if(S.md==="duel"){const o=G.F[S.opp]||runLocal(0);return [runLane(o,{c:"#ffd34a"}),runLane(me,{me:true,c:"#e2443c"})];}
    /* 400 m: camp mates first, then whoever from the morning club turns up */
    const O=F.slice().sort((a,b)=>runVmax(b)-runVmax(a)).slice(0,3);let i=0;while(O.length<3){const q=runLocal(i++),a=me.a||{};q.a.speed=Math.min(q.a.speed,(a.speed||10)+.5);q.a.stamina=Math.min(q.a.stamina,(a.stamina||10)+1);O.push(q);} /* the morning club sends runners near our level */
    return [...O.map((f,k)=>runLane(f,{c:["#ffd34a","#5ab0ff","#7be08a"][k]})),runLane(me,{me:true,c:"#e2443c"})];},
  dist(){const S=this.st;return S.race?S.race.dist:S.duel?100:RUN_MODES[S.md].dist;},
  /* stars for the pick screen: how this runner compares with ours over this distance */
  vsTag(f){const me=this.runner();if(!me||!f)return "";const d=this.dist(),a=runPar(me,d),b=runPar(f,d),r=b/a;
    return r<.985?`<em class="rk hard">Faster</em>`:r<1.015?`<em class="rk even">Even</em>`:`<em class="rk easy">Slower</em>`;},
  ladderHTML(){const S=this.st,got=(G.mini||{}).ladder||0;
    return `<b class="meta">District race ladder · beaten ${got}/${RUN_LADDER.length}</b><div class="rladder">${RUN_LADDER.map((L,i)=>{const open=i<=got,f=open?ladderNpc(i):null;
      return `<button class="rrung ${i===S.rung?"on":""} ${i<got?"beat":""}" data-rn="rung" data-v="${i}" ${open?"":"disabled"} style="--hc:hsl(${L.hue} 70% 55%)"><i>${i+1}</i><span><b>${open?esc(L.n):"???"}</b><small>${open?esc(L.tag):` wins ${esc(RUN_LADDER[i-1].n)} first`}</small></span>${open?this.vsTag(f):""}${i<got?`<em class="rk beat">Beaten</em>`:""}</button>`;}).join("")}</div>
      ${RUN_LADDER[S.rung]?`<div class="rsay"><b>${esc(RUN_LADDER[S.rung].n)}:</b> "${esc(RUN_LADDER[S.rung].pre)}"</div>`:""}`;},
  /* relay: whole squads against each other, leg by leg */
  vsTeam(L,M){if(!M||!M.legs)return "";const sum=X=>X.legs.reduce((t,g)=>t+runPar(g.f,100),0),r=sum(L)/sum(M);
    return r<.985?`<em class="rk hard">Faster</em>`:r<1.015?`<em class="rk even">Even</em>`:`<em class="rk easy">Slower</em>`;},
  statBar(f){const v=runVmax(f),c=runCap(f),sv=Math.max(1,Math.min(5,Math.round((v-7.6)/.38))),sc=Math.max(1,Math.min(5,Math.round((c-11)/2.2)));
    const pip=(n)=>[0,1,2,3,4].map(i=>`<b class="${i<n?"on":""}"></b>`).join("");return `<span class="rstat"><i>SPD</i>${pip(sv)}</span><span class="rstat"><i>STA</i>${pip(sc)}</span>`;},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const F=bagFighters(G),me=this.runner();
    if(S.phase==="pick"){const B=(G.mini&&G.mini.best)||{},M=RUN_MODES[S.md],ext=S.duel||S.race;
      const card=(x,on,act)=>`<button class="mbf rcard ${on?"on":""}" data-rn="${act}" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small>${this.statBar(x)}${act==="opp"?this.vsTag(x):""}</button>`;
      const lanes=me?this.field():[];
      el.innerHTML=`<div class="mbox px rnpick"><h2>🏃 ${ext?esc((S.duel||S.race).label||"Race"):"Sirichai Camp Track"}</h2>
       ${ext?"":`<div class="sgtabs">${Object.entries(RUN_MODES).map(([k,m])=>`<button class="${k===S.md?"on":""}" data-rn="md" data-v="${k}" >${m.n}</button>`).join("")}</div>
       <p class="meta">${M.d}${S.md==="solo"?` · 100 m record ${B.run?`<b class="goldt">${B.run.toFixed(2)} s</b>`:"none yet"}`:S.md==="m400"?` · 400 m record ${B.run400?`<b class="goldt">${B.run400.toFixed(2)} s</b>`:"none yet"}`:""}</p>`}
       ${ext&&(S.duel||S.race).note?`<p class="meta center">${esc((S.duel||S.race).note)}</p>`:""}
       ${S.race&&S.race.fixedMe?"":`<b class="meta">Runner</b><div class="mbpick">${F.map(x=>card(x,x.id===S.id,"me")).join("")}</div>`}
       ${!ext&&S.md==="duel"?`<div class="sgtabs sub"><button class="${S.dsub!=="town"?"on":""}" data-rn="dsub" data-v="camp" ${F.length<2?"disabled":""}>Camp mates</button><button class="${S.dsub==="town"?"on":""}" data-rn="dsub" data-v="town">Townsfolk</button></div>`:""}
       ${!ext&&S.md==="duel"&&S.dsub!=="town"?`<b class="meta">Challenge</b><div class="mbpick">${F.filter(x=>x.id!==S.id).map(x=>card(x,x.id===S.opp,"opp")).join("")}</div>`:""}
       ${!ext&&S.md==="duel"&&S.dsub==="town"?this.ladderHTML():""}
       ${me&&(ext||S.md!=="duel")&&!(S.md==="duel"&&S.dsub==="town")?`<div class="rfield">${lanes.filter(l=>!l.me).map(l=>`<span style="--tc:${l.c}"><b>${esc(l.ghost?"Record ghost":l.legs?l.teamName:l.name)}</b>${l.ghost?`<small>${l.ghost.t.toFixed(2)} s</small>`:l.legs?this.vsTeam(l,lanes.find(q=>q.me)):this.vsTag(l.f)}</span>`).join("")||`<span><b>Running alone</b><small>No record ghost yet</small></span>`}</div>`:""}
       <p class="meta center">${ext?"":S.practice?"Already played this week · this run is practice, no rewards":"Weekly reward: Speed/Stamina · morale · stardust"}</p>
       <div class="mfoot roadbtns">${ext&&!(S.race&&S.race.canBack)?"":`<button class="btn" data-mb="close">Later</button>`}<button class="btn primary" data-rn="go" ${me?"":"disabled"}>To the start line ▸</button></div></div>`;return;}
    if(S.phase==="set"||S.phase==="race"){const L=this.meLane(),cur=L?this.legF(L):me;
      el.innerHTML=`<div class="mplay rn"><div class="mhud"><b>${esc((cur||me||{}).name||"")}</b><span id="rnmsg">${S.phase==="set"&&!S.armed?"Tap to get on the blocks":""}</span><span><b id="rnt">0.00</b> s</span><button class="xbtn" data-mb="close" aria-label="Exit">✕</button></div>
       <canvas id="rncv" width="360" height="${S.lanes.length>2?300:236}"></canvas>
       <div class="rncom" id="rncom"><img src="a/npc_caster.webp" alt=""><span id="rncomt">${S.com||"Your track commentator is ready!"}</span></div>
       <div class="mbtns ${S.relay&&!(S.phase==="set"&&!S.armed)?"two":"one"}">${S.phase==="set"&&!S.armed?`${S.lockT&&S.fs&&performance.now()<S.lockT?`<button class="mbtn ready foul" id="rnready" disabled><img src="${faceSrc((cur||me).id,"flustered")}" alt=""><b>False start!</b><small>${S.fs>=2?"Disqualified this race":"Restarting · wait for green before tapping"}</small></button>`:`<button class="mbtn ready" id="rnready"><img src="${faceSrc((cur||me).id,"happy")}" alt=""><b>To the blocks</b><small>Tap when ready</small></button>`}`:S.relay?`<button class="mbtn L run" id="rnL"><b>Run!</b><small>Keep the gauge full · Space</small><i class="rng"><em id="rnG"></em></i></button><button class="mbtn pass" id="rnP"><b>Pass!</b><small>When the rings meet · Enter</small></button>`:`<button class="mbtn L run" id="rnL"><b>Run!</b><small>Keep the gauge full · Space</small><i class="rng"><em id="rnG"></em></i></button>`}</div></div>`;
      const rb=document.getElementById("rnready");if(rb)rb.addEventListener("pointerdown",e=>{e.preventDefault();this.arm();});
      const bl=document.getElementById("rnL");if(bl)bl.addEventListener("pointerdown",e=>{e.preventDefault();this.tap("L");});
      const bp=document.getElementById("rnP");if(bp)bp.addEventListener("pointerdown",e=>{e.preventDefault();this.pass();});
      const cv=document.getElementById("rncv");if(cv&&S.relay)cv.addEventListener("pointerdown",e=>{e.preventDefault();this.pass();});
      this.paint();return;}
    if(S.phase==="result"){const R=S.res,ext=S.duel||S.race;
      el.innerHTML=`<div class="mbox px rnres"><h2>${R.dq?"False start!":R.place===1?(S.lanes.length>1?"First across the line!":"Finished!"):`Finished place ${R.place}`}</h2>${R.grade?`<div class="mgrade g${R.grade}">${R.grade}</div>`:""}
       <div class="rtable">${R.order.map((l,i)=>`<div class="${l.me?"me":""}" style="--tc:${l.c}"><b>${i+1}</b><span>${esc(l.team?RACE_TEAMS[l.team].n+" · ":"")}${esc(l.ghost?"Record ghost":l.legs?(l.teamName||l.name):l.name)}</span><em>${l.me&&R.dq?"False start":l.t.toFixed(2)+" s"}</em></div>`).join("")}</div>
       ${R.best?`<p class="center"><b class="newrec">New record!</b>${R.prev?` was ${R.prev.toFixed(2)} s`:""}</p>`:""}
       ${R.say?`<div class="rsay"><b>${esc(R.say.n)}:</b> "${esc(R.say.t)}"</div>`:""}
       ${R.ladUp?`<p class="center"><b class="newrec">${(G.mini.ladder||0)>=RUN_LADDER.length?"All five on the district ladder beaten!":`Next challenger unlocked: ${esc(RUN_LADDER[G.mini.ladder].n)}`}</b> · ✦ +2</p>`:""}
       ${R.why&&R.why.length?`<div class="rwhy"><b>${R.place>1?"Why you lost":"You can go faster"}</b>${R.why.map(x=>`<p>${esc(x[1])}<small>${esc(x[2])}</small></p>`).join("")}</div>`:R.p4&&!R.dq&&R.empty!=null?`<p class="center">Ran out of legs at <b class="redt">${Math.round(R.empty)} m</b></p>`:""}
       <p class="center meta">Reaction ${R.react.toFixed(2)} s${R.passes?` · passes ${R.passes}`:""}${R.fs?` · false starts ${R.fs} times`:""}${R.par?` · target time for ${esc(me?me.name:"")} ${R.par.toFixed(2)} s`:""}</p>
       ${ext?(R.rw?`<p class="center">${R.rw}</p>`:""):S.practice?`<p class="center meta">Practice mode · no rewards</p>`:`<p class="center">${R.rw}</p>`}
       <div class="mfoot roadbtns">${ext?`<button class="btn primary" data-rn="next">Next ▸</button>`:`<button class="btn" data-rn="again">Race again (practice)</button><button class="btn primary" data-mb="close">Back to camp</button>`}</div></div>`;}},
  /* v1.91.204 (Man: mashed the whole 400 m, ran out of legs and lost) — the pace read for the 400 m: ok = inside the green cruise band,
     hot = faster than the tank can hold, slow = under it, kick = the last 120 m where mashing is right. null for the sprints and the relay. */
  /* v1.91.260 (Man: the 400 m was too hard — just mash) — no drum-beat band any more, only the "kick" call at 120 m */
  pace(S,L){if(!S||!L||L.done||S.relay||S.dist<400||S.phase!=="race")return null;if(L.x>=S.dist-120)return "kick";return null;
    const cq=runCruise(L,S.dist),b0=Math.max(.72,cq-.05),q=L.v/Math.max(1,L.vmax);return q>cq+.045?"hot":q<b0-.03?"slow":"ok";},
  /* 0 right on a drum beat → 1 just before the next (music clock when the drum is playing, the gun when muted) */
  beatPh(now){const S=this.st,B=60/152,t=S.mT0!=null&&AU.ctx?AU.ctx.currentTime-S.mT0:(now-(S.gun||now))/1000;return ((t/B)%1+1)%1;},
  meLane(){const S=this.st;return S&&S.lanes&&S.lanes.find(l=>l.me);},
  legF(L){return L.legs?L.legs[Math.min(L.leg,L.legs.length-1)].f:L.f;},
  set(){const S=this.st,me=this.runner();if(!me)return;AU.resume&&AU.resume();try{AU.startMusic("mini");}catch(e){}G.mini=G.mini||{};if(!S.race)G.mini.runLast=S.id;
    const lanes=this.field(),dist=this.dist();
    /* relay lanes: each leg's runner keeps its own top speed and tank */
    for(const L of lanes)if(L.legs){L.legs=L.legs.map(g=>({f:g.f,vmax:runVmax(g.f),cap:runCap(g.f)}));L.vmax=L.legs[0].vmax;L.cap=L.legs[0].cap;}
    Object.assign(S,{phase:"set",armed:false,gun:0,fs:0,lockT:0,lanes,dist,relay:lanes.some(l=>l.legs),rate:0,lastT:0,stumble:0,done:false,t:0,react:0,com:"",cf:{},fadeT:0,
      chain:0,maxChain:0,lastTap:0,chainT:0,mile:null,shk:0,mbus:null,path:[],pathT:0,passes:[],passMsg:null});
    if(S.race&&S.race.intro)S.com=S.race.intro;else if(S.md==="duel"&&S.dsub==="town"&&!S.race&&!S.duel){const L=RUN_LADDER[S.rung];S.com=`${L.n}: "${L.pre}"`;}
    this.draw();this.loop();},
  /* v1.91.185 one tap to get on the blocks, three red lights, then green */
  arm(){const S=this.st;if(!S||S.phase!=="set"||S.armed)return;S.armed=true;S.lights=0;S.green=0;S.com="Runners are on the blocks!";AU.sfx&&AU.sfx("ui");this.draw();
    const m=document.getElementById("rnmsg");if(m)m.textContent="On your marks…";
    const on=i=>{if(!this.st||this.st.phase!=="set"||!S.armed)return;S.lights=i;S.lightT=performance.now();if(i===1)this.say("On your marks… set…");AU.tone&&AU.init&&AU.init()&&AU.tone(AU.ctx.currentTime+.01,{f:440,type:"square",dur:.12,peak:.14});
      if(i<3)this.to=setTimeout(()=>on(i+1),520);
      else this.to=setTimeout(()=>{if(!this.st||this.st.phase!=="set"||!S.armed)return;S.phase="race";S.gun=performance.now();S.green=S.gun;S.started=true;RMK.punch(this,1.3,"#7dff8f");
        const m3=document.getElementById("rnmsg");if(m3)m3.textContent="Go!";this.musStart();AU.init&&AU.init()&&AU.tone(AU.ctx.currentTime+.01,{f:880,type:"square",dur:.35,peak:.18});AU.sfx&&AU.sfx("bell");try{navigator.vibrate&&navigator.vibrate(40)}catch(_){} },380+Math.random()*700);};
    this.to=setTimeout(()=>on(1),340);},
  tap(k){const S=this.st;if(!S)return;const b=document.getElementById("rnL");if(b){b.classList.remove("hit");void b.offsetWidth;b.classList.add("hit");}
    /* v1.91.261 (Man: a foul threw you straight out, confusing) — a tap right after arming is ignored, a foul pauses with a clear message
       and re-arms by itself after a second, and only the second foul of the race ends it (after the message has been read) */
    if(S.phase==="set"){const nowT=performance.now();if(S.lockT&&nowT<S.lockT)return;if(!S.armed){this.arm();S.lockT=nowT+450;return;}
      S.fs++;clearTimeout(this.to);AU.sfx&&AU.sfx("ui");try{navigator.vibrate&&navigator.vibrate([60,60,60])}catch(_){}
      S.armed=false;S.lights=0;S.lockT=nowT+1400;
      if(S.fs>=2){S.com="Second false start · disqualified this race";this.draw();const m2=document.getElementById("rnmsg");if(m2)m2.textContent="Second false start · disqualified";setTimeout(()=>{if(this.st===S&&S.phase==="set")this.finish(true);},1400);return;}
      S.com="False start! Went before the green · wait for green, then tap";this.draw();const mm=document.getElementById("rnmsg");if(mm)mm.textContent="False start! Restarting · one more and you're out";
      setTimeout(()=>{if(this.st===S&&S.phase==="set"&&!S.armed&&S.fs<2){this.arm();}},1400);return;}
    const L=this.meLane();if(S.phase!=="race"||!L||L.done)return;const now=performance.now();
    if(!S.react){S.react=(now-S.gun)/1000;S.rate=RUN_FULL*.7;} /* the first tap is the push off the blocks */
    const dt=S.lastT?(now-S.lastT)/1000:.25;S.lastT=now;S.rate=Math.min(12,S.rate*.6+(1/Math.max(.07,dt))*.4);
    if(S.lastTap&&now-S.lastTap>550)S.chain=0;S.lastTap=now;S.chain=(S.chain||0)+1;S.maxChain=Math.max(S.maxChain||0,S.chain);S.chainT=now;
    const pz0=this.pace(S,L);if(pz0&&pz0!=="kick"){const ph=this.beatPh(now),off=Math.min(ph,1-ph)*60/152;S.hit={t:now,good:off<.09};}if(S.chain%25===0&&(!pz0||pz0==="kick")){S.mile={n:S.chain,t:now};S.shk=now;try{navigator.vibrate&&navigator.vibrate(25)}catch(_){}AU.init&&AU.init()&&AU.tone(AU.ctx.currentTime+.01,{f:1320,type:"square",dur:.12,peak:.1});}
    S.dust=(S.dust||[]).concat([{t:now}]).slice(-6);},
  /* relay: tap the track when the incoming runner is in the box — late in the box is a flying start, early drops the baton */
  pass(){const S=this.st;if(!S||S.phase!=="race"||!S.relay)return;const L=this.meLane();if(!L||L.done||L.leg>=L.legs.length-1||L.wait>0)return;
    const z=L.legX;if(z<78){this.passMsg("Not in the box yet!",false);return;}
    const q=z>=92?"perfect":z>=86?"good":"early";this.handover(L,q);},
  passMsg(t,good){const S=this.st;S.passMsg={t,good,at:performance.now()};this.say(t);},
  handover(L,q){const S=this.st,nx=L.legs[L.leg+1],carry=L.legX-100;L.leg++;L.legX=Math.max(0,carry);L.vmax=nx.vmax;L.cap=nx.cap;L.sta=1;
    L.v=L.v*({perfect:.92,good:.72,early:.4,late:.15,ai:.8}[q]);if(q==="early")L.wait=.45;if(q==="late")L.wait=.5;
    if(L.me){S.passes.push(q);this.passMsg({perfect:"Smooth hand-off!",good:"Passed!",early:"Too early! Nearly dropped it",late:"Missed the pass! Starting from standstill"}[q],q==="perfect"||q==="good");
      AU.init&&AU.init()&&AU.tone(AU.ctx.currentTime+.01,{f:q==="perfect"?1760:q==="good"?1320:330,type:"square",dur:.14,peak:.12});if(q==="perfect"){S.shk=performance.now();try{navigator.vibrate&&navigator.vibrate(30)}catch(_){}}
      const h=document.querySelector(".mhud b");if(h)h.textContent=nx.f.name;}},
  /* v1.91.194 (Man: the sprint needs a pumping track and effects) — a 152 BPM race loop scheduled a little ahead each frame:
     kick on every beat, clap on 2 and 4, 8th hats, a driving bass and a Thai-pentatonic riff on a square lead.
     It thickens as you mash (fever adds 16th arps) and on the final 25 m, and stops dead when the race ends. */
  musStart(){const S=this.st;if(!AU.init||!AU.init()||AU.muted)return;try{const c=AU.ctx,bus=c.createGain();bus.gain.value=.75;bus.connect(AU.sfxBus);S.mbus=bus;S.mT0=c.currentTime+.02;S.mNext=0;S.mBeat=60/152;
      AU.noiseHit(S.mT0,{f:5000,type:"highpass",q:.7,dur:.9,peak:.35,bus});}catch(e){}},
  musPump(){const S=this.st;if(!S||!S.mbus||!AU.ctx)return;const c=AU.ctx,bus=S.mbus,B=S.mBeat,ahead=c.currentTime+.35,T=(t,o)=>AU.tone(t,{...o,bus}),N=(t,o)=>AU.noiseHit(t,{...o,bus});
    const riff=[0,2,4,2,5,4,2,4, 0,2,4,5,7,5,4,2],prog=[0,0,5,3, 0,0,4,4],hz=m=>440*Math.pow(2,(m-69)/12),sc=d=>62+[0,2,4,7,9][d%5]+12*Math.floor(d/5);
    while(S.mT0+S.mNext*B/2<ahead){const i=S.mNext,t=S.mT0+i*B/2,beat=i>>1,bar=beat>>2,off=i%2,fever=S.rate>RUN_FULL*1.1,fin=S.lanes&&Math.max(...S.lanes.map(l=>l.x))>=S.dist-25;
      const root=hz(38+[0,2,4,7,9,5][prog[bar%8]%6]);
      if(!off){T(t,{f:150,to:42,type:"sine",dur:.16,peak:.5});if(beat%2)N(t,{f:1500,type:"bandpass",q:1.2,dur:.09,peak:.3});}
      N(t+(off?0:0),{f:8000,type:"highpass",q:.6,dur:.03,peak:off?.14:.08});
      T(t,{f:root*(off?2:1),type:"sawtooth",dur:B/2*.8,peak:.07});
      const n=riff[(i%16)];if(bar>=1)T(t,{f:hz(sc(n+(fin?2:0))),type:"square",dur:B/2*.75,peak:.055});
      if(fever||fin)for(let k=0;k<2;k++)T(t+k*B/4,{f:hz(sc(n+[0,4][k])+12),type:"triangle",dur:B/4*.8,peak:.06});
      if(fin&&!off)N(t,{f:3000,type:"highpass",q:.7,dur:.12,peak:.12});
      S.mNext++;}},
  musStop(end){const S=this.st;if(!S||!S.mbus)return;try{const c=AU.ctx,g=S.mbus;if(end){AU.tone(c.currentTime+.01,{f:hz2(62),type:"square",dur:.5,peak:.12,bus:g});AU.noiseHit(c.currentTime+.01,{f:4000,type:"highpass",q:.7,dur:1,peak:.3,bus:g});}
      g.gain.setTargetAtTime(0,c.currentTime+(end?.6:0),.08);setTimeout(()=>{try{g.disconnect()}catch(_){}},1500);}catch(e){}S.mbus=null;},
  /* v1.91.186 commentator */
  say(txt){const S=this.st;if(!S)return;S.com=txt;const e=document.getElementById("rncomt");if(e){e.textContent=txt;const b=document.getElementById("rncom");if(b){b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop");}}},
  call(el,now){const S=this.st;if(!S||S.phase!=="race")return;const L=this.meLane();if(!L)return;const D=S.dist,me=this.legF(L).name,F=S.cf=S.cf||{};
    const others=S.lanes.filter(l=>!l.me&&!l.ghost),lead=S.lanes.filter(l=>!l.ghost).slice().sort((a,b)=>b.x-a.x)[0],nm=l=>l.legs?(l.teamName||this.legF(l).name):l.name;
    const gap=others.length?L.x-Math.max(...others.map(l=>l.x)):0,once=(k,f)=>{if(!F[k]){F[k]=1;this.say(f());}};
    if(S.react&&!F.go)once("go",()=>S.react<.2?`They're off! ${me} flies out like a bullet!`:S.react>.4?`They're off! ${me} is a beat late off the line!`:`And they're off! Everyone explodes from the line!`);
    if(!S.react&&el>.6&&!F.slow)once("slow",()=>`Green light! ${me} hasn't moved yet!`);
    const mk=lead?lead.x:L.x,q=D/4;
    if(!others.length){if(L.x>=D/2)once("q2",()=>L.ghost?"Halfway, right on the record ghost's heels!":`Halfway, ${me} isn't slowing down!`);}
    else{if(mk>=q)once("q1",()=>Math.abs(gap)<1.5?`${D/4} m! Shoulder to shoulder, folks!`:`${D/4} m: ${nm(lead)} in front!`);
      if(mk>=D/2)once("q2",()=>Math.abs(gap)<1.5?`Halfway! Still anyone's race!`:gap>8?`Halfway — ${me} has pulled well clear!`:gap>0?`Halfway — ${me} leads!`:`Halfway — ${nm(lead)} leads, ${me} chasing!`);
      if(mk>=D*.75)once("q3",()=>Math.abs(gap)<2?`Final straight! Neck and neck!`:gap<0?`Final straight — ${me} has to pick it up now!`:`Final straight — ${me} still leads!`);
      if(mk>=D-10&&Math.abs(gap)<1.2)once("photo",()=>`So close! We may need the photo finish!`);}
    if(D>=400&&!S.relay&&!L.done){if((S.hotT||0)>1.2&&L.x<D-150&&(F.hotN||0)<2&&(!F.hotAt||now-F.hotAt>6000)){F.hotN=(F.hotN||0)+1;F.hotAt=now;this.say(`${me} is pushing too hard, careful not to empty the tank before the last bend!`);}
      if(L.x>=D-120)once("kick",()=>`Last 120 metres! Everything you have left, ${me}!`);}
    if(D>=400&&L.sta<.15&&!L.done)once("empty",()=>`${me} is out of gas! The legs are getting heavy!`);
    if(S.relay&&L.legX>=78&&L.leg<L.legs.length-1&&!F["z"+L.leg]){F["z"+L.leg]=1;this.say(`In the box! Tap the track to pass to ${L.legs[L.leg+1].f.name}!`);}
    if(S.lastT&&now-S.lastT>700&&!L.done&&(!S.fadeT||now-S.fadeT>2500)&&el>1){S.fadeT=now;this.say(`${me} is fading! Keep going!`);}},
  loop(){const step=()=>{if(!this.st||(this.st.phase!=="set"&&this.st.phase!=="race"))return;this.tick();this.musPump();this.paint();this.raf=requestAnimationFrame(step);};cancelAnimationFrame(this.raf);this.raf=requestAnimationFrame(step);},
  tick(){const S=this.st,now=performance.now();if(S.phase!=="race")return;const el=(now-S.gun)/1000,dt=Math.min(.05,S.prev?(now-S.prev)/1000:.016);S.prev=now;const D=S.dist;
    if(S.lastT&&now-S.lastT>(S.pz&&S.pz!=="kick"?600:350))S.rate*=Math.pow(.2,dt);
    for(const L of S.lanes){if(L.done)continue;
      if(L.ghost){const p=L.ghost.p,i=el*10;L.x=i>=p.length-1?D:p[Math.floor(i)]+(p[Math.min(p.length-1,Math.floor(i)+1)]-p[Math.floor(i)])*(i%1);if(L.x>=D){L.done=true;L.t=L.ghost.t;}continue;}
      if(L.wait>0){L.wait-=dt;continue;}
      const RF=(S.race&&S.race.rateFull)||RUN_FULL;let e;if(L.me){e=S.react&&now>=S.stumble?S.rate/RF:0;S.effT=(S.effT||0)+Math.min(1,e)*dt;S.effN=(S.effN||0)+dt;
        /* v1.91.206 (Man: what if the 400 had no stamina at all?) — kept the tank but made pacing a rhythm: before the 120 m sign, tapping
           once per drum beat (152 bpm → ~2.5 taps a second, a shrinking ring shows the beat for muted phones) runs exactly your cruise pace; faster burns the tank, slower loses ground */
        if(e&&D>=400&&!S.relay)e=Math.pow(L.x<D-120?runCruise(L,D):runHold(L,D),1/.85)*Math.min(1,S.rate/RF);}
      else{if(el<L.react)continue;const lx=L.legs?L.legX:L.x,ld=L.legs?100:D;e=ld>=400&&lx<ld-120?(L.cq??=Math.min(1,runCruise(L,ld)+(L.cruise-.87))):L.eff*(1+.03*Math.sin(el*2.3+L.react*9));
        if(ld<400&&L.style){const fr=lx/ld;if(L.style==="fast")e=fr<.6?.96:.86;else if(L.style==="kick"){if(fr<.65)e=.87;else{e=.97;if(!L.kicked){L.kicked=1;L.vmax*=1.03;}}}}}
      const x0=L.x;runStep(L,e,dt);if(L.legs){L.legX+=L.x-x0;
        if(L.legX>=100&&L.leg<L.legs.length-1){if(L.me)this.handover(L,"late");else this.handover(L,"ai");}}
      if(L.x>=D){L.x=D;L.done=true;L.t=el;}}
    const L=this.meLane();
    {const pz=this.pace(S,L);if(pz){if(pz==="ok")S.bandT=(S.bandT||0)+dt;S.hotT=pz==="hot"?(S.hotT||0)+dt:0;}
     if(L&&!L.done&&S.dist>=400&&!S.relay&&L.sta<=0&&S.emptyAt==null)S.emptyAt=L.x;
     if(pz!==S.pz){if(pz==="kick")S.chain=0;S.pz=pz;const b=document.getElementById("rnL");if(b){b.classList.remove("pz-ok","pz-hot","pz-slow","pz-kick");if(pz)b.classList.add("pz-"+pz);
       const bt=b.querySelector("b"),sm=b.querySelector("small");if(bt)bt.textContent=pz==="ok"?"hold pace":pz==="hot"?"ease off!":pz==="kick"?"KICK!!":"RUN!";
       if(sm)sm.textContent=pz?"tap as the ring closes on your runner · Space":"Keep the gauge full · Space";if(!pz||pz==="kick")b.style.removeProperty("--bp");}}}
    if(S.pz&&S.pz!=="kick"){const b=document.getElementById("rnL");if(b){const B=60/152,t=S.mT0!=null&&AU.ctx?AU.ctx.currentTime-S.mT0:(now-(S.gun||now))/1000;const ph=this.beatPh(now);b.style.setProperty("--bp",Math.max(0,1-ph*4).toFixed(2));}}
    if(L&&!L.done&&now-S.pathT>=100){S.pathT=now;S.path.push(Math.round(L.x*10)/10);}
    {const g=document.getElementById("rnG");if(g){const q=Math.min(1,S.rate/((S.race&&S.race.rateFull)||RUN_FULL));g.style.width=Math.round(q*100)+"%";g.className=q>=.97?"full":"";}}
    const t=document.getElementById("rnt");if(t)t.textContent=el.toFixed(2);this.call(el,now);
    const live=S.lanes.filter(l=>!l.ghost);
    if(L&&L.done&&(live.every(l=>l.done)||el>L.t+2.5)){for(const l of live)if(!l.done){l.t=el+(D-l.x)/Math.max(1,l.v);}this.finish(false);}},
  paint(){const S=this.st,cv=document.getElementById("rncv");if(!S||!cv)return;const V=RMK.stage(cv,360,S.lanes.length>2?300:236);if(!V)return;const {x,W,H}=V,now=performance.now(),RM=typeof JUICE_RM==="function"?JUICE_RM():false;
    const D=S.dist,me=this.meLane(),lead0=Math.max(...S.lanes.map(l=>l.x));S.heat=S.phase==="race"&&me&&!me.done?Math.min(1,Math.max(0,(me.v-5)/5)*.75+(D-lead0<25?.3:0)):(S.heat||0)*.9;x.save();RMK.cam(S,x,W,H,now);if(!RM&&S.shk&&now-S.shk<220){const a=(1-(now-S.shk)/220)*4;x.translate((Math.random()-.5)*a,(Math.random()-.5)*a);}
    const sky=H*(S.lanes.length>2?.34:S.lanes.length>1||H<260?.46:.56),bg=img("bg_sportsday.webp");if(bg.complete&&bg.naturalWidth){/* the stands run past behind her, in their true shape */const sh=bg.naturalHeight*.62,vw=Math.min(bg.naturalWidth,W*sh/sky),sm=x.imageSmoothingEnabled;x.imageSmoothingEnabled=true;x.drawImage(bg,(bg.naturalWidth-vw)*Math.min(1,(me?me.x:lead0)/D),bg.naturalHeight*.04,vw,sh,0,0,W,sky);x.imageSmoothingEnabled=sm;}else{x.fillStyle="#7fb6e6";x.fillRect(0,0,W,sky);}
    /* track: one lane per runner, ours nearest the camera */
    const n=S.lanes.length,top=sky,lh=(H-top)/n,ly=i=>top+(i+1)*lh-3,lead=Math.max(...S.lanes.map(l=>l.x)),camX=me?me.x:lead;
    const cam=Math.max(0,Math.min(D-(W>520?34:28),camX-(W>520?20:12))),px=m=>(m-cam)*Math.max(10,W/36*(W>520?.72:1))+40;
    RMK.grad(x,0,top,W,H-top,"#c9573f","#b34a33");x.fillStyle="rgba(255,226,200,.10)";for(let i=0;i<90;i++){const gx=((i*53.3-cam*(W/36))%(W+20)+W+20)%(W+20)-10;x.fillRect(gx,top+6+(i*37.7)%(H-top-8),5,2);}x.fillStyle="#e9f3e2";x.fillRect(0,top-6,W,3);x.fillStyle="#6fae56";x.fillRect(0,top-3,W,5);
    for(let i=0;i<n;i++){x.fillStyle=i%2?"rgba(0,0,0,.05)":"rgba(255,255,255,.03)";x.fillRect(0,top+i*lh,W,lh);x.fillStyle="#f3e9dc";x.fillRect(0,top+(i+1)*lh-1,W,2);}
    for(let m=0;m<=D;m+=10){const X=px(m);if(X<-10||X>W+10)continue;x.fillStyle="rgba(255,255,255,.55)";x.fillRect(X,top+2,2,H-top);if(m%50===0||D<=100){x.fillStyle="#fff";x.font="bold 10px sans-serif";x.textAlign="left";x.fillText(m+"",X+3,top+11);}}
    if(S.relay)for(let k=1;k<4;k++){const a=px(k*100-22),b=px(k*100);if(b<-10||a>W+10)continue;x.fillStyle="rgba(255,211,74,.28)";x.fillRect(a,top,b-a,H-top);x.fillStyle="#ffd34a";x.fillRect(b-2,top,3,H-top);}
    if(D>=400&&!S.relay){const kx=px(D-120);if(kx>-30&&kx<W+10){x.fillStyle="#ffd34a";x.fillRect(kx-1,top,3,H-top);x.font='900 13px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.textAlign="left";x.lineWidth=4;x.strokeStyle="#140a1e";x.strokeText("KICK! 120 m",kx+5,top+26);x.fillStyle="#ffd34a";x.fillText("KICK! 120 m",kx+5,top+26);}}
    const fx=px(D);if(fx<W+10){for(let i=0;i<Math.ceil((H-top)/9.5);i++){x.fillStyle=i%2?"#000":"#fff";x.fillRect(fx,top+i*9.5,6,9.5);}}
    const fr=v=>v>.5?Math.floor(now/Math.max(70,260-v*18))%4:0,sh=Math.min(132,Math.max(62,H*.29),lh*(n>2?1.4:1.2));
    const drawR=(f,m,v,footY,stum,al=1)=>{if(!f)return;const s=sheetFor(f);if(!s||!(s.complete||s.width))return;const bob=v>.5?Math.abs(Math.sin(now/90))*3:0;drawFrame(x,s,stum?ROW.guard:ROW.walk,fr(v),px(m),footY-bob,sh,false,al);};
    S.lanes.forEach((L,i)=>{const fy=ly(i),f=this.legF(L);
      if(L.legs&&L.leg<L.legs.length-1&&!L.done){const nx=L.legs[L.leg+1].f,wx=(L.leg+1)*100;drawR(nx,wx,0,fy,false,.9);}
      const fever=L.me&&S.phase==="race"&&!L.done&&S.rate>RUN_FULL*1.1;
      if(fever&&!RM){x.save();const gx=px(L.x),gr=x.createRadialGradient(gx,fy,4,gx,fy,46);gr.addColorStop(0,"rgba(255,214,80,.55)");gr.addColorStop(1,"rgba(255,214,80,0)");x.fillStyle=gr;x.fillRect(gx-50,fy-26,100,30);x.restore();
        for(let k=2;k>=1;k--)drawR(f,L.x-k*2.6,L.v,fy,false,k===2?.14:.3);}
      drawR(f,L.x,L.v,fy,L.me&&now<S.stumble,L.ghost?.38:1);
      if(L.me&&!RM)for(const d of S.dust||[]){const e=(now-d.t)/400;if(e>1)continue;x.fillStyle=`rgba(240,220,190,${.6*(1-e)})`;x.beginPath();x.arc(px(L.x)-14-e*18,fy-e*6,3+e*6,0,7);x.fill();}
      /* lane tag */
      x.fillStyle=L.c;x.fillRect(0,top+i*lh+3,4,lh-6);if(L.me){x.fillStyle="rgba(255,255,255,.9)";x.font="bold 9px sans-serif";x.textAlign="left";x.fillText("▶",6,top+i*lh+12);}});
    if(S.phase==="race"&&me&&me.v>6){x.save();x.globalAlpha=Math.min(.45,(me.v-6)/10);x.strokeStyle="#fff";x.lineWidth=2;for(let i=0;i<7;i++){const yy=top+((i*37)%(H-top)),xx=(W-((now*.9+i*61)%(W+80)));x.beginPath();x.moveTo(xx,yy);x.lineTo(xx+40,yy);x.stroke();}x.restore();}
    /* relay (v1.91.197, Man: couldn't see where to tap): a ring closes in on the next runner; tap when it meets the inner circle */
    /* v1.91.206 (Man: the beat ring belongs on the track, like the relay ring) — closes on our runner once per drum beat while pacing */
    {const pz=this.pace(S,me);if(pz&&pz!=="kick"&&!RM){const i=S.lanes.indexOf(me),fy=ly(i),cx=px(me.x),cy=fy-sh*.45,r0=22,ph=this.beatPh(now),r=r0+(1-ph)*48;
      const col=pz==="ok"?"#5dff7a":pz==="hot"?"#ff8a3a":"#ffffff";x.save();
      x.lineWidth=4;x.strokeStyle="#140a1e";x.globalAlpha=.55;x.beginPath();x.arc(cx,cy,r0,0,7);x.stroke();x.lineWidth=2;x.strokeStyle="#ffffff";x.beginPath();x.arc(cx,cy,r0,0,7);x.stroke();
      x.globalAlpha=.35+ph*.6;x.lineWidth=6;x.strokeStyle="#140a1e";x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();x.lineWidth=4;x.strokeStyle=col;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();x.globalAlpha=1;
      const h=S.hit,ha=h?(now-h.t)/450:2;if(ha<1){x.font='900 16px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.textAlign="center";x.lineWidth=4;x.strokeStyle="#140a1e";const tx=h.good?"Nice!":"…";
        x.globalAlpha=1-ha;x.strokeText(tx,cx,cy-r0-8-ha*14);x.fillStyle=h.good?"#7dff8f":"#ffffff";x.fillText(tx,cx,cy-r0-8-ha*14);x.globalAlpha=1;}
      x.restore();}}
    {const bp=document.getElementById("rnP"),zone=S.relay&&me&&!me.done&&me.leg<me.legs.length-1&&me.legX>=72&&me.wait<=0;
     if(bp){bp.classList.toggle("live",!!zone);bp.classList.toggle("now",!!zone&&me.legX>=92);}
     if(zone){const fy=ly(n-1),cx=px((me.leg+1)*100),cy=fy-sh*.45,r0=22,k=Math.max(0,(95-me.legX)/23),r=r0+k*70,ok=me.legX>=92,mid=me.legX>=86;
      const zx=px(me.leg*100+78),zx2=px(me.leg*100+100);x.save();x.fillStyle="rgba(255,211,74,.22)";x.fillRect(zx,top,zx2-zx,H-top);
      x.lineWidth=4;x.strokeStyle="#140a1e";x.beginPath();x.arc(cx,cy,r0,0,7);x.stroke();x.lineWidth=3;x.strokeStyle="#ffffff";x.beginPath();x.arc(cx,cy,r0,0,7);x.stroke();
      x.lineWidth=6;x.strokeStyle=ok?"#5dff7a":mid?"#ffd34a":"#ff8a3a";x.globalAlpha=.9;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();x.globalAlpha=1;
      x.font='900 18px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.textAlign="center";x.lineWidth=5;x.strokeStyle="#140a1e";const tx=ok?"Tap!":"Pass…";
      x.strokeText(tx,cx,cy-r0-12);x.fillStyle=ok?"#5dff7a":"#ffd34a";x.fillText(tx,cx,cy-r0-12);x.restore();}}
    if(S.passMsg&&now-S.passMsg.at<900){const e=(now-S.passMsg.at)/900;x.save();x.globalAlpha=1-e;x.textAlign="center";x.font='900 24px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=6;x.strokeStyle="#140a1e";x.strokeText(S.passMsg.t,W/2,sky-10-e*14);x.fillStyle=S.passMsg.good?"#7dff8f":"#ff8a6a";x.fillText(S.passMsg.t,W/2,sky-10-e*14);x.restore();}
    /* start lights */
    if(S.phase==="set"&&S.armed||S.phase==="race"&&now-S.gun<900){const g=S.phase==="race",cx=W/2,cy=H*.24;x.save();x.fillStyle="#141018";x.fillRect(cx-74,cy-24,148,48);x.strokeStyle="#000";x.lineWidth=3;x.strokeRect(cx-74,cy-24,148,48);
      for(let i=0;i<3;i++){const lit=g||S.lights>i,col=g?"#3dff6a":"#ff2a2a";const lx=cx-46+i*46;x.fillStyle=lit?col:"#3a2a30";x.beginPath();x.arc(lx,cy,16,0,7);x.fill();if(lit){x.globalAlpha=.35;x.beginPath();x.arc(lx,cy,24,0,7);x.fill();x.globalAlpha=1;}}
      if(!g&&S.lights>0){const e=(now-S.lightT)/300,sc=1+.6*Math.max(0,1-e);x.font=`900 ${Math.round(54*sc)}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;x.textAlign="center";x.textBaseline="middle";x.lineWidth=8;x.strokeStyle="#000";x.strokeText(String(4-S.lights),cx,cy+66);x.fillStyle="#fff";x.fillText(String(4-S.lights),cx,cy+66);}
      if(g){const e=(now-S.gun)/900,sc=1.8-.8*Math.min(1,e*3);x.globalAlpha=Math.max(0,1-Math.max(0,e-.6)/.4);x.font=`900 ${Math.round(64*sc)}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;x.textAlign="center";x.textBaseline="middle";x.lineWidth=10;x.strokeStyle="#0a3a14";x.strokeText("Go!",cx,cy+70);x.fillStyle="#7dff8f";x.fillText("Go!",cx,cy+70);
        for(let i=0;i<14;i++){const a=i/14*6.283,r=40+e*160;x.fillStyle="#ffe066";x.fillRect(cx+Math.cos(a)*r-3,cy+70+Math.sin(a)*r*.6-3,6,6);}}
      x.restore();}
    /* tap chain counter */
    const pz=this.pace(S,me);
    if(pz&&pz!=="kick"){const col=pz==="ok"?"#7dff8f":pz==="hot"?"#ff9a2a":"#ffffff",big=pz==="ok"?(S.bandT||0).toFixed(1)+" s":pz==="hot"?"ease off!":"a bit faster",sub=pz==="ok"?"holding pace!":pz==="hot"?"tank running dry":"under the green band";
      x.save();x.translate(W-12,72);x.rotate(-.06);x.textAlign="right";x.textBaseline="alphabetic";x.font='italic 900 34px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=7;x.strokeStyle="#140a1e";x.strokeText(big,0,0);x.fillStyle=col;x.fillText(big,0,0);
      x.font='900 14px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=4;x.strokeText(sub,0,18);x.fillStyle="#fff";x.fillText(sub,0,18);x.restore();}
    else if(S.phase==="race"&&S.chain>=3){const age=now-S.chainT,alive=age<550||(me&&me.done),fade=alive?1:Math.max(0,1-(age-550)/500);
      if(fade>0){const k=S.chain,bump=RM?1:1+.35*Math.max(0,1-age/120),col=k>=75?"#ff4a4a":k>=50?"#ff9a2a":k>=25?"#ffd34a":"#ffffff",jx=!RM&&k>=50&&alive?(Math.random()-.5)*2:0;
        x.save();x.globalAlpha=fade;x.translate(W-12+jx,72);x.rotate(-.08);x.scale(bump,bump);x.textAlign="right";x.textBaseline="alphabetic";
        x.font='italic 900 40px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=7;x.strokeStyle="#140a1e";x.strokeText(String(k),0,0);x.fillStyle=col;x.fillText(String(k),0,0);
        x.font='900 14px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=4;x.strokeText("in a row!",0,18);x.fillStyle="#fff";x.fillText("in a row!",0,18);x.restore();}}
    if(S.mile&&now-S.mile.t<900){const e=(now-S.mile.t)/900,cx=W/2,cy=sky*.62;x.save();x.globalAlpha=1-e;x.textAlign="center";x.textBaseline="middle";
      x.font=`900 ${Math.round(30*(1+.4*Math.max(0,1-e*4)))}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;x.lineWidth=7;x.strokeStyle="#3a1400";const tx=S.mile.n>=75?"On fire!":S.mile.n>=50?"Legs won't stop!":"Speed up!";x.strokeText(tx,cx,cy-e*16);x.fillStyle="#ffd34a";x.fillText(tx,cx,cy-e*16);
      if(!RM)for(let i=0;i<12;i++){const a=i/12*6.283,r=20+e*120;x.fillStyle=i%2?"#ffd34a":"#ff7a3a";x.fillRect(cx+Math.cos(a)*r-3,cy+Math.sin(a)*r*.55-3,6,6);}x.restore();}
    if(S.phase==="race"&&me&&!me.done&&lead>=D-25&&!RM){const p=.5+.5*Math.sin(now/((S.mBeat||.39)*1000)*Math.PI*2);const g2=x.createLinearGradient(0,0,26,0);g2.addColorStop(0,`rgba(255,60,60,${.25+.2*p})`);g2.addColorStop(1,"rgba(255,60,60,0)");x.fillStyle=g2;x.fillRect(0,0,26,H);x.save();x.translate(W,0);x.scale(-1,1);x.fillStyle=g2;x.fillRect(0,0,26,H);x.restore();}
    x.restore();RMK.over(S,x,W,H,now,0);x.save();
    /* top strip: everyone's position on a mini track, then our tank (400 m and relay) with the cruise band */
    x.fillStyle="rgba(10,6,20,.72)";x.fillRect(0,0,W,me&&(D>=400||S.relay)?36:20);x.fillStyle="#3a3158";x.fillRect(8,8,W-16,4);
    if(S.relay)for(let k=1;k<4;k++){x.fillStyle="#ffd34a";x.fillRect(8+(W-16)*k/4-1,6,2,8);}
    for(const L of S.lanes){const X=8+(W-16)*Math.min(1,L.x/D);x.fillStyle=L.c;x.globalAlpha=L.ghost?.55:1;x.fillRect(X-3,L.me?4:6,6,L.me?12:8);x.globalAlpha=1;if(L.me){x.strokeStyle="#fff";x.lineWidth=1;x.strokeRect(X-3.5,3.5,7,13);}}
    if(me&&(D>=400||S.relay)){const bw=120,bx=8,by=22,q=me.v/Math.max(1,me.vmax);x.fillStyle="#fff";x.font="bold 9px sans-serif";x.textAlign="left";x.fillText("Stamina",bx,by+8);
      x.fillStyle="#241c38";x.fillRect(bx+22,by,bw,9);x.fillStyle=me.sta>.45?"#5be06a":me.sta>.18?"#ffd34a":"#ff5a4a";x.fillRect(bx+22,by,bw*me.sta,9);x.strokeStyle="#000";x.strokeRect(bx+22.5,by+.5,bw,9);
      if(D>=400){const ex=bx+bw+32;x.fillStyle="#fff";x.fillText("Pace",ex,by+8);const mx=ex+30,mw=W-mx-10;x.fillStyle="#241c38";x.fillRect(mx,by,mw,9);{const cq=me.x<D-120?runCruise(me,D):1,b0=Math.max(.72,cq-.05);x.fillStyle="rgba(91,224,106,.6)";x.fillRect(mx+mw*b0,by,mw*(cq-b0),9);}
        x.fillStyle=q>.92?"#ff7a3a":"#ffffff";x.fillRect(mx+mw*Math.min(1,q)-2,by-2,4,13);}}
    x.restore();},
  finish(dq){const S=this.st;if(S&&S.mbus)this.musStop(true);this.stop();if(S.phase==="result")return;S.phase="result";const me=this.meLane(),D=S.dist;
    if(dq&&me){me.t=99;me.done=true;for(const l of S.lanes)if(!l.done)l.t=99;}
    const live=S.lanes.filter(l=>!l.ghost),order=S.lanes.slice().sort((a,b)=>a.t-b.t),place=live.slice().sort((a,b)=>a.t-b.t).indexOf(me)+1;
    const t=dq?99:me.t,f=this.runner(),par=f&&!S.relay?runPar(f,D):0,r=par?t/par:1;
    let grade=dq?"C":r<=1.02?"S":r<=1.07?"A":r<=1.14?"B":"C";const p4=D>=400&&!S.relay;if(p4&&live.length>1&&place>1&&(grade==="S"||grade==="A"))grade="B";
    G.mini=G.mini||{};G.mini.best=G.mini.best||{};const bk=D>=400?"run400":"run",ext=S.duel||S.race;
    const prev=G.mini.best[bk]||null,isBest=!dq&&!ext&&!S.relay&&(!prev||t<prev);if(isBest)G.mini.best[bk]=Math.round(t*100)/100;
    /* the ghost is per runner, 100 m only */
    if(!dq&&!ext&&D===100&&f){G.mini.runGhost=G.mini.runGhost||{};const g=G.mini.runGhost[f.id];if(!g||t<g.t)G.mini.runGhost[f.id]={t:Math.round(t*100)/100,p:S.path.concat([D])};}
    let say=null,ladUp=false;if(!ext&&S.md==="duel"&&S.dsub==="town"&&!dq){const L=RUN_LADDER[S.rung],won=place===1;say={n:L.n,t:won?L.lose:L.win};
      if(won&&S.rung===(G.mini.ladder||0)){G.mini.ladder=(G.mini.ladder||0)+1;ladUp=true;G.dust=(G.dust||0)+2;if(G.mini.ladder<RUN_LADDER.length)S.rung=G.mini.ladder;}}
    if(S.race&&S.race.say)say=S.race.say(place===1);
    const passTxt=S.passes&&S.passes.length?S.passes.map(q=>({perfect:"clean",good:"Good",early:"early",late:"late"}[q])).join(" · "):"";
    const why=!dq&&f&&!S.relay&&(place>1||live.length===1&&(grade==="B"||grade==="C"))?this.why(live,t,f,D,par):null;
    S.res={why,win:place===1,place,t,ot:(live.find(l=>!l.me)||{}).t||0,dq,fs:S.fs,react:S.react||0,chain:S.maxChain||0,grade:ext||S.relay?null:grade,best:isBest&&!(p4&&place>1),p4,band:S.bandT||0,empty:S.emptyAt,prev,par,order,passes:passTxt,rw:"",say,ladUp};
    const out={win:place===1,place,t,ot:S.res.ot,dq,order:order.map(l=>({team:l.team,t:l.t,me:l.me}))};
    if(S.race&&S.race.cb)S.race.cb(out);
    else if(S.duel&&S.duel.cb){S.duel.cb(out);}
    else if(S.duel&&typeof DUEL!=="undefined"){DUEL.done({win:out.win,score:t},S);}
    else if(!S.practice)S.res.rw=this.reward(grade,place===1&&live.length>1);
    save();this.draw();AU.sfx&&AU.sfx(place===1?"level":"ui");},
  /* v1.91.517 (Man: "ควรบอกเหตุผล"): what cost the most time — the start, the tapping, or the runner's own numbers — and what to do about it */
  why(live,t,f,D,par){const S=this.st,pct=Math.round(100*(S.effN?S.effT/S.effN:1)),win=live.filter(l=>!l.me).sort((a,b)=>a.t-b.t)[0],L=[];
    const slow=Math.max(0,(t-S.react)-(par-.18)),late=Math.max(0,S.react-.3),gap=win?Math.max(0,t-win.t):slow+late;
    if(slow>.12)L.push([slow,`Tapping too slow, gauge at only ${pct}%`,"Keep tapping so the gauge stays full to the line. No need to go faster"]);
    if(late>.08)L.push([late,`Slow start: ${S.react.toFixed(2)} s`,"Tap the moment the light turns green"]);
    const st=win?gap-slow-late:0,far=D>=400;
    if(win&&(st>.05||!L.length))L.push([Math.max(st,.01),far?`${f.name} tires sooner than ${win.name}`:`${f.name} is slower than ${win.name}`,(f.fatigue||0)>=50?`${f.name} is tired. Rest first, then race`:far?`Train with "${PRESETS.cond.name}" for stamina`:`Train with "${PRESETS.cond.name}" for speed`]);
    return L.sort((a,b)=>b[0]-a[0]).slice(0,2);},
  reward(grade,win){const S=this.st,f=this.runner(),out=[];G.campUsed=S.act||"run";G.campNote=`${CAMP_ACTIONS.run.name} · grade ${grade}`;
    const g={S:.16,A:.12,B:.08,C:.04}[grade],cap=Math.min(stCap(f),(f.potential||14)+1.5),key=S.md==="m400"?["stamina","speed"]:["speed","stamina"];
    const up=k=>{const b=f.a[k];f.a[k]=Math.min(cap,Math.round((f.a[k]+g)*100)/100);return f.a[k]>b;};
    if(up(key[0])|up(key[1]))out.push(`Speed/stamina +${g}`);else out.push("Speed/stamina already at potential");
    const mo=win?6:3;f.morale=Math.min(100,(f.morale||0)+mo);out.push(`Morale +${mo}`);f.fatigue=Math.min(100,(f.fatigue||0)+(S.md==="m400"?7:5));out.push(`Fatigue +${S.md==="m400"?7:5}`);
    const o=S.md==="duel"&&S.dsub!=="town"&&G.F[S.opp];if(o){o.fatigue=Math.min(100,(o.fatigue||0)+3);const R=S.res;if(Math.abs(R.t-R.ot)<.3){add(G,o.id,"bond",1);add(G,f.id,"bond",1);out.push("So close they both burst out laughing");}
      if(win&&runPar(o,100)<runPar(f,100)){G.dust=(G.dust||0)+2;out.push("Beat someone faster! ✦ +2");}}
    const du={S:5,A:3,B:2,C:1}[grade];G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);out.push(esc(RUN_LINE[grade]));
    G.flags.runN=(G.flags.runN||0)+1;if(grade==="S")G.flags.runS=(G.flags.runS||0)+1;
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 New card ×${got.length}`);}}
    return `<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;}};
MG_MODES.run={icon:"🏃",title:"Camp Track",note:"100 m time trial · 1-on-1 · 400 m with 4 · Speed/Stamina, stardust",open:G=>(G.week>=6||(G.season||1)>=2)&&bagFighters(G).length>=1,custom:true};
MG_ACT.run="run";
/* v1.90: district sports day — once a year from week 24: 100 m sprint, tug of war and a 3-leg relay against the other colours; points per event */
const SPORTS_WK=24;
const SP_TEAMS=[{k:"me",n:"Red · Sirichai Camp",c:"#d9473b"},{k:"tiger",n:"Yellow · Golden Tiger Camp",c:"#e2b23a"},{k:"teach",n:"Blue · District School teachers",c:"#3a86d9"},{k:"obt",n:"Green · District Office team",c:"#3aa65a"}];
const SP_EV=[{k:"run",n:"100 m sprint",ic:"🏃",d:"Pick one runner to race the other 3 colours, 4 lanes"},{k:"run400",n:"400 m",ic:"🏃",d:"One lap, 4 lanes · keep the gauge full all the way, she paces herself until the last 120 m"},{k:"tug",n:"Tug of war",ic:"🪢",d:"The whole camp pulls together · tap Pull fast, then hit Heave! when the needle is in the green"},{k:"relay",n:"4×100 relay",ic:"🏅",d:"The camp's 4 fastest run 100 m each · keep the gauge full, then tap the track in time in the passing zone"}];
function sportsDue(G){return !G.ended&&G.week>=SPORTS_WK&&G.week<=SPORTS_WK+4&&!(G.sports||{})[G.season||1]&&roster(G).length>=1;}
function sportsDayYear(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */if(!sportsDue(G)){done();return;}SPORTS.open(done);}
/* v1.91.195 the four colours each send real runners: Golden Tiger's fighters (the fastest of them), the district school's teachers, the sub-district office;
   the teachers and the office get a little quicker every year, Golden Tiger is as quick as its fighters are */
function spSquad(k){const y=G.season||1,T=RACE_TEAMS[k];
  if(k==="me"){const R=roster(G).filter(f=>!f.injury).sort((a,b)=>runVmax(b)-runVmax(a));let i=0;while(R.length<4)R.push(runNpc("sp_stu"+i,["Tonkla, camp student","Khaopan, camp student","Min, camp student","Ball, camp student"][i++],10,10,0));return R;}
  if(k==="tiger"){const R=SPORTS.rivals().slice(0,4);if(G.dare&&G.dare.done)R.unshift(runDareRival(false));R.splice(4);let i=0;while(R.length<4)R.push(runNpc("sp_y"+i,["Suea Lek, Golden Tiger","Suea Noi, Golden Tiger","Suea Khrong, Golden Tiger","Suea Lueang, Golden Tiger"][i++],Math.min(17,12.5+y*.7),Math.min(17,12.5+y*.6),T.hue));return R;} /* v1.91.491: town runners top out below a trained boxer (17 vs 20) */
  const base=k==="teach"?[10.5,12]:[9,11],gr=k==="teach"?[.7,.5]:[.6,.5],cap=k==="teach"?16:14.5,P=SP_SQUADS[k],r=mulberry32((G.seed||1)+y*31+(k==="teach"?7:13));
  const rest=P.slice(1).map(x=>[x,r()]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(x=>x[0]);
  const sq=[P[0],...rest].map(([id,n],i)=>runNpc(id,n,Math.min(cap+(i?0:1.5),base[0]+gr[0]*y+(i?-.4*i:.8)),Math.min(cap,base[1]+gr[1]*y),T.hue));
  const g=spGuest();if(g&&g.team===k){sq.splice(1,0,g.f);sq.length=4;sq.guest=g.f;}return sq;}
/* v1.91.199 (Man: it'd be funny if real fighters turned up at sports day) — every year one boxer from outside the camp runs as a guest
   for the teachers or the TAO: Pailin, a Vector Lab fighter, or a fighter from the district league. Golden Tiger's own stay in yellow. */
function spGuest(){const y=G.season||1,r=mulberry32((G.seed||1)+y*53),tig=new Set(SPORTS.rivals().map(f=>f.id));
  const P=Object.values(G.F).filter(f=>!f.retired&&!f.injury&&f.camp!=="player"&&f.camp!=="region"&&!tig.has(f.id)&&(f.camp==="rival"||f.camp==="npc")&&f.a);
  if(!P.length)return null;const star=P.filter(f=>f.camp==="rival").sort((a,b)=>(b.id==="pailin")-(a.id==="pailin")||a.id.localeCompare(b.id)),useStar=star.length&&r()<.65,f=useStar?star[(y-1)%star.length]:P[Math.floor(r()*P.length)];return {f,team:r()<.5?"teach":"obt"};}
const SPORTS={st:null,
  el(){return document.getElementById("minibag");},
  open(done){BAG.st={phase:"sports",mode:"run",practice:true};BAG.mount();this.st={ph:"intro",ev:0,pts:{me:0,tiger:0,teach:0,obt:0},log:[],done};this.draw();},
  /* v1.91.197 (Man: why is Pailin running for Golden Tiger?) — only Golden Tiger's own fighters wear yellow: Ploy and Fah before they join us,
     Petchara, and Baiyok while she is still theirs. Vector Lab and Pailin are another camp and stay out; Tiger's students fill the gaps. */
  rivals(){return Object.values(G.F).filter(f=>f.camp==="rival"&&!f.retired&&!f.lab&&!f.indie&&/พยัคฆ์ทอง/.test(f.full||"")).sort((a,b)=>(b.a.speed||0)-(a.a.speed||0));},
  /* points by finishing order: 3 · 2 · 1 · 0 */
  rankOrder(order){const S=this.st;[3,2,1,0].forEach((p,i)=>S.pts[order[i]]+=p);S.log.push({ev:S.ev,order,win:order[0]==="me",place:order.indexOf("me")+1});},
  rank(win,none){const S=this.st,r=mulberry32((G.seed||1)+(G.season||1)*97+S.ev*13),o=r()<.5?["teach","obt"]:["obt","teach"];
    this.rankOrder(none?["tiger",...o,"me"]:win?["me","tiger",...o]:["tiger","me",...o]);},
  act(a){const S=this.st;if(!S)return;
    if(a==="go"){S.ph="ev";this.draw();}
    else if(a==="start")this.startEv();
    else if(a==="next"){S.ev++;if(S.ev>=SP_EV.length){this.finish();return;}S.ph="ev";this.draw();}
    else if(a==="tap")TUG.tap();else if(a==="heave")TUG.heave();
    else if(a==="skip"){if(S.ph==="final"&&!S.skip){S.skip=true;this.draw();}}
    else if(a==="end")this.close();},
  race(E){const S=this.st,keys=["tiger","teach","obt"],sq={};for(const k of [...keys,"me"])sq[k]=spSquad(k);const y=G.season||1;
    const back=()=>{RUN.stop();RUN.st=null;BAG.st.phase="sports";S.ph="res";this.draw();},cb=res=>{this.rankOrder(res.order.map(o=>o.team));S.res=res;};
    /* v1.91.491 (Man: even as a champion I couldn't win the run — stats should decide more, and it should be easier) — on sports day full speed
       needs four taps a second (RUN_FULL), and the other colours run a little below flat out, so a faster boxer really wins */
    const lane=(k,f,me)=>runLane(f,{team:k,me,eff:k==="tiger"?.9+Math.random()*.04:k==="teach"?.88+Math.random()*.04:.86+Math.random()*.04,cruise:k==="tiger"?.78:.75+Math.random()*.04});
    const intro=`Yellow lane: ${sq.tiger[0].name} · Blue ${sq.teach[0].name} · Green ${sq.obt[0].name} · every colour's favourite is set!`;
    if(E.k==="relay"){const mk=k=>{const L=lane(k,sq[k][0],k==="me");L.legs=sq[k].slice(0,4).map(f=>({f}));L.teamName=RACE_TEAMS[k].n;return L;};
      return {label:"Sports day · 4×100 relay",note:`Legs 1–4: ${sq.me.slice(0,4).map(f=>f.name).join(" → ")} · keep the gauge full, tap the track in the yellow zone to pass (Enter works too) · late in the zone = a smooth pass`,
        dist:400,fixedMe:true,intro,me:sq.me[0],lanes:()=>[...keys.map(mk),mk("me")],cb,next:back};}
    const d=E.k==="run400"?400:100,pickF=k=>k==="tiger"?sq.tiger[d===400?1:0]||sq.tiger[0]:sq[k].guest?(d===400?sq[k][0]:sq[k].guest):sq[k][d===400?1:0];
    return {label:`Sports day · ${d} m`,note:`4 colours, 4 lanes · 1st scores 3, 2nd 2, 3rd 1 · Rivals: ${keys.map(k=>`${RACE_TEAMS[k].n} ${pickF(k).name}`).join(" · ")}`,dist:d,intro:(()=>{const gk=["teach","obt"].find(k=>sq[k].guest&&pickF(k)===sq[k].guest);return gk?`A guest runner, folks! ${sq[gk].guest.name} runs for ${RACE_TEAMS[gk].n}${gk==="obt"?"the TAO team":"the teachers"}! Who invited her?!`:`Yellow lane: ${pickF("tiger").name} · Blue ${pickF("teach").name} · Green ${pickF("obt").name} · ready to go!`;})(),
      lanes:me=>[...keys.map(k=>lane(k,pickF(k),false)),lane("me",me,true)],cb,next:back};},
  startEv(){const S=this.st,E=SP_EV[S.ev];
    if(E.k==="tug"){S.ph="tug";TUG.start(res=>{if(!this.st)return;this.rank(res.win);S.res=res;S.ph="res";this.draw();});return;}
    const R=this.race(E);RUN.pick(R.fixedMe?{race:R,id:R.me.id}:{race:R});},
  table(){const S=this.st;return `<div class="sp-tab">${SP_TEAMS.slice().sort((a,b)=>S.pts[b.k]-S.pts[a.k]).map(T=>`<div class="sp-row${T.k==="me"?" me":""}" style="--tc:${T.c}"><i></i><span>${esc(T.n)}</span><b>${S.pts[T.k]}</b></div>`).join("")}</div>`;},
  finish(){const S=this.st,order=SP_TEAMS.map(t=>t.k).sort((a,b)=>S.pts[b]-S.pts[a]||(a==="me"?-1:b==="me"?1:0)),place=order.indexOf("me")+1,y=G.season||1;
    const mo=place===1?6:place===2?4:2,du=place===1?6:place===2?4:2,out=[];
    for(const f of roster(G))f.morale=Math.min(100,(f.morale||0)+mo);out.push(`Morale for everyone +${mo}`);G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
    if(place===1){G.rep=(G.rep||0)+1;out.push("Fame +1");G.flags.sportsWin=(G.flags.sportsWin||0)+1;}
    G.sports=G.sports||{};G.sports[y]={place,pts:{...S.pts}};
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 New card ×${got.length}`);}}
    S.place=place;S.out=out;S.ph="final";S.skip=false;save();this.draw();this.ceremony();},
  /* v1.91.197 (Man: announce the sports-day result like the camp contest) — the district chief reads the table from fourth up:
     drum ticks under each name, the podium rises colour by colour, the winner gets the bell and the confetti */
  ceremony(){const S=this.st,P=S.place,T=[900,2300,3700,5400];clearTimeout(this.cto);this.cto=[];
    const tick=(t,f)=>this.cto.push(setTimeout(()=>{if(this.st===S&&!S.skip)f();},t));
    for(let i=0;i<4;i++){for(let k=0;k<4;k++)tick(T[i]-480+k*110,()=>AU.init&&AU.init()&&AU.tone(AU.ctx.currentTime+.01,{f:150+k*20,to:70,type:"sine",dur:.08,peak:.25}));
      tick(T[i],()=>AU.sfx&&AU.sfx(i===3?(P===1?"champ":"bell"):"ui"));}
    if(P===1)for(let i=0;i<5;i++)tick(5900+i*900,()=>AU.sfx&&AU.sfx("pop"));},
  close(){const S=this.st;if(!S)return;(this.cto||[]).forEach(clearTimeout);this.st=null;TUG.stop();if(RUN.st){RUN.stop();RUN.st=null;}
    const y=G.season||1;if(!(G.sports||{})[y]){G.sports=G.sports||{};G.sports[y]={place:0,pts:{...S.pts},left:1};}
    const el=this.el();if(el)el.remove();BAG.st=null;save();try{AU.startMusic("hub");}catch(e){}render();if(S.done)S.done();},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const E=SP_EV[S.ev];
    if(S.ph==="intro"){el.innerHTML=`<div class="mbox px sp"><h2>🎌 District sports day, year ${G.season||1}</h2>
       <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span>The district's invited us to sports day again. We're Red, Golden Tiger is Yellow, the school teachers are Blue and the TAO team is Green… don't you dare lose to Golden Tiger!</span></div>
       ${(()=>{const g=spGuest();return g?`<div class="rsay"><b>Trackside rumour:</b> this year ${g.team==="obt"?"the TAO team":"the teachers"} has a real boxer as a guest… ${esc(g.f.name)}!</div>`:"";})()}
       ${this.table()}<p class="meta">${SP_EV.length} events: ${SP_EV.map(e=>e.ic+" "+e.n).join(" · ")} · 1st scores 3, 2nd 2, 3rd 1 · Winning colour = fame +1 · everyone's morale · stardust</p>
       <div class="mfoot roadbtns"><button class="btn" data-sp="end">Skip this year</button><button class="btn primary" data-sp="go">To the field ▸</button></div></div>`;return;}
    if(S.ph==="ev"){el.innerHTML=`<div class="mbox px sp"><h2>${E.ic} Event ${S.ev+1}/${SP_EV.length}: ${E.n}</h2><p class="meta">${E.d}</p>${this.table()}
       <div class="mfoot roadbtns"><button class="btn primary" data-sp="start">Start ▸</button></div></div>`;return;}
    if(S.ph==="tug"){TUG.draw();return;}
    if(S.ph==="res"){const R=S.res||{},L=S.log[S.log.length-1]||{},pl=L.place||0,run=E.k!=="tug";
      const line=R.none?"The camp couldn't enter this one, so the other colours have it this year":pl===1?(E.k==="relay"?"The anchor crosses first! The whole camp runs onto the track for a group hug.":E.k==="tug"?"The rope slides all the way to Red! Yellow ends up in a heap in the middle of the field.":"Red crosses the line first! Sirichai's cheering squad drums the whole field down.")
        :E.k==="tug"?"Yellow drags the rope all the way… Kru Daeng says everyone needs to eat more next year.":`Red crossed the line in place ${pl} · ${RACE_TEAMS[L.order[0]].n} took first`;
      el.innerHTML=`<div class="mbox px sp"><h2>${E.ic} ${E.n} · ${R.none?"Did not compete":pl===1?"Red takes 1st!":`Red takes place ${pl}`}</h2><p class="center">${line}</p>
       ${run&&R.order?`<div class="rtable">${R.order.map((o,i)=>`<div class="${o.team==="me"?"me":""}" style="--tc:${RACE_TEAMS[o.team].c}"><b>${i+1}</b><span>${RACE_TEAMS[o.team].n}</span><em>${o.t.toFixed(2)} s</em></div>`).join("")}</div>`:""}${this.table()}
       <div class="mfoot roadbtns"><button class="btn primary" data-sp="next">${S.ev+1<SP_EV.length?"Next event ▸":"See the totals ▸"}</button></div></div>`;return;}
    if(S.ph==="final"){const P=S.place,y=G.season||1,ord=SP_TEAMS.map(t=>t.k).sort((a,b)=>S.pts[b]-S.pts[a]||(a==="me"?-1:b==="me"?1:0)),now=S.skip?" now":"",D=[900,2300,3700,5400];
      const team=k=>SP_TEAMS.find(t=>t.k===k),pod=[1,0,2].map(i=>{const k=ord[i],t=team(k);return `<div class="pd p${i+1}${k==="me"?" me":""}${now}" style="--tc:${t.c};--d:${D[3-i]}ms"><b>${i+1}</b><small>${esc(RACE_TEAMS[k].n)}</small></div>`;}).join("");
      el.innerHTML=`<div class="mbox px sp spcer${P===1?" win":""}" data-sp="skip"><h2>District sports day results, year ${y}</h2>
       <div class="sppod${now}"><img class="spmc" src="a/npc_caster.webp" alt="">${pod}${P===1?`<div class="spconf${now}"></div>`:""}</div>
       <div class="ctscore">${[3,2,1,0].map((i,j)=>{const k=ord[i],t=team(k);return `<div class="ctrow rk${i+1}${k==="me"?" me":""}${now}" style="--d:${D[j]}ms"><span>${i<3?["🥇","🥈","🥉"][i]:"　"} Place ${i+1} · ${esc(t.n)}</span><i></i><b>${S.pts[k]} pts</b></div>`;}).join("")}
        <div class="ctrow tot${now}" style="--d:6200ms"><span>${P===1?"🏆 Red, Sirichai Camp, wins sports day!":`Red, Sirichai Camp, places ${P}`}<small>${S.out.map(x=>x.replace(/<[^>]+>/g,"")).join(" · ")}</small></span><i></i><b></b></div></div>
       <div class="ctip ctrow${now}" style="--d:6800ms"><img src="${faceSrc("coach")}" alt=""><span>${P===1?"Grandpa Chai won the sports day cup only once, back when the camp had fifteen people… and today we did it again.":"Losing at sports day is fine. Losing in the ring is not! Back to training."}</span></div>
       <p class="meta center">Tap to skip</p><div class="mfoot roadbtns"><button class="btn primary" data-sp="end">Back to camp</button></div></div>`;}}};
/* tug of war — v1.91.491 (Man: couldn't work out how to play at all) — one big button only. Tap it fast to pull;
   a tap while the swinging marker is in the green band is a team heave (×3). A how-to card and a 3-2-1 come first,
   and the camp's strength (power + stamina) makes each pull stronger, so a strong camp wins more easily. */
const TUG={st:null,
  start(cb){const R=roster(G),pw=R.length?R.reduce((s,f)=>s+(f.a.power||10)+(f.a.stamina||10),0)/R.length/20:1;
    this.st={p:0,t0:0,prev:0,cb,vis:0,pw:Math.max(.85,Math.min(1.6,pw)),mk:0,dir:1,done:false,ready:false,opp:Math.min(.05,.034+.003*(G.season||1)),heaves:0};this.draw();},
  stop(){cancelAnimationFrame(this.raf);clearTimeout(this.to);clearInterval(this.cd);this.st=null;},
  go(){const S=this.st;if(!S||S.ready)return;S.ready=true;RMU.H=0;RMK.music(S,"rm_tug");this.draw();let n=3;const c=document.getElementById("tgcd");
    this.cd=setInterval(()=>{n--;const c2=document.getElementById("tgcd");if(n>0){if(c2)c2.textContent=n;AU.sfx&&AU.sfx("ui");return;}
      clearInterval(this.cd);if(c2)c2.remove();if(!this.st)return;S.t0=performance.now();this.say("Pull!!");AU.sfx&&AU.sfx("hit");RMK.punch(this,1.2);this.loop();},430);if(c)c.textContent=n;},
  /* v1.91.538 (Man: rapid tapping hurts the hands; the games must be relaxed): one well-timed tap a swing is now enough to win. The first tap in the green band is the
     whole team's heave; tapping outside it still pulls a little, and more taps inside the same swing add no second heave */
  tap(){const S=this.st;if(!S||S.done||!S.t0)return;const inn=S.mk>.36&&S.mk<.64,ok=inn&&!S.used;S.p+=(ok?.095:.011)*S.pw;
    if(ok){S.used=1;S.heaves++;RMK.punch(this,.9);S.hv=performance.now();this.say("Heave!! All together!");AU.sfx&&AU.sfx("rgheave");AU.sfx&&AU.sfx("whrise"+Math.min(8,S.heaves));}else AU.sfx&&AU.sfx("tick");this.bump("tgL",ok);},
  heave(){this.tap();},
  bump(id,ok){const b=document.getElementById(id);if(b){b.classList.remove("hit","big");void b.offsetWidth;b.classList.add("hit");if(ok)b.classList.add("big");}},
  say(t){const m=document.getElementById("tgmsg");if(m)m.textContent=t;},
  loop(){const step=()=>{const S=this.st;if(!S||S.done)return;const now=performance.now(),dt=Math.min(.05,S.prev?(now-S.prev)/1000:.016),el=(now-S.t0)/1000;S.prev=now;
      S.mk+=S.dir*dt*1.15;if(S.mk>1){S.mk=1;S.dir=-1;}if(S.mk<0){S.mk=0;S.dir=1;}if(S.mk<.34||S.mk>.66)S.used=0;MGA.tug(S,now);
      if(el>.45)S.p-=S.opp*1.28*dt*(1+.3*Math.sin(el*2.2));if(el>11.6||Math.abs(S.p)>.7)RMU.last();RMU.H=S.p>.35?1:0;
      const f=document.getElementById("tgflag"),k=document.getElementById("tgmk"),t=document.getElementById("tgt"),z=document.querySelector(".tug-meter");if(f)f.style.left=(50-Math.max(-1,Math.min(1,S.p))*42)+"%";if(k)k.style.left=(S.mk*100)+"%";if(t)t.textContent=Math.max(0,15.6-el).toFixed(1);
      if(z)z.classList.toggle("on",S.mk>.36&&S.mk<.64&&!S.used);
      if(S.p>=1||S.p<=-1||el>=15.6){this.end(S.p>0);return;}this.raf=requestAnimationFrame(step);};this.raf=requestAnimationFrame(step);},
  end(win){const S=this.st;S.done=true;this.say(win?"Red wins!":"Yellow wins…");AU.sfx&&AU.sfx(win?"level":"ui");if(win)AU.sfx&&AU.sfx("rgcrowd");RMK.back(S);const cb=S.cb,p=S.p;const cel=()=>{if(this.st!==S)return;MGA.tug(S,performance.now());this.raf=requestAnimationFrame(cel);};this.raf=requestAnimationFrame(cel);this.to=setTimeout(()=>{cancelAnimationFrame(this.raf);this.st=null;cb({win,p});},1700);},
  draw(){const el=document.getElementById("minibag");const S=this.st;if(!el||!S)return;
    if(!S.ready){el.innerHTML=`<div class="mbox px tughow"><h2>🪢 Tug of war · How to play</h2>
      <ol><li>The yellow marker swings from side to side. <b>Press "Pull!" while it is in the green</b> and the whole team heaves together</li><li>A press outside the green still pulls, but far less. <b>No need to tap fast</b></li><li>Drag the flag to the <b class="redt">red</b> mark before yellow does · after 15 s, whoever has the flag on their side wins</li></ol>
      <p class="meta center">The whole camp's strength (power + stamina) makes every pull stronger</p>
      <div class="mfoot roadbtns"><button class="btn primary" id="tggo">Ready, start ▸</button></div></div>`;
      document.getElementById("tggo").addEventListener("click",()=>this.go());return;}
    el.innerHTML=`<div class="mplay tug"><div class="mhud"><b>🪢 Tug of war</b><span id="tgmsg">Press while the marker is in the green</span><span class="mhr"><b id="tgt">15.6</b> s</span></div>
     <canvas id="tgcv" aria-hidden="true"></canvas>
     <div class="tug-field"><span class="tug-team r">◀ Red</span><div class="tug-rope"><i class="tug-mid"></i><b id="tgflag" class="tug-flag"></b></div><span class="tug-team y">Yellow</span></div>
     <div class="tug-meter"><i class="tug-zone"></i><b id="tgmk"></b></div>
     <div class="mbtns one"><button class="mbtn L tugbig" id="tgL"><b>Pull!</b><small>in the green · Space / F / J</small></button></div><b id="tgcd" class="tugcd">3</b></div>`;
    MGA.tug(S,performance.now());const pd=f=>e=>{e.preventDefault();f();};document.getElementById("tgL").addEventListener("pointerdown",pd(()=>this.tap()));}};
Object.assign(CARDS,{
 sp_team_r:{c:"kati",r:"R",t:"The Second Sports Day Cup",hint:"Win the district sports day",bg:"sportsday",need:G=>(G.flags.sportsWin||0)>0,steps:[
  {n:"nar",t:"Late afternoon at the district school field. The red cheering squad won't stop drumming as the headmaster hands Sirichai Camp a gold plastic cup."},
  {n:"coach",t:"Grandpa Chai won the first cup back when the camp had fifteen people. This is the second one… put them side by side."},
  {n:"kati",f:"happy",l:"casual",t:"Everyone, photo time! Kru Daeng in the middle, no hiding!"},
  {n:"nar",t:"The photo comes out blurry because nobody stood still, but it's framed and still hangs in the office today."}]}});

Object.assign(CARDS,{
 m_live:{c:"kati",r:"R",t:"The Camp's First Live",hint:"Stream the camp's merch for the first time",bg:"live_corner",need:G=>(G.flags.liveN||0)>=1,steps:[
  {n:"nar",t:"A phone propped on a stack of sandbags. Kati in the one camp shirt she ironed flattest. Front camera on. Three viewers."},
  {n:"kati",f:"flustered",l:"casual",t:"H-hello, this is Sirichai Camp. Today we have shirts for sale… Three viewers. One of them is Coach Daeng."},
  {n:"coach",t:"(Comment from the account 'Daeng Sirichai') CF 1 shirt"},
  {n:"kati",f:"happy",l:"casual",t:"Coach! You're standing right behind me! …But thank you. That's the camp's very first order."}]},
 m_livehot:{c:"fah",r:"SR",t:"The Live Blew Up",hint:"Get an S on the merch live stream",bg:"live_corner",need:G=>(G.flags.liveS||0)>=1,steps:[
  {n:"nar",t:"The viewer count shoots past a thousand. Orders pour in until the phone won't stop buzzing. The whole camp helps write them into Rin's notebook."},
  {n:"fah",f:"happy",l:"casual",t:"See?! Told you the live needs Fah! Fah holds up one shirt to the camera and ten orders pop in!"},
  {n:"rin",f:"pout",l:"casual",t:"Every order logged. No duplicates, none missed. …There are two shirts left in storage. Who's telling customer number thirty-one?"},
  {n:"coach",t:"In Grandpa Chai's day the camp sold ten shirts a year… today we sold them in five minutes. The world really has changed."}]}});

/* ===== v1.80: redeem codes + the Loy Krathong event (a floating-market gauntlet against the helmet gang) ===== */
const REDEEM={"U0lSSUNIQUky":{k:"gate"},"U0lSSUNIQUlYTUFT":{k:"xmas"},"WE1BU01PRTY5":{k:"xmas"},"TE9ZS1JBVEhPTkc2OQ==":{k:"loy",from:"2026-11-18",to:"2026-12-07"}};
function evTest(){try{return !/github\.io$/.test(location.hostname)||/evtest/.test(location.hash)||localStorage.getItem("mtm-evtest")==="1";}catch(e){return false;}}
/* v1.91.363 (Man): Quick Mode is a closed one-year run — no live calendar events (Christmas, Loy Krathong, thieves) in it */
const liveEvOff=()=>typeof G!=="undefined"&&!!G&&!!G.casual;
function todayStr(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
/* v1.91.526 (Man, 24 Dec: "ตั้งให้วนมาตามวันปีจริงไปเลย"): the festivals come round every real year by themselves.
   Loy Krathong follows the moon (full moon of the 12th Thai month), so its real dates are listed — add more years before 2041; a year past the list uses 15 Nov.
   A festival's "current" window stays the last one until 30 days before the next, so "opens on…" only shows shortly before and "closed" the rest of the year. */
const LOY_DAY={2026:"11-24",2027:"11-13",2028:"11-01",2029:"11-20",2030:"11-09",2031:"10-30",2032:"11-17",2033:"11-06",2034:"11-25",2035:"11-14",2036:"11-03",2037:"11-22",2038:"11-11",2039:"10-31",2040:"11-18"};
const dayAdd=(s,n)=>{const [y,m,d]=s.split("-").map(Number);return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10);};
const loyDay=y=>`${y}-${LOY_DAY[y]||"11-15"}`;
const festYear=fromOf=>{const t=todayStr();let y=+t.slice(0,4);while(y>2026&&t<dayAdd(fromOf(y),-30))y--;return Math.max(2026,y);};
const loyFrom=y=>dayAdd(loyDay(y),-6),loyYr=()=>festYear(loyFrom),xmasYr=()=>festYear(y=>`${y}-12-04`);
const dayTxt=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString({en:"en-GB",ja:"ja-JP",zh:"zh-CN"}[typeof CUR_LANG!=="undefined"?CUR_LANG:"th"]||"th-TH",{day:"numeric",month:"short"});};
const LOY_LADDER=["gang1","gang1","gang2","gang2","gang3","gang3","gang4","gang6","gang5"];
const LOY_TIERS=[["gold","Gold",1200],["silver","Silver",800],["bronze","Bronze",400]]; /* v1.89.31: easier so most players see more than one ending */
const loyOf=G=>(G.ev||{}).loy||null;
function loyTier(sc,boss){for(const [k,n,min] of LOY_TIERS)if(sc>=min&&(k!=="gold"||boss))return {k,n};return null;}
/* v1.89.31: easier — the gang starts level with the fighter sent and rises to 15% stronger at the boss */
function evGang(G,k,f){const kind=LOY_LADDER[k],K=QK[kind],t=Math.min(19.2,ovr(f.a)*(1+.15*k/8)),rng=mulberry32((G.seed^0x10e)+k*131);const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,19.5);
  const id="q_evloy_"+k;const o=baseFighter(id,{name:K.name,full:K.name,div:"X",camp:"quest",color:K.color,potential:t+2,a});
  o.sprite=K.sprite;o.kind=kind;o.grp="gang";o.lvl=(f.lvl||1)+2+Math.floor(k/3);o.fatigue=0;o.morale=75;G.F[id]=o;syncFighterAges(G);return id;}
/* v1.91.257: Coach Daeng's weekly Discord codes (KRUP… for everyone who joins the weekly activity, KRUW… for the winner).
   The bot in tools/discord-weekly.js makes the same codes; a code works the week it is given and the week after. */
const KRU_EPOCH=Date.UTC(2026,10,30),KRU_SALT="siriCHAI-krudaeng",KRU_DUST={P:30,W:100};
const kruWeek=t=>Math.floor(((t||Date.now())+7*3600e3-KRU_EPOCH)/(7*864e5));
function kruCode(wk,tier){let h=0x811c9dc5;const s=KRU_SALT+"|"+wk+"|"+tier;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return "KRU"+tier+(h.toString(36).toUpperCase()+"00000").slice(0,5);}
function kruRedeem(v){const w=kruWeek();for(const wk of [w,w-1])for(const tier of ["P","W"])if(kruCode(wk,tier)===v){
    G.kru=G.kru||[];if(G.kru.includes(v)){toast("This save has already used this code.");return true;}
    G.kru.push(v);if(G.kru.length>40)G.kru.shift();const n=KRU_DUST[tier];G.dust=(G.dust||0)+n;save();AU.sfx("gift");
    toast(tier==="W"?`Coach Daeng's prize for the challenge winner: Stardust ✦ ${n}`:`Thanks for joining the challenge! Stardust ✦ ${n}`);return true;}
  if(/^KRU[PW][0-9A-Z]{5}$/.test(v)){toast("This Coach Daeng code has expired. Catch next week's challenge!");return true;}return false;}
const loyInvite=G=>addMail(G,{kind:"event",ev:"loy",from:"Auntie Taew, som tam stall by the temple",title:"Loy Krathong at the floating market tonight!",body:"Manager dear, tonight I'm selling krathong at the floating-market fair. Bring the girls! Lots of food, and the som tam's on me! But I hear the helmet gang plans to make trouble… I'd feel much safer with you all there."});
function redeemCode(raw){const v=(raw||"").toUpperCase().replace(/\s+/g,"");if(!v){toast("Type a code in the box first, then tap Redeem");return;}let key="";try{key=btoa(v);}catch(e){}const R=REDEEM[key];
  if(!R&&kruRedeem(v))return;
  if(!R){AU.sfx("miss");toast("Code not found. Check the spelling and try again");return;}
  if((R.k==="xmas"||R.k==="loy")&&G){G.flags=G.flags||{};G.flags.evAsk=1;}
  if(R.k==="xmas"){if(typeof xmasRedeem==="function")xmasRedeem();return;}
  if(R.k==="gate"){G.unlocked=true;try{localStorage.setItem(GATE.key,"1");}catch(e){}save();AU.sfx("level");toast("Year 2 unlocked!");return;}
  if(R.k==="loy"){const t=todayStr();if(!evTest()){if(t<R.from){toast("This code opens on Nov 18. Watch the page and Discord for the announcement");return;}/* v1.89.19: the Loy Krathong code stays redeemable after the festival (only the gacha machine is seasonal) */}
    if(loyOf(G)){toast("This save already used that code. Find the invitation in your mailbox");return;}
    G.ev=G.ev||{};G.ev.loy={got:G.week,season:G.season||1,best:0,tiers:{},runs:0,yr:loyYr()};
    loyInvite(G);
    G.chatIn=G.chatIn||{};for(const id of CANON_IDS){const f=G.F[id];if(f&&f.met&&(f.bond||0)>=8&&!G.chatIn[id])G.chatIn[id]=G.week;}
    save();AU.sfx("level");toast("You got a Loy Krathong event invitation! Check your mailbox");}}
/* v1.89.26: fetch the event's art up front (sprites, specials, ring art, portraits) so the first scene and bout don't pop in */
function loyPreload(){if(loyPreload.done)return;loyPreload.done=1;try{
  for(const id of ["kati","mali","rin","ploy","fah"]){img(id+"_loykrathong_sheet.webp");img(id+"_loykrathong_special.webp");for(const m of ["happy","flustered","angry","sad"])warm(stand(id,"thai",m));}
  img("mali_loykrathong_dodge.webp");for(const s of ["gang1","gang2","gang3","gangsilver","gang4","gang5","thief","thief2"])img(s+"_sheet.webp");
  for(const b of ["bg_loy_ring.webp","bg_loy_night.webp","bg_river.webp","bg_river_dawn.webp"])img(b);
  for(const n of ["gang_group","gang_silver","gang_goldblack","gang_boss","gang_boss_face","thief","thief2","vendor_red"])warm(`${ASSET}npc_${n}.webp`);}catch(e){}}
/* v1.91.266 rival-camp letters: a price-cut course, a coach being poached, a small camp asking for help */
function campMailAct(m){if(m.done)return `<p class="meta center">${esc(m.res||"")}</p>`;if(m.expired)return "";
  if(m.ev==="br")return `<div class="qopts">${(m.opts||[]).map(([k,t,c])=>`<button class="btn" data-act="campans" data-id="${m.id}" data-v="${k}" ${c&&G.cash<c?"disabled":""}>${t}</button>`).join("")}</div>`; /* v1.92: branch camps (branch.js) */
  const s=STAFF[m.sk],O=m.ev==="cut"?[["match","Cut our fees 15% until their course ends"],["promo",`Run a free-trial-class promotion ${fmt(m.cost)}`],["none","Ignore it (fewer new sign-ups for a while)"]]
   :m.ev==="inj"?(G.F[m.fid]&&G.F[m.fid].injury?[["physio",`Private physio clinic ${fmt(m.cost)} · heals faster by ${Math.round(injPct(G.F[m.fid],"physio")*100)}%`],["massage",`Thai massage ${injMassageCost(G)?" "+fmt(injMassageCost(G)):" (Auntie Chan does it free)"} · heals 20% faster`],["rest","Rest at the camp (free)"]]:[["rest","Noted"]])
   :m.ev==="frn"?[["yes","Yes — let's open it"],["no","Not ready yet"]]
   :m.ev==="host"?[...Object.entries(HOST).map(([k,H])=>[k,`${H.n} ${fmt(H.c)} · Reputation +${H.rep} · class demand +${H.dem}`]),["no","Not this year"]]
   :m.ev==="vcut"?[["ads",`Advertise on travel platforms ${fmt(m.cost)}`],["none","Let it go"]]
   :m.ev==="poach"?[["keep",`Keep him with a +30% raise (${fmt(s?Math.round(staffWage(G,m.sk)*.3/100)*100:0)}/wk)`],["let",`Let him go, get back ${fmt(m.amt)}`]]
   :[["help","Help them (fatigue +4 · rep +1 · a friendly camp)"],["no","Refuse"]];
  if(m.ev==="goal")return `<div class="sgoal"><div class="sglist">${Object.entries(SGOAL).map(([k,S])=>`<button class="btn sgbtn" data-act="campans" data-id="${m.id}" data-v="${k}"><b>${S.n}</b><small>${S.d}</small><small class="goldt">Reward: ${S.r}</small></button>`).join("")}<button class="btn" data-act="campans" data-id="${m.id}" data-v="no">No goal this year</button></div></div>`;
  return `<div class="qopts">${O.map(([k,t])=>`<button class="btn" data-act="campans" data-id="${m.id}" data-v="${k}" ${((k==="promo"||k==="physio"||k==="ads")&&G.cash<m.cost)||(m.ev==="host"&&HOST[k]&&G.cash<HOST[k].c)?"disabled":""}>${t}</button>`).join("")}</div>`;}
function evMailAct(m){if(m.ev==="xmas"||m.ev==="xtum"||m.ev==="xrem")return typeof xmasMailAct==="function"?xmasMailAct(m):"";loyPreload();if(m.ev==="dress"){const f=G.F[m.fid],L=loyOf(G);if(!f||!L)return "";const has=L.dress&&L.dress[f.id];
    return has?(f.camp==="player"?`<p class="meta center">Dress received</p><button class="btn" data-act="loydresswear" data-v="${f.id}">${f.outfit==="loy"?"Wearing":`Dress ${esc(f.name)}`}</button>`:`<p class="meta center">Dress received · can be worn once ${esc(f.name)} joins the camp</p>`)
      :`<button class="btn primary" data-act="loydress1" data-v="${m.id}">Claim Thai dress: ${esc(f.name)}</button>`;}
  if(m.ev==="tuy"){const L=loyOf(G);return m.done||!L||!tuyReady(G)?`<p class="meta center">Tuy caught</p>`:m.expired?"":`<button class="btn primary" data-act="tuy">Go catch Tuy</button>`;}
  if(m.ev==="thief"){const L=loyOf(G);return m.done||!L||!thiefReady(G)?`<p class="meta center">Tum caught</p>`:m.expired?"":`<button class="btn primary" data-act="thief">Go catch Tum</button>`;}
  if(m.ev==="kongka"){const B=KONGKA[m.wish];return B?(m.done?`<p class="meta center">Blessing received · ${B.n}</p>`:`<button class="btn primary" data-act="kongka" data-v="${m.id}">Receive blessing · ${B.d}</button>`):"";}
  const L=loyOf(G);if(!L)return "";const tr=loyTier(L.best,L.boss);const T=L.tiers||{};
  const ends=["bronze","silver","gold"].filter(k=>T[k]).map(k=>`<button class="btn sm" data-act="loyend" data-v="${k}">Ending: ${LOY_TIERS.find(x=>x[0]===k)[1]} · ${LOY_END[k].t}</button>`).join("");
  return `${L.runs?`<p class="meta center">Best score <b class="goldt num">${L.best}</b>${tr?` · Reward tier: <b>${tr.n}</b>`:""}</p>`:""}<button class="btn primary" data-act="evloy">${L.runs?"Take on the Riverside Brawl again":"Go to the Loy Krathong fair"}</button>
  ${tuyOn(G)?`<button class="btn gold" data-act="tuy" ${!tuyReady(G)?"disabled":""}>${!tuyReady(G)?"Tuy caught (back tomorrow)":"Catch Tuy the Red Mask"}</button>`:""}
  ${thiefOn(G)?`<button class="btn" data-act="thief" ${!thiefReady(G)?"disabled":""}>${!thiefReady(G)?`Tum caught (${thiefAgain(G)})`:"Catch Tum the Krathong Thief"}</button>`:`<p class="meta center">Tum returns during the in-game Loy Krathong (weeks ${THIEF_WK[0]}–${THIEF_WK[1]} every year) — Auntie Taew will send a letter</p>`}
  ${L.intro?`<div class="evrep"><button class="btn sm" data-act="loyintro">Replay the opening</button>${ends}${loyCanFloat(L)?`<button class="btn sm gold" data-act="loywishopen">🪷 Float krathongs with the girls</button>`:""}</div>`:""}
  ${L.wish?`<p class="meta center">Your wish: "${esc((LOY_WISH.find(w=>w.k===L.wish)||{}).t||"")}"</p>`:""}
`;} /* v1.91.97: the "Thai dress off the ring" toggle is gone with the feature */
function loyIntro(G){const S=[
  {n:"nar",bg:"loy_night",t:"The full moon of the twelfth month. The floating market by the Ping is busier than ever, krathong boats lined along the bank, candlelight glittering on the water."},
  {n:"npc",who:"Auntie Taew",t:"You made it, Manager! Auntie brought her daughter's Thai dresses for the kids to wear at the fair. Go change, quick!"},
  {n:"nar",t:"Ten minutes later"},
  {n:"kati",f:"flustered",l:"thai",t:"Manager… this dress is so tight at the waist. Do I look weird? …Don't stare so long!"}];
  if(inCamp(G,"mali"))S.push({n:"mali",f:"happy",l:"thai",t:"Kati looks gorgeous! Mali pinned her sabai herself~ And Mali's… looks pretty too, right, Manager?"});
  if(inCamp(G,"rin"))S.push({n:"rin",f:"flustered",l:"thai",t:"This pha sin limits my stride to about forty centimeters. Not ideal for fighting… but not bad either."});
  if(G.F.ploy){if(inCamp(G,"ploy"))S.push({n:"ploy",f:"flustered",l:"thai",t:"…Auntie Taew said purple suits me. I'm not sure, but I'm not taking it off now."});
    else S.push({n:"nar",t:"In the crowd, a woman in a purple Thai dress stands still in front of a banana-leaf krathong stall — Ploy, from the rival camp."},{n:"ploy",f:"flustered",l:"thai",t:"…Coincidence. I slipped away from a sponsor photo shoot for a walk, and Auntie Taew got me into this outfit before I could say no."});}
  if(G.F.fah){if(inCamp(G,"fah"))S.push({n:"fah",f:"happy",l:"thai",t:"Look at Fah! Thai dress on and the elbows still flow! Somebody take Fah's picture!"});
    else S.push({n:"fah",f:"happy",l:"thai",t:"Oh, Sirichai camp! Fah just happened to be walking the fair! Auntie Taew dressed Fah up in Thai dress too, haha — pretty, right?!"});}
  S.push({n:"npc",who:"Auntie Taew",t:"Everyone looks lovely! …But look over there. The helmet gang is back."},
  {n:"npc",who:"Boss Gold Cap",t:"Everyone in this market pays us for their spot! Don't pay, pack up and go home, som tam lady!"},
  {n:"coach",t:"Easy now, don't start a fight in the middle of the festival… this market is full of kids and old folks."},
  {n:"npc",who:"Boss Gold Cap",t:"Don't want trouble? Then get up on that ring by the pier! Send three. My side is eight men and me. No breaks, no mercy. If your camp wins, my gang never comes to this market again!"},
  {n:"kati",f:"happy",l:"thai",t:"I accept the challenge! Auntie Taew says this pha sin stretches, so it won't rip in a fight! Pick who goes, Manager!"});
  const gs=loyGuests(G);
  if(gs.some(f=>f.id==="ploy"))S.push({n:"ploy",f:"angry",l:"thai",t:"I'm not from your camp … but I shop at this market every year. If you're short a fighter, I'll step in."});
  if(gs.some(f=>f.id==="fah"))S.push({n:"fah",f:"happy",l:"thai",t:"Fah too! Punching the helmet gang for free, no fee! …A tray of khanom krok is enough."});
  if(gs.length)S.push({n:"nar",t:`${gs.map(f=>f.name).join(" and ")} are here to help as guests — pick them for the riverside gauntlet. No effect on your real camp.`});
  return S;}
/* v1.89.25: the rules as a popup (first time, and from the gauntlet header) */
function loyRulesHTML(){const T=LOY_TIERS,E=LOY_END;return `<h2>Riverside Brawl · Rules</h2>
  <ul class="glist lrules"><li>Send 3 girls, 3 bouts each in a row. HP barely recovers between bouts; lose and the next girl steps in</li><li>Bout 9 is Big Boss Golden Helmet (3 rounds)</li>
  <li><b>3 endings by score</b><div class="lrtier"><span class="pill">Bronze ${T[2][2]}</span>${E.bronze.t}</div><div class="lrtier"><span class="pill">Silver ${fmtN(T[1][2])}</span>${E.silver.t}</div><div class="lrtier"><span class="pill gold">Gold ${fmtN(T[0][2])} + beat the boss</span>${E.gold.t}</div></li>
  <li>Thai-dress SR cards: bronze 1 · silver 2 · gold 3</li><li>Losing is fine — replay as often as you like; unlocked endings can be rewatched from the invitation letter</li><li>Finish at bronze or higher to float krathongs with the girls once · after gold, float any time</li><li>No injuries in this brawl, and nothing counts toward your main-game record</li></ul>
  <div class="center endbtns"><button class="btn primary" data-act="loyrulesok">Got it</button></div>`;}
const fmtN=n=>Number(n).toLocaleString("en-US");
const LOY_END={
 bronze:{t:"The Helmet Gang Retreats",steps:[{n:"nar",bg:"loy_night",t:"The helmet gang's goons retreat to the far bank. They haven't given up, but they won't come near Auntie Taew's stall again."},
  {n:"npc",who:"Auntie Taew",t:"Well done, kids! Auntie sold so many more krathongs. Khanom krok's on me tonight!"}]},
 silver:{t:"The Whole Market Cheers",steps:[{n:"nar",bg:"loy_night",t:"The whole floating market crowds around the makeshift ring. The cheers drown out the fireworks."},
  {n:"coach",t:"Not bad… but you haven't reached the boss yet. There's still time this year."},
  {n:"npc",who:"Auntie Taew",t:"Those Thai dresses are yours to keep. Wear them anywhere. Auntie's happy they got worn for something good."}]},
 gold:{t:"The Golden Helmet Floats Away",steps:[{n:"nar",bg:"loy_night",t:"Big Boss Golden Helmet crashes onto the pier. His golden helmet rolls into the river and floats off with a hundred krathongs."},
  {n:"nar",t:"Under the gold helmet: a man with slicked-back gold hair, dark shades and a cigar. The whole market sees the boss's real face for the first time."},
  {n:"npc",who:"Boss Gold Cap",img:"gang_boss_face",t:"My helmet!! …Don't look at my face! Fine, fine — I'm not coming back to this market. This year! Just this year!"},
  {n:"npc",who:"Auntie Taew",t:"Auntie's sewn extra Thai dresses for all of you. Wear them on outings, dates, anywhere!"}],
  tail:[{n:"nar",t:"The name Sirichai Gym echoes across the floating market all night, and for many nights after."}]}};
/* v1.89.24: the ending follows the three who fought — the first heroine sent is the lead, the others chip in */
const LOY_REACT={
 bronze:{kati:"They'll be back next year for sure. I'll train even harder!",mali:"My pha sin tore a little… Auntie Taew, please don't scold Mali.",rin:"Bronze is the lowest of the three tiers. I've noted it. Next year it won't be.",ploy:"We didn't reach the boss … Next time I'll get there.",fah:"Not satisfied yet! The gold helmet guy didn't take a single hit!"},
 silver:{kati:"The whole market shouted my name… Grandpa, can you hear it?",mali:"So many people cheering — Mali wants to dance for them again!",rin:"The cheering's about ninety decibels … I'm not smiling.",ploy:"…I'm not used to cheering like this. But it's not bad.",fah:"You hear that?! They're calling Fah's name! Did anyone film it?!"},
 gold:{kati:"We did it! Auntie Taew doesn't have to pay protection money anymore!",mali:"The gold helmet floated off with the krathongs~ May all the bad luck float away with it.",rin:"Nine fights, no rest. The result matches my calculation … almost.",ploy:"We took down the boss … I'm proud. I won't say it twice.",fah:"See? Fah told you! Let him come back next year — Fah'll punch him again!"}};
const LOY_LEAD={
 bronze:{kati:[["nar","Squeaking comes from under the pier. A tiny otter is tangled in krathong string. Kati kneels to free it, the hem of her pha sin soaking wet."],["flustered","It followed me, Manager… it won't leave. Can we keep it at camp? We can, right?"]],
  mali:[["nar","A squeak comes from under the pier. A baby otter is tangled in a krathong string. Mali kneels to free it, laughing as it nibbles her finger."],["happy","It likes Mali! Manager, let's keep it at the camp. Mali will take care of it~"]],
  rin:[["nar","A squeak comes from under the pier. A baby otter is tangled in a krathong string. Rin kneels and calmly works the knots — three seconds each."],["flustered","Until we find it a home, I'll look after it. The camp has a big enough tub … I'm not attached or anything."]],
  ploy:[["nar","A squeak comes from under the pier. A baby otter is tangled in a krathong string. Ploy frees it without a word, and it climbs straight up her arm."],["flustered","…It won't get down. The camp has room for it, right?"],["flustered","…It won't get down. My camp doesn't allow pets. Can I leave it with you? I'll drop by to see it."]],
  fah:[["nar","A squeak comes from under the pier. A baby otter is tangled in a krathong string. Fah jumps into the river, Thai dress and all, to free it."],["happy","Got it! I'm soaked, but worth it! Let's keep it at the camp — Fah'll feed it!"],["happy","Got it! Keep it at your camp. Fah will come visit every week — and say it's for the otter!"]]},
 silver:{kati:[["flustered","Manager… Auntie Taew gave me a krathong. Want to float it together? …Just one. She only gave me one."]],
  mali:[["happy","Manager, Auntie Taew gave me a krathong. Let's float it together! Mali already made a wish, but she's not telling~"]],
  rin:[["flustered","Auntie Taew gave us one krathong. Two people, one krathong … Mathematically, we have to float it together."]],
  ploy:[["flustered","Auntie gave me a krathong… I've never floated one with anyone. Want to try it together?"]],
  fah:[["happy","Just one krathong! Let's float it together, the two of us. Anyone who tries to cut in gets an elbow!"]]},
 gold:{kati:[["flustered","…Manager, can I wear this on a date? …Not a date! An outing! An outing!"]],
  mali:[["flustered","Can I wear this on a date…? Mali's asking for real, not teasing~"]],
  rin:[["flustered","If I wear this out somewhere with you, the data says it probably wouldn't be bad … That's not an invitation."]],
  ploy:[["flustered","Auntie gave me this outfit … If you're free, walk the floating market with me again? When nobody's fighting."]],
  fah:[["happy","This outfit's good for a date! Yes! Fah said 'date'! And she's not taking it back!"]]}};
function loyCastOf(cast){const ids=[...new Set(cast||[])].filter(id=>LOY_REACT.gold[id]&&G.F[id]);return ids.length?ids:["kati"];}
function loyLeadOf(cast){return loyCastOf(cast)[0];}
/* v1.89.31: beat the boss but missed the gold score — the bronze/silver ending says so instead of "not even close to the boss" */
const LOY_BOSS_DOWN={bronze:[{n:"nar",bg:"loy_night",t:"Big Boss Golden Helmet goes down in the middle of the ring — but the men nobody beat still crowd the pier. The boss gets up, dusts himself off and leads them back across the river. Not giving up yet."},
  {n:"npc",who:"Auntie Taew",t:"Well done, kids! You even took down the boss! Auntie sold so many more krathongs. Khanom krok's on me tonight!"}],
 silver:{coach:"You even took down the boss! …But the score isn't enough to make the whole gang give up. Next time, win by a wider margin."}};
function loyEndSteps(k,cast,boss){const E=LOY_END[k],ids=loyCastOf(cast),lead=ids[0];let S=[...E.steps];
  if(boss&&k==="bronze")S=[...LOY_BOSS_DOWN.bronze];if(boss&&k==="silver")S=S.map(x=>x.n==="coach"?{n:"coach",t:LOY_BOSS_DOWN.silver.coach}:x);
  for(const id of ids.slice(1,3))S.push({n:id,f:"happy",l:"thai",t:LOY_REACT[k][id]});
  if(ids.length===1)S.push({n:lead,f:"happy",l:"thai",t:LOY_REACT[k][lead]});
  const L=LOY_LEAD[k][lead]||LOY_LEAD[k].kati,guest=isLoyGuest(G.F[lead]);
  L.forEach((x,i)=>{if(x[0]==="nar"){S.push({n:"nar",t:x[1]});return;}
    if(L.length===3&&i===(guest?1:2))return;S.push({n:lead,f:x[0],l:"thai",t:x[1]});});
  return S.concat(E.tail||[]);}
const LOY_THIEF={name:"Tum the Krathong Thief",
 line:{kati:"Give it back right now! That krathong belongs to the grandma next door to me!",mali:"Mali helped Auntie fold that krathong! Give it back!",rin:"I counted. You took seventeen. Return every one of them.",ploy:"Auntie gave me this outfit — it can't get wet … but if I have to dive in after it myself, I won't hesitate.",fah:"Fah's seen you since last year! You're not getting away this time!"},
 pre:[{n:"nar",bg:"loy_night",t:"Splash! Someone dives in, fishing coins out of the villagers' krathongs by the plastic-bagful."},
  {n:"npc",who:"Auntie Taew",t:"Tum again! He fishes coins out of people's krathongs every year. This year he took the whole krathongs!"},
  {n:"npc",who:"Tum the Krathong Thief",t:"The krathongs floated to me, so I took 'em! Want 'em back? Come up on the pier!"}],
 win:[{n:"nar",bg:"loy_night",t:"Tum hits the water with a splash. The coin bag bobs on the surface, and the villagers fish it out for the temple."},
  {n:"npc",who:"Auntie Taew",t:"Well done, dear! Auntie's frying khanom krok for the whole team. Eat up before you go home!"}],
 lose:[{n:"nar",bg:"loy_night",t:"Tum laughs and dives in with the bag of coins… but the bag rips mid-river and every coin sinks."},
  {n:"npc",who:"Tum the Krathong Thief",t:"Hey! My coins!! …See you next year!"},{n:"npc",who:"Auntie Taew",t:"Never mind, dear. At least he didn't get anything."}]};
const LOY_TUY={name:"Tuy the Red Mask",
 pre:[{n:"nar",bg:"loy_night",t:"Late at night, a figure in a red knit mask runs along the riverbank with a whole sack of krathongs over his shoulder."},
  {n:"npc",who:"Auntie Taew",t:"That's Tuy, Tum's little brother! His brother got caught so often he sent the younger one instead. This time he took a whole sack!"},
  {n:"npc",who:"Tuy the Red Mask",t:"My brother Tum's soft. I'm nothing like him. If you're tough, come up on the pier and take them back!"}],
 win:[{n:"nar",bg:"loy_night",t:"Tuy goes flat on his back in the middle of the pier, his knit mask slipping over his eyes. The sack of krathongs rolls back, every one of them."},
  {n:"npc",who:"Tuy the Red Mask",t:"…Don't tell my brother Tum I lost!"},
  {n:"npc",who:"Auntie Taew",t:"Those two brothers really are the same. Well done, dear! A big tray of khanom khrok for you!"},{n:"npc",who:"Auntie Taew",t:"The villagers sent a little something for the camp too, dear. Go on, take it."}],
 lose:[{n:"nar",bg:"loy_night",t:"Tuy flips a coin into the air, catches it neatly, and vanishes into the dark with his sack."},
  {n:"npc",who:"Tuy the Red Mask",t:"I'll be back tomorrow! Go train some more!"},{n:"npc",who:"Auntie Taew",t:"Never mind, dear. He'll be back tomorrow for sure. Auntie will be watching."}]};
function evStartLoy(){const L=loyOf(G);if(!L)return;if(L.thiefFrom==null){L.thiefFrom=absWeek(G);thiefMail(G);}loyPreload();UI.modal=null;
  const open=()=>{L.run=null;L.pick=[];UI.modal={type:L.rulesSeen?"gaunt":"loyrules"};render();};
  if(!L.intro){L.intro=1;save();playScene(loyIntro(G),open,{bg:"loy_night",look:"thai"});}else open();}
/* v1.89.24: Ploy / Fah join as guests when they are not in the camp yet — event-only, nothing carries back */
const LOY_GUESTS=["ploy","fah"];
const loyGuests=G=>LOY_GUESTS.map(id=>G.F[id]).filter(f=>f&&f.camp!=="player");
const loyCanFloat=L=>!!L&&!!(L.floatTok||(L.tiers&&L.tiers.gold)); /* v1.90.6: a float per finished run, or any time once gold is won */
const isLoyGuest=f=>f&&LOY_GUESTS.includes(f.id)&&f.camp!=="player";
/* v1.90.4: a guest (Ploy / Fah not yet in the camp) fights at about the camp's top-three level in the event — a copy for the bout only, her real stats stay untouched */
const LOY_GUEST_ADJ={ploy:-.6,fah:2}; /* sim-tuned so a guest in slot 3 wins about as often as our own girls (Ploy's kit is strong at equal stats, Fah's is not) */
function loyBoost(f,opp){if(!isLoyGuest(f))return f;
  const t=campPow(G)+(opp?0:LOY_GUEST_ADJ[f.id]||0),d=t-ovr(f.a);const a={};for(const k in f.a)a[k]=typeof f.a[k]==="number"?Math.max(3,Math.min(19.5,f.a[k]+d)):f.a[k];return {...f,a,lvl:campLv(G)};}
function gauntPool(){const R=roster(G).filter(f=>!f.injury);return (R.length?R:roster(G)).concat(loyGuests(G));}
// v1.82.4: the five riverside SR cards as a collection row — owned cards in colour, missing ones dark, with a "play again" nudge
function loyCardRow(after){const own=G.cards||{},got=LOY_CARDS.filter(k=>own[k]).length,left=LOY_CARDS.length-got;
  const row=LOY_CARDS.map(k=>{const C=CARDS[k],has=!!own[k];return `<div class="ccard pxc lk ${has?"":"lock"}" style="--rc:${CARD_R.SR.c}" title="${has?esc(C.t):"Not yet earned"}">${cardArtHTML(C,true)}<small>${has?esc(G.F[C.c].name):"?"}</small></div>`;}).join("");
  const msg=!left?`<b class="goldt">Thai-dress SR set complete: all ${LOY_CARDS.length} cards!</b> Every ending can be rewatched from the invitation letter · Finish at bronze or higher to float krathongs with the girls again`
    :after?`<b>Cards still missing: ${left}</b> · This battle can be replayed any time. Tap "Challenge again" to complete the set · send a girl without her card first to get it`
    :`<b>Thai-dress SR cards ${got}/${LOY_CARDS.length}</b> · Bronze finish gives 1 card, Silver 2, Gold 3 · whoever fights first gets her card first · replay until you have them all`;
  return `<div class="lkrow"><div class="lkcards">${row}</div><p class="meta">🎴 ${msg}</p></div>`;}
function gauntHTML(){const L=loyOf(G);if(!L){UI.modal=null;return "";}const R=L.run;
  const head=`<h2>Loy Krathong Riverside Brawl</h2><p class="meta">Three fighters, three bouts each in a row. HP barely recovers between bouts; lose and the next fighter steps in · The last bout is Boss Golden Helmet · 3 endings by score, replay as often as you like <button class="btn sm ghost" data-act="loyrules">Rules</button></p>${!R?loyCardRow():""}`;
  const ladder=(cur)=>`<div class="gl">${LOY_LADDER.map((k,i)=>{const lg=R&&R.log[i];const st=lg?(lg.res==="W"?"ok":lg.res==="D"?"dr":"ng"):R&&i===cur?"now":"";
    return `<div class="glr ${st}"><canvas width="40" height="40" data-qsprite="${QK[k].sprite}"></canvas><span><b>${i+1}. ${esc(QK[k].name)}</b><small>${lg?lg.txt:R&&(R.done||i<cur)?"Skipped (previous fighter lost)":i===8?"Boss · 3 rounds":"2 rounds"}</small></span><i>${lg?(lg.res==="W"?"+"+lg.pts:lg.res==="D"?"+"+lg.pts:"✕"):""}</i></div>`;}).join("")}</div>`;
  if(!R){const pool=gauntPool(),P=L.pick||[];const need=Math.min(3,pool.length);
    return head+`<p><b>Choose your fighter order</b> <small class="meta">(${P.length}/${need}) tap fighters in the order they go in</small></p><div class="gpick">${pool.map(f=>{const i=P.indexOf(f.id);
      return `<button class="gpk ${i>=0?"on":""}" data-act="gpick" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>${isLoyGuest(f)?"Guest · ":""}Lv.${f.lvl}</small></span>${i>=0?`<i>${i+1}</i>`:""}</button>`;}).join("")}</div>
      ${pool.length<3?`<p class="meta">Your camp has fewer than three fighters, so some will go again (full HP each new turn)</p>`:""}
      <div class="center endbtns"><button class="btn primary" data-act="gstart" ${P.length<need?"disabled":""}>Start</button><button class="btn" data-act="closeModal">Later</button></div>${ladder(-1)}`;}
  if(R.done){const tr=loyTier(R.score,R.boss);return head+`<div class="gres2"><p class="meta">Total score</p><p class="gsc num">${R.score}</p>${tr?`<span class="pill gold">Reward tier: ${tr.n}</span>`:`<span class="pill">No reward tier yet (Bronze ${LOY_TIERS[2][2]})</span>`}
    ${(R.got||[]).length?`<ul class="glist">${R.got.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}${loyCardRow(1)}<p class="meta">Best ${L.best} · Gold ${LOY_TIERS[0][2]}+ and Big Boss Golden Helmet must fall</p></div>
    <div class="center endbtns">${R.newEnd?`<button class="btn gold" data-act="loyend" data-v="${R.newEnd}">Watch the ending (new!)</button>`:loyCanFloat(L)&&L.wish?`<button class="btn gold" data-act="loyfloat">🪷 Float a krathong</button>`:""}<button class="btn primary" data-act="gretry">Challenge again</button><button class="btn" data-act="closeModal">Back to camp</button></div>${ladder(-1)}`;}
  const f=G.F[R.order[R.slot]];
  return head+`<div class="gnow"><p class="meta">Score <b class="goldt num">${R.score}</b> · Fighter ${R.slot+1}/3 · Bout ${R.k+1}/9</p>
    <div class="gcur">${faceImg(f)}<span><b>${esc(f.name)}</b><small>HP ${Math.round(R.hp)} · Stamina ${Math.round(R.sta)}</small><div class="meter"><i style="--v:${clamp(R.hp,0,100)}%;--bc:${R.hp>50?"var(--green)":R.hp>25?"var(--warn)":"var(--red)"}"></i></div></span></div></div>
    <div class="center endbtns"><button class="btn primary" data-act="gfight">Fight bout ${R.k+1}</button><button class="btn" data-act="gquit">End the brawl (keep your score)</button></div>${ladder(R.k)}`;}
/* v1.89.24: short lines between bouts — each helmet's first taunt, the hand-over when the next girl steps in, and the boss's own entrance */
const LOY_TAUNT={gang1:"Girls in pha sin come to fight? Haha, you'll slip and fall on your own!",gang2:"This jacket costs more than Auntie Taew's whole stall. Don't get blood on it.",
 gang3:"The first two were just grunts. I'm the lieutenant — the Black-Red Helmet never backs down.",gang4:"I polish this silver helmet every morning. Not one dent from a punch. Tonight won't change that.",
 gang6:"To reach the boss, you go through his right hand first. Nobody's ever made it past me."};
const LOY_BOSS_IN=[{n:"nar",t:"His men part the way. Big Boss Golden Helmet steps off a boat, tosses his fur-trimmed coat to a lackey — every one of his gold rings still on."},
 {n:"npc",who:"Boss Gold Cap",t:"I don't count how many of my men lost! Tonight I collect the stall fees with my own hands!"}];
const LOY_BOSS_REPLY={kati:["angry","Grandpa said Muay Thai is for protecting those who can't fight. Tonight I'll protect this market!"],mali:["happy","With that many rings, those punches must hurt… but Mali won't get hit~"],
 rin:["angry","Your punches are strong, but your feet are slower than any of your men. I've done the math."],ploy:["angry","…Too much talking. I don't like it. Get up here."],fah:["happy","Finally! Fah's been waiting all night to punch that gold helmet!"]};
const LOY_OUT={kati:["Sorry… I can't go on. Please take over!","Three fights done! It's all yours now!"],mali:["Ow… Mali's passing it on. Don't lose, okay~?","Mali did her part~ Your turn!"],
 rin:["Result below expectation. Fix the numbers for me.","Three fights, as planned. Handing over."],ploy:["…Slipped. Your turn.","Done. The rest is yours."],fah:["Dammit! Fah wasn't done yet… go punch them for Fah!","Three fights, easy! Who's next? High five!"]};
const LOY_IN={kati:"Tagging in! I've got it from here!",mali:"High five~ Mali's here!",rin:"Understood. Starting from the numbers left.",ploy:"Rest. I'll take it from here.",fah:"Fah's turn! Move, move!"};
const LOY_IN_GUEST={ploy:"I'm not from this camp … but tonight I fight for you.",fah:"Guest coming through! Fah fights for free tonight!"};
function loyBanter(R,f){const S=[],kind=LOY_LADDER[R.k];R.seenK=R.seenK||{};
  if(R.slot>0&&R.j===0){const pid=R.order[R.slot-1],p=G.F[pid];if(p&&pid!==f.id){const prev=R.log[R.k-1],lost=!prev||prev.res==="L";
    S.push(LOY_OUT[pid]?{n:pid,f:lost?"sad":"happy",l:"thai",t:LOY_OUT[pid][lost?0:1]}:{n:"nar",t:`${p.name} walks off and tags the next one in`});
    const gin=isLoyGuest(f)&&LOY_IN_GUEST[f.id];S.push(LOY_IN[f.id]?{n:f.id,f:"angry",l:"thai",t:gin||LOY_IN[f.id]}:{n:"nar",t:`${f.name} steps up in her place`});}}
  if(!R.seenK[kind]){R.seenK[kind]=1;
    if(kind==="gang5"){S.push(...LOY_BOSS_IN);const r=LOY_BOSS_REPLY[f.id];S.push(r?{n:f.id,f:r[0],l:"thai",t:r[1]}:{n:"nar",t:`${f.name} doesn't answer, just raises her guard`});}
    else if(LOY_TAUNT[kind])S.push({n:"npc",who:QK[kind].name,t:LOY_TAUNT[kind]});}
  return S;}
/* v1.89.24: the event's closing night — float krathongs with the five girls and make a wish (flavour only; nothing changes in the main game) */
const LOY_WISH=[
 {k:"safe",t:"May everyone stay safe and unhurt all year",lines:[["kati","happy","I wish for the same thing… that everyone who goes on a trip makes it home every time."],["ploy","happy","…Good. The best wish a fighter can make."]]},
 {k:"champ",t:"May Sirichai camp win a championship",lines:[["fah","happy","Wish for that and we'll have to train even harder! Fah's in!"],["rin","flustered","The probability isn't high enough yet … but I'll help raise the numbers myself."]]},
 {k:"together",t:"May we all float krathongs together again next year",lines:[["mali","happy","Promise~? Next year we come back, all five of us, just like this."],["ploy","flustered","…I'll be here."]]},
 {k:"heart",t:"A wish of the heart (made in secret)",heart:1}];
const LOY_WISH_HEART={kati:"…What did you wish for, Manager? Your face is all red … You don't have to tell me.",mali:"What did you wish for~? Mali can guess, but she won't say.",
 rin:"Wishes have no statistical effect … but if it's the same as mine, that's fine.",ploy:"…I wished for the same thing. Don't ask what.",fah:"Hey! Why are you smiling like that?! You wished for something about Fah, didn't you!"};
/* v1.89.24: the wish is answered — a letter from Phra Mae Khongkha with one real blessing, once per year */
const KONGKA={safe:{n:"Blessing of Cool Waters",d:"Fatigue −20 for every fighter in camp",fx:(G,m)=>roster(G).forEach(f=>f.fatigue=clamp((f.fatigue||0)-20,0,100))},
 champ:{n:"Blessing of Victory",d:"Morale +10 for every fighter in camp",fx:(G,m)=>roster(G).forEach(f=>f.morale=clamp((f.morale||0)+10,0,100))},
 together:{n:"Blessing of Plenty",d:"฿10,000 for the camp",fx:(G,m)=>{G.cash+=10000;}},
 heart:{n:"Blessing of the Heart",d:"Bond +3 with the one who turned to look",fx:(G,m)=>{if(m.hid&&G.F[m.hid])add(G,m.hid,"bond",10); /* add() scales by BOND_MUL (.3) → about +3 */}}};
const kongkaReady=G=>{const L=loyOf(G);return !!L&&L.kongkaS!==(G.season||1);};
const loyWishIds=()=>["kati","mali","rin","ploy","fah"].filter(id=>G.F[id]);
function loyWishOpen(done){const L=loyOf(G);if(!L){done&&done();return;}UI.lwDone=done||null;UI.lwSkip=false;UI.lwT0=performance.now();UI.modal={type:"loywish"};AU.startMusic&&AU.startMusic("date");render();}
function loyWishHTML(){const ids=loyWishIds(),T=LW_TL(ids.length),now=UI.lwSkip?" now":"",L=loyOf(G),prev=L&&L.wish&&LOY_WISH.find(w=>w.k===L.wish);
  if(UI.modal.ph==="float")return `<h2>Floating Krathongs</h2><div class="cfxwrap ctwrap" data-act="lwfloatdone" role="button" aria-label="Continue"><canvas class="campcv" width="640" height="360" data-loywish="${ids.join(",")}"></canvas></div><p class="meta center">The manager's krathong drifts slowly out onto the river, just as a big round of fireworks goes up.</p>`;
  return `<h2>Floating Krathongs</h2><div class="cfxwrap ctwrap" data-act="lwskip" role="button" aria-label="Skip scene"><canvas class="campcv" width="640" height="360" data-loywish="${ids.join(",")}"></canvas></div>
   <p class="meta center lwq wkgo${now}" style="${"--d:"+T.end+"ms"}">Five krathongs float out onto the river. Now it's the manager's turn to make a wish.${prev?` · Last time you wished: "${esc(prev.t)}"`:""}</p>
   <div class="lwopts">${LOY_WISH.map(w=>`<button class="btn wkgo${now}" style="${"--d:"+T.end+"ms"}" data-act="loywish" data-v="${w.k}">${esc(w.t)}</button>`).join("")}</div>

   <div class="mfoot"><button class="btn wkgo${now}" style="${"--d:"+T.end+"ms"}" data-act="lwclose">Later</button></div>`;}
function loyWishPick(k){const W=LOY_WISH.find(w=>w.k===k),L=loyOf(G);if(!W||!L)return;L.wish=k;L.wishN=(L.wishN||0)+1;L.floatTok=0;const bless=kongkaReady(G);
  UI.modal={type:"loywish",ph:"float"};UI.lwSkip=true;UI.lwF0=performance.now();AU.sfx&&AU.sfx("level");render();
  UI.lwGo=()=>{UI.lwGo=null;UI.lwF0=0;UI.modal=null;loyWishScene(W,L,bless,k);};setTimeout(()=>{if(UI.lwGo)UI.lwGo();},3800);}
function loyWishScene(W,L,bless,k){
  const S=[{n:"nar",bg:"loy_night",t:`You close your eyes, press your palms together and wish: "${W.t}"`}];let hid=null;
  if(W.heart){const ids=loyWishIds();const top=(G.romance&&ids.includes(G.romance)?G.romance:null)||ids.slice().sort((a,b)=>((G.F[b].bond||0)+(G.F[b].bondX||0))-((G.F[a].bond||0)+(G.F[a].bondX||0)))[0];
    hid=top;S[0].t="You close your eyes, press your palms together and make a silent wish. All five turn to look at you at once.";S.push({n:top,f:"flustered",l:"thai",t:LOY_WISH_HEART[top]});}
  else for(const [id,f,t] of W.lines)if(G.F[id])S.push({n:id,f,l:"thai",t});
  S.push({n:"nar",t:"Another round of fireworks goes up. The five krathongs float side by side until they vanish round the bend."});
  if(bless){const B=KONGKA[k];L.kongkaS=G.season||1;addMail(G,{kind:"event",ev:"kongka",wish:k,hid,from:"Phra Mae Khongkha",title:"A Letter Carried by the River",
      body:`A neatly folded banana-leaf letter drifted up to the camp pier before dawn, smelling faintly of jasmine · "Your krathong has reached me, carrying the wish: "${W.t}" — a pure heart is always blessed. Take this blessing." · ${B.n}: ${B.d}${k==="heart"&&hid&&G.F[hid]?` (${G.F[hid].name})`:""}`});}
  save();const done=UI.lwDone;UI.lwDone=null;playScene(S,()=>{AU.startMusic("hub");if(done)done();else render();},{bg:"river",look:"thai"});}
function gauntNextSlot(R){R.slot++;R.j=0;R.k=R.slot*3;R.hp=100;R.sta=100;if(R.slot>=3||R.k>=9)gauntFinish(R);}
function gauntFinish(R){const L=loyOf(G);R.done=true;L.runs=(L.runs||0)+1;L.best=Math.max(L.best||0,R.score);if(R.boss)L.boss=1;R.got=[];
  const tr=loyTier(R.score,R.boss);const order=["bronze","silver","gold"];
  if(tr)L.floatTok=1; /* v1.90.3: each run that reaches bronze+ earns one krathong float — no free replay button */
  if(tr){for(const k of order.slice(0,order.indexOf(tr.k)+1))if(!L.tiers[k]){L.tiers[k]=1;R.newEnd=k;L.endCast=L.endCast||{};L.endCast[k]=[...R.order];L.endBoss=L.endBoss||{};L.endBoss[k]=R.boss?1:0;R.got.push(...loyReward(k,R.order));}const nC={bronze:1,silver:2,gold:3}[tr.k]||1;for(let i=0;i<nC;i++){const c=loyCardDrop(G,R.order);if(c)R.got.push(c);else break;}}
  for(let i=0;i<9;i++)delete G.F["q_evloy_"+i];save();}
function loyReward(k,R0){const out=[];
  if(k==="bronze"){out.push("Auntie Taew treats the whole team to khanom krok (event reward)");if(typeof PETS!=="undefined"&&PETS.otter&&typeof adoptPet==="function"&&!hasPet(G,"otter")){adoptPet(G,"otter",null,(o=>G.F[o]&&G.F[o].camp==="player"?o:"kati")(loyLeadOf(R0)));{const L=loyOf(G);if(L)L.petPend=G.pets.length-1;}out.push("A baby otter followed you back to camp! (name it after the ending)");}}
  if(k==="silver"){out.push("Thai dress unlocked on character profiles");}
  if(k==="gold"){out.push("\"Floating Market Champ\" name tag on the event page");if(typeof loyGold==="function"){const c=loyGold(G);if(c)out.push(c);}}
  return out;}
/* v1.89.27: the first bout a girl wins on the river ring, Auntie Taew sends her Thai dress by letter — a wearable pixel outfit for the main game (looks only) */
const LOY_DRESS_NOTE={kati:"Kati's red set. Auntie double-stitched the pha sin seams — this time it won't tear, however you fight.",mali:"Mali's blue set. Auntie saw you mending your own hem between rounds, so she sewed in an extra lining.",
 rin:"Rin's green set. Auntie re-measured it exactly to your notes — your stride is now twelve centimetres wider.",ploy:"Ploy's purple set. Auntie meant to make it for you last year and only now got to give it. Keep it for days you don't have to pose for anyone, dear.",
 fah:"Fah's black-and-gold set. Auntie added gold thread — Fah said she wants the crowd to scream when she throws an elbow."};
function loyDressMail(G,f){const L=loyOf(G);if(!L||!f||!LOY_DRESS_NOTE[f.id])return;L.dress=L.dress||{};L.dressMail=L.dressMail||{};if(L.dress[f.id]||L.dressMail[f.id])return;L.dressMail[f.id]=1;
  addMail(G,{kind:"event",ev:"dress",fid:f.id,from:"Auntie Taew, som tam stall by the temple",title:`Thai Dress for ${f.name}`,body:`${LOY_DRESS_NOTE[f.id]} · Wear it as her pixel outfit at camp, in training and in the ring. Pick it in the wardrobe of ${f.name}`});}
function gauntAfter(){const L=loyOf(G),R=L&&L.run,F=LASTF;if(!R||!F){UI.modal={type:"gaunt"};render();return;}
  const r=F.result,res=r.win==="D"?"D":r.win==="A"?"W":"L",rds=R.k===8?3:2;let pts=0,txt="";
  if(res==="W"){pts=100+(/KO|น็อก/.test(r.type||"")?60:0)+Math.max(0,rds-F.round)*30+Math.round(Math.max(0,F.A.hp)*.6);txt=/KO|น็อก/.test(r.type||"")?`Won by KO, round ${F.round}`:"Decision win";if(R.k===8)R.boss=1;}
  else if(res==="D"){pts=30;txt="Draw";}else txt=/KO|น็อก/.test(r.type||"")?`Lost by KO, round ${F.round}`:"Lost on points";
  R.log[R.k]={res,pts,txt};R.score+=pts;if(res==="W")loyDressMail(G,G.F[R.order[R.slot]]);
  if(res==="L")gauntNextSlot(R);
  else{R.hp=Math.min(100,Math.max(0,F.A.hp)+20); /* v1.90.4: +20 between bouts (was +15) now that HP comes back slower between rounds */R.sta=Math.min(100,Math.max(0,F.A.sta)+20);R.j++;R.k++;if(R.j>=3)gauntNextSlot(R);else if(R.k>=9)gauntFinish(R);}
  save();UI.modal={type:"gaunt"};render();}
Object.assign(ACT,{
  goldrematch:()=>{if(!goldRematchReady(G))return;const f=roster(G).find(f=>!f.injury);if(!f){toast("All fighters are injured");return;}G.gangRematchAt=campWeekIndex(G)+4;save();
    playScene([{n:"nar",bg:"gang_hq",t:"The warehouse behind the morning market, dimly lit. Red-helmet goons sit around a table with a map. The moment Sirichai camp walks in, they all jump to their feet."},{n:"npc",who:"Boss Gold Cap",t:"You dare come to my turf?! Clear the back of the warehouse — today I settle the score myself!"}],()=>startQuest({q:"gang",qk:"gang5",rematch:true},f.id,()=>{}),{bg:"gang_hq",look:"fight"});},
  redeem:()=>{const el=document.getElementById("redeemcode");redeemCode(el&&el.value);if(el)el.value="";render();},
  evloy:()=>evStartLoy(),
  gpick:d=>{const L=loyOf(G);if(!L)return;L.pick=L.pick||[];const i=L.pick.indexOf(d.v);if(i>=0)L.pick.splice(i,1);else if(L.pick.length<Math.min(3,gauntPool().length))L.pick.push(d.v);render();},
  gstart:()=>{const L=loyOf(G);if(!L)return;const P=L.pick||[];if(!P.length)return;const order=[0,1,2].map(i=>P[i%P.length]);
    L.run={order,slot:0,j:0,k:0,hp:100,sta:100,score:0,log:[],boss:0};save();render();},
  gfight:()=>{const L=loyOf(G),R=L&&L.run;if(!R||R.done)return;const f=G.F[R.order[R.slot]];const qid=evGang(G,R.k,loyBoost(f,1));
    const bk={id:"bev"+R.k,a:f.id,b:qid,week:G.week,tier:"evloy",rounds:R.k===8?3:2,ev:1,carry:{hp:R.hp,sta:R.sta},bg:"bg_loy_ring.webp"};
    UI.modal=null;const go=()=>openFight2(bk,gauntAfter),S=loyBanter(R,f);save();if(S.length)playScene(S,go,{bg:"loy_night",look:"thai"});else go();},
  gquit:()=>{const L=loyOf(G),R=L&&L.run;if(!R||R.done)return;gauntFinish(R);render();},
  loydress1:d=>{const m=(G.mail||[]).find(x=>x.id===d.v),L=loyOf(G);if(!m||!L)return;L.dress=L.dress||{};L.dress[m.fid]=1;m.done=true;AU.sfx&&AU.sfx("level");toast(`Received Loy Krathong Thai dress: ${G.F[m.fid].name}`);save();render();},
  loydresswear:d=>{const f=G.F[d.v];if(!f||f.camp!=="player")return;f.outfit="loy";AU.sfx&&AU.sfx("ui");save();render();},
  loyrulesok:()=>{const L=loyOf(G);if(L)L.rulesSeen=1;save();UI.modal={type:"gaunt"};render();},
  loyrules:()=>{UI.modal={type:"loyrules"};render();},
  gretry:()=>{const L=loyOf(G);if(!L)return;L.run=null;L.pick=[];render();},
});

/* ===== v1.81: Loy Krathong round 2 — Thai-dress scenes, SR cards, the krathong thief, the otter, Thai dress off-stage ===== */
const LOY_CARDS=["lk_kati","lk_mali","lk_rin","lk_ploy","lk_fah"];
(()=>{
const LOY_HINT="Loy Krathong event · from the Riverside Brawl",LG_HINT="Loy Krathong gacha · open during the festival every year";
const T=(n,f,t)=>({n,f,l:"thai",t}),N=t=>({n:"nar",t}),P=(who,t)=>({n:"npc",who,t});
Object.assign(CARDS,{
 lk_kati:{c:"kati",r:"SR",ev:1,t:"Lost at Loy Krathong",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("Fireworks crack between luk thung songs from the ramwong stage. A little boy stands crying by a meatball stall, clutching a half-crumbled bread krathong."),
  T("kati","sad","Manager, that boy's been standing there for ten minutes. No one's even asked him."),
  N("Before you can answer, Kati is already weaving through the crowd to crouch in front of the boy, the hem of her pha sin dragging on the ground."),
  T("kati","happy","Don't cry. I'm Kati, and that guy over there is the Manager. He's really nice. We'll help you find your mom."),
  P("Little Boy","Mom told me to wait here… but someone stepped on my krathong. Mom's gonna be mad."),
  {choice:[{t:"\"I'll buy you a new krathong.\"",fx:G=>{G.cash-=40;add(G,"kati","bond",2);},then:[N("You buy a banana-leaf krathong from the next stall. The boy stops crying instantly, like someone hit a switch."),T("kati","flustered","…You know, Manager, Grandpa bought me a krathong just like that once, when I got lost at a temple fair.")]},
   {t:"\"Ride on Kati's shoulders so you can see your mom.\"",fx:G=>add(G,"kati","bond",3),then:[N("Kati hoists him onto her shoulders without a second thought. Her pha sin has to hitch up a little, but she doesn't care."),T("kati","happy","High enough? Look for your mom! Your eyes might be sharper than a boxer's!")]}]},
  P("Little Boy","Wait… you're the one who punched the helmet gang on the river ring, right?! So cool! …Oh, there's Mom! She's by the khanom krok boat!"),
  N("The boy's mother runs over, thanks them again and again, then presses two bags of khanom khrok into Kati's hands."),
  P("Little Boy","Kati… is that guy your boyfriend?"),
  T("kati","flustered","Huh!? No! He's the manager! …Not yet— no… No! Go with your mom already!"),
  N("The boy waves goodbye, leaving a red-faced Kati in the middle of the fair beside you, the khanom khrok still warm in her hands."),
  T("kati","flustered","…Let's take one bag each. And… what I said just now, don't think about it. I only got one word wrong.")]},
 lk_mali:{c:"mali",r:"SR",ev:1,t:"Pageant Stand-In",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("The call for Nang Noppamas contestants rings out for the third time. Number seven isn't coming; she suddenly fell ill."),
  N("Auntie Taew, sitting on the judging panel, turns to Mali in her gold Thai dress and smiles the smile everyone at the market knows there is no escaping."),
  P("Auntie Taew","Mali! Yes, you. You're already dressed, hair's already up. Get on stage, dear!"),
  T("mali","flustered","Huh!? All I can do is sew, Auntie! I can't do a catwalk! Manager, help Mali!"),
  {choice:[{t:"\"Go on. That dress is the prettiest at the fair.\"",fx:G=>add(G,"mali","bond",3),then:[T("mali","flustered","…When you say that, how can Mali refuse? Fine, she'll go up!")]},
   {t:"\"If you don't want to, I'll tell Auntie for you.\"",fx:G=>add(G,"mali","bond",2),then:[T("mali","happy","…It's okay. Just hearing that makes Mali brave enough. Fine, she'll go~")]}]},
  N("On stage Mali walks half a beat off the long drums the whole way, but smiles so wide the audience smiles along."),
  N("Then contestant number three's sash snaps in the middle of the stage. She freezes, pale."),
  T("mali","happy","Don't move~ Just a second~"),
  N("Mali pulls the needle from her hair and sews the sash back on in thirty seconds. The crowd claps louder than for the results."),
  P("MC","This year's Judges' Favorite award goes to… number seven, Mali from Sirichai Gym!"),
  N("Backstage, Mali hugs her bouquet tight and sits down beside you on the pier steps."),
  T("mali","flustered","…Manager, on stage I didn't look at a single judge. I was only looking at one person the whole time."),
  T("mali","flustered","Don't ask who! …You can ask next year, if Mali gets on stage again.")]},
 lk_rin:{c:"rin",r:"SR",ev:1,t:"Destined Match by the River",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("A fortune teller by the pier beckons Rin over. Her sign says: \"Palm reading, so accurate it's spooky, thirty baht.\""),
  T("rin","happy","I'll pay thirty baht to test its accuracy. Manager, please take notes. Check off whatever's right."),
  P("Pier Fortune Teller","You overthink, stay up late, love numbers, and rarely tell anyone how you feel."),
  T("rin","flustered","…Three out of four. Could be reading body language. Doesn't count."),
  P("Pier Fortune Teller","And… your palm says your destined match is very close. Close enough to be standing beside you right now."),
  N("Rin turns slowly to look at you. Her glasses reflect the candlelight, hiding her eyes."),
  T("rin","happy","The odds of a prediction like that being right depend on how many people are standing nearby. Which right now is… one."),
  {choice:[{t:"\"Then it's a hundred percent accurate.\"",fx:G=>add(G,"rin","bond",3),then:[T("rin","flustered","…A sample of one. No conclusions can be drawn! …But I won't delete this data.")]},
   {t:"\"I'll step aside so the data stays neutral.\"",fx:G=>add(G,"rin","bond",1),then:[T("rin","pout","…Don't move. The control variable stays where it is.")]}]},
  T("rin","flustered","…Not enough data. We need more samples. Will you come get a reading with me again next year? To retest."),
  N("Rin folds the fortune neatly into her pocket, though she normally throws every receipt away immediately."),
  T("rin","happy","Also, you marked one wrong, Manager. The last one should be a check, not a question mark.")]},
 lk_ploy:{c:"ploy",r:"SR",ev:1,t:"Ditching the Photo Shoot",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("Someone in a purple Thai dress dashes behind you at the pier. Three photographers run past the other way."),
  T("ploy","flustered","Shh! Stand still like that. The sponsor's had me holding a krathong and smiling for two hours."),
  T("ploy","happy","Smiling for two hours straight hurts the cheeks more than getting kicked, you know."),
  N("Ploy stays pressed against your back until the photographers vanish into the crowd, then finally steps out."),
  T("ploy","sad","I've held a krathong for photos for ten years… and never once floated one myself. After the shoot they take it back."),
  {choice:[{t:"Hand her a krathong from Auntie Taew's stall",fx:G=>{G.cash-=40;add(G,"ploy","bond",3);},then:[N("You hand her a banana-leaf krathong. Ploy takes it with both hands like a trophy.")]},
   {t:"\"Let's go fold one ourselves at Auntie Taew's stall.\"",fx:G=>add(G,"ploy","bond",3),then:[N("Ploy folds a banana-leaf krathong for the first time in her life. The petals lean to one side, but she won't let anyone fix it."),T("ploy","happy","Crooked or not, I made this one.")]}]},
  N("Ploy lights the candle herself, hands shaking a little, then crouches and sets the krathong on the water carefully. Half the hem of her expensive Thai dress gets soaked."),
  N("She keeps her palms pressed together for a long time, until the krathong is more than ten meters away."),
  T("ploy","flustered","…Don't tell anyone I wished for that long. And don't ask what I wished for."),
  T("ploy","happy","If the wish comes true, you'll know next year. …Go on now, before the photographers circle back.")]},
 lk_fah:{c:"fah",r:"SR",ev:1,t:"Lantern Showdown",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("Fah and Mali each light a sky lantern on the riverside lawn. Whoever's flies higher gets to stand next to the manager for the fireworks."),
  T("fah","angry","Fah's lantern is bigger, the wick's thicker! Easy win! Give up now while you can, Mali!"),
  T("mali","happy","Mali wrote a wish on hers~ Lanterns with wishes always fly higher, Auntie Taew said."),
  T("fah","pout","Auntie Taew just made that up! …Manager, pen. Fah's writing one too."),
  {choice:[{t:"Hand her the pen without looking",fx:G=>add(G,"fah","bond",3),then:[N("Fah turns her back and writes for a long time, crosses it out twice, then rewrites it very small.")]},
   {t:"Sneak a peek at what she writes",fx:G=>add(G,"fah","bond",1),then:[T("fah","angry","Don't look!! …It's not about you! It's about boxing! Pure boxing!")]}]},
  N("Fah's lantern shoots up fast… and snags on the first rain tree, flickering on the branch like a star landed in the wrong place."),
  N("Mali's lantern drifts past slowly and gracefully, rising until it's a tiny dot among the real stars."),
  T("fah","flustered","…Doesn't count! The tree cheated! It's definitely Mali's camp's tree!"),
  T("fah","flustered","…Fine. Fah'll take the other side. You've got two sides, right? Either side's within the rules."),
  N("The first firework bursts in the sky. Someone's standing on each side of you, and neither moves until the last one fades."),
  T("fah","happy","…Rematch next year. Fah'll pick a spot with no trees, and you have to come watch again. No bailing!")]},
 // ===== ตู้กาชาลอยกระทง (lg:1) =====
 lg_kati_n:{c:"kati",r:"N",lg:1,t:"The Manager's Banana-Leaf Krathong",hint:LG_HINT,bg:"camp",need:()=>false,steps:[
  N("The afternoon of Loy Krathong. Kati sits folding banana-leaf krathongs outside the camp, leaves piled knee-high."),
  T("kati","happy","Manager, come fold with me! Fold the petals like this, fold in half, pin it. Super easy."),
  N("Thirty minutes later Kati has seven krathongs, all equally pretty. You have one, and it looks like a motorcycle helmet."),
  T("kati","flustered","…This one's cool! Totally one of a kind! Can I float this one? I'll trade you all seven of mine.")]},
 lg_kati_r:{c:"kati",r:"R",lg:1,t:"Scalded Tongue",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("The khanom khrok boat fills the pier with its smell. Kati buys three trays despite saying she's watching her weight."),
  T("kati","happy","Full moon's an exception. Kru Daeng isn't here, no one's watching."),
  N("Kati bites into the first one while it's still scorching, then freezes for three full seconds."),
  T("kati","sad","…It's hot. I burned my tongue. Manager, I can't talk right anymore."),
  {choice:[{t:"Blow on a khanom khrok to cool it before handing it over",fx:G=>add(G,"kati","bond",2),then:[T("kati","flustered","…Thank you. Cooler than the dessert… I mean the person blowing! Not the dessert!")]},
   {t:"\"Kru Daeng's watching. He's right behind you.\"",fx:G=>add(G,"kati","bond",1),then:[N("Kati whips around to look. No one's there."),T("kati","pout","You're teasing me, Manager! No sharing this tray!")]}]}]},
 lg_kati_sr:{c:"kati",r:"SR",lg:1,t:"Kati's Wish",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("The pier goes quiet after midnight. Only the candlelight from krathongs stuck along the bank remains."),
  T("kati","happy","Every year I wish for the camp to survive. Same wish for seven years. Grandpa said if you keep asking, the gods remember."),
  T("kati","sad","The year Grandpa died, I didn't come. I sat in the camp alone all night, scared that if I left, the camp would vanish too."),
  {choice:[{t:"\"The camp isn't going anywhere this year.\"",fx:G=>add(G,"kati","bond",3),then:[T("kati","flustered","…Yes. Because you're here.")]},
   {t:"Listen quietly",fx:G=>add(G,"kati","bond",2),then:[N("Kati leans lightly against your shoulder, as if by accident, and doesn't move away.")]}]},
  T("kati","happy","So this year I wished for something new. First time in seven years."),
  T("kati","flustered","…I won't say what I wished for. But you're in it. That's enough.")]},
 lg_mali_n:{c:"mali",r:"N",lg:1,t:"A Bread Krathong for the Fish",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("Mali holds a bread krathong the size of a dinner plate, decorated with whole real marigolds."),
  T("mali","happy","It's a bread krathong. It won't pollute the water, and the fish can eat it. Mali baked it at five this morning~"),
  N("The krathong drifts less than two meters before a dozen catfish swarm it and it sinks, candle and all."),
  T("mali","flustered","…Mali wasn't even done wishing! The fish were hungrier than Mali's wish! Manager, why are you laughing!")]},
 lg_mali_r:{c:"mali",r:"R",lg:1,t:"Measured for a Suit",hint:LG_HINT,bg:"camp",need:()=>false,steps:[
  N("Mali has been mending everyone's sabai since morning. Her pincushion is packed with needles."),
  T("mali","happy","Manager, stand still. Mali needs your measurements. Next year she'll make you a Thai outfit too, to match ours."),
  N("The tape measure wraps around your shoulders. Mali jots numbers in a little notebook, then freezes at the chest measurement."),
  T("mali","flustered","…Mali's writing this number on a special page. Don't ask to see the notebook! Not any of it!"),
  {choice:[{t:"\"Can you make it the same color as Mali's?\"",fx:G=>add(G,"mali","bond",3),then:[T("mali","flustered","Matching blue!? …Yes, absolutely! Mali will finish it before New Year!")]},
   {t:"\"Any color. Mali's choice.\"",fx:G=>add(G,"mali","bond",1),then:[T("mali","happy","Then Mali picks the color you look most handsome in~ …which is every color.")]}]}]},
 lg_mali_sr:{c:"mali",r:"SR",lg:1,t:"Riverside Ramwong",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("The ramwong stage by the pier plays old ramwong songs. A circle of people in Thai dress turns slowly around the lanterns."),
  T("mali","happy","Manager! Let's dance the ramwong! You don't need to know how. Follow Mali and turn your wrists like this~"),
  {choice:[{t:"Join the circle",fx:G=>add(G,"mali","bond",3),then:[N("You're off the beat the whole song, but Mali follows your every wrong step, until you're the only pair in the circle dancing in sync.")]},
   {t:"\"I'll watch from the side first.\"",fx:G=>add(G,"mali","bond",1),then:[N("Mali dances around the circle alone twice. Every time she passes you, she holds out her hand without a word."),N("On the third pass, you take her hand.")]}]},
  T("mali","flustered","…Mom once said people who dance the ramwong together on the full moon will dance together again next year."),
  T("mali","happy","Mom might have made it up. But Mali believes everything Mom says~")]},
 lg_rin_n:{c:"rin",r:"N",lg:1,t:"Ping River Krathong Stats",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("Rin stands on the pier with a tally counter, clicking every time a krathong floats past."),
  T("rin","happy","1,284 this hour. 3% are foam, down 9% from last year. I'll send this data to the municipality."),
  T("rin","flustered","…You don't need to make that face, Manager. I can float krathongs too. Just after I finish counting."),
  N("At one a.m. Rin floats her own little banana-leaf krathong as number 4,071, and clicks the counter for it too.")]},
 lg_rin_r:{c:"rin",r:"R",lg:1,t:"Selfie Fail",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("Mali hands Rin her phone and tells her to take a photo with the manager, \"a Thai-dress souvenir.\""),
  T("rin","flustered","I've never taken a selfie. Front cameras distort facial proportions by about 30%. Unreliable."),
  N("The first shot is all chin, the second all sky, the third half Rin's finger."),
  {choice:[{t:"Take the phone and shoot it yourself",fx:G=>add(G,"rin","bond",3),then:[N("The fourth one comes out well. Rin stands as straight as an ID photo, but her ears are visibly red."),T("rin","flustered","…Send me the original file. Full resolution. For record-keeping.")]},
   {t:"\"The third one's cute.\"",fx:G=>add(G,"rin","bond",2),then:[T("rin","pout","That's my finger, not my face. …If you like it, you can keep it. I won't stop you.")]}]}]},
 lg_rin_sr:{c:"rin",r:"SR",lg:1,t:"The Hundredth Lantern",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("Rin holds the lantern perfectly still, waiting for the air inside to heat up, lips moving as she counts softly."),
  T("rin","happy","I've calculated it. We need to wait 47 seconds for enough lift. Release early and it falls."),
  T("rin","sad","…As a kid I let go too early every year. Never got a single one to fly. Dad said it was because I was impatient."),
  {choice:[{t:"Hold the other side and count together",fx:G=>add(G,"rin","bond",3),then:[N("You and Rin count together up to forty-seven and let go at the same moment.")]},
   {t:"\"No need to rush today. I can wait.\"",fx:G=>add(G,"rin","bond",2),then:[N("Rin keeps counting calmly and lets go at exactly second forty-seven.")]}]},
  N("The lantern rises straight up without the slightest tilt, joining hundreds of others above the Ping River."),
  T("rin","flustered","…It's flying. My first one ever."),
  T("rin","happy","New hypothesis: it wasn't that I was impatient. It's that no one ever counted with me. This needs retesting every year.")]},
 lg_ploy_n:{c:"ploy",r:"N",lg:1,t:"Thai-Dress Billboard",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("A three-meter sports-drink billboard stands at the fair entrance: Ploy in Thai dress, holding a krathong, smiling wide."),
  N("The real one stands right under it, in a cap and a face mask."),
  T("ploy","flustered","Don't stare at the sign so long… I was so sleepy that day. That smile took forty retakes."),
  T("ploy","happy","But if you want to take a photo with the sign, I won't mind. That's the best smile of my life.")]},
 lg_ploy_r:{c:"ploy",r:"R",lg:1,t:"One Krathong, Ten Years Ago",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("Ploy sits at the end of the pier, feet dangling, watching the krathongs drift past one by one."),
  T("ploy","sad","My first year at Golden Tiger I was twelve. Everyone went home to float krathongs with their families. I was the only one left."),
  T("ploy","sad","The boss gave me fifty baht for a krathong. I bought one and never floated it. Just held it until the candle burned out."),
  {choice:[{t:"\"You're not alone this year.\"",fx:G=>add(G,"ploy","bond",3),then:[T("ploy","flustered","…I know. You don't have to say it. But now that you have… it's fine.")]},
   {t:"Hand her a spare candle",fx:G=>add(G,"ploy","bond",2),then:[T("ploy","happy","In case the candle goes out again? …You're as prepared as a real cornerman.")]}]}]},
 lg_ploy_sr:{c:"ploy",r:"SR",lg:1,t:"The Night No One Recognized Her",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("Ploy wears a plastic hero mask from a toy stall pushed up on her cap, sunglasses hooked on her collar. Not one person at the fair turns to look at her."),
  T("ploy","happy","Three hours and not one photo request. I haven't walked a fair like this since I was a kid."),
  N("Ploy eats two meatball skewers, wins a teddy bear at the shooting gallery, and laughs out loud every time you miss."),
  {choice:[{t:"\"This hero shoots better than the champion.\"",fx:G=>add(G,"ploy","bond",2),then:[T("ploy","happy","Well, the champion's the one wearing the mask.")]},
   {t:"\"The mask suits you, but you're prettier without it.\"",fx:G=>add(G,"ploy","bond",3),then:[T("ploy","flustered","…Right now I'm glad I'm wearing a mask, because my face is completely red.")]}]},
  N("Before you part, Ploy shoves the teddy bear into your hands."),
  T("ploy","flustered","Keep it at your camp. If I ever get tired of being the Ploy everyone recognizes, I'll come visit it. …Not you. It.")]},
 lg_fah_n:{c:"fah",r:"N",lg:1,t:"The Giant Firecracker",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("Fah lugs in a cloth bag stuffed with firecrackers, looking as proud as if she'd just won a fight."),
  T("fah","happy","This one's the biggest in the shop! Fah's lighting it right here so the whole market knows Fah's arrived!"),
  P("Auntie Taew","Silver-top! Light that here and Auntie'll spank you striped! Go light it over there!"),
  T("fah","pout","…Yes sir, Auntie— I mean, yes ma'am! Manager, hold the bag. Fah's moving to the other side, quietly.")]},
 lg_fah_r:{c:"fah",r:"R",lg:1,t:"The Big Firework",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("The biggest firework of the night bursts right overhead, so loud the shop windows rattle."),
  N("Fah jumps out of her skin and grabs your arm tight without thinking."),
  T("fah","flustered","…Fah's not scared! It's abnormally loud! Fah's just… keeping you from getting startled!"),
  {choice:[{t:"\"Then keep holding on, in case I get scared again.\"",fx:G=>add(G,"fah","bond",3),then:[T("fah","flustered","…Fine! For you! Purely for you!"),N("Twelve more fireworks go off. Fah doesn't let go of your arm for a single one.")]},
   {t:"\"The tiger-tattoo champ is scared of fireworks?\"",fx:G=>add(G,"fah","bond",1),then:[T("fah","angry","Who's scared! …Don't tell anyone. If Mali hears about it, Fah'll kick you!")]}]}]},
 lg_fah_sr:{c:"fah",r:"SR",lg:1,t:"Two Krathongs",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("Fah is holding two krathongs. One neat and pretty, the other tiny, its banana leaves stitched all crooked."),
  T("fah","happy","The pretty one's Fah's. The crooked one… don't know who to give it to. Made one too many."),
  T("fah","sad","When Fah was little she floated krathongs alone every year. Always made two, in case someone came along. Ended up floating both herself."),
  {choice:[{t:"\"Can I have the crooked one?\"",fx:G=>add(G,"fah","bond",3),then:[T("fah","flustered","…Why pick the crooked one! …Fine. Fah spent the longest on that one.")]},
   {t:"\"Let's float them together this year.\"",fx:G=>add(G,"fah","bond",3),then:[T("fah","flustered","…You say that so easily. …Fine. Two of us.")]}]},
  N("The two krathongs drift off together. The crooked one keeps chasing the pretty one the whole way, never falling behind."),
  T("fah","happy","See? The little one kept up. Fah sewed it well. Make two again next year. Don't make Fah float alone!")]},
 lg_team_ssr:{c:"kati",r:"SSR",lg:1,t:"Full Moon of the Twelfth Month",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("One a.m. The fair's over. The pier holds only the Sirichai camp and a thousand candles drifting on the river."),
  {n:"coach",t:"Grandpa Chai used to bring me here to float krathongs every year. He said a gym is like a krathong: if no one holds it steady, it sinks."},
  T("kati","happy","Our camp's krathong floated the farthest in the whole fair, Kru Daeng!"),
  T("mali","happy","Because Mali folded it herself! …Kati helped a little."),
  T("rin","happy","The farthest within the radius I can see. Which is limited by my glasses."),
  T("ploy","happy","Next year I'll float one with this camp again. No sponsors, no cameras."),
  T("fah","happy","Fah's coming too! And next year Fah's krathong goes farther!"),
  {choice:[{t:"\"Next year, the year after, every year.\"",fx:G=>{for(const id of ["kati","mali","rin","ploy","fah"])add(G,id,"bond",2);},then:[N("No one answers, but everyone shifts a little closer together.")]},
   {t:"Take a group photo with Grandpa Chai's old camera",fx:G=>{for(const id of ["kati","mali","rin","ploy","fah"])add(G,id,"bond",2);},then:[N("The flash goes off once. Everyone's half-blinking in the photo, and no one will agree to a retake.")]}]},
  N("The Sirichai krathong floats away until it's out of sight. No one gets up until the last candle on the pier goes out.")]}});

})();
/* v1.89.24: the riverside SR card stories keep their choices, but nothing (bond, cash) leaks into the main game */
(()=>{const mute=st=>(st||[]).forEach(x=>{if(x&&x.choice)x.choice.forEach(o=>{o.fx=()=>{};mute(o.then);});});for(const k of LOY_CARDS)if(CARDS[k])mute(CARDS[k].steps);})();
function loyCardDrop(G,order){G.cards=G.cards||{};const left=LOY_CARDS.filter(k=>!G.cards[k]);if(!left.length)return null;
  const pref=(order||[]).map(id=>"lk_"+id).filter(k=>left.includes(k));const L=loyOf(G);const id=pref[0]||left[((L&&L.runs)||0)%left.length];
  G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false}; /* v1.89.24: event card — no bond or stardust carried into the main game */
  return `New SR card: "${CARDS[id].t}" (see it in the album)`;}
function loyGold(G){const L=loyOf(G);if(!L)return null;return "Unlocked the manager's Thai silk shirt and krathong hat (wear them any time · Settings › Edit character)";} /* v1.91.117 (Man): the gold tier now dresses the manager */
const loyThaiLook=G=>!!(G&&G.ev&&G.ev.loy&&G.ev.loy.tiers&&G.ev.loy.tiers.silver);
/* v1.89.25: Tum comes back every in-game Loy Krathong (weeks 24–28) by letter — the event's stardust giver; he scales a little above the camp's top three */
const THIEF_WK=[24,27];
/* v1.90.8 (Man): Tum comes (1) once a real day 20–23 Nov 2026, (2) every week for the 4 game weeks after you first start the riverside brawl —
   saves that already played it without meeting him get those 4 weeks from now — and (3) game weeks 24–27 every year (was 24–28) */
const THIEF_DAYS={get 0(){return dayAdd(loyDay(loyYr()),-4);},get 1(){return dayAdd(loyDay(loyYr()),-1);}}; /* the four days before Loy Krathong, every year (2026: 20–23 Nov) */
const thiefDaily=()=>{if(liveEvOff())return false;const t=todayStr();return t>=THIEF_DAYS[0]&&t<=THIEF_DAYS[1];};
const thiefWin=G=>{const L=loyOf(G);if(!L)return false;const w=absWeek(G);return (G.week>=THIEF_WK[0]&&G.week<=THIEF_WK[1])||(L.thiefFrom!=null&&w>=L.thiefFrom&&w<L.thiefFrom+4);};
/* v1.90.9 (Man): the real-day visits go to Tuy, Tum's younger brother (red mask, own sprite + portrait) — stronger, 3 rounds, bigger reward, once a real day.
   Tum keeps the game-week windows. Each has his own once-per-day/once-per-week clock, so when windows overlap both can be caught. */
const thiefOn=G=>!!loyOf(G)&&thiefWin(G);
const thiefReady=G=>{const L=loyOf(G);return thiefOn(G)&&L.thiefWk!==absWeek(G);};
const thiefAgain=G=>"back next week";
const tuyOn=G=>!!loyOf(G)&&thiefDaily();
const tuyReady=G=>{const L=loyOf(G);return tuyOn(G)&&L.tuyDay!==todayStr();};
function thiefFix(G){const L=loyOf(G);if(!L)return;loyYear(G);if(L.thiefFrom==null&&L.runs>0&&L.thiefWk==null)L.thiefFrom=absWeek(G);thiefMail(G);tuyMail(G);}
function tuyMail(G){if(!tuyReady(G)||loyOf(G).noTuy===todayStr().slice(0,4))return;if((G.mail||[]).some(m=>m.ev==="tuy"&&!m.done&&!m.expired))return;
  addMail(G,{kind:"event",ev:"tuy",from:"Auntie Taew, som tam stall by the temple",title:"Tum's little brother Tuy is here!",exp:G.week+1,
    body:"Manager dear, it's not Tum this time. It's his little brother, Tuy the Red Mask, and he's worse than his brother. Carried off a whole sack of krathongs. Auntie only ever sees him around these few days. Send your best kids to help, would you?"});}
const campPow=G=>{const R=roster(G).map(f=>ovr(f.a)).sort((a,b)=>b-a).slice(0,3);return R.length?R.reduce((s,x)=>s+x,0)/R.length:8;};
const campLv=G=>{const R=roster(G).map(f=>f.lvl||1).sort((a,b)=>b-a).slice(0,3);return R.length?Math.round(R.reduce((s,x)=>s+x,0)/R.length):1;};
function thiefMail(G){if(!thiefReady(G)||loyOf(G).noThief===(G.season||1))return;if((G.mail||[]).some(m=>m.ev==="thief"&&!m.done&&!m.expired))return;
  addMail(G,{kind:"event",ev:"thief",from:"Auntie Taew, som tam stall by the temple",title:"Tum Is Back!",exp:G.week+1,
    body:"Manager dear, every Loy Krathong that Tum the krathong thief shows up. Last night he hauled off a sack full of coins from people's krathongs again. Send the girls to help catch him — Auntie's frying khanom krok for you."});}
const THIEF_SCALE={m:1.04,mt:1.07,e:.5}; /* v1.91.7: scaled to the girl who steps up (her stats + half her skill/gear edge), not the camp average — a stand-out fighter no longer flattens him */
function thiefBase(G,f){const g=typeof loyBoost==="function"?loyBoost(f):f,me=ovr(g.a)+(g.camp==="player"?THIEF_SCALE.e*hiddenEdge(g):0);return Math.max(campPow(G),me);}
function evThief(G,f,tuy){const K=QK.gang1,target=Math.max(6,thiefBase(G,f)*(tuy?THIEF_SCALE.mt:THIEF_SCALE.m)),t=Math.min(tuy?19.5:19.2,target),rng=mulberry32((G.seed^(tuy?0x7b3:0x7a1))+absWeek(G)*17);const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);const id="q_evthief";
  const nm=tuy?LOY_TUY.name:LOY_THIEF.name;const o=baseFighter(id,{name:nm,full:nm,div:"X",camp:"quest",color:tuy?"#a8202c":"#6b7a2e",potential:t+2,a});
  o.vet=Math.min(12,Math.max(0,target-ovr(a)));o.nlsk=QSK.gang.slice(0,tuy?3:2);o.sprite=tuy?"thief2":"thief";o.kind="gang1";o.grp="gang";o.lvl=campLv(G)+(tuy?2:1);o.fatigue=0;o.morale=70;G.F[id]=o;return id;}
function thiefHTML(){const pool=gauntPool(),tuy=UI.thiefK==="tuy";return `${tuy?`<h2>Catch Tuy the Red Mask</h2><p class="meta">A 3-round bout, no injuries · tougher than Tum, bigger rewards · win for EXP and stardust ✦ (a little stardust even if you lose) · only on ${dayTxt(THIEF_DAYS[0])} – ${dayTxt(THIEF_DAYS[1])}, once a day</p>`:`<h2>Catch the Krathong Thief</h2><p class="meta">A 2-round bout, no injuries · win for EXP and stardust ✦ (a little stardust even if you lose) · Tum gets tougher as your camp does · only during Loy Krathong, once a week</p>`}
  <div class="gpick">${pool.map(f=>`<button class="gpk" data-act="thiefgo" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>${isLoyGuest(f)?"Guest · ":""}Lv.${f.lvl}</small></span></button>`).join("")}</div>
  <div class="center endbtns"><button class="btn" data-act="closeModal">Later</button></div>`;}
function thiefGo(fid){const L=loyOf(G);if(!L)return;const f=G.F[fid];if(!f)return;UI.modal=null;const tuy=UI.thiefK==="tuy",X=tuy?LOY_TUY:LOY_THIEF;
  const pre=[...X.pre,f.canon&&LOY_THIEF.line[fid]?{n:fid,f:"angry",l:"thai",t:LOY_THIEF.line[fid]}:{n:"nar",t:`${f.name} steps onto the pier and rolls up their sleeves`}];
  playScene(pre,()=>{const qid=evThief(G,f,tuy);const bk={id:"bthief",a:fid,b:qid,week:G.week,tier:"evloy",rounds:3,ev:1,bg:"bg_loy_ring.webp"};
    openFight2(bk,()=>{const F=LASTF,win=F&&F.result&&F.result.win==="A",ko=win&&/KO|น็อก/.test(F.result.type||"");if(tuy)L.tuyDay=todayStr();else L.thiefWk=absWeek(G);delete G.F.q_evthief;
      for(const m of G.mail||[])if(m.ev===(tuy?"tuy":"thief")&&!m.done)m.done=true;
      const yr=G.season||1,xp=Math.round((win?30+10*yr:10)*(tuy?1.5:1)),du=tuy?(win?(ko?8:6):2):(win?(ko?5:4):1);if(f.camp==="player")gainXP(G,f,xp);G.dust=(G.dust||0)+du;
      /* v1.90.10 (Man): the villagers chip in when you win — Tuy ฿2,000 + ฿1,000 a year (KO +50%), Tum ฿200 */const cash=win?(tuy?Math.round((2000+1000*yr)*(ko?1.5:1)/100)*100:200):0;if(cash)G.cash+=cash;
      const rw=[cash?`Cash +${fmt(cash)}`:"",f.camp==="player"?`${f.name} EXP +${xp}`:"",`Stardust ✦ +${du}`].filter(Boolean).join(" · ");
      if(win){if(tuy)L.tuyN=(L.tuyN||0)+1;else L.thiefN=(L.thiefN||0)+1;}save();
      playScene(win?[...X.win,{n:"nar",t:tuy?`Tuy caught ${L.tuyN} · ${rw}`:`Times Tum has been caught: ${L.thiefN} · ${rw}`}]:[...X.lose,{n:"nar",t:`Never mind — experience is experience · ${rw}`}],()=>{AU.startMusic("hub");UI.tab="home";save();render();},{bg:"river",look:"thai"});});},{bg:"river",look:"thai"});}
Object.assign(ACT,{
  loyintro:()=>{UI.modal=null;playScene(loyIntro(G),()=>{AU.startMusic("hub");render();},{bg:"river",look:"thai"});},
  loyend:d=>{const E=LOY_END[d.v];if(!E)return;const L=loyOf(G);if(L&&L.run&&L.run.newEnd===d.v)L.run.newEnd=null;UI.modal=null;
    playScene(loyEndSteps(d.v,L&&L.endCast&&L.endCast[d.v],L&&L.endBoss&&L.endBoss[d.v]),()=>{AU.startMusic("hub");const back=()=>{if(L&&L.run&&L.run.done)UI.modal={type:"gaunt"};if(L&&L.petPend!=null){UI.petName=L.petPend;L.petPend=null;save();}render();};
      if(L&&(!L.wish||L.floatTok))loyWishOpen(back);else back();},{bg:"river",look:"thai"});},
  loywish:d=>loyWishPick(d.v),lwfloatdone:()=>{if(UI.lwGo)UI.lwGo();},
  kongka:d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m||m.done)return;const B=KONGKA[m.wish];if(!B)return;m.done=true;B.fx(G,m);save();UI.modal=null;
    playScene([{n:"nar",bg:"river_dawn",t:"The manager walks down to the pier in front of the camp. The morning mist hasn't lifted; last night's krathongs have drifted back to the bank, candles long out, but the jasmine scent lingers."},{n:"nar",t:`The manager presses palms together and thanks the river · Received ${B.n} · ${B.d}`}],()=>{AU.sfx&&AU.sfx("level");render();},{bg:"river_dawn",look:"casual"});},lwskip:()=>{UI.lwSkip=true;render();},
  lwclose:()=>{if(UI.lwGo){UI.lwGo();return;}UI.modal=null;const d=UI.lwDone;UI.lwDone=null;AU.startMusic("hub");if(d)d();else render();},
  loywishopen:()=>{const L=loyOf(G);if(!loyCanFloat(L))return;loyWishOpen(()=>{UI.modal=null;render();});},
  loyfloat:()=>{const L=loyOf(G);if(!loyCanFloat(L))return;loyWishOpen(()=>{UI.modal=L.run&&L.run.done?{type:"gaunt"}:null;render();});},
  tuy:()=>{const L=loyOf(G);if(!L||!tuyReady(G))return;UI.thiefK="tuy";UI.modal={type:"thief"};render();},
  thief:()=>{const L=loyOf(G);if(!L||!thiefReady(G))return;UI.thiefK="tum";UI.modal={type:"thief"};render();},
  thiefgo:d=>thiefGo(d.v),
  loydress:()=>{const L=loyOf(G);if(!L||!L.tiers.gold)return;L.dressOn=L.dressOn?0:1;save();render();},
});

/* ===== v1.82: code-content replay in settings + the Loy Krathong gacha (festival only) ===== */
const LOY_FEST={get from(){return loyFrom(loyYr());},get to(){return dayAdd(loyDay(loyYr()),13);}}; /* 2026: 18 Nov – 7 Dec */
/* a save that already has the event is invited again every real year; scores, outfits and cards stay */
function loyYear(G){const L=loyOf(G);if(!L||G.casual||!loyFest())return;const y=loyYr();if((L.yr||2026)>=y)return;L.yr=y;G.mail=(G.mail||[]).filter(m=>m.ev!=="loy");loyInvite(G);}
function loyFest(){if(liveEvOff())return false;const t=todayStr();return evTest()||(t>=LOY_FEST.from&&t<=LOY_FEST.to);}
const LG_COST=30,LG_PITY=10;
function loyPull(G){if(!loyFest()||(G.dust||0)<LG_COST)return null;G.dust-=LG_COST;G.lgPity=(G.lgPity||0)+1;G.lgPulls=(G.lgPulls||0)+1;G.cards=G.cards||{};
  const pool=Object.keys(CARDS).filter(k=>CARDS[k].lg),by=r=>pool.filter(k=>CARDS[k].r===r);const x=srand(G,(G.lgPity*173+G.lgPulls*11)|0);
  const pity=G.lgPity>=LG_PITY;let r=pity?"SSR":gbRoll("loy",x);if(r==="SSR")G.lgPity=0;let L=by(r);if(pity){const nw=L.filter(k=>!G.cards[k]);if(nw.length)L=nw;}const id=L[Math.floor(srand(G,G.lgPulls*89+5)*L.length)];
  const o=G.cards[id];let res;if(!o){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};res={id,isNew:true};}
  else{o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;res={id,spare:o.spare,canUp:(o.lv||1)<3};} /* v1.85.1: every duplicate is kept — the player levels the card up or breaks it down on the card page */
  res.loy=1;return res;}
// v1.87.3: before the festival the box is on show but locked, with its opening time
function loySoon(){if(liveEvOff())return false;const t=todayStr();return !evTest()&&t<LOY_FEST.from;}
function loyGachaHTML(){if(loySoon()){const all=Object.keys(CARDS).filter(k=>CARDS[k].lg).length;
    return `<div class="gacha loyg soon"><span><b class="goldt">Loy Krathong Machine</b> <small>Open ${dayTxt(LOY_FEST.from)} to ${dayTxt(LOY_FEST.to)} · Thai-dress cards ${all} cards · save up your stardust</small></span><button class="btn sm" disabled aria-disabled="true">🔒 Opens ${dayTxt(LOY_FEST.from)}</button></div>`;}
  if(!loyFest())return "";const own=Object.keys(CARDS).filter(k=>CARDS[k].lg&&(G.cards||{})[k]).length,all=Object.keys(CARDS).filter(k=>CARDS[k].lg).length;
  return `<div class="gacha loyg"><span><b class="goldt">Loy Krathong Machine</b> <small>Open until ${dayTxt(LOY_FEST.to)} only · Thai-dress cards ${own}/${all} cards · guaranteed SSR in ${Math.max(1,LG_PITY-(G.lgPity||0))} left · cards you get stay in your album forever</small></span><button class="btn sm gold" data-act="gopen" data-v="loy">🏮 Loy Krathong machine ${LG_COST}✦</button></div>`;}
function codeContentHTML(){const L=loyOf(G),X=typeof xmasOf==="function"&&xmasOf(G);if(!L&&!X)return "";
  return `<div class="set"><span><b>Events</b><small>Go back and play any time</small></span><span class="obtns">${X?`<button class="btn sm" data-act="xmhub">Christmas ▸</button>`:""}${L?`<button class="btn sm" data-act="loyhub">Loy Krathong ▸</button>`:""}</span></div>`;}
function loyHubHTML(){return `<h2>Riverside Brawl on Loy Krathong Night</h2><p class="meta">Open all year · rewatch the opening and the endings you have seen here</p><div class="center endbtns col">${evMailAct({})}</div>${loyGachaHTML()}`;}
Object.assign(ACT,{
  loygacha:()=>{const r=loyPull(G);if(!r){if(loySoon())toast(`The Loy Krathong gacha opens ${dayTxt(LOY_FEST.from)}`);else if(!loyFest())toast("The Loy Krathong machine is closed. See you next festival!");return;}AU.sfx&&AU.sfx(["SSR","SR"].includes(CARDS[r.id].r)?"level":"ui");save();UI.modal={type:"gacha",res:r};render();},
  loyhub:()=>{UI.modal={type:"loyhub"};render();},
  xmhub:()=>{const m=(G.mail||[]).find(x=>x.kind==="event"&&x.ev==="xmas");if(m)ACT.mopen({v:m.id});else{UI.modal={type:"xmhub"};render();}}, /* v1.91.520 (Man): the Christmas event was missing from the code list */
});
// v1.86: card levels — longer stories, a Lv.2 epilogue and a Lv.3 special scene (and a minigame on the SSR cards)
// choices here carry no bond effects: cards can be replayed, the bond comes from levelling the card up
const cN=t=>({n:"nar",t}),cP=(who,t)=>({n:"npc",who,t});
const CARD_LV={
 g_kati_sr:{main:[cN("Under the drawing, in shaky handwriting: 'This belt goes to whoever never abandons the camp.'"),{n:"kati",f:"sad",l:"casual",t:"Grandpa wrote that when he was already very sick. I only saw it today."},{n:"kati",f:"happy",l:"casual",t:"Then this belt isn't just mine. You never abandoned the camp either, Manager."}],lv2:[cN("The next morning, the belt drawing hangs framed above the training room door."),{n:"coach",t:"Kati, why'd you hang that up there?"},{n:"kati",f:"happy",l:"casual",t:"So everyone sees it every morning, Coach. So we remember what we train for."},{n:"coach",t:"…Old Chai must be laughing. His granddaughter's exactly as stubborn as he was."}],lv3:[cN("One night Kati drags you to the silversmith at the end of the market, Grandpa's drawing in hand."),{n:"kati",f:"happy",l:"casual",t:"Uncle, can you make a belt like this one? It doesn't have to be real gold."},cP("Silversmith","This… that's Chai's hand. Forty years ago he ordered exactly this, but he couldn't afford it."),{n:"kati",f:"sad",l:"casual",t:"Grandpa… came here to order it?"},cP("Silversmith","I've kept the mould for him ever since, waiting for the day he'd come back."),{choice:[{t:"\"His granddaughter came in his place today.\"",then:[{n:"kati",f:"flustered",l:"casual",t:"…If you say it like that, Manager, I'm going to cry in his shop."}]},{t:"Quietly pay the deposit for Kati",then:[cN("Kati notices afterwards, thumps your shoulder three times, then walks all the way back holding your arm.")]}]},cN("Sirichai Camp's first replica belt rests beside Grandpa Chai's photo, waiting for the real one."),{n:"kati",f:"happy",l:"casual",t:"Just a little longer, Grandpa. The Manager and I will bring you the real one."}],lv3t:"The First Belt"},
 g_mali_sr:{main:[{n:"mali",f:"flustered",l:"casual",t:"…If you got to the part about you being kind, never mind. That part's true."},cN("Mali folds the letter into an envelope but doesn't seal it."),{n:"mali",f:"sad",l:"casual",t:"I write to Mum every month, but I've never sent a single one. I'm scared she'll worry — every letter's full of injuries."},{n:"mali",f:"happy",l:"casual",t:"Maybe I'll send this one… if you add a line at the end for me~"}],lv2:[cN("Two weeks later the postman brings a blue envelope to the camp, addressed to Mali."),{n:"mali",f:"happy",l:"casual",t:"Mom wrote back!! …She says 'Please thank the Manager for looking after my girl.'"},{n:"mali",f:"flustered",l:"casual",t:"What did you write at the end of my letter!? Mom's asking if you're my boyfriend!"}],lv3:[cN("Sunday morning, a woman in a jasmine-print blouse stands at the gate holding a huge tiffin carrier."),{n:"mali",f:"flustered",l:"casual",t:"Mom!? How did you get here? You didn't even tell me!"},cP("Mali's mother","I came to see if you're really eating well. Your letter said you'd put on weight. I had to see for myself."),cN("Mali's mother watches her kick pads by the ring all afternoon without saying a word."),cP("Mali's mother","You kick better than your father ever did. …I won't worry any more. But you eat three meals a day."),{choice:[{t:"\"I'll make sure she eats all three.\"",then:[{n:"mali",f:"happy",l:"casual",t:"Mom! Did you hear? The Manager promised~"}]},{t:"Invite her to eat with the whole camp",then:[cN("The five-tier tiffin is empty in ten minutes. Coach Daeng asks for three curry recipes.")]}]},{n:"mali",f:"happy",l:"casual",t:"This is the best day of my year. Better than any win."}],lv3t:"Mom Visits the Camp"},
 g_rin_sr:{main:[cN("Rin picks up another pen and strikes out the question mark after X."),{n:"rin",f:"happy",l:"casual",t:"I've tried every value. Salary, fame, opportunity. None of them balance the equation."},{n:"rin",f:"flustered",l:"casual",t:"There's one value left I haven't tried, and I don't dare write it down."}],lv2:[cN("The next day the same sheet is taped to the whiteboard in the tape room."),cN("The last line now reads 'X = this camp', written over another word that wasn't fully erased."),{n:"rin",f:"flustered",l:"casual",t:"…Don't try to read the erased word. The ink just bled, that's all."}],lv3:[cN("Rin sends a schedule by chat, titled 'Field Experiment No. 1'."),{n:"rin",f:"happy",l:"casual",t:"Hypothesis: if we go to the same café together five times, X stays constant. I need data."},cN("Visit one, Rin notes everything. Visit three, less. Visit five, she forgets to open her notebook."),{n:"rin",f:"flustered",l:"casual",t:"…The data for visit five is missing. I was too busy listening to you to write anything."},{choice:[{t:"\"Then we'll have to run it five more times.\"",then:[{n:"rin",f:"happy",l:"casual",t:"Agreed. Scientifically, results must be repeatable."}]},{t:"\"So what were the results?\"",then:[{n:"rin",f:"flustered",l:"casual",t:"Conclusion: X is constant. And I won't tell you its value."}]}]},{n:"rin",f:"happy",l:"casual",t:"I keep the notes from visits one to five in a locked drawer. Classified data."}],lv3t:"Testing the Hypothesis"},
 g_ploy_sr:{main:[cN("Ploy quickly tucks the photo away, but she doesn't walk off."),{n:"ploy",f:"happy",l:"casual",t:"Mom stopped coming to my fights in my second year. Said her heart couldn't take it. But after every fight she calls to ask how it went."},{n:"ploy",f:"flustered",l:"casual",t:"This stays between the two of us, okay? Don't tell anyone. Especially not Fah."}],lv2:[cN("At Ploy's next fight you spot a woman at the very back of the hall, a wide-brimmed hat hiding her face."),cN("Ploy wins, and bows to the back of the hall before she bows to the judges."),{n:"ploy",f:"happy",l:"casual",t:"I know you're the one who sent Mom the ticket. …Don't deny it. Mom told me everything."}],lv3:[cN("Ploy meets you at an old photo studio in town, the same one that took that picture twenty years ago."),{n:"ploy",f:"happy",l:"casual",t:"Mom wants a new photo to keep next to the old one. So I came… but I didn't want to be in it alone."},cP("Photographer","Sir, a little closer. Yes. Miss, a smile please. Like when you win."),{n:"ploy",f:"flustered",l:"casual",t:"Like when I win? I never smile when I win… Will this do?"},{choice:[{t:"Pull a silly face as the shutter clicks",then:[cN("Ploy bursts out laughing and the photographer catches it. It's the widest smile she's ever had in a photo.")]},{t:"Stand still and smile",then:[cN("The photo comes out neat and lovely. Ploy studies it, then asks for one more. In the second she leans her head on your shoulder.")]}]},{n:"ploy",f:"happy",l:"casual",t:"Now I carry two photos. The old one is the person who was scared for me. The new one is the person who stands beside me."}],lv3t:"The Second Photo"},
 g_fah_sr:{main:[cN("Fah watches until the rainbow fades completely before she turns back."),{n:"fah",f:"happy",l:"casual",t:"Mom used to dance in the rain, soaked and laughing. Dad said she was crazy. I thought she was the coolest."},{n:"fah",f:"flustered",l:"casual",t:"Every time it rains I want to go stand in the yard, but I'm scared everyone will call me crazy too."}],lv2:[cN("One afternoon it pours. Fah stares out at the yard."),cN("You step out into the rain first and wave her over."),{n:"fah",f:"happy",l:"casual",t:"You're crazy!! …Wait for me!!"},{n:"fah",f:"flustered",l:"casual",t:"It's freezing… but I haven't had this much fun in ages."}],lv3:[cN("The first rain of the season. All of Sirichai Camp is out in the yard, because Fah dragged everyone out herself."),{n:"fah",f:"happy",l:"casual",t:"Fah's rule! First rain of the year, everybody dances. No hiding under the roof!"},{n:"coach",t:"You'll all catch colds… Fine, I'll dance one song."},{choice:[{t:"Do the robot for Fah",then:[{n:"fah",f:"happy",l:"casual",t:"Hahaha, you're the worst dancer in the world! Again! Again!"}]},{t:"Take Fah's hands and spin around the yard",then:[{n:"fah",f:"flustered",l:"casual",t:"…You're spinning too fast! …Don't let go."}]}]},cN("The rain stops at dusk and a rainbow arches over the river again. Fah doesn't point it out. Everyone's already looking."),{n:"fah",f:"happy",l:"casual",t:"Mom… I found someone who'll be crazy with me."}],lv3t:"Dancing in the Rain"},
 g_team_ssr:{main:[{n:"coach",t:"Old Chai bought this roll the day the camp nearly closed. Said he'd save it for the group that brought the camp back."},{n:"kati",f:"sad",l:"casual",t:"…Did Grandpa know this day would come?"},{n:"coach",t:"He didn't know. He just believed. Sometimes that's more than knowing."}],lv2:[cN("The film comes back from the lab and everyone crowds around the enlargement."),{n:"mali",f:"happy",l:"casual",t:"My eyes are closed!! Why didn't anyone tell me!!"},{n:"rin",f:"happy",l:"casual",t:"I counted. Everyone in this photo is smiling 100%, except Coach Daeng at 60%."},{n:"coach",t:"That IS my full smile. My face just looks like this."}],lv3:[cN("A year after the group photo, Coach Daeng hauls Old Chai's klong khaek drum into the yard."),{n:"coach",t:"In Chai's day, once a year the whole camp kicked the bags to the drum together. Lose the beat and you washed dishes for a week."},{n:"kati",f:"happy",l:"casual",t:"I remember! I lost it every year. Washed dishes till my hands wrinkled."},cN("Everyone takes a bag, and the drumsticks are pressed into the Manager's hands."),{n:"coach",t:"Today the Manager drums. If the beat slips, the Manager does the dishes."},{n:"kati",f:"happy",l:"casual",t:"Manager! Give us the first beat!"}],lv3t:"One Beat, One Camp",mg:"bag",mgt:"Drum the beat for the whole camp"},
 g_mali_ssr:{lv2:[cN("Two weeks later a big parcel arrives from Chaiya, addressed to 'The Manager', not to Mali."),cN("Inside: two trays of Chaiya salted eggs, a jar of dried-shrimp chilli paste, and a letter in big, round handwriting."),cN("'To the manager. I had the neighbor's kid write this for me. Tell Mali to go to bed early. And thank you for making my girl laugh every time she calls.'"),{n:"mali",f:"pout",l:"casual",t:"Mom sent more to the manager than to me! …I'm not jealous. Just a little."}],lv3:[cN("At the Chak Phra festival, Mali takes you home again. This time her mother has set up a som tam stall at the temple fair."),cP("Mali's mom","Customers everywhere! Mali, you take that mortar, Manager, you take this one. Quick now!"),{n:"mali",f:"happy",l:"casual",t:"Can you pound som tam? Doesn't matter if you can't — just pound along to the Chak Phra drums."},{n:"mali",f:"happy",l:"casual",t:"Ready? First mortar!"}],lv3t:"Mali's Mom's Som Tam Stall",mg:"somtam",mgt:"Help Mali's mom pound som tam at the temple fair"},
 g_rin_ssr:{lv2:[cN("Rin writes in the new notebook every night, but there isn't a single number in it."),{n:"rin",f:"happy",l:"casual",t:"It's a feelings journal. Today Kati burned the rice, Mali laughed until she choked, and Coach Daeng secretly fed the cat."},{n:"rin",f:"flustered",l:"casual",t:"I left this page blank for you to write on… Anything at all. I won't analyze it. Promise."},{n:"rin",f:"flustered",l:"casual",t:"…Just a tiny analysis. Your handwriting slants right. That means you're an optimist."}],lv3:[cN("Rin finds you in the training room with two drumsticks and a sheet of paper that reads 'Experiment 1: No plans allowed.'"),{n:"rin",f:"happy",l:"train",t:"You drum at random, no warning. I'll kick on pure instinct."},{n:"coach",t:"Glasses girl training without a plan? The world must be ending."},{n:"rin",f:"flustered",l:"train",t:"Quiet, Coach Daeng! …I'm ready, even though I don't know what's coming."}],lv3t:"The Experiment With No Plan",mg:"bag",mgt:"Drum at random so Rin kicks on instinct"},
 g_ploy_ssr:{lv2:[cN("Sunday morning, Ploy's mom shows up at camp with a three-tier tiffin carrier."),cP("Ploy's mom","When Ploy was little she was afraid of the dark. She slept with the light on until she was twelve. Don't tell anyone."),{n:"ploy",f:"flustered",l:"casual",t:"MOM!! …You did not hear that. Delete it from your head right now."},{n:"ploy",f:"happy",l:"casual",t:"…Come visit my mom's house sometime. She keeps a photo of every win. I want you to see the one with you in it."}],lv3:[cN("Ploy takes you to her mom's house. The walls are covered in photos from her very first fight, and in the corner hangs a small heavy bag, split open to the stuffing."),{n:"ploy",f:"happy",l:"casual",t:"My very first bag. When I was little, Mom would sit and clap the rhythm, and I'd throw knees to her claps."},cP("Ploy's mom","I can't clap like that anymore, my wrists are too old. Could the manager drum for her instead?"),{n:"ploy",f:"flustered",l:"train",t:"…I haven't hit this bag in twenty years. Give me the rhythm, okay?"}],lv3t:"Ploy's First Heavy Bag",mg:"bag",mgt:"Keep the knee rhythm the way Ploy's mom used to clap it"},
 g_kati_ssr:{lv2:[cN("After her next fight, Kati holds out her wrist: a thin white thread is tied there, a scrap from Grandpa's old mongkhon."),{"n":"kati","f":"happy","l":"casual","t":"I kept two pieces. One for me… and one for you. Give me your hand."},{"n":"kati","f":"flustered","l":"casual","t":"Don't take it off. Grandpa said a blessing thread only breaks once you don't need it anymore."}],lv3:[cN("At the yearly temple fair, the villagers ask Sirichai to open the ring with a wai khru, but the drummer hasn't shown up."),{"n":"kati","f":"happy","l":"thai","t":"Could you play the drum for me? Slow, like Grandpa used to when I was little."},{"n":"kati","f":"flustered","l":"thai","t":"I'll follow your drum. Ready!"}],lv3t:"Grandpa's wai khru drum",mg:"bag",mgt:"Drum for Kati's wai khru at the temple fair"},
 g_fah_ssr:{lv2:[cN("Fah hands you a Polaroid of the morning sky after the storm, signed in big letters in the corner."),{n:"fah",f:"happy",l:"casual",t:"Fah took it that very morning. The prettiest sky is the one after a storm. Keep it, and don't you dare lose it."},{n:"fah",f:"flustered",l:"casual",t:"And… this rainy season, if it thunders at night, can Fah come knock on your door? Not 'cause I'm scared. Just asking."}],lv3:[cN("Another storm rolls in, but this time Fah drags a khaek drum into the middle of the office."),{n:"fah",f:"happy",l:"casual",t:"Fah figured it out! Whenever it thunders, you drum louder, and Fah kicks to the drum instead!"},{n:"fah",f:"happy",l:"train",t:"That way Fah only hears your drum, not the thunder. Genius, right?!"},{n:"fah",f:"flustered",l:"train",t:"Go! Here comes the thunder!"}],lv3t:"Drums Over Thunder",mg:"bag",mgt:"Drown out the thunder with drums for Fah's kicks"},
 lg_kati_sr:{lv2:[cN("Next morning you find Kati's little krathong caught on the bank below the pier, its candle out."),cN("Under its base is a tiny folded note, half soaked. Only one word is readable: 'Manager'."),{n:"kati",f:"flustered",l:"thai",t:"Don't read it!! …The angels already read it. You don't need to!"}],lv3:[cN("The next Loy Krathong, Kati brings two krathongs: one with Grandpa's name, one with the camp's."),{n:"kati",f:"happy",l:"thai",t:"This year I'm not asking for anything. I came to say thank you."},{n:"kati",f:"sad",l:"thai",t:"Thank you that the camp's still here. Thank you, Grandpa, for sending the Manager… I really believe you did."},{choice:[{t:"\"Then I'll make a wish for you this year.\"",then:[{n:"kati",f:"flustered",l:"thai",t:"What did you wish for… No, don't tell me! I'll die of embarrassment right here."}]},{t:"Help Kati light both candles",then:[cN("The wind blows the candles out three times until you and Kati cup the flame together.")]}]},cN("The two krathongs drift off together, Grandpa's leading and the camp's following."),{n:"kati",f:"happy",l:"thai",t:"Next year I'll make three. The third one gets your name."}],lv3t:"Kati's Two Krathongs"},
 lg_mali_sr:{lv2:[cN("A year later: the same ramwong stage, the same songs. Mali has been waiting at the edge of the circle since dusk."),{n:"mali",f:"happy",l:"thai",t:"See! Mom was right! We got to dance together again~"},{n:"mali",f:"flustered",l:"thai",t:"…And you're on the beat this year. You've been practising in secret, haven't you?"}],lv3:[cN("The ramwong organiser comes looking for Mali: the lead dancer has suddenly fallen ill."),cP("Ramwong organiser","You, the girl in yellow. Could you lead the circle? I've watched you dance beautifully two years running."),{n:"mali",f:"flustered",l:"thai",t:"Me!? I only copied my mom. I never had lessons…"},{choice:[{t:"\"You're the best dancer in the circle. Go on.\"",then:[cN("Mali steps up with trembling hands, but once the music starts the whole circle turns with her.")]},{t:"\"I'll dance right at the front for you.\"",then:[cN("You dance at the very front. Mali watches you every beat and forgets she's leading the whole circle.")]}]},cN("When the song ends the whole square applauds, and the organiser hands her a jasmine garland."),{n:"mali",f:"happy",l:"thai",t:"I'll take it to Mom… and half of it is yours, Manager~"}],lv3t:"Leading the Circle"},
 lg_rin_sr:{lv2:[cN("The next night Rin sends a spreadsheet named 'lantern_experiment_v2'."),{n:"rin",f:"happy",l:"thai",t:"I released three more lanterns alone. All three fell."},{n:"rin",f:"flustered",l:"thai",t:"Statistical conclusion: the variable that makes lanterns fly is you. Next year we count together again."}],lv3:[cN("The next Loy Krathong, Rin arrives with a hundred sky lanterns in cardboard boxes."),{n:"rin",f:"happy",l:"thai",t:"I've flown my first. The other ninety-nine make up for every year I couldn't. I calculated it backwards."},cN("Two hours later you and Rin have counted to forty-seven ninety-nine times. Every lantern rises straight."),{choice:[{t:"\"Shall we count down for the last one?\"",then:[{n:"rin",f:"happy",l:"thai",t:"Counting down from forty-seven… I've never tried it. A new variable. Interesting."}]},{t:"\"Let the last one go whenever you want.\"",then:[{n:"rin",f:"flustered",l:"thai",t:"…Without counting? I've never let go of anything without counting."}]}]},cN("The hundredth lantern rises until you can't tell it from the stars."),{n:"rin",f:"happy",l:"thai",t:"That's a hundred… Next year we start again at one. Together."}],lv3t:"The Hundredth Lantern"},
 lg_ploy_sr:{lv2:[cN("A week later the teddy bear from Loy Krathong sits on Sirichai Camp's trophy shelf."),cN("One day it's gone, a note in its place: 'Borrowed to hug for one night. Back tomorrow. — Hero'"),{n:"ploy",f:"flustered",l:"thai",t:"…Don't look at me. No idea which hero."}],lv3:[cN("The next Loy Krathong, two hero masks are left at Sirichai Camp's gate with a note: '9 pm, in front of the temple'."),{n:"ploy",f:"happy",l:"thai",t:"Two heroes this year. That way nobody recognises either of us."},cN("The two heroes cover the whole fair. Ploy loses at darts to an eight-year-old and doesn't complain once."),{choice:[{t:"Ask Ploy to take off the mask for the fireworks",then:[{n:"ploy",f:"flustered",l:"thai",t:"…What if someone recognises me?"},cN("Nobody turns. Everyone is looking up at the fireworks. Only you are looking at Ploy.")]},{t:"Watch the fireworks in your masks",then:[{n:"ploy",f:"happy",l:"thai",t:"Heroes watching fireworks. No photos, no autographs… I wish tonight would last longer."}]}]},{n:"ploy",f:"happy",l:"thai",t:"Same again next year. Two heroes. Don't bring anyone else."}],lv3t:"Two Heroes at the Fair"},
 lg_fah_sr:{lv2:[cN("After the festival Fah sends a photo: the two krathongs caught together at the lock at the end of the canal."),{n:"fah",f:"happy",l:"thai",t:"See! They stuck together all the way! I followed them. I walked two kilometres!"},{n:"fah",f:"flustered",l:"thai",t:"…Not because I was worried. I just wanted to know if the wonky one made it."}],lv3:[cN("The next Loy Krathong, Fah sits sewing krathongs on the camp porch all afternoon. This time there are three."),{n:"fah",f:"pout",l:"thai",t:"Don't ask! …Fine. The third one's yours, and you have to sew some of it. I only did half."},cN("The third krathong is even wonkier than last year's wonky one. Fah laughs until she cries."),{choice:[{t:"\"Wonky's good. Everyone'll know whose it is.\"",then:[{n:"fah",f:"happy",l:"thai",t:"You're right! There's only one this ugly on the whole river."}]},{t:"\"Can you help me sew it straight?\"",then:[{n:"fah",f:"flustered",l:"thai",t:"…We can sew it together, hands and all. Don't tell anyone I was nice."}]}]},cN("Three krathongs drift in a line, the neat one leading and two wonky ones close behind, never drifting apart."),{n:"fah",f:"happy",l:"thai",t:"Nobody has to float alone any more. Not me, not the wonky ones."}],lv3t:"The Third Krathong"},
 lg_team_ssr:{lv2:[cN("The Loy Krathong group photo comes back. The flash has given everyone red eyes."),{n:"fah",f:"happy",l:"thai",t:"Haha, everyone looks like a ghost! This is my favourite photo!"},{n:"ploy",f:"happy",l:"thai",t:"I'd like a copy… Not for anything. Just to keep."}],lv3:[cN("A year later the municipality asks Sirichai Camp to lead the giant krathong parade with long drums."),{n:"coach",t:"A long-drum parade moves on one beat. Lose it and the whole town sees."},{n:"rin",f:"happy",l:"thai",t:"I've analysed the song: 132 beats per minute. We can be off by thirty milliseconds at most."},{n:"fah",f:"happy",l:"thai",t:"I'm taking the biggest drum!"},{n:"ploy",f:"flustered",l:"thai",t:"…I'll just carry the sign at the front. No dancing."},cN("The Manager is handed the lead drum. The whole parade waits."),{n:"kati",f:"happy",l:"thai",t:"Manager! Give us the first beat!"}],lv3t:"Sirichai Camp's Long-Drum Parade",mg:"bag",mgt:"Lead the parade on the long drum"},
};
Object.entries(CARD_LV).forEach(([id,X])=>{const C=CARDS[id];if(!C)return;if(X.main&&!C.mainDone){C.steps=C.steps.concat(X.main);C.mainDone=1;}C.lv2=X.lv2;C.lv3=X.lv3;C.lv3t=X.lv3t;if(X.mg){C.mg=X.mg;C.mgt=X.mgt;}C.rev=1;});
// v1.86 batch 2: one-copy story cards can't level, so their own stories grow instead (✦NEW for readers who saw the short version)
const CARD_MAIN={
 e_beatploy:[{n:"nar",t:"Kati walks in, gloves still on, and stops in the doorway."},{n:"kati",f:"happy",l:"fight",t:"Ploy… I came to say thank you. If you weren't that good, I'd never have got this good."},{n:"ploy",f:"flustered",l:"fight",t:"…Thanking the person you just beat? Everyone at Sirichai is strange."},{n:"nar",t:"Ploy holds out her half-wrapped hand. Kati grips it tight."},{n:"ploy",f:"happy",l:"fight",t:"Next time, nobody thanks anybody. We just fight with everything we've got."}],
 e_fahjoin:[{n:"nar",t:"On her first night Fah can't sleep and sneaks out to the bench in front of the camp."},{n:"fah",f:"sad",l:"casual",t:"It's so quiet… At Golden Tiger there were fans whirring and coaches yelling all night. I got used to the noise."},{n:"coach",t:"(Coach Daeng sets down a hot Ovaltine beside her) Can't sleep? Drink this. It's this quiet every night. You'll get used to it."},{n:"fah",f:"flustered",l:"casual",t:"…Coach Daeng's nicer than I thought. Don't tell anyone I said that."},{n:"fah",f:"happy",l:"casual",t:"Tomorrow I'm getting up before everyone! The first piece of omelette is mine!"}],
 e_ployjoin:[{n:"nar",t:"Three weeks later Ploy leans her crutch against the wall and walks on her own for the first time."},{n:"kati",f:"happy",l:"casual",t:"Ploy's walking!! Mali! Rin! Come look!"},{n:"ploy",f:"flustered",l:"casual",t:"Keep it down, Kati… I'm walking, not winning a world title."},{n:"ploy",f:"happy",l:"casual",t:"Still… this is the first place anyone's been happy for me about something that isn't winning."},{n:"ploy",f:"happy",l:"casual",t:"I'll make the tea from now on. Every morning, five o'clock. Don't oversleep."}],
 h_kati:[{n:"nar",t:"Ten minutes later Kati's door creaks open again."},{n:"kati",f:"flustered",l:"casual",t:"…I forgot to say. Sweet dreams."},{n:"nar",t:"The door bangs shut, followed by the sound of Kati flopping onto her bed."},{n:"coach",t:"(From the next room) It's late! Are you sleeping or playing drums in there!"},{n:"kati",f:"happy",l:"casual",t:"Sorry, Coach! …I'm just a bit too happy, that's all."}],
 h_mali:[{n:"nar",t:"Mali seals the envelope and drags you to the postbox outside the market."},{n:"mali",f:"flustered",l:"casual",t:"Let's post it together. One, two… Manager! I didn't say three yet!"},{n:"nar",t:"The letter drops into the box with a soft thump."},{n:"mali",f:"happy",l:"casual",t:"It's sent… The first one I've ever really sent."},{n:"mali",f:"happy",l:"casual",t:"No running away now, Manager. Mom's waiting for that visit~"}],
 h_rin:[{n:"nar",t:"Rin closes the notebook and slides the whole thing across to you."},{n:"rin",f:"happy",l:"casual",t:"Keep this notebook. The most important data should stay with the variable it's about."},{n:"rin",f:"flustered",l:"casual",t:"And in book fourteen, the first page gets a new equation. With two variables."},{n:"rin",f:"happy",l:"casual",t:"You don't have to guess who the second variable is. The answer's sitting right here."}],
 h_ploy:[{n:"nar",t:"Ploy picks up another flat stone and hands it to you."},{n:"ploy",f:"happy",l:"casual",t:"Your turn. If it skips more than seven times, your prize is… hmm. I'll think of something."},{n:"nar",t:"Your stone skips three times and sinks."},{n:"ploy",f:"happy",l:"casual",t:"Haha, three. Never mind. Come and practise tomorrow. Same place, same time."},{n:"ploy",f:"flustered",l:"casual",t:"…That's not asking you on a date. It's stone-skipping practice. Understand?"}],
 h_fah:[{n:"nar",t:"The whole camp is peeking from behind the windows. Kati and Mali whisper louder than most people shout."},{n:"fah",f:"pout",l:"casual",t:"They're watching!! …Whatever! I'm not embarrassed!"},{n:"fah",f:"flustered",l:"casual",t:"…Maybe a little."},{n:"nar",t:"Fah raises your hand high, like a referee announcing the winner."},{n:"fah",f:"happy",l:"casual",t:"Announcement! Sirichai Camp's Manager belongs to this sky-after-rain! Anyone who disagrees can fight me!"}],
 m_baghard:[{n:"nar",t:"That night the blank chart really is taped to Rin's wall, with tiny writing underneath:"},{n:"nar",t:"'The day there was nothing to fix. This team is good enough.'"},{n:"rin",f:"happy",l:"casual",t:"You read it? …Writing that small and you still saw it. Your eyesight is too good, Manager."}],
 m_livehot:[{n:"nar",t:"Customer number thirty-one turns out to be Auntie Taew from the som tam stall."},{n:"npc",who:"Auntie Taew",t:"Never mind, dear, I'll wait for the next batch. But I want everyone's signature on it."},{n:"fah",f:"happy",l:"casual",t:"Mine's going to be the biggest! The whole back of the shirt!"},{n:"rin",f:"happy",l:"casual",t:"I'll sign small in the bottom right corner to leave room for everyone… in calculated proportion."}],
 e_champ:[{n:"nar",t:"Next morning the whole lane crowds the gate. Auntie Taew brings three mortars of som tam; the old silversmith brings silk to wrap the belt."},{n:"kati",f:"happy",l:"casual",t:"Why is everyone here!? …To see the belt?"},{n:"coach",t:"To see a camp that came back from the dead. Ten years ago nobody on this lane believed Sirichai would survive."},{n:"nar",t:"Kati lifts the belt overhead. The lane claps so loudly the neighbour's fighting cock starts crowing."},{n:"kati",f:"happy",l:"casual",t:"Come back next year! Sirichai will bring home a second one!"}],
};
Object.entries(CARD_MAIN).forEach(([id,L])=>{const C=CARDS[id];if(!C||C.mainDone2)return;C.steps=C.steps.concat(L);C.mainDone2=1;C.rev=Math.max(C.rev||0,1);});
// v1.86 batch 3: N/R cards — gacha/Loy cards gain Lv.2 epilogues and Lv.3 scenes, story cards grow their main story
const CARD_LV3={
 g_kati_n:{main:[{n:"kati",f:"happy",l:"casual",t:"This one's Mali's, this one's Rin's. I remember every single one, from the tear at the thumb."},{n:"nar",t:"A gust blows one wrap off the line and it lands right on your shoulder."},{n:"kati",f:"flustered",l:"casual",t:"Ah, that one's mine! …Could you peg it back up for me, Manager?"}],lv2:[{n:"nar",t:"That evening Kati takes down the dry wraps and rolls them neatly into a basket."},{n:"kati",f:"happy",l:"casual",t:"The one you pegged up, I'm wearing it in my next fight."},{n:"kati",f:"flustered",l:"casual",t:"…It doesn't mean anything special. It's just the driest one."}],lv3:[{n:"nar",t:"On the camp's anniversary Kati hands you a cloth bag. Inside is a new pair of red wraps."},{n:"kati",f:"happy",l:"casual",t:"I bought them with my first fight purse. I saved them all year."},{n:"kati",f:"happy",l:"casual",t:"A manager should know how to wrap. I'll teach you. Left hand first, three times round the wrist."},{choice:[{t:"Hold out your hand for Kati to wrap",then:[{n:"nar",t:"Kati wraps very slowly, three times slower than she does her own, but nobody's in a hurry."}]},{t:"\"I'll do it myself, you watch.\"",then:[{n:"kati",f:"happy",l:"casual",t:"Wrong! It's all loose… Come here, I'll redo it."}]}]},{n:"kati",f:"happy",l:"casual",t:"Now we've got matching wraps. Properly the same team."}],lv3t:"A New Pair of Wraps"},
 g_mali_n:{main:[{n:"nar",t:"Mali keeps the last sweet in her pocket instead of handing it out."},{n:"mali",f:"flustered",l:"train",t:"This one's yours, Manager… the sourest tamarind. I picked it myself~"}],lv2:[{n:"nar",t:"A week later a parcel from Mali's home arrives with three jars of tamarind sweets."},{n:"mali",f:"happy",l:"casual",t:"Mom sent them! She wrote 'Share some with the Manager'… How did she know?"},{n:"mali",f:"flustered",l:"casual",t:"…I never told Mom about that sweet. I really didn't."}],lv3:[{n:"nar",t:"On a day off Mali takes over the camp kitchen, simmering tamarind and sugar until the whole camp smells of it."},{n:"mali",f:"happy",l:"casual",t:"Mom's recipe. Simmer till it's sticky, then roll it into balls. Help me roll, Manager."},{n:"nar",t:"Mali's sweets are all perfectly round. Yours include hearts, stars, and shapes nobody can identify."},{choice:[{t:"\"This one's shaped like you.\"",then:[{n:"mali",f:"flustered",l:"casual",t:"How is that like me!? …But I'm keeping this one. Not eating it."}]},{t:"Sneak a taste while rolling",then:[{n:"mali",f:"flustered",l:"casual",t:"Manager! That's five already! …Are they good?"}]}]},{n:"mali",f:"happy",l:"casual",t:"Next year I'll send these to Mom and tell her the Manager helped make them."}],lv3t:"Mom's Sweet Recipe"},
 g_rin_n:{main:[{n:"nar",t:"That week Rin's stats pages have more green ink than ever."},{n:"rin",f:"happy",l:"casual",t:"Fighter performance is up 8% in green-heavy weeks. I recommend you keep smiling. For the camp's sake."}],lv2:[{n:"nar",t:"Rin's green pen runs dry mid-sentence."},{n:"rin",f:"flustered",l:"casual",t:"…It ran out faster than red and blue combined. I didn't predict that."},{n:"nar",t:"Next morning there's a new box of green pens on Rin's desk, no name attached."},{n:"rin",f:"happy",l:"casual",t:"…Thank you, whoever you are. Whoever smiles a lot."}],lv3:[{n:"nar",t:"Rin has been standing in the stationery shop for fifteen minutes, torn between two pens."},{n:"rin",f:"flustered",l:"casual",t:"I want a fourth colour. For logging the times… you smile at me, not the fighters."},{n:"rin",f:"happy",l:"casual",t:"The variables have to be separated, or the data gets mixed."},{choice:[{t:"Pick pink for her",then:[{n:"rin",f:"flustered",l:"casual",t:"Pink… not very formal. But I'll use it."}]},{t:"Pick purple for her",then:[{n:"rin",f:"happy",l:"casual",t:"Purple sits between red and blue, between a miss and a hit… Fitting."}]}]},{n:"nar",t:"The next week a fourth colour appears in Rin's stats. Not much of it, but every single day."}],lv3t:"The Fourth Colour"},
 g_ploy_n:{main:[{n:"nar",t:"You sit down quietly beside Ploy and don't reach for the cat."},{n:"nar",t:"Two minutes later the cat wanders back on its own and rubs its head against Ploy's knee."},{n:"ploy",f:"flustered",l:"casual",t:"…It came back because you sat quietly with it. Not because of me."}],lv2:[{n:"nar",t:"The cat starts waiting at the pier every evening, right when Ploy goes running."},{n:"ploy",f:"happy",l:"casual",t:"I've named it 'Referee'. It watches me run like it's scoring me."},{n:"ploy",f:"flustered",l:"casual",t:"…Don't laugh. It's a great name."}],lv3:[{n:"nar",t:"It rains all night. In the morning Ploy is at Sirichai's gate, a soaked cat poking out of her raincoat."},{n:"ploy",f:"sad",l:"casual",t:"Golden Tiger doesn't allow pets… Could your camp take it? Just for a while."},{n:"coach",t:"This camp takes in anyone with nowhere to go. Cats included. Hand it here."},{choice:[{t:"\"You can visit Referee every day.\"",then:[{n:"ploy",f:"happy",l:"casual",t:"…Every day? Then I'll run past here every evening."}]},{t:"Lift the cat out of Ploy's raincoat",then:[{n:"nar",t:"The cat doesn't struggle, but keeps mewing softly back at Ploy the whole way in."}]}]},{n:"ploy",f:"happy",l:"casual",t:"Take care, Referee… and keep an eye on this camp's Manager for me."}],lv3t:"Referee Moves House"},
 g_fah_n:{main:[{n:"nar",t:"For photo thirty-one, Fah pulls you into the frame."},{n:"fah",f:"happy",l:"casual",t:"This one! My face is the silliest, but I love it most!"},{n:"fah",f:"flustered",l:"casual",t:"…Don't post it. I'm making it my wallpaper. Nobody else gets to see."}],lv2:[{n:"nar",t:"Three days later Mali catches a glimpse of Fah's phone while she naps in the lounge."},{n:"mali",f:"happy",l:"casual",t:"Fah's wallpaper is a couple photo!! I saw it!!"},{n:"fah",f:"flustered",l:"casual",t:"Mali!!! …It's not a couple photo! Someone just… walked into the frame!"}],lv3:[{n:"nar",t:"At next year's temple fair Fah drags you into a sticker photo booth. The curtain drops: just the two of you and a square screen."},{n:"fah",f:"happy",l:"casual",t:"Four shots! I planned poses all last night. First one: angry cat!"},{n:"nar",t:"Shot one: angry cat. Shot two: punching the camera. Shot three: Fah laughing too hard to pose."},{choice:[{t:"Shot four: make a heart together",then:[{n:"fah",f:"flustered",l:"casual",t:"…I didn't practise that one! …Fine. Just one."}]},{t:"Shot four: lift Fah up like a trophy",then:[{n:"fah",f:"happy",l:"casual",t:"Whoa! I'm the trophy? …The best-looking trophy in the world!"}]}]},{n:"fah",f:"happy",l:"casual",t:"I'm sticking this on the back of my phone. If anyone asks, you're my sparring partner."}],lv3t:"The Sticker Booth"},
 lg_kati_n:{lv2:[{n:"nar",t:"Your helmet-shaped krathong floats further than all seven of Kati's pretty ones."},{n:"kati",f:"happy",l:"thai",t:"See! The helmet shape handles the wind better! I'm writing down the design."},{n:"kati",f:"flustered",l:"thai",t:"…Fold me another one next year. I'm done with pretty ones."}],lv3:[{n:"nar",t:"Next Loy Krathong, Kati sets up a stall at the gate. The sign reads: 'Helmet-shaped krathong, Manager's recipe'."},{n:"kati",f:"happy",l:"thai",t:"They're selling like crazy! The kids on our lane love them. Say they look tough, like boxers."},{n:"nar",t:"By closing there's one left, and Kati keeps it beside her all night."},{choice:[{t:"\"Not selling the last one?\"",then:[{n:"kati",f:"flustered",l:"thai",t:"Not this one. You folded it… I'm floating it with you."}]},{t:"Help Kati count the takings",then:[{n:"nar",t:"Kati puts half the money in the temple donation box and spends the rest on khanom khrok for the whole camp."}]}]},{n:"kati",f:"happy",l:"thai",t:"I didn't wish for anything this year. I already have everything."}],lv3t:"The Krathong Stall at the Gate"},
 lg_kati_r:{lv2:[{n:"nar",t:"The next day Kati mumbles all day, every sentence sounding like there's a sweet in her mouth."},{n:"coach",t:"Kati, I can't understand a word today. You ate hot khanom khrok, didn't you?"},{n:"kati",f:"flustered",l:"thai",t:"Nuh-uh, Coash! I didn' eat any khanom khrok!"}],lv3:[{n:"nar",t:"The next year the same boat stall is short-handed, and the owner waves Kati over."},{n:"npc",who:"Khanom khrok vendor",t:"It's the girl who burnt her tongue last year! Help me pour the batter and you eat free."},{n:"nar",t:"Kati pours, you scoop. The first tray comes out lopsided; by the third the vendor is praising you."},{choice:[{t:"Blow on one before feeding it to Kati",then:[{n:"kati",f:"flustered",l:"thai",t:"…No burnt tongue this year. My face is burning instead."}]},{t:"Challenge Kati to a scooping contest",then:[{n:"kati",f:"happy",l:"thai",t:"I win! …She says it's a tie. She's biased towards you!"}]}]},{n:"kati",f:"happy",l:"thai",t:"Let's help her again next full moon. Ones you make yourself taste so much better."}],lv3t:"Khanom Khrok, Manager-made"},
 lg_mali_n:{lv2:[{n:"nar",t:"The next year Mali bakes two bread krathongs, one big and one small."},{n:"mali",f:"happy",l:"thai",t:"The small one goes to the fish first, to lure them away. Then the big one survives till I finish wishing~"},{n:"mali",f:"flustered",l:"thai",t:"I've been planning this all year. No laughing."}],lv3:[{n:"nar",t:"Mali's plan lasts three seconds. The biggest catfish in the river swims straight past the small one and goes for the big one."},{n:"mali",f:"flustered",l:"thai",t:"This fish is smarter than me!! Manager, help!"},{choice:[{t:"Hand Mali the bread krathong you baked",then:[{n:"mali",f:"happy",l:"thai",t:"You baked one too!? …It's so lopsided the fish won't dare touch it~"}]},{t:"Help Mali wish faster",then:[{n:"nar",t:"You and Mali put your palms together and wish faster than ever, finishing just before it sinks."}]}]},{n:"mali",f:"happy",l:"thai",t:"Next year I'll bake the fish their own. One for them, one for us."}],lv3t:"The Boss Catfish"},
 lg_mali_r:{lv2:[{n:"nar",t:"A month later a cloth parcel appears on the Manager's desk: a handwoven cotton shirt in the same colour as Mali's outfit."},{n:"mali",f:"happy",l:"thai",t:"Try it on! …A perfect fit! My tape measure never lies~"},{n:"mali",f:"flustered",l:"thai",t:"…And neither does the number on that special page."}],lv3:[{n:"nar",t:"The next Loy Krathong, all of Sirichai Camp marches in the giant krathong parade wearing outfits Mali made."},{n:"npc",who:"Parade announcer",t:"Sirichai Boxing Camp, everyone! Best outfits in the parade this year. Who made them?"},{n:"mali",f:"flustered",l:"thai",t:"Me! …I sewed all month. Pricked my fingers seventeen times."},{choice:[{t:"Raise Mali's hand so the crowd can cheer",then:[{n:"mali",f:"happy",l:"thai",t:"Manager! …The whole street is clapping for me~"}]},{t:"\"Mine's the best in the parade.\"",then:[{n:"mali",f:"flustered",l:"thai",t:"Of course it is. I put the most care into that one."}]}]},{n:"mali",f:"happy",l:"thai",t:"Next year I'll sew for the whole lane, so our camp gets its own parade."}],lv3t:"Matching Outfits in the Parade"},
 lg_rin_n:{lv2:[{n:"nar",t:"Three days later the municipality calls Rin asking to use her data for an anti-foam-krathong campaign."},{n:"rin",f:"happy",l:"thai",t:"My data will be on a riverside billboard. Red numbers, a metre tall."},{n:"rin",f:"flustered",l:"thai",t:"…I asked them to put Sirichai Camp's name underneath. Not mine."}],lv3:[{n:"nar",t:"The next Loy Krathong, Rin is head of the municipality's counting volunteers, complete with a lanyard."},{n:"rin",f:"happy",l:"thai",t:"This year I have one assistant counter. The left side of the pier is yours."},{n:"nar",t:"At 1 a.m. the two sides differ by exactly three."},{choice:[{t:"\"I must have miscounted.\"",then:[{n:"rin",f:"happy",l:"thai",t:"Only 0.07% off. Excellent for a beginner."}]},{t:"\"Are those three ours?\"",then:[{n:"rin",f:"flustered",l:"thai",t:"…Caught. I counted our own krathongs at the start. Personal data."}]}]},{n:"rin",f:"happy",l:"thai",t:"Be my assistant again next year. The position isn't open to anyone else."}],lv3t:"The Krathong Count Volunteers"},
 lg_rin_r:{lv2:[{n:"nar",t:"Rin goes through the photos and deletes the chin-only one."},{n:"rin",f:"flustered",l:"thai",t:"I'm keeping the one with my finger over half of it… It's the first photo I ever meant to take with someone."},{n:"rin",f:"happy",l:"thai",t:"I'm going to learn selfies. I've already read three articles."}],lv3:[{n:"nar",t:"A year later Rin raises the phone at exactly forty-five degrees, faces the light and counts to three in her head."},{n:"rin",f:"happy",l:"thai",t:"This angle distorts the face least, and side light softens the shadows. Smile on three."},{n:"nar",t:"The photo is flawless. Rin stares at the screen."},{choice:[{t:"\"Better than the finger one.\"",then:[{n:"rin",f:"flustered",l:"thai",t:"…I still like the finger one more. No statistical reason."}]},{t:"Snap another while Rin's off guard",then:[{n:"rin",f:"flustered",l:"thai",t:"That's not in the method! …Send me that one."}]}]},{n:"rin",f:"happy",l:"thai",t:"These two go in a folder called 'Important Data'."}],lv3t:"Selfie by the Numbers"},
 lg_ploy_n:{lv2:[{n:"nar",t:"You really do take a photo with the billboard and send it to Ploy."},{n:"ploy",f:"happy",l:"thai",t:"(Sends back a grinning tiger sticker) …Make it your profile picture, if you dare."},{n:"ploy",f:"flustered",l:"thai",t:"(Five minutes later) Wait, kidding! Don't actually do it!"}],lv3:[{n:"nar",t:"A year later the drinks company wants a new Thai-dress billboard. Ploy agrees on one condition: it's shot at Sirichai Camp."},{n:"npc",who:"Ad photographer",t:"Ploy, can you do last year's smile? That one sold really well."},{n:"ploy",f:"flustered",l:"thai",t:"That smile took forty takes… Could you stand behind the camera?"},{choice:[{t:"Stand behind the camera and pull faces",then:[{n:"nar",t:"Ploy beams from the first shot. The photographer calls it the fastest shoot of his career."}]},{t:"Just stand behind the camera and nod",then:[{n:"nar",t:"Ploy looks at you and smiles on her own. They have the shot by take three."}]}]},{n:"ploy",f:"happy",l:"thai",t:"The new billboard has Sirichai's logo in the corner. I asked for it. Call it location rent."}],lv3t:"A New Billboard at Sirichai"},
 lg_ploy_r:{lv2:[{n:"nar",t:"That night Ploy floats this year's krathong with a small folded paper tucked inside."},{n:"ploy",f:"sad",l:"thai",t:"The receipt for those fifty baht, from more than ten years ago. I've kept it in my wallet all this time."},{n:"ploy",f:"happy",l:"thai",t:"Time to let it go… That krathong finally gets to float."}],lv3:[{n:"nar",t:"A year later Ploy brings five young Golden Tiger trainees who couldn't go home to the festival."},{n:"ploy",f:"happy",l:"thai",t:"Fifty baht each. Buy the one you like, and you have to float it. No holding it till the candle dies."},{n:"nar",t:"The five scatter through the stalls, Ploy checking on each like the eldest sister."},{choice:[{t:"\"You're a good big sister.\"",then:[{n:"ploy",f:"flustered",l:"thai",t:"…I'm just doing what I wish someone had done for me at twelve."}]},{t:"Help Ploy light the kids' candles",then:[{n:"nar",t:"Five candles light together; the kids count one, two, three and let go at once."}]}]},{n:"ploy",f:"happy",l:"thai",t:"I'll bring them again next year… and to your camp too. They should learn boxing isn't only about winning."}],lv3t:"Fifty Baht"},
 lg_fah_n:{lv2:[{n:"nar",t:"On the quiet side of the market Fah lights the giant firecracker and dives behind you."},{n:"nar",t:"BANG! Every bird in the tree takes off."},{n:"fah",f:"happy",l:"thai",t:"Hahaha, see! Now the whole market knows I'm here!"},{n:"fah",f:"flustered",l:"thai",t:"…But I hid behind you. Don't tell anyone."}],lv3:[{n:"nar",t:"A year later the firecracker stall owner calls Fah over."},{n:"npc",who:"Firecracker auntie",t:"Silver-top, this year you get to light the opening firework. You were my best customer last year."},{n:"fah",f:"happy",l:"thai",t:"Really, Auntie!! I get to light the opening firework!!"},{choice:[{t:"Hold the lighter for Fah",then:[{n:"fah",f:"happy",l:"thai",t:"You hold the flame, I light it. Teamwork! …Don't run off yet!"}]},{t:"Stand back and cheer",then:[{n:"fah",f:"flustered",l:"thai",t:"Why are you so far away! …Come closer. I'm not scared, I just want you to see."}]}]},{n:"nar",t:"The festival's first firework soars over the river. Fah doesn't flinch at all; she was holding your arm before she lit it."}],lv3t:"Lighting the Opening Firework"},
 lg_fah_r:{lv2:[{n:"nar",t:"Three more fireworks burst. Fah keeps hold of your arm through every one."},{n:"fah",f:"flustered",l:"thai",t:"…I'm not scared of this one. I'm just holding on."},{n:"fah",f:"happy",l:"thai",t:"Letting go now would be weirder. I'll just hold on till they're done!"}],lv3:[{n:"nar",t:"A year later Fah leads you up onto a shop roof, with the firecracker auntie's blessing. The best view at the festival."},{n:"fah",f:"happy",l:"thai",t:"You can see the whole river from here! And it's not as loud as down there. I scouted it."},{n:"nar",t:"The biggest firework bursts overhead again. Fah doesn't flinch, but she shuffles a little closer."},{choice:[{t:"\"Not scared this year?\"",then:[{n:"fah",f:"flustered",l:"thai",t:"Well, someone's sitting next to me… I don't need to hold your arm."}]},{t:"Offer Fah your hand first",then:[{n:"fah",f:"happy",l:"thai",t:"…You've got me figured out again. Fine, I'll hold it!"}]}]},{n:"fah",f:"happy",l:"thai",t:"Same place next year, same roof. Don't bring anyone. There are exactly two seats."}],lv3t:"Fireworks from the Rooftop"},
};
const CARD_MAIN3={
 k_n1:[{n:"nar",t:"That night Kati patches spot eighteen with red tape instead of black like the rest."},{n:"kati",f:"happy",l:"train",t:"This one's red. It's the first one I didn't patch alone."},{n:"kati",f:"flustered",l:"train",t:"…You held the tape for me. That counts."}],
 k_r1:[{n:"nar",t:"The owner brings two extra bowls of soup and smiles at Kati."},{n:"npc",who:"Chicken rice owner",t:"Chai's granddaughter brought her boyfriend? Your grandpa said whoever you brought eats free."},{n:"kati",f:"flustered",l:"casual",t:"He's not my boyfriend, Uncle!! …But thank you for the treat."}],
 m_n1:[{n:"nar",t:"That evening a new garland hangs at Grandpa Chai's shrine, just a little prettier than the Manager's."},{n:"mali",f:"flustered",l:"casual",t:"Grandpa Chai's has to be prettier… Elders come first."},{n:"mali",f:"happy",l:"casual",t:"But I took longer on yours. I kept smiling while I strung it."}],
 m_r1:[{n:"nar",t:"The youngest pushes so close to the screen that all you see is a nose."},{n:"npc",who:"Mali's little brother",t:"Mister Manager! Look after Mali! She eats a LOT!"},{n:"mali",f:"flustered",l:"casual",t:"Don't say that!! …I'm hanging up! Bye-bye!"}],
 r_n1:[{n:"nar",t:"Rin turns to the next page for you, even though she said one page only."},{n:"rin",f:"happy",l:"casual",t:"This is the whole camp's stats. I'll keep going until the notebook's full."},{n:"rin",f:"flustered",l:"casual",t:"…And the next one, if you still want to read it."}],
 r_r1:[{n:"nar",t:"The third cup is long finished, but Rin hasn't moved."},{n:"rin",f:"happy",l:"casual",t:"I miscalculated. It wasn't the third cup that kept me here. It was the person across from me."},{n:"rin",f:"flustered",l:"casual",t:"…Same place tomorrow? I'll only order two, in case you order my third."}],
 p_n1:[{n:"nar",t:"Before leaving the room, Ploy turns back to look at you."},{n:"ploy",f:"flustered",l:"fight",t:"Your fighter… that left kick in round three. If it weren't for my knee, it would've folded me."},{n:"ploy",f:"happy",l:"fight",t:"Tell her I'll remember it. I remember everyone who almost got me."}],
 p_r1:[{n:"nar",t:"When your cup is empty, Ploy refills it without asking."},{n:"ploy",f:"happy",l:"casual",t:"I usually make just one cup… Lately I keep making too much. I need someone to help drink it."},{n:"ploy",f:"flustered",l:"casual",t:"I'll make too much again tomorrow. Just in case you're passing by."}],
 f_n1:[{n:"nar",t:"In the morning there's a single message from Fah, sent at 4 a.m."},{n:"fah",f:"flustered",l:"casual",t:"(Message) I dreamt about you… Not a nice dream! You stole my omelette!"},{n:"fah",f:"happy",l:"casual",t:"(Next message) Reply! Or I'm sending ten more stickers!"}],
 f_r1:[{n:"nar",t:"Fah takes out her vampire teeth and hands you a second pair."},{n:"fah",f:"happy",l:"casual",t:"Put them in! Two vampires are scarier than one! …No, cuter."},{n:"fah",f:"flustered",l:"casual",t:"Let's celebrate together next year too. I'll buy matching ghost costumes."}],
 f_pet:[{n:"nar",t:"That night the fluffy newcomer moves from the hand wraps to curl up on the Manager's shoes instead."},{n:"kati",f:"pout",l:"casual",t:"Not fair! It picked the Manager! I'm the one who bought its bowl!"},{n:"coach",t:"Animals know who runs the camp. Accept it."}],
 f_ny:[{n:"nar",t:"The last firework faded long ago, but nobody climbs down from the roof."},{n:"kati",f:"happy",l:"casual",t:"Next year I'll bring a mat up here, and khanom khrok. VIP seats need snacks."},{n:"kati",f:"flustered",l:"casual",t:"…Your seat's next to mine, Manager. No sitting anywhere else."}],
 f_kt:[{n:"nar",t:"The eighth petal drifts over, catches on your krathong, and the two float off together until they're out of sight."},{n:"kati",f:"flustered",l:"casual",t:"…They just stuck together. I didn't aim it."},{n:"kati",f:"happy",l:"casual",t:"I think Grandpa's saying the one who hadn't arrived yet… has arrived."}],
 f_sk:[{n:"nar",t:"Coach Daeng grins wider than he has all year, sweeping the hose round the yard until everyone's soaked."},{n:"coach",t:"In Chai's day this camp splashed all Songkran until the well ran dry. First time it's been this lively since."},{n:"kati",f:"happy",l:"casual",t:"Next year I'm buying my own hose! Two metres longer than yours!"}],
 b_kati:[{n:"nar",t:"Kati blows out the candle and hands you the khanom khrok it was standing in."},{n:"kati",f:"happy",l:"casual",t:"Grandpa said the one with the candle is the lucky one. It goes to the most important person."},{n:"kati",f:"flustered",l:"casual",t:"…Last year I ate it myself because there was no one. This year there is."}],
 b_mali:[{n:"nar",t:"Three days later Mali gets a photo from home: her siblings holding a completely squashed cake, all grinning."},{n:"mali",f:"happy",l:"casual",t:"The cake got totally squashed, haha. But they say it's the best in the world."},{n:"mali",f:"flustered",l:"casual",t:"Next year I'm taking you home to blow out the candles. Then the cake won't get squashed~"}],
 b_rin:[{n:"nar",t:"Rin unwraps the gift so carefully the paper doesn't tear at all."},{n:"rin",f:"happy",l:"casual",t:"I'm keeping the wrapping paper… Not because I'm touched. It folds very neatly, geometrically."},{n:"rin",f:"flustered",l:"casual",t:"…That's a lie. I'm touched."}],
 b_ploy:[{n:"nar",t:"At midnight the whole city counts down to the new year. Ploy quietly counts down to her birthday instead."},{n:"ploy",f:"happy",l:"casual",t:"Three, two, one… Happy birthday, Ploy. This year I'm not saying it alone."},{n:"ploy",f:"flustered",l:"casual",t:"Next year you count for me. Then I get to hear it too."}],
 b_fah:[{n:"nar",t:"At the end of the market Fah gives you the last sweet in her basket."},{n:"fah",f:"happy",l:"casual",t:"Saved the last one for you! The silver-haired witch doesn't give these to just anyone!"},{n:"fah",f:"flustered",l:"casual",t:"…Next birthday, you dress up as my vampire partner. No saying no."}],
 m_bag:[{n:"nar",t:"When the song ends Coach Daeng walks to the old speaker and presses play again."},{n:"coach",t:"Again. This time I'm kicking too… Forty years. I'm keeping up at least once."},{n:"kati",f:"happy",l:"fight",t:"Coach is keeping up!! Look, Manager, every single beat!"}],
 m_tam:[{n:"nar",t:"Auntie Taew comes over and pats Mali's shoulder."},{n:"npc",who:"Auntie Taew",t:"With hands like that, whenever you quit boxing, open a stall next to mine. Rent-free."},{n:"mali",f:"happy",l:"casual",t:"I'm not quitting, Auntie! But when we're old, the Manager and I will open a som tam stall together~"}],
 m_live:[{n:"nar",t:"The second live stream gets twelve viewers. One is Auntie Taew, another the old silversmith."},{n:"kati",f:"happy",l:"casual",t:"Four times the viewers! Rin says that's 300% growth."},{n:"kati",f:"flustered",l:"casual",t:"…And Coach ordered another shirt. Coach, you already have three camp shirts."}],
};
Object.entries(CARD_LV3).forEach(([id,X])=>{const C=CARDS[id];if(!C)return;if(X.main&&!C.mainDone){C.steps=C.steps.concat(X.main);C.mainDone=1;}C.lv2=X.lv2;C.lv3=X.lv3;C.lv3t=X.lv3t;C.rev=Math.max(C.rev||0,1);});
Object.entries(CARD_MAIN3).forEach(([id,L])=>{const C=CARDS[id];if(!C||C.mainDone3)return;C.steps=C.steps.concat(L);C.mainDone3=1;C.rev=Math.max(C.rev||0,1);}); // end batch 3

// ===== v1.88 camp lottery — three draws a year; Coach Daeng asks the manager to pick one of six tickets, results come by mail two weeks later =====
const LOTTO_WK=[10,24,38],LOTTO_COST=80,LOTTO_PRIZE={first:60000,last3:4000,last2:2000};
const lottoSt=G=>{G.lotto=G.lotto||{draws:[]};return G.lotto;};
const lottoDraw=(G,i)=>lottoSt(G).draws.find(d=>d.season===(G.season||1)&&d.i===i);
function lottoTickets(G,i){const r=mulberry32((G.seed||1)*977+(G.season||1)*131+i*17+5);return Array.from({length:6},()=>String(Math.floor(r()*1e6)).padStart(6,"0"));}
function lottoBuy(G,i,k){if(lottoDraw(G,i))return null;const nums=lottoTickets(G,i),pick=k==null?null:nums[k];if(pick)G.cash-=LOTTO_COST;
  const d={season:G.season||1,i,wk:G.week,abs:gameWeek(G),pick,tk:k,res:null,done:false};const L=lottoSt(G);L.draws.push(d);L.draws=L.draws.slice(-12);L.ask=null;return d;}
function lottoResult(G,d){const r=mulberry32((G.seed||1)*7919+d.season*313+d.i*29+1);const x=r(),out=x<.02?"first":x<.10?"last3":x<.30?"last2":"none";
  const rn=n=>String(Math.floor(r()*Math.pow(10,n))).padStart(n,"0"),p=d.pick||"000000";let first=rn(6),l3=rn(3),l2=rn(2);
  if(out==="first")first=p;else while(first===p)first=rn(6);
  if(out==="last3")l3=p.slice(-3);else while(l3===p.slice(-3))l3=rn(3);
  if(out==="last2")l2=p.slice(-2);else while(l2===p.slice(-2))l2=rn(2);
  d.res={first,l3,l2,out,prize:LOTTO_PRIZE[out]||0};return d.res;}
function lottoWeekly(G){const L=lottoSt(G);
  if(L.ask!=null&&!LOTTO_WK.some((w,k)=>k===L.ask&&G.week>=w&&G.week<=w+2))L.ask=null;
  for(const d of L.draws)if(d.pick&&!d.res&&gameWeek(G)>=d.abs+2){lottoResult(G,d);
    addMail(G,{kind:"lotto",draw:d.season+"_"+d.i,from:"Auntie Jan, lottery stall by the market",title:"This draw's results are in!",body:"I've checked them for you. Hold your ticket up against these and see!"});}}
const LOTTO_COL=[["#f6c9d4","#b8536f"],["#cde9c9","#3f8a4f"],["#cfe0f6","#3c6fb0"],["#f6e3b4","#b07a1c"],["#e3d1f2","#7a4fb0"],["#f3d2b8","#b0603c"]];
const LOTTO_DIG={0:"111101101101111",1:"010110010010111",2:"111001111100111",3:"111001111001111",4:"101101111001001",5:"111100111001111",6:"111100111101111",7:"111001001010010",8:"111101111101111",9:"111101111001111"};
const _ltk={};
function lottoTicketURL(num,ci,hl){const key=num+"|"+ci+"|"+(hl||0);if(_ltk[key])return _ltk[key];const S=3,W=96,H=46,c=document.createElement("canvas");c.width=W*S;c.height=H*S;const x=c.getContext("2d");
  const P=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a*S,b*S,w*S,h*S);};const [bg,ink]=LOTTO_COL[ci%6];
  P(0,0,W,H,ink);P(1,1,W-2,H-2,bg);for(let y=3;y<H-2;y+=4)P(1,y,2,2,"#ffffff");P(4,4,W-8,9,ink);P(5,5,W-10,7,bg);
  x.fillStyle=ink;x.font=`700 ${6*S}px "IBM Plex Sans Thai","Chakra Petch",sans-serif`;x.textBaseline="middle";x.fillText("Fair ticket",8*S,8.7*S);x.textAlign="right";x.fillText("฿80",(W-7)*S,8.7*S);
  /* a little pixel elephant in the corner */const el=["0110000","1111110","1111111","1111101","1101100","1001000"];el.forEach((row,yy)=>[...row].forEach((v,xx)=>{if(v==="1")P(80+xx,30+yy,1,1,ink);}));
  const dg=String(num).split(""),dw=3*2,gap=3,tot=dg.length*dw+(dg.length-1)*gap,x0=Math.round((W-tot)/2)-4;
  dg.forEach((d,k)=>{const on=hl&&k>=6-hl;const m=LOTTO_DIG[d];const ox=x0+k*(dw+gap);if(on)P(ox-1,17,dw+2,13,"#f2c94c");for(let r=0;r<5;r++)for(let cc=0;cc<3;cc++)if(m[r*3+cc]==="1")P(ox+cc*2,18+r*2,2,2,on?"#2a1d2e":ink);});
  P(4,H-6,40,1,ink);P(4,H-4,26,1,ink);_ltk[key]=c.toDataURL();return _ltk[key];}
function lottoPickHTML(i){const N=lottoTickets(G,i);return `<h2>Pick a number for Coach · Draw ${i+1}</h2><p class="meta">Pick 1 ticket, ฿80 each. Results arrive by mail in 2 weeks.</p>
  <div class="ltgrid">${N.map((n,k)=>`<button class="ltk" data-act="lottobuy" data-v="${k}" aria-label="Ticket ${n}" ${G.cash<LOTTO_COST?"disabled":""}><img src="${lottoTicketURL(n,k)}" alt=""></button>`).join("")}</div>
  <div class="mfoot"><button class="btn ghost" data-act="lottoskip">Skip this draw</button></div>`;}
function lottoLetterAct(m){const [s,i]=String(m.draw).split("_").map(Number),d=lottoSt(G).draws.find(x=>x.season===s&&x.i===i);if(!d||!d.res)return "";const R=d.res,hl=R.out==="first"?6:R.out==="last3"?3:R.out==="last2"?2:0;
  return `<div class="ltres"><div><small>First prize</small><b class="num">${R.first}</b></div><div><small>Last 3 digits</small><b class="num">${R.l3}</b></div><div><small>Last 2 digits</small><b class="num">${R.l2}</b></div></div>
  <div class="ltmine"><small>Your ticket</small><img src="${lottoTicketURL(d.pick,d.tk||0,hl)}" alt="${d.pick}"></div>
  ${d.done?`<p class="meta center">${R.prize?"Cashed in "+fmt(R.prize):"Torn up"}</p>`:R.prize?`<p class="lamt take">+${fmt(R.prize)}</p><button class="btn primary" data-act="lottoclaim" data-v="${m.id}">Cash it in ${fmt(R.prize)}</button>`:`<p class="meta center">Not a single prize…</p><button class="btn" data-act="lottoclaim" data-v="${m.id}">Tear it up</button>`}`;}
const LOTTO_COACH={first:["All six digits!? Manager… we can buy a new ring next year! …Can I get one new pair of sandals?"],
  last3:["Three straight! Four thousand, enough for a new pair of gloves. The rest goes on next draw's tickets… kidding."],
  last2:["Last two digits! Twenty-five times our money. Told you it came from my dream… I dreamed about stewed pork leg."],
  none:["Not one digit… I think the numbers are shy around you. Next time I pick.","Eighty baht. Call it a donation to the state. The camp's paid its taxes this year.","So close! Only six digits off…","At least the ticket's good for wrapping fried bananas."]};
function lottoPending(G){if(!G||G.ended)return null;const L=G.lotto;if(L&&L.ask!=null&&!lottoDraw(G,L.ask))return {type:"lotto",i:L.ask};const m=(G.mail||[]).find(x=>x.kind==="lotto"&&!x.read);return m?{type:"letter",id:m.id}:null;}
XMODAL.lotto=m=>({body:lottoPickHTML(m.i),foot:false});
Object.assign(ACT,{
  lottobuy:d=>{const L=lottoSt(G),i=L.ask;if(i==null||G.cash<LOTTO_COST)return;const dd=lottoBuy(G,i,+d.v);AU.sfx("paid");UI.modal=null;save();render();toast(`Bought ticket ${dd.pick} · results in 2 weeks`);},
  lottoskip:()=>{const L=lottoSt(G),i=L.ask;if(i!=null)lottoBuy(G,i,null);UI.modal=null;save();render();},
  lottoclaim:d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m)return;const [s,i]=String(m.draw).split("_").map(Number),dd=lottoSt(G).draws.find(x=>x.season===s&&x.i===i);if(!dd||!dd.res||dd.done)return;
    dd.done=true;m.done=true;if(dd.res.prize){G.cash+=dd.res.prize;AU.sfx("level");}else AU.sfx("miss");save();const Ls=LOTTO_COACH[dd.res.out],line=Ls[(dd.i+dd.season)%Ls.length];
    UI.modal=null;render();playScene([{n:"coach",t:line}],()=>{render();},{bg:"camp",look:"casual"});}
});

/* v1.91.176 (Man): the runaway cow and rooster come back several times a year — each return opens differently (the first visit keeps its own scene) */
const RUNAWAY_INTRO={
 cow:[[["nar","In the middle of the road by the market, a huge dairy cow holds a guard, front hooves doing footwork no cow should be able to do"],["Uncle Chaloem","That's her! Watch out for the kicks, dear, she watches fight replays every night!"],["surprised","…A cow really can hold a guard!?"]],
  [["nar","The same dairy cow stands outside the coffee shop, chewing cud and slipping its head left and right like it's drilling defence."],["Uncle Chaloem","Last night it watched the main event on Channel 3 to the end. It's dodging even better today!"],["angry","If it dodges well, I'll just have to keep up!"]],
  [["nar","A crowd circles the market entrance. In the middle: the same dairy cow, a pha khao ma tied round its horns like a mongkhon."],["Uncle Chaloem","No idea who tied that cloth on. Now it thinks it's stepping into the ring!"],["surprised","…It even has a mongkhon. Should I do the wai khru first?"]],
  [["nar","The same dairy cow waits at the zebra crossing. When it spots the Sirichai van it stamps twice."],["Uncle Chaloem","It knows your camp's van now. It's waiting for its regular rival!"],["surprised","Its regular rival… me!?"]]],
 rooster:[[["nar","A small bantam stands on the heavy bag, chest puffed, neck feathers bristling"],["Sia Tong","Don't underestimate him. He once chased every big dog on the street"],["happy","Come on, chicken! I'm not a dog!"]],
  [["nar","The same bantam perches on the training-ring ropes, crowing across the camp since 5 a.m."],["Sia Tong","It loves your ring. It flies over every time the gate's open."],["happy","You're not taking the ring today!"]],
  [["nar","The bantam stands on the gym roof, wings half-spread like a guard."],["Sia Tong","It watches your camp's clips on my phone every night. That stance is a straight copy."],["surprised","…That's my guard stance!"]],
  [["nar","The same bantam circles the heavy bag, pecking once at a time like it's warming up."],["Sia Tong","I think it just wants to join your camp… but those pecks hurt."],["angry","If you want into the camp, you'll have to get past me!"]]]};
function runawayIntro(G,m,fid){const L=RUNAWAY_INTRO[m.q];G.runN=G.runN||{};let i=0;if(m.repeat){if(m.introI==null){G.runN[m.q]=(G.runN[m.q]||0)+1;m.introI=1+((G.runN[m.q]-1)%(L.length-1));}i=m.introI;}
  const [a,b,c]=L[i];return [{n:"nar",t:a[1]},{n:"npc",who:b[0],t:b[1]},{n:fid,f:c[0],l:"fight",t:c[1]}];}

// ===== v1.91.220 (Man): camp merchandise — real stock, factory lots, pre-orders, the camp shop =====
/* cost per piece for a lot of 50; a lot of 100 is 5% cheaper, 200 is 10% cheaper. Profit per piece stays close to what the old live paid (price − cost ≈ margin × 0.75) */
const MERCH_COST={shirt:200,wrap:105,oil:80,key:60,shorts:320};
const MERCH_LOT=[[50,1],[100,.95],[200,.9]];
/* camp shop by level: pieces sold a week (range) and how many kinds it can lay out */
const SHOP_SALE=[[0,0],[4,8],[10,18],[20,32]],SHOP_KINDS=[0,2,3,5];
function merchOf(G){if(!G.merch)G.merch={st:{shirt:40,wrap:30},inc:[],pre:[],wk:{rev:0,cost:0,shop:0},hype:null,promo:null,tut:0,news:[],angry:0};return G.merch;}
const merchItem=k=>LIVE_ITEMS.find(i=>i.k===k)||LIVE_ITEMS[0];
const merchUnit=(k,n)=>{const l=[...MERCH_LOT].reverse().find(([q])=>n>=q)||MERCH_LOT[0];return Math.round(MERCH_COST[k]*l[1]);};
const merchSum=(arr,k)=>arr.filter(x=>x.k===k).reduce((s,x)=>s+x.n,0);
function merchOrder(G,k,n){const M=merchOf(G),c=merchUnit(k,n)*n;if(G.cash<c||n<=0||(typeof merchHeld==="function"&&merchHeld(G)+n>merchCap(G)))return false;G.cash-=c;M.inc.push({k,n,at:gameWeek(G)});M.wk.cost+=c;return true;}
/* v1.91.578 (Man: "how do I know what to buy, what sells, what went while I was away?"): every sale is written down by item and week (shop, offline shop, live), and the page says it in one line */
function merchNote(G,cut){const M=merchOf(G),w=gameWeek(G),H=M.hs=M.hs||{};if(M.h0==null)M.h0=w;const o=H[w]=H[w]||{};for(const k in cut)if(cut[k])o[k]=(o[k]||0)+cut[k];for(const k in H)if(+k<w-7)delete H[k];}
const merchSold=(G,k)=>{const M=merchOf(G),w=gameWeek(G);let n=0;for(const x in M.hs||{})if(+x>w-4)n+=k?M.hs[x][k]||0:Object.values(M.hs[x]).reduce((a,b)=>a+b,0);return n;};
/* pieces a week: what really went in the last four weeks; before there is a record, what the shop can sell */
const merchRate=G=>{const M=merchOf(G),w=gameWeek(G),lv=(G.fac&&G.fac.shop)||0,q=M.h0==null?0:Math.min(4,w-M.h0+1),base=(SHOP_SALE[lv][0]+SHOP_SALE[lv][1])/2*(.8+Math.min(.4,(G.rep||0)/150));return Math.max(1,q>=2?Math.max(base*.7,merchSold(G)/q):base);};
const merchGain=it=>it.price-MERCH_COST[it.k];
/* the one thing to do now: owed pieces first, then a full room, then running low — or nothing at all */
function merchTip(G){const M=merchOf(G),L=LIVE_ITEMS.filter(it=>it.open(G)),st=k=>(M.st[k]||0)+merchSum(M.inc,k),pre=k=>merchSum(M.pre,k),mk=(k,q)=>{q=Math.min(merchMaxQ(G,k),Math.ceil(q/10)*10);return q>0?{k,q,c:merchUnit(k,q)*q}:null;};
  const ow=L.find(it=>pre(it.k)>st(it.k));if(ow)return {s:"owe",t:`Owed: ${ow.name} ${pre(ow.k)-st(ow.k)} pcs. Order before the customers ask`,o:(n=>{const a=mk(ow.k,n+Math.max(10,merchRate(G)*3));return a&&a.c<=G.cash*.4?a:mk(ow.k,n);})(pre(ow.k)-st(ow.k))}; /* v1.91.595: enough for what is owed and a few weeks of sales — the exact debt left one piece on the shelf */
  const tot=L.reduce((n,it)=>n+Math.max(0,st(it.k)-pre(it.k)),0),r=merchRate(G),wk=Math.floor(tot/r);if(wk>=6||merchRoom(G)<10)return {s:"ok",t:`Enough stock for about ${Math.min(52,wk)} weeks. No need to order yet`};
  const N=typeof ofKinds==="function"?Math.max(2,SHOP_KINDS[(G.fac&&G.fac.shop)||0]||0):2,sorted=L.map(it=>M.st[it.k]||0).sort((a,b)=>b-a),kth=sorted[N-1]||0,B=[...L].sort((a,b)=>merchGain(b)-merchGain(a));
  for(const it of B){const q=Math.max(20,r*6,kth-(M.st[it.k]||0)+10),o=mk(it.k,q);if(o&&o.q>=20&&o.c<=G.cash*.4)return {s:"low",t:tot?`Stock left for about ${Math.max(1,wk)} weeks left · ${it.name} Best profit right now`:`The shop is sold out · ${it.name} Best profit right now`,o};}
  return {s:"low",t:tot?`Stock left for about ${Math.max(1,wk)} weeks. Keep some cash to order more`:"The shop is sold out. Save up to order more first"};}
/* the counter: what went since the money was last collected, and the button to collect it */
function merchDeskHTML(G){if(typeof ofSale!=="function"||typeof flOk!=="function"||!flOk())return "";let s;try{s=ofSale(G);}catch(e){return "";}if(s.old)return "";const h=typeof slOf==="function"&&slOf(G)&&slOf(G).hrs||8,mx=Math.floor(OF_RATE[s.lv]*(typeof fanMul==="function"?fanMul(G):1)*(1+(typeof slOf==="function"&&slOf(G)&&slOf(G).spd||0))*h/8+1e-6);
  return `<div class="mdesk">${ofStall()}<div><small>${s.n?"Sold while you were away":`Sells while the game is closed: ${h} h, up to ${mx} sold`}</small>${s.n?`<b class="mds">${Object.entries(s.cut).map(([k,n])=>`<span>${merchImg(k)}×${n}</span>`).join("")}</b>`:`<b class="mds dim">The shop just opened</b>`}</div>${s.n?`<button class="btn sm gold" data-act="ofclaim">Collect ${fmt(s.rev)}</button>`:""}</div>`;}
function merchTipHTML(G){const T=merchTip(G),S=typeof slOf==="function"&&slOf(G);return `<div class="mtip ${T.s}"><img class="face sm" src="${faceSrc(G.F.mali&&G.F.mali.camp==="player"?"mali":"kati",T.s==="ok"?"happy":"surprised")}" alt=""><p>${T.t}</p>${T.o&&typeof UI!=="undefined"&&UI.tab==="camp"?`<button class="btn sm primary" data-act="merchfill" data-v="${T.o.k}:${T.o.q}">Restock ${T.o.q} pcs<small>${fmt(T.o.c)}</small></button>`:""}</div>`;}
/* sales lift: the week after a win (more after a belt or trophy), and two weeks after an online promo */
function merchBoost(G){const M=merchOf(G),w=gameWeek(G);let m=1;if(M.hype&&w<=M.hype.until)m*=M.hype.m;if(M.promo&&w<=M.promo.until)m*=1.25;return m*(1+repMore(G,"shop"));}
function merchHype(G,m){const M=merchOf(G),w=gameWeek(G);if(!M.hype||M.hype.until<w||M.hype.m<m)M.hype={m,until:w+1};}
function merchWeek(G){const M=merchOf(G),w=gameWeek(G),out=[];M.wk=M.wk||{rev:0,cost:0,shop:0};
  const arr=M.inc.filter(x=>x.at<=w);M.inc=M.inc.filter(x=>x.at>w);for(const a of arr)M.st[a.k]=(M.st[a.k]||0)+a.n;
  if(arr.length)out.push(`📦 Factory delivery: ${arr.map(a=>`${merchItem(a.k).name} ${a.n}`).join(" · ")}`);
  let sent=0;for(const p of M.pre){const take=Math.min(p.n,M.st[p.k]||0);if(take){M.st[p.k]-=take;p.n-=take;sent+=take;}}M.pre=M.pre.filter(p=>p.n>0);
  if(sent)out.push(`🚚 Pre-orders shipped: ${sent} sold`);
  const late=M.pre.filter(p=>p.due<=w);if(late.length){const n=late.reduce((s,p)=>s+p.n,0),ref=late.reduce((s,p)=>s+p.n*merchItem(p.k).price,0),rp=Math.round(Math.min(1,.15*late.length)*100)/100;
    G.cash-=ref;M.wk.rev-=ref;G.rep=Math.max(0,(G.rep||0)-rp);M.angry=(M.angry||0)+1;M.pre=M.pre.filter(p=>p.due>w);out.push(`😠 Late pre-orders: ${n} pcs · refunded ฿${ref.toLocaleString()} · fame −${rp}`);}
  const lv=(G.fac&&G.fac.shop)||0;if(lv){const [a,b]=SHOP_SALE[lv];let n=Math.round((a+Math.random()*(b-a))*(.8+Math.min(.4,(G.rep||0)/150))*merchBoost(G));
    const kinds=LIVE_ITEMS.filter(it=>it.open(G)&&(M.st[it.k]||0)>0).sort((x,y)=>(M.st[y.k]||0)-(M.st[x.k]||0)).slice(0,SHOP_KINDS[lv]);let sold=0,rev=0;const cut={};
    while(n>0&&kinds.some(it=>M.st[it.k]>0))for(const it of kinds){if(n<=0)break;if(M.st[it.k]>0){M.st[it.k]--;n--;sold++;rev+=it.price;cut[it.k]=(cut[it.k]||0)+1;}}merchNote(G,cut);
    if(sold){G.cash+=rev;M.wk.rev+=rev;M.wk.shop+=rev;out.push(`🛍️ Camp shop sold ${sold} pcs +฿${rev.toLocaleString()}`);}else out.push("🛍️ Nothing on the camp shop shelves · order stock in the stockroom");}
  M.news=out;}

/* pixel icons, drawn in code (16×16, outlined) */
const MERCH_PAL={R:"#d8343a",D:"#8f1f2a",G:"#f2c14e",Y:"#c98a1f",W:"#f4efe6",w:"#c9c1b4",B:"#6b3f1e",b:"#a8632c",K:"#2a2230",P:"#f29cb4",O:"#e8913a",o:"#b8621c",S:"#9fd0e8"};
const MERCH_PX={
 shirt:["................","...DRR....RRD...","..DRRRRRRRRRRD..",".DRRRRRGGRRRRRD.","DRRRRRRGGRRRRRRD","DRR.RRRRRRRR.RRD","....RRRGGRRR....","....RRGGGGRR....","....RRRGGRRR....","....RRRRRRRR....","....RRRRRRRR....","....RRRRRRRR....","....RRRRRRRR....","....DDDDDDDD....","................","................"],
 wrap:["................","................","....wwwwww......","...wWWWWWWw.....","..wWWRRRRWWw....","..wWRwwwwRWw....","..wWRw..wRWw....","..wWRwwwwRWw....","..wWWRRRRWWw....","...wWWWWWWwWWWW.","....wwwwwwWWWWW.","..........wRRRw.","...........WWWW.","................","................","................"],
 oil:["................","......KKKK......","......GGGG......","......bbbb......",".....bBBBBb.....","....bBBBBBBb....","....BBBBBBBB....","....BGGGGGGB....","....BGRRRRGB....","....BGRWWRGB....","....BGRRRRGB....","....BGGGGGGB....","....BBBBBBBB....","....bBBBBBBb....",".....bbbbbb.....","................"],
 key:["................","......wwww......",".....w....w.....",".....w....w.....","......wwww......",".......ww.......",".......ww.......","....O.oOOo.O....","....OOOOOOOO....","...OOKOOOOKOO...","...OOOOPPOOOO...","...OOOOOOOOOO...","....OOOooOOO....",".....OOOOOO.....","................","................"],
 shorts:["................","..GGGGGGGGGGGG..","..YYYYYYYYYYYY..","..RRRRRRRRRRRR..","..RRRRGGGGRRRR..",".RRRRRGWWGRRRRR.",".RRRRRRGGRRRRRR.",".RRRRRRRRRRRRRR.",".RRRRRRDDRRRRRR.",".RRRRRDDDDRRRRR.",".RRRRRD..DRRRRR.",".GGGGGD..DGGGGG.",".DDDDDD..DDDDDD.","................","................","................"]};
const MERCH_IC={};
function merchIcon(k){if(MERCH_IC[k])return MERCH_IC[k];const P=MERCH_PX[k];if(!P||typeof document==="undefined")return "";const s=4,cv=document.createElement("canvas");cv.width=cv.height=18*s;const c=cv.getContext("2d");
  const at=(x,y)=>y>=0&&y<16&&x>=0&&x<16&&P[y][x]!==".";c.fillStyle="#1a1424";
  for(let y=-1;y<17;y++)for(let x=-1;x<17;x++)if(!at(x,y)&&(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)))c.fillRect((x+1)*s,(y+1)*s,s,s);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){const ch=P[y][x];if(ch!=="."){c.fillStyle=MERCH_PAL[ch]||"#fff";c.fillRect((x+1)*s,(y+1)*s,s,s);}}
  return MERCH_IC[k]=cv.toDataURL();}
const merchImg=(k,cls="")=>`<img class="mrchic ${cls}" src="${merchIcon(k)}" alt="">`;

function merchBuy(G,v){const [k,n]=String(v).split(":");if(!MERCH_COST[k])return false;const ok=merchOrder(G,k,+n);if(ok){AU.lsfx&&AU.lsfx("sale");save();}return ok;}

/* the first time stock runs low after a live: a camp-mate explains the factory (once per save) */
function merchTutSteps(G){const mali=G.F.mali&&G.F.mali.camp==="player",M=merchOf(G),it=merchItem(M.tutK||"shirt"),n=M.st[it.k]||0;
  const L=mali?[{n:"mali",f:"happy",t:`Manager~ ${it.name} left in the storeroom: ${n} pieces~ not enough for the next live`},{n:"mali",f:"happy",t:"Time to order from the factory~ bigger lots are cheaper, but unsold ones pile up in the storeroom~"},{n:"mali",f:"flustered",t:"If we run out mid-stream Mali can take pre-orders~ but we must ship within two weeks or customers will complain~"}]
    :[{n:"kati",f:"happy",t:`Manager, ${it.name} left in the storeroom: ${n} pieces. Not enough for the next live.`},{n:"kati",f:"happy",t:"We need to order from the factory. Bigger lots are cheaper, but whatever doesn't sell sits in the storeroom."},{n:"kati",f:"flustered",t:"If we run out mid-stream I can take pre-orders, but we have to ship within two weeks or customers will get angry."}];
  return [{n:"nar",t:"After the stream, in the old storeroom behind the camp, only a few boxes of Grandpa Chai's stock are left."},...L,{n:"nar",t:"Open the stockroom from the camp scene menu, or from the item picker before a live · orders arrive next week"}];}
function merchTutMaybe(){const M=G&&G.merch;if(!M||M.tut!==1)return false;M.tut=2;save();playScene(merchTutSteps(G),()=>{AU.startMusic("hub");UI.msel=M.tutK||"shirt";ACT.merchopen();},{bg:"camp",look:"casual"});return true;}

/* v1.91.220: the merch line of the books — last 4 weeks and what is sitting in the stockroom */
function merchMonthHTML(G){const M=merchOf(G),H=(G.history||[]).slice(-4),rev=H.reduce((s,h)=>s+(h.mr||0),0)+(M.wk.rev||0),cost=H.reduce((s,h)=>s+(h.mc||0),0)+(M.wk.cost||0),shop=H.reduce((s,h)=>s+(h.ms||0),0)+(M.wk.shop||0);
  const val=LIVE_ITEMS.reduce((s,it)=>s+(M.st[it.k]||0)*MERCH_COST[it.k],0),pc=LIVE_ITEMS.reduce((s,it)=>s+(M.st[it.k]||0),0);
  const row=(l,v)=>`<div class="kv-row"><span>${l}</span><b class="num ${v<0?"neg":"pos"}">${v<0?"−":"+"}${fmt(Math.abs(Math.round(v)))}</b></div>`;
  return `<h3>Camp merch · last 4 weeks</h3>${row("Sales (live + shop)",rev)}${shop?`<div class="kv-row"><span class="meta">— from the camp shop</span><b class="num">${fmt(shop)}</b></div>`:""}${row("Production",-cost)}${row("Net",rev-cost)}
   <p class="meta">In stock ${pc} pcs · tied-up cost about ${fmt(val)}${M.pre.length?` · pre-orders owed ${M.pre.reduce((s,p)=>s+p.n,0)} sold`:""}</p>`;}

/* ===== v1.91.222 (Man): stockroom as an RPG-style inventory — slots, a capacity bar, and a slider to pick how many to order ===== */
const MERCH_CAP=[150,300,500,800];/* stockroom capacity by camp-shop level (stock + what is on its way) */
const merchCap=G=>MERCH_CAP[Math.min(3,(G.fac&&G.fac.shop)||0)];
const merchHeld=G=>{const M=merchOf(G);return LIVE_ITEMS.reduce((s,it)=>s+(M.st[it.k]||0),0)+M.inc.reduce((s,x)=>s+x.n,0);};
const merchRoom=G=>Math.max(0,merchCap(G)-merchHeld(G));
function merchMaxQ(G,k){let q=Math.floor(merchRoom(G)/10)*10;while(q>0&&merchUnit(k,q)*q>G.cash)q-=10;return q;}
const merchLockTxt=k=>({oil:"Opens week 12",key:"Needs a camp pet",shorts:"Camp Lv.3"})[k]||"Not open yet";
/* the slot grid; act(name,value) gives the button attributes */
function merchGridHTML(G,sel,act){const M=merchOf(G),on=typeof ofKinds==="function"?ofKinds(G).map(it=>it.k):[],best=LIVE_ITEMS.filter(it=>it.open(G)).sort((a,b)=>merchGain(b)-merchGain(a))[0];
  return `<div class="igrid">${LIVE_ITEMS.map(it=>{const op=it.open(G),st=M.st[it.k]||0,inc=merchSum(M.inc,it.k),pre=merchSum(M.pre,it.k);
    return `<button class="islot ${it.k===sel?"on":""} ${op?"":"lock"}" ${op?act(it.k):"disabled"} aria-label="${it.name}">${op?merchImg(it.k):`<span class="ilock">🔒</span>`}
      ${op?`<b class="iq ${st||inc?"":"z"}">${st}</b>`:""}<small>${op?it.name:merchLockTxt(it.k)}</small>${op?`<em class="ig">${it===best?"★ ":""}+฿${merchGain(it)}</em>${on.includes(it.k)?`<u class="io">On sale</u>`:""}${inc?`<u class="io in">+${inc} next week</u>`:""}${pre>st+inc?`<u class="io ow">Owed ${pre}</u>`:""}`:""}</button>`;}).join("")}</div>`;}
function merchCapHTML(G){const M=merchOf(G),cap=merchCap(G),h=merchHeld(G),lv=(G.fac&&G.fac.shop)||0,w=gameWeek(G),pre=M.pre.reduce((s,p)=>s+p.n,0),ch=[];
  if(M.hype&&w<=M.hype.until)ch.push(`🔥 Post-win demand ×${M.hype.m}`);if(M.promo&&w<=M.promo.until)ch.push("📣 Promo running");if(pre)ch.push(`<span class="negt">📝 Owed ${pre}</span>`);
  return `<div class="icap one"><b>📦 Stock</b><div class="ibar"><i style="width: ${Math.min(100,Math.round(100*h/cap))}%"></i></div><span class="num">${h}<small>/${cap}</small></span></div>${cap-h<10&&lv<3?`<p class="meta icf">Storage is full. Upgrade the camp shop to hold ${MERCH_CAP[lv+1]} pcs</p>`:""}${ch.length?`<div class="ichips">${ch.map(x=>`<span>${x}</span>`).join("")}</div>`:""}`;}
/* detail + order slider for the selected slot */
function merchDetailHTML(G,k,buyAttr){const it=merchItem(k),M=merchOf(G);if(!it.open(G))return "";const st=M.st[k]||0,inc=merchSum(M.inc,k),pre=merchSum(M.pre,k),mx=merchMaxQ(G,k),TP=merchTip(G).o,q=Math.min(mx,TP&&TP.k===k?TP.q:50);
  return `<div class="idet">${merchImg(k,"big")}<div class="idet-i"><b>${it.name}</b><small>Profit each <b class="pos">฿${merchGain(it)}</b> (price ${it.price} cost ${MERCH_COST[k]})</small>
      <div class="istat"><span>In stock <b>${st}</b></span>${pre?`<span>Owed <b class="negt">${pre}</b></span>`:""}<span>Sold this month <b>${merchSold(G,k)}</b></span></div>${inc?`<div class="iinc">Ordered <b>${inc}</b> pcs, arriving next week ${pre?` · after the owed ones ship, left to sell: <b>${Math.max(0,st+inc-pre)}</b>`:""}</div>`:""}</div>
    <div class="iord">${mx>0?`<div class="iord-h"><span>Order <b id="mqn">${q}</b> pcs</span><span class="meta" id="mqd">${merchDiscTxt(q)}</span></div>
      <input type="range" id="mqr" data-mq="${k}" min="10" max="${mx}" step="10" value="${q}" aria-label="Quantity to order">
      <div class="iord-f"><span>฿<b id="mqu">${merchUnit(k,q)}</b> · total <b class="goldt">฿<span id="mqt">${(merchUnit(k,q)*q).toLocaleString()}</span></b><small class="meta"> · cash left ฿<span id="mql">${Math.round(G.cash-merchUnit(k,q)*q).toLocaleString()}</span></small></span>
      <button class="btn primary" ${buyAttr}>Order</button></div><small class="meta">100+ pieces 5% off · 200+ 10% off · arrives next week</small>`
      :`<p class="meta">${merchRoom(G)<10?"Stockroom full · sell some first, or upgrade the camp shop for more room":"Not enough cash to order (minimum 10)"}</p>`}</div></div>`;}
const merchDiscTxt=q=>q>=200?"10% off":q>=100?"5% off":"regular price";
function merchQtyUpdate(el){const k=el.dataset.mq,q=+el.value,u=merchUnit(k,q),$=id=>document.getElementById(id);
  if($("mqn"))$("mqn").textContent=q;if($("mqd"))$("mqd").textContent=merchDiscTxt(q);if($("mqu"))$("mqu").textContent=u;if($("mqt"))$("mqt").textContent=(u*q).toLocaleString();if($("mql"))$("mql").textContent=Math.round(G.cash-u*q).toLocaleString();}
if(typeof document!=="undefined")document.addEventListener("input",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.mq)merchQtyUpdate(t);});
function merchBuyQ(G,k){const r=document.getElementById("mqr"),q=r?+r.value:0;if(!q||!MERCH_COST[k]||merchHeld(G)+q>merchCap(G))return false;return merchBuy(G,k+":"+q);}
/* the whole stockroom page */
function merchPageHTML(G,sel,selAttr,buyAttr){return `<div class="istore">${typeof UI!=="undefined"&&UI.tab==="camp"?`<button class="linkbtn ihelp" data-act="merchhelp">❔ How the stockroom works</button>`:""}${merchDeskHTML(G)}${merchTipHTML(G)}${merchCapHTML(G)}${merchGridHTML(G,sel,selAttr)}${merchDetailHTML(G,sel,buyAttr)}</div>`;}

/* v1.91.222 (Man): how-to for the stockroom, shown the first time the Merch tab opens (and from the ❔ link) */
function merchHelpMaybe(){if(!G)return;G.flags=G.flags||{};if(G.flags.merchHelp)return;G.flags.merchHelp=1;UI.modal={type:"merchhelp"};save();}
function merchHelpHTML(){const st=[["📦","Check your stock","The bar on top compares what you hold with the room you have · the number in the corner is what is in stock · blue strip = arriving next week · <b class=\"neg\">red</b> = pre-orders still owed"],
  ["👆","Pick a quantity","Tap an item slot, then drag the slider to pick a quantity · 100+ pieces 5% off · 200+ 10% off · the total and cash left update as you drag"],
  ["🚚","Order","Pay when you order, it arrives next week · a full stockroom takes no more; upgrade the camp shop for more room"],
  ["📱","Sell","Sell through the live-selling activity, or the camp shop that sells every week · run out mid-stream and you can take pre-orders, but ship within 2 weeks or you refund and lose fame"]];
  return `<h2>📦 Using the stockroom</h2><div class="mhelp">${st.map(([ic,t,d],i)=>`<div class="mhs"><span class="mhn">${i+1}</span><span class="mhi">${ic}</span><div><b>${t}</b><p>${d}</p></div></div>`).join("")}</div>`;}
