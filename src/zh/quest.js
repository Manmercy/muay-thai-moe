// ================= MUAY THAI MOE v1.23 — MAILBOX, SIDE QUESTS, ODD FIGHTS, CALENDAR, GRAPHS, NEWS BAR =================
// ---------- odd opponents (sprite sheets in a/<sprite>_sheet.webp, same 6-row layout as the girls) ----------
const QK={
  gang1:{fst:"pressure",name:"红盔小弟",sprite:"gang1",lvl:-1.6,tilt:{punch:1.5,power:1,iq:-2,guard:-1.5,comp:-1},color:"#c8283c",grp:"gang"},
  gang2:{fst:"pressure",name:"黑夹克红盔",sprite:"gang2",lvl:-.8,tilt:{punch:1.5,kick:1,iq:-1.5,comp:-1},color:"#a01f2f",grp:"gang"},
  gang3:{fst:"inside",name:"黑红安全帽帮的副帮主",sprite:"gang3",lvl:.1,tilt:{punch:1.5,knee:1,power:1,iq:-1},color:"#5a1420",grp:"gang"},
  gang4:{fst:"power",name:"银色安全帽帮的老大",sprite:"gangsilver",lvl:.8,tilt:{power:2,punch:1.5,dur:1,foot:-1},color:"#c9ced8",grp:"gang"}, /* v1.89.24: the silver chief gets his own silver sprite */
  gang6:{fst:"power",name:"金黑安全帽的左右手",sprite:"gang4",lvl:1.2,tilt:{power:2,kick:1.5,guard:1,dur:1,foot:-1},color:"#d9a520",grp:"gang"}, /* v1.89.24: the boss's gold-and-black right hand (the old gang4 sheet) */
  gang5:{fst:"inside",name:"金盔老大",sprite:"gang5",lvl:1.6,tilt:{power:2,punch:2,dur:1.5,comp:1,foot:-1},color:"#f7d24a",grp:"gang"},
  rooster1:{fst:"pressure",name:"火爆斗鸡",sprite:"rooster1",lvl:-.9,tilt:{speed:2.5,kick:2,dur:-2,power:-1},color:"#e8a23a",grp:"rooster"},
  rooster2:{fst:"footwork",name:"信武里灰斗鸡",sprite:"rooster2",lvl:-.2,tilt:{speed:2,kick:2,foot:1,dur:-1.5},color:"#8a8f9a",grp:"rooster"},
  rooster3:{fst:"counter",name:"寺庙长大的白斗鸡",sprite:"rooster3",lvl:.4,tilt:{speed:2,kick:2.5,counter:1,dur:-1.5},color:"#f4f1ea",grp:"rooster"},
  rooster4:{fst:"footwork",name:"红尾阿黑",sprite:"rooster4",lvl:.9,tilt:{speed:2,kick:2,power:1,guard:1,dur:-1},color:"#c8283c",grp:"rooster"},
  rooster5:{fst:"counter",name:"黄金斗鸡老大",sprite:"rooster5",lvl:1.5,tilt:{speed:2,kick:2.5,power:1.5,comp:1,dur:-.5},color:"#f7d24a",grp:"rooster"},
  bull1:{fst:"inside",name:"乳牛妈妈 · 牧场在逃",sprite:"bull1",lvl:-.6,tilt:{power:2,dur:2.5,clinch:1,speed:-2,iq:-1},color:"#f4f1ea",grp:"bull"},
  bull2:{fst:"pressure",name:"弯道阿赤",sprite:"bull2",lvl:.7,tilt:{power:2.5,dur:2,knee:1.5,speed:-1.5},color:"#a0522d",grp:"bull"},
  bull3:{fst:"inside",name:"黑道水牛",sprite:"bull3",lvl:1.4,tilt:{power:3,dur:2.5,clinch:2,speed:-1.5,foot:-1},color:"#2b2530",grp:"bull"},
};
const BELT_WEEKS=[10,18,26,34,42];
const STADIUMS={
 tha:{name:"塔佩体育馆",scene:"district",bg:"bg_district.webp",weeks:[10,18,26,34,42],minYear:1,win:15000,defend:10000},
 ping:{name:"屏河拳台",scene:"loy_ring",bg:"bg_loy_ring.webp",weeks:[15,30,45],minYear:2,win:18000,defend:12000},
 lanna:{name:"兰纳拳台",scene:"hall",bg:"bg_hall.webp",weeks:[22,38,48],minYear:3,win:22000,defend:14000}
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
    const st=isNew&&dmMine(id)?`<i class="dmstamp">${r===3?"冠军！":"晋级！"}</i>`:"";
    return `<div class="dmc ${dmMine(id)?"mine":""} ${won?"won":""} ${lost?"lost":""} ${isNew?"new":""}" style="--d:${(r-1)*.22}s" data-ri="${r}:${ix}" data-id="${id}" ${isNew?`data-r="${r}"`:""}>${G.F[id].canon?`<img src="${faceSrc(id,"happy")}" alt="">`:""}<b>${nm(id)}${id===D.belt.holder?" 👑":""}</b>${st}</div>`;};
  const col=(L,r,t)=>`<div class="dmcol"><h4>${t}</h4>${Array.from({length:L.length/2},(_,i)=>`<div class="dmm">${cell(L[i*2],r,i*2)}${cell(L[i*2+1],r,i*2+1)}</div>`).join("")}</div>`;
  const pad=(L,n)=>[...L.slice(0,n),...Array(Math.max(0,n-L.length)).fill(null)];
  setTimeout(bracketLines,0);if(fresh.length){setTimeout(()=>fresh.forEach(k=>seen.s[k]=1),1600);setTimeout(bracketJuice,30);}
  const action=D.done?`<p class="center goldt">🏆 ${nm(D.champ)} · ${fmt(D.prize||0)}</p><button class="btn primary" data-act="dmclose">回拳馆</button>`:nx?`<button class="btn primary" data-act="dmgo" data-id="${dmMine(nx[0])?nx[0]:nx[1]}" data-v="${dmMine(nx[0])?nx[1]:nx[0]}">${nm(nx[0])} vs ${nm(nx[1])} ▸</button>`:"";
  return `<h2>腰带争夺锦标赛 ${title}</h2><p class="meta">同量级 · 输了淘汰 · 每场五回合 · 👑 卫冕冠军</p><div class="dmb">${col(D.slots,0,"八强")}${col(pad(D.w[0],4),1,"半决赛")}${col(pad(D.w[1],2),2,"决赛")}<div class="dmcol"><h4>🏆</h4><div class="dmm">${D.w[2][0]?cell(D.w[2][0],3,0):'<div class="dmc tbd" data-ri="3:0">?</div>'}</div></div></div>${action}`;}
const QGRP_BG={gang:"bg_market.webp",rooster:"bg_rooster.webp",bull:"bg_farm.webp"};
/* v1.91.83 (Man): the quest foes kept pace with her stats only, so a late-game girl with a full skill tree outgrew even the bosses.
   They now read a fifth of her hidden edge (the season bonus halved to make room) (skills, perks, level) like the Loy thief, carry whatever the stat ceiling cannot hold as ring craft,
   and fight with their own signature skills (cut-in + burst, like the Naka League) — minions one, lieutenants two, bosses three */
const Q_EDGE=.35,Q_VET_MAX=12; /* v1.91.112 (Man): a little easier than .5; past 2 points the edge counts half — the mirror test rates Mali's kit higher than it plays against these lopsided foes, so a straight read doubled her penalty */
const qEdge=e=>e<=2?e:2+(e-2)*.5;
const QSK={
  gang:[{id:"q_g_debt",name:"讨债重拳",k:"atk",w:"punch"},{id:"q_g_guard",name:"大哥防守",k:"def"},{id:"q_g_knee",name:"保护费膝击",k:"atk",w:"knee"}],
  rooster:[{id:"q_r_spur",name:"斗鸡距踢",k:"atk",w:"kick"},{id:"q_r_flap",name:"拍翅闪避",k:"def"},{id:"q_r_peck",name:"啄头肘",k:"atk",w:"elbow"}],
  bull:[{id:"q_b_horn",name:"蛮牛角顶",k:"atk",w:"knee"},{id:"q_b_hide",name:"厚牛皮",k:"def"},{id:"q_b_cud",name:"反刍回体力",k:"rec"}]};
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
  return kp?`<small class="mlock">🔒 ${kp==="event"?"活动信件不能删除":"这封信的事处理完后就可以删除"}</small>`:`<button class="btn sm ghost" data-act="mdel" data-v="${m.id}">🗑 删除</button>${UI.mdelAsk===m.id?mdelPop("要删除这封信吗？",kept?"点开过的活动会保留在设置里":"",`<button class="btn primary" data-act="mdelok" data-v="${m.id}">删除</button>`):""}`;}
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
const BILLS=[["区公所",G=>`罚款： ${petIntro(G,"rooster")} 凌晨四点啼叫超过音量标准（申诉14件）`,300,G=>hasPet(G,"rooster")],
 ["摩的司机旺叔","挡风玻璃修理费，踢沙袋的力道让什么东西飞过了围墙",800],
 ["婷姨海南鸡饭店","账单：你们选手赊的账，46盘（附丹师傅签名）",1840],
 ["制冰合作社","本月冰块费 — 你们的冰浴用的冰，比全县的鱼厂还多",900],
 ["阿黛姨 · 青木瓜沙拉店","木臼赔偿费：你们有人用我的木臼“示范回肘”",450],
 ["广告招牌事务所","招牌税：你们拳馆的招牌比寺庙的还大，加征税金",600,G=>G.fac.brand>=1],
 ["地方电力公司","特别电费：你们的聚光灯太亮，鸟都迷路了",1200,G=>(G.fac.lights||0)>=1],
 ["寺庙线双条车协会","寺庙前双条车停车费（你们的学员在车里大喊加油）",350,G=>(G.fac.van||0)>=1],
 ["区动物医院",G=>`诊疗费： ${petIntro(G,"cat").trim()}：椰香饼吃太多`,500,G=>hasPet(G,"cat")],
 /* v1.91.208 (Man: more pet trouble, it's funny) — each only arrives if the camp has that pet */
 ["早市湄公产鲭鱼摊",G=>`鲭鱼1篓的钱： ${petIntro(G,"cat")} 坐在摊子前眨巴着眼睛，客人就买给它了……账记在你们拳馆`,380,G=>hasPet(G,"cat")],
 ["皮亚机车修理店",G=>`后照镜3面的钱： ${petIntro(G,"rooster")} 看到镜子里的自己，就把镜子打破了`,540,G=>hasPet(G,"rooster")],
 ["学校前的烤猪肉串店",G=>`烤猪肉串23串的钱： ${petIntro(G,"dog")} 趁阿姨转身找零，把整盘都叼走了`,460,G=>hasPet(G,"dog")],
 ["区邮局",G=>`邮差长裤赔偿费： ${petIntro(G,"dog")} 从巷口一路追到拳馆门口（少了一条裤管）`,350,G=>hasPet(G,"dog")],
 ["区里的寺庙",G=>`寺庙池塘的莲花钱： ${petIntro(G,"turtle")} 偷偷下池子，把种来供佛的莲花全部吃光了`,400,G=>hasPet(G,"turtle")],
 ["区公所 · 交通组",G=>`交通指挥人员费： ${petIntro(G,"turtle")} 走过拳馆门口的马路，花了40分钟，车子一路堵到寺庙前`,300,G=>hasPet(G,"turtle")],
 ["横叔的鱼塘",G=>`罗非鱼9条的钱： ${petIntro(G,"otter")} 凌晨三点下水，挺着圆滚滚的肚子上岸`,650,G=>hasPet(G,"otter")],
 ["准姨洗衣店",G=>`整堆重洗的费用： ${petIntro(G,"otter")} 从水沟爬上来，就在刚烫好的白布上打滚`,300,G=>hasPet(G,"otter")]];
const QUIZ=[["比赛前，泰拳选手在拳台上进行的仪式叫什么？",["拜师舞","唱国歌","表演俯卧撑"],0],
 ["泰拳被称为几种武器的格斗技？",["六种武器","八种武器","十种武器"],1],
 ["跳拜师舞时，选手戴在头上的东西叫什么？",["蒙空","护臂带","头巾"],0],
 ["选手绑在手臂上的布叫什么？",["蒙空","护臂带","圣线"],1],
 ["泰拳谚语“重拳呵叻、聪明华富里、架势美猜也……”，被称为“聪明”的是哪个地方？",["呵叻","华富里","猜也"],1],
 ["被缅甸俘虏后，打败多名缅甸拳手的传奇泰拳手是谁？",["乃克侬东","乃椰香饼","乃千层糕"],0],
 ["泰拳比赛中演奏的音乐，主要使用哪些乐器？",["爪哇双簧管、对鼓、小铜钹","吉他和爵士鼓","木琴和扬琴"],0],
 ["一般的职业泰拳是几回合制？",["3回合","5回合","12回合"],1],
 ["在拳台上，让比赛依照规则进行的人叫什么？",["裁判","助手","主办人"],0],
 ["“泰拳日”是几月几日？",["2月6日","3月17日","4月1日"],0],
 ["泰拳的武器“Sok”，用的是身体哪个部位？",["手肘","膝盖","脚跟"],0],
 ["比赛前涂在选手身上的油叫什么？",["泰拳油","椰子油","沙拉油"],0],
 ["“鳄鱼甩尾”是什么样的招式？",["转身后踢","飞膝","直拳"],0],
 ["在泰拳中，抓住对手的脖子用膝盖攻击叫什么？",["箍颈","摔投","臂锁"],0],
 ["职业泰拳中，选手手上戴的是什么？",["拳套","袜子","毛毯手套"],0],
 ["丹师傅说，比赛前最重要的是什么？",["睡饱","吃烤肉火锅","看新闻后的电视剧"],0],
 ["诗里猜拳馆的橘猫最爱吃什么？（节目粉丝提问）",["椰香饼","鲭鱼","海南鸡饭"],0],
 ["相传隐藏身份，跟平民比试泰拳的国王是谁？",["虎王","白象王","巴萨通王"],0]];

const WIN_BONUS=[
 ["婷姨海南鸡饭店","胜利奖金！","昨晚客人们忙着给你们拳馆加油，都忘了付钱，不过今天营业额创了新高，分一点给拳馆吧（46盘的账还没清哦）"],
 ["县里的加油站","本周获胜选手奖","本店向昨天获胜的拳馆致赠奖金，另附洗车券1张（限星期二使用）"],
 ["当地女子泰拳粉丝俱乐部","给获胜拳馆的捐款","这是LINE群组大家一点一点凑的。看到小拳馆获胜，我们都好高兴，偶尔也开个直播嘛"],
 ["阿黛姨青木瓜沙拉店","营业额分红","昨天的比赛之后，“泰拳手级特辣青木瓜沙拉”的订单爆满，赚的分你们一点。虽然新木臼还没买"],
 ["市场前的摩的站","司机全体捐款","大家都押你们拳馆赢，中了。分你们一点，就当作心意的油钱"],
 ["制冰合作社","冰块费退款","恭喜获胜。多亏你们，县里的人也开始泡冰浴了，本月的冰块费退还一部分"]];
const GIG_WEEKS=[10,15,20,25,30,35];
const GIGS=[
 ["新开的便利店","剪彩演出费","谢谢诗里猜拳馆的选手们，在店门口表演踢沙袋。人潮多到巷口都堵住了，这是说好的演出费"],
 ["农费村的学校","防身术示范费","孩子们非常开心，现在全校整天都跳着拜师舞走路。这是校长给拳馆的谢礼"],
 ["府红十字会庙会","舞台演出费","你们拳馆的泰拳舞，吸引的观众比选美比赛还多，筹委会在此深表感谢"],
 ["YouTube频道“吃了再打泰拳”","爆红影片广告费","你们选手练习后吃烤肉火锅的影片突破100万次播放，这是广告费分红（店里的猪肉真的卖光了）"],
 ["临屏酒店","观光客泰拳课程费用","外国客人非常满意，说想再预约一次课程，还想跟橘猫合照"],
 ["府足球队","体能训练费","跟你们拳馆练习之后，全队的人腿抖了三天。教练说“一铢都不心疼”"]];
// story & flavour letters (once each)
const STORY_MAIL=[
 {id:"ml_landlord",when:G=>G.week>=3,from:"梅姐（地主）",title:"拳馆的债务",body:"致新经理：猜师傅的债还没还完哦，每4周会自动扣款，别吓一跳。附注：下次来付钱时，带一包抹茶巧克力来，不强迫哦（强迫）"},
 {id:"ml_kidfan",when:G=>G.flags&&G.flags.firstWin,from:"南婉妹妹（小三）",title:"给泰拳姐姐",body:"姐姐，我在庙会看到你比赛了，好厉害哦。我还画了姐姐的图（附图：长角的圆形选手……大概很吉利）。我长大以后，要当像姐姐一样的选手，不然就开肉丸店"},
 {id:"ml_district",when:G=>G.week>=21&&G.flags.qualDone,from:"县泰拳协会",title:"欢迎参加县大赛",body:"恭喜通过区大赛。县大赛的积分从零开始，前4名晋级第44周的府半决赛。请穿着整齐，勿携带斗鸡入场（我们都还记得）"},
 {id:"ml_ploy",when:G=>G.flags&&G.flags.beat_ploy>=1,from:"黄金虎拳馆的珀洛伊",title:"（非常工整的字迹）",body:"恭喜。这次我承认是卡蒂赢了，不过也让我说声谢谢……好久没有人能让我觉得，输很可怕了。从今晚起，我会像从来没有赢过的人一样练习。决赛见 — 珀洛伊"},
 {id:"ml_fah",when:G=>G.flags&&G.flags.beat_fah>=1,from:"黄金虎拳馆的珐",title:"给珐看啦！！",body:"是运气！！（被划掉）……好啦，你们很强。不过在赢回来之前，珐每天早上都会去跑山。也跟茉莉说，别高兴得太早！！附注：慰问的点心很好吃（不是夸奖）"},
 {id:"ml_semis",when:G=>G.week>=41&&G.flags.finalDone,from:"府泰拳协会",title:"府半决赛邀请函",body:"谨邀请参加府大赛半决赛，第44周举行，胜者将于第49周争夺腰带。协会专页现场直播（去年播放312次，今年目标400次）"},
 {id:"ml_grandpa_fan",when:G=>G.rep>=20,from:"占叔，猜师傅的老友",title:"拳馆的消息，叔叔也听说了",body:"我在长辈LINE群组看到报道了，诗里猜拳馆真的回来了呢。阿猜在天上一定也在笑。钱的事叔叔帮不上忙，寄个护身符给你们，听说可以避邪（叔叔也没把握）"}];
// earned money — sponsors only write after real results
const SPONSOR_MAIL=[
 {id:"sp_moo",when:G=>roster(G).some(f=>f.form&&f.form.slice(0,3).join("")==="WWW"),from:"诗姨的烤猪肉串店",title:"诗姨的加油红包",body:"看到你们拳馆三连胜，高兴到烤焦了两串猪肉串。用这个红包买饮料给孩子们喝吧，不用还，也不用帮忙挂广告招牌哦",amt:1500},
 {id:"sp_oil",when:G=>(G.cal||[]).filter(c=>c.res==="W").length>=8,from:"三头象泰拳油",title:"连胜拳馆奖",body:"本公司向累计达成8胜的拳馆致赠奖金，仅此一次，没有合约限制（附赠泰拳油1瓶，味道很重，先跟您说声抱歉）",amt:4000},
 {id:"sp_pump",when:G=>G.week>=41&&[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].some(id=>G.F[id]&&G.F[id].camp==="player"),from:"县公所前的加油站",title:"为晋级半决赛的拳馆加油",body:"本店支持代表本县的拳馆，加油满500铢免费送饮用水（限顾客）。拳馆请收下这笔加油金",amt:8000},
 {id:"sp_beatploy",when:G=>G.flags&&G.flags.beat_ploy>=1,from:"女子泰拳粉丝协会",title:"以小胜大奖",body:"致赠奖金给两个赛季以来第一间打倒珀洛伊的拳馆，是粉丝们一起凑的",amt:5000}];

/* v1.91.198 (Man: give the runners more story) — Suea Dam keeps score. His letters answer the last result; three wins over him bring a last dare at full tilt,
   and once he is beaten in that one he tips his cap and turns up at sports day as Golden Tiger's anchor instead. */
const RUN_DARE={first:["100米赛跑挑战书","听说诗里猜拳馆每星期都在练跑。要不要在寺庙广场跟我跑一场？输了也不丢脸，反正谁都会输给我"],
  won:[["再跑一场如何","上次我的脚还没睡醒，不算不算。这个星期六，老地方广场见。现在是{w}比{l}，我还不会放弃"],["我练过起跑了","通老板说，赢的人送一箱红色汽水。这一个星期，我每天早上都在练起跑。{w}比{l}，这次一定讨回来"]],
  lost:[["寺庙广场又热闹起来了","寺庙一带还在谈论上次的比赛。{l}比{w}，是我领先。要来雪耻吗？阿黛姨已经摆好青木瓜沙拉摊等着了"],["还有胆子来吗","听说丹师傅加了每天早上的跑步量。没用的，黑虎的腿怎么可能输给泰拳选手。现在是{l}比{w}，我领先"]],
  final:["最后的挑战书","已经输三次了。这次我会毫无保留地全力跑。要是再输，就不再写信了。不过要是我赢了……给我等着"]};
function runDareLetter(){const D=G.dare=G.dare||{w:0,l:0,n:0};const f=t=>t.replace("{w}",D.w).replace("{l}",D.l);
  if(!D.n)return {t:RUN_DARE.first[0],b:RUN_DARE.first[1]};if(D.w>=3)return {t:RUN_DARE.final[0],b:RUN_DARE.final[1],final:1};
  const P=D.last==="W"?RUN_DARE.won:RUN_DARE.lost,x=P[D.n%P.length];return {t:x[0],b:f(x[1])};}
/* always Suea Dam, the one who wrote the letter — a touch quicker than our quickest, a little more on the last dare */
function runDareRival(final){const R=roster(G).slice().sort((a,b)=>runVmax(b)-runVmax(a))[0],y=G.season||1;
  /* v1.91.517: he used to be 1.2 faster than our fastest with a perfect start, so a perfect race still lost. Now a full gauge and a clean start beat him */
  const base=R?Math.max(6,Math.min(20,(R.a.speed||10)*(1-Math.min(.08,(R.fatigue||0)/1000))-(final?.3:1))):11;return runNpc("dare_suea","黄金虎的黑虎",base,Math.min(20,12+y),46);}
const TAM_MAIL=[["店里客满，来帮忙！","这个周末有庙会，客人的队伍一直排到大殿前面。阿姨一个人舂不过来，派一个臂力好的选手来吧。工钱看本事，还附送青木瓜沙拉"],
 ["观光巴士开到我们店来了！","连来了三辆观光巴士，每个人都点“不辣的泰式青木瓜沙拉”，手臂都快断了，快来帮一下忙"],
 ["我们店的帮手请病假","店里的孩子发烧了，可是店还是得开。有空的人，来半天就好，工钱从优"],
 ["新菜单，咸蟹青木瓜沙拉","我想到新菜单了，想请诗里猜拳馆的选手在首卖会上舂沙拉。看热闹的人多，也能帮拳馆宣传"]];
const LOAN_MAIL=[
 ["金盔帮手下","现金立付，免担保，免等待","信箱里夹着一张金色名片：“拳馆缺钱？交给金盔！今天就借你฿20,000，利息每4周只要10%，马上来电”"],
 ["金盔帮手下","听说你最近缺钱啊","折成四折的传单上，字迹潦草：“最近拳馆很安静嘛，大哥。两万现金在等你。利息的事以后慢慢谈，真的，慢慢谈”"],
 ["金盔老大（业务部）","泰拳馆专属优惠","亮晶晶的四色印刷小册子，附上老大竖起大拇指的笑容照片：“新会员，轻松借，随时还都OK*（*利息每4周增加）”"],
 ["金盔帮手下","致诗里猜拳馆经理","沾了机油的牛皮纸信封：“我知道你们这个月电费还没缴。我这里有两万。不要担保，也不多问，只问一句：‘什么时候还？’”"],
 ["金盔帮手下","借款优惠券（请剪下保存）","剪成优惠券形状的纸，边缘参差不齐，像是用指甲剪剪的：“可立即兑换现金฿20,000，无有效期限，不过利息会有增加的日子”"]];
const LOAN_COACH=["别急。先看看工作委托，还有庙会的比赛","阿猜也收到过这张名片，一模一样的","真的非借不可就借，不过要快点还。利息长得比卡蒂还快","留着只是给你看看，我可没叫你打电话","星号的小字也要看"];
function mailWeekly(G){G.mail=G.mail||[];if(typeof thiefMail==="function"){thiefMail(G);tuyMail(G);}if(typeof regionWeek==="function")regionWeek(G);G.gang=G.gang||{st:0,next:0};G.mailSeen=G.mailSeen||{};const rng=mulberry32(G.seed+G.week*4441);
  if(typeof lottoWeekly==="function")lottoWeekly(G);
  for(const m of G.mail)if(m.expAbs!=null&&gameWeek(G)>m.expAbs&&!m.done)m.expired=true;
  dmMail(G);if(typeof leagueMail==="function")leagueMail(G);
  // v1.88: every time cash dips low, the helmet gang slips a gold card into the mailbox
  if(typeof loanOk==="function"){const low=loanOk(G);
    if(low&&!G.loanMailArm){G.loanMailArm=1;const n=G.loanMailN=(G.loanMailN||0)+1,L=LOAN_MAIL[(n-1)%LOAN_MAIL.length],C=LOAN_COACH[(n-1)%LOAN_COACH.length];
      addMail(G,{kind:"loan",from:L[0],title:L[1],body:`${L[2]} （信封背面有丹师傅的字迹：“${C}")`});}
    else if(!low&&(G.loan>0||G.cash>=LOAN_LOW+4000))G.loanMailArm=0;}
  for(const M of STORY_MAIL)if(!G.mailSeen[M.id]&&M.when(G)){G.mailSeen[M.id]=1;addMail(G,{kind:"letter",from:M.from,title:M.title,body:M.body});}
  for(const M of SPONSOR_MAIL)if(!G.mailSeen[M.id]&&M.when(G)){G.mailSeen[M.id]=1;addMail(G,{kind:"take",from:M.from,title:M.title,body:M.body,amt:M.amt});}
  // v1.89.24: win against the gang often enough and they call you out to their own warehouse
  if((G.gang.beat||0)-(G.gang.hqAt||0)>=3&&G.week<=48&&!G.mail.some(m=>m.q==="gang"&&!m.done&&!m.expired)){const i=G.gang.hqN||0,k=["gang4","gang6","gang3"][i%3],year=G.season||1;G.gang.hqN=i+1;G.gang.hqAt=G.gang.beat;
    addMail(G,{kind:"quest",q:"gang",qk:k,hq:1,from:"安全帽帮（从门缝塞进来）",title:"挑战书：仓库见",
      body:`红色纸张，字迹潦草：“诗里猜拳馆打倒我小弟好几次了。有种就到早市后面的仓库来， ${QK[k].name} 在那里等着。赢了我付工钱，输了就别再踏进市场一步”`,exp:G.week+3,pay:4000+year*1000});}
  // gang: after the first market fight, the next tier writes in every few weeks
  if(G.gang.st>=1&&G.gang.st<5&&gameWeek(G)>=(G.gang.nextAbs||0)&&!G.mail.some(m=>m.q==="gang"&&!m.done&&!m.expired)&&G.week<=48){const early=G.gang.st===3&&G.loan>0,k=early?"gang5":"gang"+(G.gang.st+1);
    if(early){addMail(G,{kind:"quest",q:"gang",qk:k,early:1,from:"早市的摊贩（未署名）",title:"金盔老大亲自来了！",body:`小弟连输诗里猜拳馆三次，金盔老大脸都丢光了，所以亲自来管市场。我们也知道拳馆欠他钱。听说只要打倒老大，整个市场的债都会一笔勾销`,exp:G.week+3});G.gang.nextAbs=gameWeek(G)+5;}
    else addMail(G,{kind:"quest",q:"gang",qk:k,from:"早市的摊贩（未署名）",title:G.gang.st>=4?"金盔老大来了！":"安全帽帮又来了",
      body:[`他们又回来收利息了，这次带头的是“${QK[k].name}”，不付两成利的人，摊子就会被砸。能不能再帮我们一次`,`小弟 ${QK[k].name} 威胁说要没收瓦奶奶的肉丸推车。要是诗里猜拳馆挡不住，就没有人挡得住了`,`整个市场都安静下来，因为“${QK[k].name}”从早上五点就坐在那里盯着，拜托你们了`,`听说大老大“${QK[k].name}”要亲自来收钱，全市场都欠他钱。只要打倒这个人，帮派就一定完了`][G.gang.st-1],exp:G.week+3});G.gang.nextAbs=gameWeek(G)+5;}
  // The helmet gang keeps returning; escaped-animal challenges are sent by mail below.
  if(G.week>=7&&G.week<=50){const year=G.season||1;
    if(G.gang.st>=5&&gameWeek(G)>=(G.gang.loopNextAbs||0)&&!G.mail.some(m=>m.q==="gang"&&!m.done&&!m.expired)){
      const i=G.gang.loopN||0,k=["gang2","gang3","gang4","gang6","gang5"][i%5];G.gang.loopN=i+1;G.gang.loopNextAbs=gameWeek(G)+Math.max(3,10-year);
      addMail(G,{kind:"quest",q:"gang",qk:k,repeat:1,from:"早市的诗姨",title:"安全帽帮又来了哦",body:`${QK[k].name} 又在市场闹事了，这次他们练得比以前还狠，能不能来处理一下`,exp:G.week+3,pay:3000+year*500});}}
  // Stadium titles: Tha Phae saves keep their original G.belt slots.
  for(const [venue,V] of Object.entries(STADIUMS))if((G.season||1)>=V.minYear&&V.weeks.includes(G.week))
    for(const div of [...new Set(roster(G).map(f=>f.div))]){const h=beltHolder(G,div,venue);if(!h)continue;
      const ours=h.camp==="player",op=ours?beltChallenger(G,div,h.id):h;if(!op)continue;const B=beltStore(G,venue)[div];
      addMail(G,{kind:"quest",q:"belt",venue,bg:V.bg,npc:op.id,div,defend:ours?h.id:null,from:`主办人${V.name}`,title:ours?`腰带卫冕战：${V.name} · 级别 ${div}`:`腰带争夺战：${V.name} · 级别 ${div}`,
        body:ours?`${op.name} 从预选赛脱颖而出，前来挑战腰带，卫冕者是 ${h.name}，地点 ${V.name} · 卫冕战一场，五回合，请于两周内接受，获胜奖金 ${fmt(V.defend)}`:`${V.name} 举办锦标赛，量级 ${div}，共有冠军 ${op.name} · 输了淘汰，每场五回合，优胜者可获得 ${fmt(V.win)} 以及腰带。若失去腰带，必须重新参加新的锦标赛`,exp:G.week+2,pay:ours?V.defend:V.win});}
  // v1.69: Auntie Taew writes in for help at her som tam stall every few weeks (a minigame that does not use the camp activity)
  if(G.week>=4&&G.week<=49&&gameWeek(G)>=(G.tamNextAbs||4)&&!G.mail.some(m=>m.kind==="job"&&!m.done&&!m.expired)){G.tamNextAbs=gameWeek(G)+3+Math.floor(rng()*2);
    const T=TAM_MAIL[(G.mailN_tam=(G.mailN_tam||0)+1)%TAM_MAIL.length];addMail(G,{kind:"job",job:"somtam",exp:G.week+1,from:"寺庙前的青木瓜沙拉店，阿黛姨",title:T[0],body:T[1]});}
  // v1.91.195 (Man): a runner from Golden Tiger turns up to challenge the camp to a 100 m race now and then — stakes are pride, morale and a little fame
  if(G.week>=10&&G.week<=48&&!rgTripSoon(G)&&gameWeek(G)>=(G.runDuelNextAbs||10+Math.floor(rng()*4))&&roster(G).length&&!(G.dare&&G.dare.done)&&!G.mail.some(m=>m.job==="run"&&!m.done&&!m.expired)){G.runDuelNextAbs=gameWeek(G)+7+Math.floor(rng()*4);
    const L=runDareLetter();addMail(G,{kind:"job",job:"run",exp:G.week+2,from:"黄金虎拳馆的黑虎",title:L.t,body:L.b,final:L.final||0});}
  // First escaped-animal letters; later escapes use the same mailbox route.
  if(!G.mailSeen.cow&&gameWeek(G)>=(G.runawayAny||0)&&G.week>=9&&rng()<.6){G.mailSeen.cow=1;G.runawayAny=gameWeek(G)+4;G.runawayLast="cow";addMail(G,{kind:"quest",q:"cow",qk:"bull1",from:"查隆叔的酪农场",title:"救命！牛跑了！！",body:"我们牧场脾气最火爆的牛“乳牛妈妈”冲破栅栏跑掉了。它每晚都看电视上的泰拳，连防守架势都会摆！现在它堵在市场前的路上，谁靠近就踢谁。请派选手来，酬谢工钱，再加一桶现挤牛奶",exp:G.week+2,pay:1500});}
  if(!G.mailSeen.rooster&&gameWeek(G)>=(G.runawayAny||0)&&G.week>=5&&rng()<.6){G.mailSeen.rooster=1;G.runawayAny=gameWeek(G)+4;G.runawayLast="rooster";addMail(G,{kind:"quest",q:"rooster",qk:"rooster1",from:"斗鸡场的通老板",title:"我家斗鸡在你们拳馆",body:"我家的火爆斗鸡，一大早就飞过围墙，在啄你们的沙袋。一靠近，它就摆出泰拳架势。请帮忙抓住它，酬谢工钱和两盒鸡蛋",exp:G.week+2,pay:1000});}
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
    addMail(G,{kind:"quest",q,qk:k,repeat:1,from:cow?"查隆叔的酪农场":"斗鸡场的通老板",title:cow?"牛又跑了！":"斗鸡又跑了！",body:cow?`明明牢牢关好了牛栏， ${QK[k].name} 还是踢开门，又堵在市场前的路上了。请派选手来拦住它`:`那只 ${QK[k].name} 又从斗鸡场溜出来，在啄你们拳馆的沙袋了，这次躲人的防守更厉害了，帮帮忙`,exp:G.week+2,pay:(cow?1500:1000)+Math.min(1000,(year-1)*200)});}
  // rivals we keep ignoring write in to taunt us
  /* v1.91.237 (Man): only someone we really keep turning down — five lapsed offers since we last took one, and never in a trip week */
  const sn=rgTripSoon(G)?null:Object.entries(G.snub||{}).filter(([id,n])=>n>=5&&G.F[id]&&!G.F[id].injury&&!G.F[id].canon&&(G.F[id].camp==="npc"||G.F[id].camp==="rival")&&!G.mailSeen["ch_"+(G.season||1)+"_"+id]&&!isBooked(G,id)).sort((a,b)=>b[1]-a[1])[0];
  if(sn&&rng()<.5&&G.week<=46){const op=G.F[sn[0]];G.mailSeen["ch_"+(G.season||1)+"_"+op.id]=1;
    addMail(G,{kind:"quest",q:"challenge",npc:op.id,from:op.name,title:"为什么不接受我的比赛？",body:[`我已经提案了 ${sn[1]} 次，诗里猜拳馆就是不接。怕了吗？有种就到菜市场后面来，没有裁判，没有分数，只有尊严`,`听说你们拳馆很会挑对手，专挑赢得了的。所以我在这里挑战：寺庙前的表演赛，观众爆满。不来的话，我就跟全区的人说你们逃了`,`我在你的提案清单上待了 ${sn[1]} 周，像一道没人点的菜。今天我自己来点：表演赛，对手是你们拳馆的谁都行`][sn[1]%3],exp:G.week+3,pay:1500});}
  // v1.33: temple-fair purses arrive by mail the week after
  for(const p of (G.fairPay||[]))addMail(G,{kind:"take",from:"庙会筹委会",title:p.res==="W"?"庙会比赛演出费（获胜）":"庙会比赛演出费",body:p.res==="W"?`这是庙会的演出费，战胜了 ${p.op}，观众很满意，所以红包多加了一点`:`这是庙会的演出费，虽然输给了 ${p.op}，观众还是为你们鼓掌了`,amt:p.amt});
  G.fairPay=[];
  // quiz from the community radio
  // v1.26: mid-season income — sponsors reward a win, paid appearances every few weeks
  const won=(G.cal||[]).some(c=>c.absWeek!=null&&c.absWeek>=gameWeek(G)-1&&c.res==="W"&&G.F[c.a]&&G.F[c.a].camp==="player"&&!(TIER[c.tier]&&TIER[c.tier].off));
  if(won&&G.week>=6&&G.week<=42&&rng()<.2){const B=WIN_BONUS[(G.week+G.seed)%WIN_BONUS.length];addMail(G,{kind:"take",from:B[0],title:B[1],body:B[2],amt:Math.round((300+G.week*10)/50)*50});}
  const gi=GIG_WEEKS.indexOf(G.week);if(gi>=0&&G.campUsed===["promo","kids","fightnight","clip","tourist","class"][gi]){const g=GIGS[gi%GIGS.length];addMail(G,{kind:"take",from:g[0],title:g[1],body:g[2],amt:Math.round((500+G.week*15)/50)*50});}
  if(G.week%3===1&&G.week>=4&&G.week<=49){const q=typeof qbWeekly==="function"?qbWeekly(G):QUIZ[(Math.floor(G.week/3)+G.seed)%QUIZ.length];addMail(G,{kind:"quiz",qid:q[3],from:"地方广播“我们的泰拳”",title:"本周问答",body:"答对可获得节目赞助商奖金（只能回答1次）",q:q[0],opts:q[1],ans:q[2],amt:Math.round((800+Math.min(2200,G.week*45))/10)*10,exp:G.week+2});}
  // odd bills
  if(G.week>=5&&rng()<.22){const L=BILLS.filter(b=>!b[3]||b[3](G));const b=L[Math.floor(rng()*L.length)];addMail(G,{kind:"pay",from:b[0],title:"账单",body:typeof b[1]==="function"?b[1](G):b[1],amt:Math.round(b[2]*(1+G.week/60)/10)*10,exp:G.week+2});}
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
  const ev=K.grp==="rooster"?["班磅的庙会","人鸡大决战"]:["县里一年一度的庙会","斗牛决战（泰拳版）"];
  addMail(G,{kind:"letter",from:ev[0],title:`邀请参加“${ev[1]}"`,body:`诚挚邀请 ${f.name} 登上特别拳台，对手是“${K.name}”，第 ${wk} 周 · 演出费比普通比赛高（不影响战绩与排名）。提案已在比赛页面，请于本周内接受`});}

// ---------- quest fights ----------
function questFighters(){return roster(G).filter(f=>!f.injury);}
function startQuest(spec,fid,done){const f=G.F[fid];if(!f){done&&done();return;}
  const opp=spec.npc||makeQ(G,spec.qk,fid,spec.tag||("w"+G.week));const tier="quest";
  const b={id:"q"+G.week+"_"+fid+"_"+Math.floor(Math.random()*1e4),a:fid,b:opp,week:G.week,tier,rounds:spec.rounds||3,win:spec.purse||0,lose:0,quest:spec};
  b.title=spec.q==="belt"?STADIUMS[spec.venue||"tha"].name+" · "+spec.div:spec.q==="gang"?"市场摊位之战":spec.q==="rooster"||spec.q==="cow"||spec.q==="bull"?"奇葩比赛":null;
  b.bg=spec.bg||(spec.rematch||spec.hq?"bg_gang_hideout.webp":spec.q==="belt"?STADIUMS[spec.venue||"tha"].bg:spec.npc?"bg_food.webp":QGRP_BG[QK[spec.qk].grp]);
  if(typeof questPlan==="function"){questPlan(b,()=>openFight(b,()=>questAfter(b,done)));return;}
  openFight(b,()=>questAfter(b,done));}
const GANG_HQ_TAUNT={gang3:"在市场你很强，不过这里可是我们的地盘！",gang4:"真的来了！这里可没有给你加油的摊贩。让银盔大爷来教教你什么叫礼貌",gang6:"老大有令，不准让你轻易离开这个仓库"};
function questAfter(b,done){const S=b.quest,res=(G.cal||[]).slice(-1)[0];const win=res&&res.b===b.b&&res.res==="W";const me=G.F[b.a],op=G.F[b.b]||{name:"对手"};
  const fin=()=>{save();render();done&&done();};
  if(S.q==="gang"){G.gang=G.gang||{st:0,next:0};if(win)G.gang.beat=(G.gang.beat||0)+1;
    if(S.hq){if(win){G.rep+=.4;addMail(G,{kind:"take",from:"安全帽帮",title:"仓库工钱",body:"从窗户扔进来的皱巴巴红色信封：“我说话算话……别跟老大说我输了”",amt:S.pay||5000});}
      playScene(win?[{n:"npc",who:op.name,t:"……拿去，工钱！我说话算话。不过别跟老大说我输了"},{n:b.a,f:"happy",l:"fight",t:"谢谢！下次我也不会输"}]:[{n:"npc",who:op.name,t:"哈！我的地盘就是我的！"},{n:b.a,f:"sad",l:"fight",t:"下次我再来挑战"}],fin,{bg:"gang_hideout",look:"fight"});return;}
    if(S.rematch){if(win){G.goldHelmetWins=(G.goldHelmetWins||0)+1;G.rep+=.2;}playScene([{n:"npc",who:"金盔老大",t:win?"又输了！下次我还会再来":"这次是我赢！不过你们拳馆变强不少嘛"},{n:b.a,f:win?"happy":"sad",l:"fight",t:win?"诗里猜拳馆随时准备好了":"下次一定赢"}],fin,{bg:"gang_hideout",look:"fight"});return;}if(win){if(S.qk==="gang5")G.goldHelmetWins=(G.goldHelmetWins||0)+1;G.gang.st=Math.max(G.gang.st,+S.qk.slice(4));G.gang.nextAbs=gameWeek(G)+(G.loan>0?2:4);if(S.qk==="gang5"&&G.loan>0){G.loan=0;G.flags.loanWiped=1;}G.rep+=S.qk==="gang5"?2:.5;
      const amt=S.qk==="gang5"?12000:S.qk==="gang6"?8000:S.qk==="gang4"?5000:S.qk==="gang3"?2000:200+Math.floor(srand(G,7)*7)*50;
      addMail(G,{kind:"take",from:"（没有寄件人姓名）",title:S.qk==="gang5"?"早市致诗里猜拳馆，谢谢你们":"没有署名的牛皮纸信封",body:S.qk==="gang5"?"安全帽帮解散了，整个市场的高利贷债务一笔勾销。所有摊位一起凑了钱送给拳馆，谢谢你们没有视而不见":"里面有钱，还有一张字迹颤抖的纸条：“谢谢你们救了市场，今天摊子的东西全都卖光了”",amt});
      playScene([{n:"npc",who:"诗姨 · 卖菜的",t:S.qk==="gang5"?(G.flags.loanWiped===1?(G.flags.loanWiped=2,"金盔老大倒了！！整个市场自由了！欠债的账本全都烧掉了，连拳馆借的钱也一笔勾销！"):"金盔老大倒了！！整个市场自由了！"):"走了！骑着摩托车逃走了！谢谢你们"},{n:b.a,f:"happy",l:"fight",t:S.qk==="gang5"?"这个市场，已经有人守护了，就是诗里猜拳馆！":"想欺负这个市场，先过诗里猜拳馆这一关！"},{n:"nar",t:"傍晚，拳馆信箱里夹着一个没有署名的牛皮纸信封"}],fin,{bg:"market_morning",look:"fight"});return;}
    playScene([{n:"npc",who:op.name,t:"哈！泰拳馆不过如此！去跟摊贩们说，把利息准备好！"},{n:b.a,f:"sad",l:"fight",t:"……对不起，阿姨。下次我不会输"},{n:"nar",t:"摊贩们说“别放在心上”。那些家伙还会再来，拳馆也还会有机会"}],()=>{G.gang.nextAbs=gameWeek(G)+3;fin();},{bg:"market_morning",look:"fight"});return;}
  if(win&&S.pay){addMail(G,{kind:"take",from:S.from||"委托人",title:"说好的工钱",body:S.q==="cow"?"工钱和一桶牛奶（牛奶被拳馆选手十分钟喝光了）":S.q==="rooster"?"工钱和两盒鸡蛋。斗鸡回家后垂头丧气地睡了，主人说，它这辈子第一次输":"观众在拳台边凑的赌金，全区都在谈论这场比赛",amt:S.pay});G.rep+=.6;}
  if(S.q==="challenge")op&&(win?G.rep+=1:0);
  if(S.q==="belt"){const venue=S.venue||"tha",V=STADIUMS[venue],slot=beltStore(G,venue),B=slot[S.div];
    if(win&&!S.defend){slot[S.div]={id:me.id,def:0,since:G.week};G.rep+=3;me.belts=(me.belts||0)+1;
      recordHonor(G,"belt",me.id,S.div,G.week,venue==="tha"?null:venue,op?op.name:null,op?op.id:null);playHonorQueue(fin);return;}
    if(win&&S.defend){B.def++;G.rep+=1.5;recordHonor(G,"defense",me.id,S.div,G.week,venue==="tha"?null:venue,op?op.name:null,op?op.id:null);playHonorQueue(fin);return;}
    if(!win&&S.defend){slot[S.div]={id:op.id,def:0,since:G.week};playScene([{n:"nar",t:`腰带${V.name} 易主，现在的主人是 ${op.name}`},{n:me.id,f:"sad",l:"fight",t:"……对不起，我一定会夺回来"}],fin,{bg:V.scene,look:"fight"});return;}
    if(!win&&!S.defend&&B)B.def++;}
  fin();}

// first time — the market scene, then straight into the ring
function gangEventSteps(){const R=questFighters();const steps=[{n:"nar",t:"星期六早上，寺庙前的市场，蔬菜摊那边传来怒吼声"},
  {n:"npc",who:"诗姨 · 卖菜的",t:"真的没有啊，小哥。这个月菜烂了一半，再宽限一个星期吧……"},
  {n:"npc",who:"红盔小弟",t:"利息可是每月两成哦，大婶！今天不付，这摊子明天就整个消失！"},
  {n:"coach",t:"是安全帽帮……每月两成的高利贷，这帮人吸市场的血吸了好多年"},
  {n:"kati",f:"angry",l:"train",t:"经理！泰拳是为了保护没办法打的人而存在的。我没办法袖手旁观！"},
  {choice:[...R.slice(0,3).map(f=>({t:`派 ${f.name}去教训他们（马上开打 · 疲劳 ${Math.round(f.fatigue)})`,fx:()=>{UI.qpend={q:"gang",qk:"gang1",fid:f.id};},then:[{n:"npc",who:"红盔小弟",t:`啊？女拳手？ ${f.name} 是吧。来啊，让你知道安全帽可不是戴好看的！`}]})),
    {t:"报警（不比赛）",fx:()=>{UI.qpend=null;G.gang={st:0,nextAbs:gameWeek(G)+6,skip:1};},then:[{n:"nar",t:"警察晚了十五分钟才到，安全帽帮早就不见了，诗姨长长地叹了一口气"},{n:"kati",f:"sad",l:"train",t:"……下次再遇到，我不会再退让了"}]}]}];return steps;}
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
const mdelPop=(t,sub,btn)=>`<div class="skpop-ov"><div class="px skpop mdelp" role="alertdialog" aria-modal="true" aria-label="${t}"><h3>${t}</h3><p>删除后无法恢复${sub?` · ${sub}`:""}</p><div class="mdelb"><button class="btn" data-act="mdelno">不删除</button>${btn}</div></div></div>`;
function mailListHTML(){evMailSweep(G);dmMail(G);const L=(G.mail||[]).filter(m=>!mailHid(m));
  /* v1.91.517 (Man: "too full, make it a small popup like the gift box") — what still needs an answer comes first, two short lines a letter, the list scrolls inside the box, delete sits at the foot */
  const nd=mailDelN();const bulk=nd?`<div class="mdelbar"><button class="btn sm ghost" data-act="mdelall">🗑 删除已读（${nd})</button></div>${UI.mdelAll?mdelPop(`删除信件 ${nd} 封？`,"活动和未回复的信件会保留",`<button class="btn primary" data-act="mdelallok">删除 ${nd} 封</button>`):""}`:"";
  /* v1.91.587 (Man, 29 Dec): the four-region invitation stays on top of bills and runaway roosters until it is read and the first road trip is planned */const rg1=m=>m.rgi&&G.region&&(!m.read||!G.region.trip&&!Object.values(G.region.belts||{}).some(b=>b&&Object.keys(b).length));
  const rank=m=>m.done||m.expired?3:rg1(m)?-1:!m.read?0:mailOpen(m)?1:2,S=[-1,0,1,2,3].flatMap(r=>L.filter(m=>rank(m)===r));
  return `<h2 class="mailh">${MAILBOX_PX}信箱</h2>${S.length?`<div class="mlist2">${S.map(m=>`<button class="mrow2 ${m.read?"":"unread"} ${mailOpen(m)?"act":""} ${m.done||m.expired?"old":""} ${loyMailHot(m)?"loyev"+((m.ev==="loy"&&(loyOf(G)||{}).runs)||m.read?" calm":""):""} ${(t=>t?"t"+t+(t==="black"&&!m.done?" hot":""):"")(mailTone(m))}" data-act="mopen" data-v="${m.id}"><span class="mt"><b>${esc(m.title)}</b><small><i class="mk ${m.kind}">${m.ev==="inv"?"邀请朋友":m.ev==="dc"?"社区":m.ev==="fav"||m.ev==="want"?"投票":{letter:"信件",take:"收入",pay:"账单",quiz:"问答",quest:"求助信",job:"工作委托",event:"活动",loan:"借款",lotto:"彩票",dm:"特别赛",lg:"特别赛",spb:"赞助"}[m.kind]||"信件"}</i>${!m.done&&!m.expired&&m.expAbs!=null?`<em>期限 第${((m.expAbs-1)%52)+1}周 </em>`:m.kind==="event"&&EV_SHOWN.includes(m.ev)?`<em>期限 第${((m.wk||1)%52)+1}周 </em>`:""}<span>${m.expired?"已过期 · ":m.done?"已处理 · ":""}${esc(m.from)}</span></small></span>${!m.read&&!m.expired?'<i class="dot"></i>':""}</button>`).join("")}</div>`:`<p class="lead">还没有信件</p>`}${bulk}`;}
function letterHTML(m){m.read=true;let act="";
  if(m.kind==="take")act=m.done?`<p class="meta center">已收到 ${fmt(m.amt)}</p>`:`<button class="btn primary" data-act="mtake" data-v="${m.id}">领取 ${fmt(m.amt)}</button>`;
  if(m.kind==="pay")act=m.done?`<p class="meta center">${m.paid?"已付款":"不付（名望 −0.3）"}</p>`:m.expired?"":`<button class="btn" data-act="mskip" data-v="${m.id}">不付（名望 −0.3）</button><button class="btn primary" data-act="mpay" data-v="${m.id}" ${G.cash<m.amt?"disabled":""} >付款 ${fmt(m.amt)}</button>`;
  if(m.kind==="quiz")act=m.done?`<p class="meta center">${m.ok?`答对了！获得 ${fmt(m.amt)}`:`答错了，正确答案是“${esc(m.opts[m.ans])}"`}</p>`:m.expired?"":`<p class="qz"><b>${esc(m.q)}</b></p><div class="qopts">${m.opts.map((o,i)=>`<button class="btn" data-act="mquiz" data-v="${m.id}" data-k="${i}">${esc(o)}</button>`).join("")}</div>`;
  if(m.kind==="job"&&m.job==="run")act=m.done?`<p class="meta center">${m.declined?"拒绝了挑战":m.won?"在寺庙广场赢了黑虎！":"在寺庙广场输了"}</p>`:m.expired?`<p class="meta center">已经过期了</p>`:`<span class="mgtag">${JOY_PX}MINIGAME</span><button class="btn" data-act="mrdecl" data-v="${m.id}">不接受挑战</button><button class="btn primary" data-act="mrplay" data-v="${m.id}">${JOY_PX}接受挑战</button>`;
  else if(m.kind==="job")act=m.done?`<p class="meta center">${m.declined?"没有去帮忙":m.grade?`帮忙完毕 · 评级 ${m.grade}`:"派人去帮忙了，获得฿550"}</p>`:m.expired?`<p class="meta center">已经过期了</p>`:`<span class="mgtag">${JOY_PX}MINIGAME</span><button class="btn" data-act="mjdecl" data-v="${m.id}">没空</button><button class="btn" data-act="mjskip" data-v="${m.id}">派人去帮忙（฿550）</button><button class="btn primary" data-act="mjplay" data-v="${m.id}">${JOY_PX}自己去帮忙</button>`;
  if(m.kind==="dm"){if(!UI.dmSel)UI.dmSel=roster(G).filter(dmCanEnter).slice(0,1).map(f=>f.id);act=dmLetterAct(m);}
  if(m.kind==="lg")act=leagueOn(G)?`<button class="btn primary" data-act="ladopen" data-v="month">查看舞台 ▸</button>`:`<p class="meta center">已经过期了</p>`;
  if(m.kind==="event")act=evMailAct(m);
  if(m.kind==="pduel")act=pdMailAct(m);
  if(m.kind==="camp")act=campMailAct(m);
  if((m.bk||m.lg)&&typeof REGION!=="undefined"&&REGION.letterAct)act=REGION.letterAct(m); /* v1.91.72: Krerk's black card is the way into the warehouse */
  if(m.rgi&&!act&&G.region)act=`<button class="btn primary" data-act="rgfromletter">${"打开四地区冠军赛页面 ▸"}</button>`; /* v1.91.578: the invitation only said where to go; now it opens the page */
  if(m.kind==="loan")act=m.done?`<p class="meta center">${m.took?"已借款":"把名片扔进垃圾桶了"}</p>`:!loanOk(G)?`<p class="meta center">${loanTier(G)>=LOAN_TIERS?"已经借到第3级，还清之前不能再借":"资金危机已经解除，不需要靠这张名片了"}</p>`:`<button class="btn" data-act="mloanno" data-v="${m.id}">扔掉名片</button><button class="btn red" data-act="mloan" data-v="${m.id}">查看借款 ${fmt(loanAmt(G))}</button>`;
  if(m.kind==="lotto")act=lottoLetterAct(m);
  if(m.kind==="quest")act=m.done?`<p class="meta center">${m.declined?"已拒绝":"已派选手前往"}</p>`:m.expired?`<p class="meta center">已经过期了</p>`:`<button class="btn" data-act="mdecl" data-v="${m.id}">不去</button><button class="btn primary" data-act="macc" data-v="${m.id}">接受 · 选择选手</button>`;
  const opp=m.qk?QK[m.qk]:m.npc?G.F[m.npc]:null;
  return `<div class="letter px ${(t=>t?"tl-"+t:"")(mailTone(m))}"><div class="lhead"><small>寄件人</small><b>${esc(m.from)}</b><small>第${m.wk}周 </small></div><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p>${m.kind==="dm"?dmLetterPick(m):m.kind==="pduel"?pdPickHTML(m):""}
   ${m.kind==="take"||m.kind==="pay"?`<p class="lamt ${m.kind}">${m.kind==="take"?"+":"−"}${fmt(m.amt)}</p>`:""}
   ${opp&&m.kind==="quest"?`<div class="qopp">${m.qk?`<canvas width="96" height="96" data-qsprite="${QK[m.qk].sprite}"></canvas>`:faceImg(opp)}<span><b>${esc(opp.name)}</b><small>${m.q==="belt"?`五回合 · 对手战力 ${ovr(opp.a).toFixed(1)}`:m.q==="challenge"?"表演赛，不计入战绩":"马上开打 · 不计入战绩和排名 · 选手疲劳会增加"}${m.pay?` · 工钱 ${fmt(m.pay)}`:m.q==="gang"?" · 谢礼会寄到信箱":""}</small></span></div>`:""}</div>
   <div class="mfoot lact">${act}</div><div class="mdelrow">${mailDelRow(m)}</div>`;}
/* v1.91.126 (player report): a belt defense always lists its holder, even one whose division no longer matches the belt (old saves let a fighter take another division's belt); fighters who cannot go now are greyed with the reason instead of tapping to nothing */
const qpickOK=(m,f)=>!m||m.q!=="belt"||(m.defend?m.defend===f.id:f.div===m.div);
function qpickWhy(f){return f.injury?`受伤 ${f.injury} 周`:isBooked(G,f.id,G.week)?"本周有比赛":"";}
function qpickHTML(mid){const m=(G.mail||[]).find(x=>x.id===mid);const R=roster(G).filter(f=>qpickOK(m,f));
  return `<h2>派谁去？</h2><p class="meta">${m?esc(m.title):""} · 本周马上开打，疲劳增加，不计入战绩</p><div class="qpick">${R.length?R.map(f=>{const why=qpickWhy(f);return `<button class="qpf px" data-act="qsend" data-id="${f.id}" data-v="${mid}" ${why?"disabled":""}>${faceImg(f,"sm")}<span><b>${esc(f.name)} Lv.${f.lvl}</b><small>${why||`疲劳 ${Math.round(f.fatigue)} · 状态 ${condition(f)}`}</small></span></button>`;}).join(""):`<p class="meta">${m&&m.defend?"腰带的主人已经不在拳馆了，请在信件里按“不去”":m&&m.q==="belt"?`拳馆还没有这个量级的选手： ${esc(m.div)}`:"还没有可以派出的选手"}</p>`}</div>`;}
// cash flow & fame graphs
function lineSVG(pts,key,col,fmtY){if(pts.length<2)return `<p class="meta">数据还不够，再玩一周左右吧</p>`;const W=320,H=130,P=26;const ys=pts.map(p=>p[key]);let mn=Math.min(0,...ys),mx=Math.max(...ys);if(mx===mn)mx=mn+1;
  const x=i=>P+(W-P-6)*i/(pts.length-1),y=v=>H-16-(H-28)*(v-mn)/(mx-mn);const d=pts.map((p,i)=>`${i?"L":"M"}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join("");
  const z=mn<0?`<line x1="${P}" x2="${W-6}" y1="${y(0)}" y2="${y(0)}" class="g0"/>`:"";
  return `<svg class="lsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="图表"><line x1="${P}" x2="${W-6}" y1="${H-16}" y2="${H-16}" class="gax"/>${z}<path d="${d}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round"/>
   ${pts.map((p,i)=>`<rect x="${x(i)-2}" y="${y(p[key])-2}" width="4" height="4" fill="${col}"><title>第${p.w}周 : ${fmtY(p[key])}</title></rect>`).join("")}
   <text x="${P-4}" y="${y(mx)+4}" text-anchor="end" class="gt">${fmtY(mx)}</text><text x="${P-4}" y="${y(mn)+4}" text-anchor="end" class="gt">${fmtY(mn)}</text>
   <text x="${x(0)}" y="${H-3}" class="gt">第${pts[0].w}周 </text><text x="${x(pts.length-1)}" y="${H-3}" text-anchor="end" class="gt">第${pts[pts.length-1].w}周 </text></svg>`;}
const kfmt=v=>Math.abs(v)>=1000?(v<0?"-":"")+"฿"+(Math.abs(v)/1000).toFixed(Math.abs(v)>=10000?0:1)+"k":fmt(v);
function cashflowHTML(){const H=(G.history||[]);const inc=classIncome(G),up=upkeep(G),wg=wages(G),sp=G.sponsorWk||0,debt=G.debt>0&&(G.week%4===0)?Math.min(5000,G.debt):0,net=inc+sp-up-wg;
  const tip=net<0?(G.cash/-net<6?`固定支出多于收入，资金大约还能撑 ${Math.max(1,Math.floor(G.cash/-net))} 周 · 接比赛或看看信箱找收入吧`:`固定支出多于收入，靠出场费、多收学员，或降低薪水来应付吧`):`固定收入已经够支付开销，每周还剩 ${fmt(net)}，可以存起来升级拳馆`;
  const full=studentDemand(G)>studentCap(G),dis=G.disaster&&G.disaster.untilAbs!=null&&gameWeek(G)<G.disaster.untilAbs;
  const why=dis?`学费收入减少，原因是 ${esc(G.disaster.name)}`:full?`想学的人 ${studentDemand(G)} 位，拳馆能收 ${studentCap(G)} 位 · ${capWayText(G)?capWayText(G)+" 就能增加学员":"拳馆学员已满"}`:`每人学费 ${fmt(studentFee(G))} /周`;
  const row=(l,v)=>v?`<div class="kv-row"><span>${l}</span><b class="num ${v<0?"neg":"pos"}">${v<0?"−":"+"}${fmt(Math.abs(Math.round(v)))}</b></div>`:"";
  const R=H.slice(-5).map((h,i,a)=>i?{...h,d:h.cash-a[i-1].cash}:null).filter(Boolean).reverse();
  return `<h2>财务</h2><div class="bigcash"><small>目前现金</small><b class="num">${fmt(G.cash)}</b><span class="num ${net<0?"negt":"post"}">${net<0?"−":"+"}${fmt(Math.abs(net))} 每周</span></div>
   <div class="ctip"><img src="${ASSET}coach.webp" alt=""><span>${tip}</span></div>
   <h3>每周固定收支</h3>${row(`学员 ${students(G)} 位缴学费`,inc)}${row("赞助商",sp)}${row("拳馆维护费",-up)}${row("选手和教练薪水",-wg)}${debt?row("偿还猜师傅的债（每4周）",-debt):""}
   <p class="meta">${why} · 维护费随升级数增加 · 出场费和活动费在实际发生时计算</p>
   ${G.merch?merchMonthHTML(G):""}
   <h3>最近4周回顾</h3>${R.length?R.map(h=>`<details class="cfw"><summary><span>第${h.w}周 ${h.fight?" · 有出场费":""}</span><b class="num ${h.d<0?"negt":"post"}">${h.d<0?"−":"+"}${fmt(Math.abs(Math.round(h.d)))}</b></summary>
     ${row("学费",h.inc)}${row("赞助商",h.sponsor||0)}${row("出场费",h.fight||0)}${row("拳馆维护费",-(h.up||0))}${row("薪水",-(h.wg||0))}${row("还债",-(h.debt||0))}${row("拳馆周边销售额",h.mr||0)}${h.frn?row("外国学员（净收入）",h.frn):""}${row("拳馆周边制作费",-(h.mc||0))}${row("活动 · 升级 · 其他",(h.oth||0)-(h.mr||0)+(h.mc||0))}</details>`).join(""):`<p class="meta">还没有记录，过完第一周后就会显示</p>`}`;}
/* what fame does right now, one tile per system it reaches */
function repLinks(G){const L=[["出场费",`+${Math.round((repPurse(G)-1)*100)}%`],["想来学的人",`+${Math.round(repStu(G))}`]];
  if(G.fac&&G.fac.shop)L.push(["商店销售",`+${Math.round(((.8+Math.min(.4,(G.rep||0)/150))/.8*(1+repMore(G,"shop"))-1)*100)}%`]);
  if(G.sponsorWk)L.push(["赞助/周",fmt(G.sponsorWk)]);
  if(!G.casual&&G.branch&&Object.keys(G.branch).length&&typeof brMainRep==="function")L.push(["分馆学员",`+${Math.round(brMainRep(G)*.12)}`]);
  if(repMore(G,"road"))L.push(["地区行程费用",`−${Math.round(repMore(G,"road")*100)}%`]);
  return L;}
function repgraphHTML(){const r=G.rep||0,S=repSteps(),N=repNext(G),ix=repIx(G),st=S.find(([n])=>r<n),nx=N&&(!st||st[0]>=N.T.min)?[N.T.min,N.T.n]:st,pv=[...S].reverse().find(([n])=>r>=n),lo=Math.max(pv?pv[0]:0,REP_TIERS[ix].min),hi=nx?nx[0]:Math.max(lo+1,r),hold=N&&N.hold;
  const TT=G.casual?REP_TIERS.slice(0,5):REP_TIERS,row=(T,k)=>{const cur=k===ix,got=k<=(G.repT||0)||k<ix,lk=!got&&!cur&&!repOpen(G,k);return `<div class="rl ${cur?"cur":""} ${got?"got":""} ${k>ix+1?"far":""}"><b class="num">${T.min}</b><span><i>${T.n}${cur?`<em>现在</em>`:lk?`<em class="lk">${T.lk.t}</em>`:""}</i>${T.p&&!cur?`<small>${T.p}</small>`:""}</span></div>`;}; /* the step we are on: its effects are the tiles above */
  /* v1.91.617 (Man, 31 Dec 2026, 01:34: "is this confusing, or is it right?"): when the story is what holds the step back, say so and lead there; a full bar that cannot move is not drawn */
  const LK=repLinks(G),rgo=hold&&N.k>=5&&G.region&&REGION_LIVE;
  return `<h2>拳馆名望 <small class="meta">· ${repTier(G).n}</small></h2><div class="repg"><div class="repg-h"><b class="num">${r.toFixed(1)}</b><span>${hold?"这一阶已满":nx?`还差 ${(nx[0]-r).toFixed(1)} 解锁： ${nx[1]}`:"已解锁全部等级"}</span></div>
    ${hold?`<button class="replock" data-act="${rgo?"arcgo":"arcmap"}" ${rgo?`data-v="region"`:""}><i>🔒</i><span><small>只差一样</small><b>${N.T.lk.t}</b>${G.repBank>=.1?`<small>解锁后再加 ${G.repBank.toFixed(1)}</small>`:""}</span><em>${rgo?"去四区之战":"查看故事地图"} ▸</em></button>`
    :`<div class="gauge" role="img" aria-label="名声 ${r.toFixed(1)}"><i style="width:${Math.round(100*clamp((r-lo)/(hi-lo),0,1))}%"></i></div><div class="repg-f"><small class="num">${lo}</small><small class="num">${nx?hi:""}</small></div>`}</div>
   <div class="replk n${LK.length}">${LK.map(([l,v])=>`<span><b class="num">${v}</b><small>${l}</small></span>`).join("")}</div>
   <h3>拳馆等级</h3><div class="replad">${TT.map((T,k)=>k<ix?"":row(T,k)).join("")}</div>
   <p class="meta">来自比赛胜利、拳馆活动、举办赛事和集齐装饰 · 长期不赢会慢慢下降到 ${repFloor(G)}</p>
   ${(()=>{const R=([n,t])=>`<div class="${r>=n?"on":""}"><b>${r>=n?"✓":n}</b><span>${t}</span></div>`,dn=S.filter(([n])=>r>=n&&n!==60&&n!==80),up=S.filter(([n])=>r<n&&n!==60&&n!==80);/* what is still ahead stays open, what is done folds away; 60 and 80 are steps of the ladder above */
     return `${up.length?`<div class="replist">${up.map(R).join("")}</div>`:""}${dn.length?`<details class="repdone"><summary>已解锁 <b class="num">${dn.length}</b></summary><div class="replad">${TT.slice(0,ix).map(row).join("")}</div><div class="replist">${dn.map(R).join("")}</div></details>`:""}`;})()}`;}
// fight calendar under the rankings
/* v1.87: the calendar also shows birthdays, festivals and the camp beauty contest */
function calEvents(w){const E=[],S=G.season||1;
  for(const id of (typeof BDAY_DM!=="undefined"?Object.keys(BDAY_DM):["kati","mali","rin","ploy","fah"])){const f=G.F[id];if(f&&(f.camp==="player"||f.met)&&typeof bdayWeek==="function"&&bdayWeek(id)===w)E.push({ic:"🎂",t:`生日： ${f.name}`});}
  const FE={26:["🏮","水灯节"],32:["🎆","新年"],37:["🙏","年度拜师礼"],47:["💦","泼水节"]};if(FE[w])E.push({ic:FE[w][0],t:FE[w][1]});if(typeof LOTTO_WK!=="undefined"&&LOTTO_WK.some(x=>x+2===w))E.push({ic:"🎟️",t:"彩票开奖"});
  /* v1.88 yearly theme marks */const yk=typeof ytKey==="function"&&ytKey(G);if(yk){const T=YEAR_THEMES[yk];if(T.from!=null&&w>=T.from&&w<=T.to)E.push({ic:T.ic,t:T.name});
    if(yk==="sponsor"&&G.yt.acc&&w===40)E.push({ic:"💼",t:"赞助商8胜截止"});}
  if(typeof CONTEST_WEEK!=="undefined"&&w===CONTEST_WEEK){const c=G.contests&&G.contests[S];E.push({ic:"🌸",t:c&&c.rank?`最美拳馆评选 · 名次 ${c.rank}`:"最美拳馆评选，县长视察"});}
  return E;}
function calendarHTML(){const past={},next={};for(const c of G.cal||[])if(c.season===(G.season||1)||c.absWeek>=gameWeek(G)-G.week+1)(past[c.wk]=past[c.wk]||[]).push(c);for(const b of G.bookings)if(G.F[b.a]&&G.F[b.a].camp==="player")(next[b.week]=next[b.week]||[]).push(b);
  const mark={20:"区赛截止",40:"县赛截止",44:"半决赛",49:"冠军赛"};
  return `<section class="px card cal"><div class="card-h"><h3>日历 第${G.season||1}年 </h3><span class="legend"><i class="cw"></i>胜 <i class="cl"></i>负 <i class="cn"></i>下一场</span></div>
   <div class="calg">${Array.from({length:52},(_,i)=>i+1).map(w=>{const p=past[w],n=next[w];const r=p?(p.some(c=>c.res==="W")?(p.every(c=>c.res==="W")?"w":"m"):p.some(c=>c.res==="D")?"d":"l"):"";
     const ev=calEvents(w);return `<button class="cday ${w<G.week?"gone":""} ${w===G.week?"now":""} ${p?"has "+r:""} ${n?"nx":""} ${mark[w]?"mk":""} ${ev.length?"ev":""}" data-act="calday" data-v="${w}" ${p||n||ev.length?"":"tabindex=\"-1\""} title="${[mark[w]||""].concat(ev.map(e=>e.t)).filter(Boolean).join(" · ")}" aria-label="第${w}周 ${p?" · 有比赛结果":n?" · 有比赛预定":""}${ev.map(e=>" "+e.t).join("")}">${ev.length?`<u>${ev.slice(0,2).map(e=>e.ic).join("")}</u>`:""}<b>${w}</b>${p||n?`<i>${p?p.length:""}${n?"●":""}</i>`:""}${mark[w]?`<s></s>`:""}</button>`;}).join("")}</div>
   <p class="meta">点格子可查看比赛结果和活动 · 🎂 生日 · 🏮🎆💦 节日 · 🌸 最美拳馆评选 · 金线 = 晋级截止周（20、40）和半决赛/决赛（44、49）</p></section>`;}
function caldayHTML(w){const p=(G.cal||[]).filter(c=>c.wk===w&&(c.season===(G.season||1)||c.absWeek>=gameWeek(G)-G.week+1)),n=G.bookings.filter(b=>b.week===w&&G.F[b.a]&&G.F[b.a].camp==="player");
  const ev=calEvents(w);return `<h2>第${w}周 ${typeof weekDateLabel==="function"?` <small class="meta">· ${weekDateLabel(w)}</small>`:""}</h2>${ev.map(e=>`<div class="calres px ev"><b>${e.ic} ${esc(e.t)}</b></div>`).join("")}${p.map(c=>{const me=G.F[c.a];return `<div class="calres px ${c.res==="W"?"w":c.res==="L"?"l":"d"}"><b>${esc(me?me.name:c.a)} ${c.res==="W"?"胜":c.res==="L"?"负":"平"} ${esc(c.bn)}</b><span class="meta">${TIER[c.tier]?(c.tierName||TIER[c.tier].name):""} · ${esc(c.type||"")} · 获得 ${fmt(c.pay||0)}</span><span class="cards">${(c.cards||[]).map((k,i)=>`<i>第${i+1}回合  ${k[0]}–${k[1]}</i>`).join("")}</span></div>`;}).join("")}
   ${n.map(b=>`<div class="calres px nx"><b>${esc(G.F[b.a].name)} vs ${esc(G.F[b.b].name)}</b><span class="meta">比赛预定 · ${(b.tierName||TIER[b.tier].name)} · ${b.rounds} 回合</span></div>`).join("")}${!p.length&&!n.length?`<p class="meta">这一周拳馆没有比赛</p>`:""}`;}
const RANK_HELP=`<ul class="fp-list"><li><b>赢了得3分</b>（打倒更强的对手+1）· 平手1 · 输了0 — 只计算“区、县级”比赛</li><li><b>第1〜20周 区大赛：</b>量级前4名晋级县大赛</li><li><b>第21〜40周 县大赛：</b>积分重新计算，前4名晋级府半决赛</li><li><b>第44周 半决赛 · 第49周 府冠军战</b> 奖金丰厚、名望最高</li><li>庙会、特别赛、编外赛<b>没有积分</b>，但有钱、经验值和名望</li></ul>`;
const XMODAL={
  mail:()=>({body:mailListHTML(),foot:false}),
  letter:m=>{const x=(G.mail||[]).find(y=>y.id===m.id);return x?{body:letterHTML(x),foot:false}:{body:mailListHTML(),foot:true};},
  qpick:m=>({body:qpickHTML(m.id),foot:true}),
  cashflow:()=>({body:cashflowHTML(),foot:true}),
  repgraph:()=>({body:repgraphHTML(),foot:true}),
  calday:m=>({body:caldayHTML(m.w),foot:true}),
  rankhelp:()=>({body:`<h2>排名有什么用？</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span>${G.casual?`<b>${coachNm()}：</b>今年要带 ${esc(casName(G,casPick(G)))} 打进量级的<b>前4名</b>，通过两轮晋级赛，然后去争府冠军`:`<b>丹师傅：</b>本赛季的目标，是带卡蒂 ${G.F.mali.camp==="player"?"和茉莉":""} 打进量级的<b>前4名</b>，通过两关，然后在决赛迎战黄金虎`}</span></div>${RANK_HELP}`,foot:true}),
  declo:m=>{const o=G.offers.find(x=>x.id===m.id);if(!o)return {body:"",foot:true};return {body:`<h2>要拒绝这个提案吗？</h2><p>${esc(G.F[o.a].name)} vs ${esc(G.F[o.b].name)} · 第${o.week}周 · ${(o.tierName||TIER[o.tier].name)}</p><p class="meta">提案会从列表中消失（如果老是拒绝同一个人，对方可能会写挑战信来）</p><div class="mfoot"><button class="btn ghost" data-act="closeModal">取消</button><button class="btn primary" data-act="declyes" data-v="${o.id}">拒绝</button></div>`,foot:false};}};
Object.assign(ACT,{
  mail:()=>{UI.mdelAsk=null;UI.mdelAll=0;UI.modal={type:"mail"};render();},
  mopen:d=>{UI.dmSel=null;UI.mdelAsk=null;UI.mdelAll=0;UI.modal={type:"letter",id:d.v,box:1};render();save();},
  mdel:d=>{UI.mdelAsk=d.v;render();},
  mdelno:()=>{UI.mdelAsk=null;UI.mdelAll=0;render();},
  mdelok:d=>{UI.mdelAsk=null;const m=(G.mail||[]).find(x=>x.id===d.v);if(mailDel([d.v],1)){evDelNote(m);toast("信件已删除");}UI.modal={type:"mail"};render();save();},
  mdelall:()=>{UI.mdelAll=1;render();},
  mdelallok:()=>{UI.mdelAll=0;const n=mailDel((G.mail||[]).filter(m=>m.read).map(m=>m.id));toast(`已删除信件 ${n} 封`);render();save();},
  mtake:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;G.cash+=m.amt;m.done=true;AU.sfx("gift");toast(`获得 ${fmt(m.amt)}`);save();render();},
  mpay:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done||G.cash<m.amt)return;G.cash-=m.amt;m.done=true;m.paid=true;AU.sfx("ui");save();render();},
  mskip:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;G.rep=Math.max(0,G.rep-.3);m.done=true;save();render();},
  mquiz:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;m.ok=+d.k===m.ans;if(m.ok){G.cash+=m.amt;AU.sfx("level");}else AU.sfx("miss");save();render();},
  mjdecl:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;m.declined=true;save();render();},
  mjskip:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;G.cash+=550;G.dust=(G.dust||0)+1;roster(G).forEach(f=>f.morale=clamp(f.morale+3,0,100));AU.sfx("ui");toast("阿黛姨的谢礼，฿550 · ✦ +1");save();render();},
  mrdecl:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;m.declined=true;save();render();},
  mrplay:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done||m.expired)return;UI.modal=null;render();const o=runDareRival(m.final);
    BAG.st={phase:"run",mode:"run",practice:true};BAG.mount();
    RUN.pick({race:{canBack:true,label:"在寺庙广场跑100米",intro:m.final?"黑虎：“这是最后一次，毫无保留！”":"黑虎：“来了啊，那就开始吧！”",say:won=>({n:"黑虎",t:m.final?(won?"……我认输，那双腿是真的。今年运动会我在黄队，跑道上见":"我就说吧！黑虎怎么可能连输泰拳选手三次"):(won?"是运气！下次可没这么简单":"早跟你说了，谁都会输给我")}),note:`${m.final?"最后的挑战书 · ":""}${o.name} 从黄金虎拳馆来挑战100米 · 赢 = 名望 +1、全馆士气提升 · 输 = 跑者士气稍微下降`,dist:100,
      lanes:me=>[runLane(o,{c:"#e8b62c",eff:m.final?.94:.92,react:m.final?.24:.3}),runLane(me,{me:true,c:"#e2443c"})],
      cb:res=>{m.done=true;m.won=res.win;const D=G.dare=G.dare||{w:0,l:0,n:0};D.n++;if(res.win)D.w++;else D.l++;D.last=res.win?"W":"L";if(m.final&&res.win)D.done=true;const f=RUN.runner(),out=[];if(res.win){G.rep=(G.rep||0)+1;roster(G).forEach(x=>x.morale=clamp((x.morale||0)+4,0,100));G.dust=(G.dust||0)+3;out.push("名望 +1 · 全员士气 +4 · ✦ +3");G.flags.runDareW=(G.flags.runDareW||0)+1;}
        else if(f&&G.F[f.id]){f.morale=clamp((f.morale||0)-3,0,100);out.push(`士气${f.name} -3`);}
        if(f&&G.F[f.id])f.fatigue=Math.min(100,(f.fatigue||0)+5);RUN.st.res.rw=`<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;save();},
      next:()=>BAG.close()}});},
  mjplay:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done||m.expired)return;UI.modal=null;render();BAG.openMode("somtam",null,m.id);},
  mloan:d=>{ACT.loan();},
  mloanno:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;save();render();toast("丹师傅默默点了点头");},
  mdecl:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m)return;m.done=true;m.declined=true;if(m.q==="gang"&&G.gang)G.gang.nextAbs=gameWeek(G)+(G.loan>0?2:4);save();render();},
  macc:d=>{UI.modal={type:"qpick",id:d.v};render();},
  qsend:d=>{const m=G.mail.find(x=>x.id===d.v),f=G.F[d.id];if(!m||m.done||m.expired||!f||f.camp!=="player")return;{const why=qpickWhy(f);if(why){toast(`${f.name} ${why}`);return;}}if(!qpickOK(m,f))return;if(m.q==="belt"&&!m.defend){const D=beltTournament(G,m,d.id);if(!D)return;G.dm=D;m.done=true;UI.modal={type:"dm"};dmAdvance();save();render();return;}if(m.q==="belt"&&m.defend&&beltHolder(G,m.div,m.venue||"tha")?.id!==d.id)return;if(m.q==="belt"&&m.defend&&(!G.F[m.npc]||G.F[m.npc].div!==m.div||G.F[m.npc].injury||isBooked(G,m.npc,G.week))){const nc=beltChallenger(G,m.div,m.defend);if(!nc){toast("挑战者本周不能比赛，请下周再试");return;}m.npc=nc.id;}m.done=true;UI.modal=null;
    const spec=m.q==="belt"?{q:"belt",npc:m.npc,pay:m.pay,from:m.from,div:m.div,defend:m.defend,venue:m.venue||"tha",bg:STADIUMS[m.venue||"tha"].bg,rounds:5}:m.q==="challenge"?{q:"challenge",npc:m.npc,pay:m.pay,from:m.from}:{q:m.q,qk:m.qk,hq:m.hq,pay:m.pay,from:m.from,rounds:m.qk==="gang5"?4:3};
    const intro=m.q==="gang"&&m.hq?[{n:"nar",t:"早市后面的仓库，昏暗的灯光下，红盔小弟们围着地图坐着。诗里猜拳馆的人一走进来，所有人都跳了起来"},{n:"npc",who:QK[m.qk].name,t:GANG_HQ_TAUNT[m.qk]||"真的来了！这里可没有给你加油的摊贩"},{n:d.id,f:"angry",l:"fight",t:"照约定来了！"}]
      :m.q==="gang"?[{n:"nar",t:"早市……蔬菜摊前面，十几辆摩托车一字排开"},{n:"npc",who:QK[m.qk].name,t:m.early?"小弟们一次又一次输给你们，老子的脸都丢光了！而且你们拳馆还欠老子钱。今天老子亲自来解决！":m.qk==="gang5"?"听说有间泰拳馆碍着老子做生意？今天大老大亲自出马！":m.qk==="gang4"?"我们的红盔，居然被泰拳馆的小丫头赶跑？让我银盔大爷来教教你什么叫礼貌":m.qk==="gang6"?"不用老大出手，我这个右手来解决":"赶走小弟的是谁，给我出来！"},{n:d.id,f:"angry",l:"fight",t:"是我！"}]
      :m.q==="belt"?[{n:"nar",t:`${STADIUMS[m.venue||"tha"].name} 聚光灯照向拳台中央，播报员念出两个角落的名字`},{n:"npc",who:G.F[m.npc].name,t:m.defend?"那条腰带本来该是我的，今天我是来拿回去的":"想要腰带？先打倒我再说"},{n:d.id,f:"angry",l:"fight",t:m.defend?"有本事就来拿！":"我就是为此而来的！"}]
      :m.q==="challenge"?[{n:"nar",t:"市场后面的广场，两旁挤满了人，甚至还摆出了赌红色汽水的桌子"},{n:"npc",who:G.F[m.npc].name,t:"终于来了，我还以为你整个赛季都要躲着呢"},{n:d.id,f:"angry",l:"fight",t:"才没有躲，只是很忙。现在有空了！"}]
      :(m.q==="cow"||m.q==="rooster")?runawayIntro(G,m,d.id)
      :[{n:"nar",t:"一只小斗鸡站在沙袋上，挺起胸膛，竖着颈毛"},{n:"npc",who:"通老板",t:"别小看它，它还赶跑过整条巷子的大狗呢"},{n:d.id,f:"happy",l:"fight",t:"放马过来吧，公鸡！我可不是狗哦！"}];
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
const NEWS_REAL=["2月6日是“泰拳日”，是虎王（帕昭素）登基的日子",
 "拉差达慕恩体育馆首场赛事于1945年12月23日举行",
 "伦披尼体育馆于1956年12月8日正式启用",
 "拉差达慕恩首次举办女子比赛，是在2022年8月5日",
 "国际奥委会于2021年正式承认泰拳",
 "泰拳于2017年波兰世界运动会首次登场",
 "孔剧面具舞于2018年、泰式古法按摩于2019年列入联合国教科文组织非物质文化遗产",
 "泰国南部舞剧诺拉舞，于2021年列入联合国教科文组织非物质文化遗产",
 "泼水节于2023年、冬阴功于2024年列入联合国教科文组织非物质文化遗产",
 "泰拳是“八肢的艺术”，拳、脚、膝、肘各两个",
 "比赛乐队由爪哇双簧管、对鼓和小铜钹组成，越到后段节奏越快",
 "古泰拳缠麻绳上场，是使用拳套之前的打法"];
const NEWS_THAI=["今晚庙会有泰拳、东北民谣、摩天轮，阿黛姨从下午3点就占好了最前排",
 "拜师舞跳到一半下起雨，观众一齐撑伞，选手还是把舞跳到最后",
 "庙会主持人正在寻找拖鞋主人，捡到三只单脚拖鞋，没有一双凑得齐",
 "村里的青木瓜沙拉大赛，冠军得石臼，输家负责洗石臼",
 "早上6点村内广播，给诗里猜拳馆加油之后，接着是肥料通知",
 "这期彩票，村民用选手排名选号，第一家中午前就卖光",
 "烤猪肉串每串涨1铢，选手们说要加练，好把本吃回来",
 "龙婆有话要说：“蒙空不能代替箍颈，去练习。”",
 "双条车贴满女选手的贴纸，司机说坐过站的客人变多了",
 "星期六早市，菜贩用拜师舞热身，客人排队想学"];
const NEWS_FUN=["斗鸡凌晨4点啼叫，全馆都出门跑步，丹师傅的谢礼是一袋米",
 "旧沙袋光荣退休，同事表示：“他是个挨过很多打的人。”",
 "拳馆的体重计坏了第三台，选手们坚称“每一台都不准”",
 "裁判数到八陷入沉思，全场齐喊“九”",
 "橘猫占领红角，比赛延迟20分钟",
 "被问到获胜秘诀，回答“晚上10点前睡觉”，记者会现场一片安静",
 "小学生作文“长大后我想当红角”，老师给了满分",
 "拳馆前的洗衣店推出缠手带整批洗服务，附晒衣夹100个"];
const NEWS_LAB={radio:"泰拳电台",camp:"泰拳快讯",real:"真实故事",thai:"村里传闻",fun:"趣味新闻"},NEWS_GAP=14000;
var NEWS={el:null,q:[],i:0,wk:0,at:0};
function newsResults(){return (G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&c.wk<G.week&&c.wk>=G.week-2&&G.F[c.a]&&G.F[c.a].camp==="player"&&G.F[c.b]&&(c.res==="W"||c.res==="L")).slice(-3).map(c=>c.res==="W"?`比赛结果： ${G.F[c.a].name}胜${G.F[c.b].name}`:`比赛结果： ${G.F[c.a].name}负${G.F[c.b].name}`);}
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
  el.innerHTML=`<b class="nlab">${NEWS_LAB[k]}</b><div class="ntrack"><span class="ncr">${esc(t)}</span></div><button class="nclose" aria-label="关闭新闻">×</button>`;document.body.appendChild(el);NEWS.el=el;document.body.classList.add("hasnews");
  el.querySelector(".nclose").onclick=e=>{e.stopPropagation();UI.newsWeek=G.week;newsDrop();};
  const sp=el.querySelector(".ncr"),reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,dur=reduce?6:Math.min(16,Math.max(8,t.length/6));sp.style.animation=reduce?"none":`ncr ${dur}s linear 1 forwards`;
  NEWS.tm=setTimeout(()=>{NEWS.i++;NEWS.at=Date.now()+(box?NEWS_GAP:600);newsDrop();newsSync();},dur*1000);}

// ---------- rivals answer a loss: one scene each, then the surge shows up in their growth ----------
EVENTS.push(
 {id:"ploy_surge",look:"fight",bg:"night",when:G=>G.flags&&G.flags.beat_ploy>=1&&G.F.ploy.camp==="rival",steps:[
  {n:"nar",t:"晚上十一点，黄金虎拳馆的灯已经熄了，只剩下训练场那一盏"},
  {n:"nar",t:"沙袋的声音，三个小时都是同样的节奏，一点都没有变慢"},
  {n:"ploy",f:"sad",t:"……原来输这么痛。太久没输，我都忘了"},
  {n:"ploy",f:"angry",t:"谢谢你，卡蒂。从今晚起，我不再是天才了，我要成为全府练得最多的人"},
  {n:"coach",t:"（圈内传闻）听说珀洛伊拜托老板让她住在拳馆，一天练习三次……看来决赛不会轻松"},
  {fx:G=>{G.F.ploy.morale=Math.min(100,G.F.ploy.morale+20);}}]},
 {id:"fah_surge",look:"fight",bg:"night",when:G=>G.flags&&G.flags.beat_fah>=1&&G.F.fah.camp==="rival",steps:[
  {n:"nar",t:"早上五点，黄金虎拳馆后面的山路，有个人影已经在跑第十趟了"},
  {n:"fah",f:"angry",t:"呼……再一趟！谁说可以停的！珐不是因为弱才输，是因为偷懒才输的！"},
  {n:"fah",f:"sad",t:"……下次遇到，绝对不让你碰到一根手指头，给珐等着"},
  {n:"coach",t:"听说珐好像变了一个人，比黄金虎拳馆的谁都早起，要小心"}]},
 {id:"ploy_surge2",look:"fight",bg:"final",when:G=>G.flags&&G.flags.beat_ploy>=2&&G.F.ploy.camp==="rival",steps:[
  {n:"ploy",f:"angry",t:"这是第二次了呢……第三次就是决赛。到那时候，我不会再留下任何遗憾"},
  {n:"kati",f:"angry",t:"我也一样！下次，我要在珀洛伊姐最强的那天赢给你看！"}]});

// =====================================================================================
// v1.36 DEATH MATCH — a special 8-fighter knockout offer every ~10 weeks, all divisions mixed,
// fought back to back the same week. The player runs every one of the camp's fights.
// =====================================================================================
const DM_WEEKS=[6,10,14,18,22,26,30,34,38,42,46,50];
const DM_PRIZE=[0,3000,8000,18000,40000];   // by how far our best fighter got: out in QF / SF / final / champion
const DM_STAGE=["八强赛","半决赛","决赛"];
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
    return `<div class="dmc ${dmMine(id)?"mine":""} ${won?"won":""} ${lost?"lost":""}">${G.F[id].canon?`<img src="${faceSrc(id,"happy")}" alt="">`:""}<b>${nm(id)}</b><small>${G.F[id].div==="A"?"A级":"B级"}</small></div>`;};
  const col=(L,r,title)=>`<div class="dmcol"><h4>${title}</h4>${Array.from({length:L.length/2},(_,i)=>`<div class="dmm">${cell(L[i*2],r)}${cell(L[i*2+1],r)}</div>`).join("")}</div>`;
  const pad=(L,n)=>[...L.slice(0,n),...Array(Math.max(0,n-L.length)).fill(null)];
  const nx=dmNextMatch();let foot="";
  if(D.done){const lab=["","止步八强","止步四强","亚军","冠军！"][D.best];
    foot=`<div class="dmend ${D.best===4?"champ":""}"><b>${D.best===4?`🏆 ${nm(D.champ)} 夺得Death Match冠军！`:`冠军是 ${nm(D.champ)} · 我们拳馆${lab}`}</b><span>奖金 ${fmt(D.prize||0)}${D.best===4?" · 名望 +4 · 全员士气 +10":D.best===3?" · 名望 +1.5":""}</span></div><button class="btn primary big" data-act="dmclose">回拳馆</button>`;}
  else if(nx){const [a,b]=nx;const both=dmMine(a)&&dmMine(b);
    foot=both?`<p class="meta center">我们拳馆的选手对上了！选一个由你指挥，另一个由丹师傅指挥</p><div class="row2"><button class="btn gold" data-act="dmgo" data-id="${a}" data-v="${b}">指挥 ${nm(a)}</button><button class="btn gold" data-act="dmgo" data-id="${b}" data-v="${a}">指挥 ${nm(b)}</button></div>`
      :`<button class="btn primary big" data-act="dmgo" data-id="${dmMine(a)?a:b}" data-v="${dmMine(a)?b:a}">上场！ ${nm(dmMine(a)?a:b)} vs ${nm(dmMine(a)?b:a)} ▸</button><p class="meta center">${DM_STAGE[D.r]} · 消耗的体力会带到下一轮</p>`;}
  return `<h2>Death Match大赛</h2><p class="meta">8人跨量级淘汰赛 · 不计入排名 · 本周内一口气打完</p>
   <div class="dmb">${col(D.slots,0,"八强")}${col(pad(D.w[0],4),1,"半决赛")}${col(pad(D.w[1],2),2,"决赛")}<div class="dmcol"><h4>冠军</h4><div class="dmm">${D.w[2][0]?cell(D.w[2][0],3):'<div class="dmc tbd">?</div>'}</div></div></div>${foot}`;}
/* v1.91.517 (Man: "ให้กดรับ และเลือกสู้ผ่านทางจดหมาย"): the offer arrives as a letter, the fighters are picked inside it */
const dmLetter=G=>(G.mail||[]).find(m=>m.kind==="dm"&&m.wk===G.week&&m.season===(G.season||1));
function dmMail(G){if(!G||G.casual||!dmOfferOn(G))return null;const m=dmLetter(G);if(m)return m;
  return addMail(G,{kind:"dm",from:"Death Match主办人",title:"Death Match邀请函",body:"今晚我们从所有量级召集8位强手，输了就结束，一口气打到选出冠军为止。不影响排名。务必请贵馆派人参加",exp:G.week});}
function dmLetterAct(m){if(m.done)return G.dm&&!G.dm.done&&G.dm.wk===G.week&&!G.dm.belt?`<button class="btn primary" data-act="dmopen">继续 ▸</button>`:`<p class="meta center">${m.declined?"未参加":"已参加"}</p>`;if(m.expired||!dmOfferOn(G))return `<p class="meta center">已经过期了</p>`;
  const sel=UI.dmSel||[];return `<button class="btn" data-act="dmno">不参加</button><button class="btn primary" data-act="dmstart" ${sel.length?"":"disabled"}>${sel.length?`参赛 ${sel.length} 人 ▸`:"请先选择选手"}</button>`;}
const dmRows=(R,sel)=>R.map(f=>`<button class="dmpick ${sel.includes(f.id)?"on":""}" data-act="dmsel" data-id="${f.id}" ${dmCanEnter(f)?"":"disabled"}>${faceImg(f,"sm")}<span><b>${esc(f.name)} Lv.${f.lvl}</b><small>${f.injury?"受伤":isBooked(G,f.id,G.week)?"本周有比赛":`疲劳 ${Math.round(f.fatigue)} · 士气 ${Math.round(f.morale)}`}</small></span><i>${sel.includes(f.id)?"✓":""}</i></button>`).join("");
function dmLetterPick(m){return m.done||m.expired||!dmOfferOn(G)?"":dmPickHTML(true);}
function dmPickHTML(inLetter){const R=roster(G);const sel=UI.dmSel||[];
  if(inLetter)return `<div class="dmprize"><span>首轮淘汰 ${fmt(DM_PRIZE[1])}</span><span>四强 ${fmt(DM_PRIZE[2])}</span><span>亚军 ${fmt(DM_PRIZE[3])}</span><b>冠军 ${fmt(DM_PRIZE[4])}</b></div><p class="dmask">派谁参加？<small>最多3人</small></p><div class="list">${dmRows(R,sel)}</div>`;
  return `<h2>Death Match大赛</h2><p class="meta">主办人从所有量级召集8位强手，淘汰赛一天打完。 ${"诗里猜"} 要派谁参加？（最多3人）</p>
   <div class="dmprize"><span>首轮淘汰 ${fmt(DM_PRIZE[1])}</span><span>四强 ${fmt(DM_PRIZE[2])}</span><span>亚军 ${fmt(DM_PRIZE[3])}</span><b>冠军 ${fmt(DM_PRIZE[4])}</b></div>
   <div class="list">${dmRows(R,sel)}</div>
   <div class="row2"><button class="btn" data-act="dmno">不参加</button><button class="btn primary" data-act="dmstart" ${sel.length?"":"disabled"}>参赛 ${sel.length} 人 ▸</button></div>`;}
function dmCardHTML(){if(G.dm&&!G.dm.done&&G.dm.belt)return `<section class="px card dmcard"><b>${STADIUMS[G.dm.belt.venue].name} · ${G.dm.belt.div}</b><button class="btn primary" data-act="dmopen">▸</button></section>`;if(G.dm&&!G.dm.done&&G.dm.wk===G.week)return `<section class="px card dmcard"><div><b>Death Match大赛进行中</b><span class="meta">${DM_STAGE[Math.min(2,G.dm.r)]}</span></div><button class="btn primary" data-act="dmopen">继续 ▸</button></section>`;
  if(!G.casual||!dmOfferOn(G))return "";/* v1.91.517: outside Quick Mode the offer is a letter */return `<section class="px card dmcard"><span class="ribbon">特别提案</span><div><b>8人跨量级Death Match大赛</b><span class="meta">本周内一口气打完 · 不计入排名 · 冠军 ${fmt(DM_PRIZE[4])}</span></div><button class="btn gold" data-act="dmpick">查看详情</button></section>`;}
Object.assign(ACT,{
  dmpick:()=>{UI.dmSel=roster(G).filter(dmCanEnter).slice(0,1).map(f=>f.id);UI.modal={type:"dmpick"};render();},
  dmsel:d=>{const s=UI.dmSel||[];UI.dmSel=s.includes(d.id)?s.filter(x=>x!==d.id):s.length<3?[...s,d.id]:s;render();},
  dmno:()=>{if(G.dmSeenSeason!==(G.season||1)){G.dmSeen={};G.dmSeenSeason=G.season||1;}G.dmSeen[G.week]=1;const m=dmLetter(G);if(m){m.done=true;m.declined=true;}UI.modal=UI.modal&&UI.modal.type==="letter"?{type:"mail"}:null;save();render();},
  dmletter:()=>{const m=dmMail(G);if(!m)return;UI.dmSel=null;ACT.mopen({v:m.id});},
  dmstart:()=>{const sel=(UI.dmSel||[]).filter(id=>dmMine(id)&&dmCanEnter(G.F[id]));if(!sel.length)return;if(G.dmSeenSeason!==(G.season||1)){G.dmSeen={};G.dmSeenSeason=G.season||1;}G.dmSeen[G.week]=1;{const m=dmLetter(G);if(m)m.done=true;}
    G.dm=dmBuild(G,sel);UI.modal=null;save();
    const dmOld=((G.vary||{}).dm1||0)>0; /* v1.91.535: after the first Death Match only the announcer speaks */
    playScene([{n:"npc",who:"拳台播报员",img:"caster_shout",t:vary("dm1",["各位观众！今晚没有明天！来自各量级的八位战士，打到只剩最后一个人！Death Match！！","它回来了！字典里没有“休息”两个字的战斗！进去八个人，出来一个人！Death Match！！","累的人请回家！今晚不停不歇，直到冠军诞生！Death Match！！","超满座，帐篷都快撑破了！各量级女子泰拳最强八人！Death Match正式开始！！"])},
      ...(dmOld?[]:[{n:"coach",t:G=>`${ME(G)} 听好，赢了就得接着打，消耗的体力来不及恢复。前几回合别浪费力气`},
      {n:sel[0],f:"angry",l:"fight",t:"大家都好强……不过我们是来赢的！"}])],()=>{dmAdvance();UI.modal={type:"dm"};render();},{bg:"dm",look:"fight"});},
  dmopen:()=>{dmAdvance();UI.modal={type:"dm"};render();},
  dmgo:d=>dmFight(d.id,d.v),
  dmclose:()=>{UI.modal=null;playHonorQueue(()=>render());},
});

// ===== v1.64: MINIGAME — kick the heavy bag to the khong khaek drum (rhythm, taiko-style) =====
// self-contained overlay: its own DOM + animation loop, so the main render() never touches it mid-song
const BAG_DIFF={easy:{name:"轻松",bpm:92,bars:8,dens:0,mul:1},normal:{name:"普通",bpm:108,bars:10,dens:1,mul:1.25},hard:{name:"困难",bpm:124,bars:12,dens:2,mul:1.6}};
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
 {id:"ping",dk:"easy",n:"屏河微风",sub:"清晨河边的悠闲小曲",bpm:88,bars:8,bg:"bg_river_dawn.webp",bgT:"bg_somtam_stall.webp",root:62,prog:[0,4,5,3],seed:11,lead:"triangle",col:"#7fd4ff"},
 {id:"talat",dk:"easy",n:"佛日早市",sub:"边唱歌边找零的摊贩",bpm:96,bars:8,bg:"bg_temple.webp",bgT:"bg_market_morning.webp",root:60,prog:[0,5,3,4],seed:23,lead:"square",col:"#ffd36a"},
 {id:"waikru",dk:"easy",n:"正午前的拜师舞",sub:"爪哇双簧管领头，对鼓跟上",bpm:92,bars:8,bg:"bg_camp_day.webp",bgT:"bg_market.webp",root:57,prog:[0,3,0,4],seed:37,lead:"square",col:"#ffb3c8"},
 {id:"ngarnwat",dk:"normal",n:"庙会对鼓",sub:"满月之夜，庙会中央的拳台",bpm:108,bars:10,bg:"bg_fair.webp",bgT:"bg_fair.webp",root:62,prog:[0,4,5,4],seed:41,lead:"square",col:"#ff8a5a"},
 {id:"samlor",dk:"normal",n:"狂飙嘟嘟车 · 步行街",sub:"灯火、小摊、冬天的风",bpm:114,bars:10,bg:"bg_gym_night.webp",bgT:"bg_night_north.webp",root:59,prog:[0,5,3,4],seed:53,lead:"square",col:"#c89bff"},
 {id:"fontok",dk:"normal",n:"雨天的拳馆",sub:"铁皮屋顶下的练习",subT:"一边听雨点打在帆布棚上，一边捣",bpm:110,bars:10,bg:"bg_camp_rain.webp",bgT:"bg_food.webp",root:57,prog:[0,3,4,0],seed:67,lead:"triangle",col:"#7ab4ff"},
 {id:"songkran",dk:"hard",n:"泼水节泼到饱",sub:"水枪、重低音、白泥粉",bpm:126,bars:12,bg:"bg_songkran.webp",bgT:"bg_sea_day.webp",root:62,prog:[0,4,5,3],seed:71,lead:"square",col:"#5ad8ff"},
 {id:"loy",dk:"hard",n:"水灯节乱鼓",sub:"满天天灯，停不下来的鼓声",bpm:132,bars:12,bg:"bg_camp_night.webp",bgT:"bg_night_isan.webp",root:60,prog:[0,5,3,4],seed:83,lead:"square",col:"#ffcf5a"},
 {id:"final",dk:"hard",n:"冠军战之夜",sub:"全场欢声雷动 · 最后一回合",subT:"拳赛散场，人人都饿了",bpm:140,bars:12,bg:"bg_backstage.webp",bgT:"bg_night_central.webp",root:57,prog:[0,4,3,4],seed:97,lead:"sawtooth",col:"#ff5a6a"}];
const BAG_SCALE=[0,2,4,7,9];
const songBg=(x,mode)=>mode==="somtam"&&x.bgT||x.bg,songSub=(x,mode)=>mode==="somtam"&&x.subT||x.sub;
function songsOf(dk){return BAG_SONGS.filter(x=>x.dk===dk);}
function songBest(G,mode,id){return ((G.mini||{}).song||{})[mode+":"+id]||null;}
/* the song of the week: rotates through each difficulty so there is always a "new" one to try */
function songPickDefault(G,dk){const L=songsOf(dk);return L[((G.week||1)+(G.season||1)*3)%L.length];}
const MG_MODES={
 bag:{icon:"🥁",title:"踩着鼓点打沙袋",L:"咚",R:"锵",Ls:"腿",Rs:"拳",note:"踢拳节奏练习 · 获得能力值、士气、星屑",open:G=>G.week>=2},
 somtam:{icon:"🥗",title:"帮阿黛姨做青木瓜沙拉",L:"舂",R:"拌",Ls:"木杵",Rs:"汤匙",note:"帮忙生意爆满的阿黛姨 · 获得少许工钱和名望",open:G=>G.week>=4}};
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
  calls(t){const S=this.st;if(S.duel)return;const tam=S.mode==="somtam",P=tam?"阿黛姨： ":"丹师傅： ",F=S.cf=S.cf||{},once=(k,x)=>{if(!F[k]){F[k]=1;this.say(P+x);}};
    const pass=S.notes.filter(n=>n.t<t).length,tot=S.notes.length;
    if(tam){S.rival=pass*72;const me=Math.floor(S.score/220),op=Math.floor(S.rival/220),a=document.getElementById("tamme"),b=document.getElementById("tamop"),u=document.querySelector("#tambar u");
      if(a)a.textContent=me;if(b)b.textContent=op;if(u)u.style.width=Math.round(100*(S.score+200)/(S.score+S.rival+400))+"%";
      const lead=S.score>=S.rival?1:-1;if(pass>6&&S.lead&&lead!==S.lead&&t-(S.leadT||0)>2.5){S.leadT=t;this.say(P+(lead>0?"客人往我们这边来了！鱼姐脸都绿了":"队伍被鱼姐的店抢走了！快一点！"));}S.lead=lead;}
    if(S.combo>=10)once("c10",tam?"上手了！舂木臼的声音响遍整个市场":"好！节奏对了，别走掉");
    if(S.combo>=20)once("c20",tam?"连续二十盘没失误！客人排成长龙了":"连续二十下！这才是泰拳选手的腿");
    S.mstreak=S.lastMiss!==S.c.miss?(S.mstreak||0)+(S.c.miss-(S.lastMiss||0)):S.mstreak;S.lastMiss=S.c.miss;
    if(S.c.miss>0&&S.combo===0&&S.mstreak>=3&&t-(S.missT||0)>3){S.missT=t;S.mstreak=0;this.say(P+(tam?"轻一点，木瓜都飞到木臼外面了":"走掉了！听好铜钹的声音，从一重新数"));}
    if(S.combo>0)S.mstreak=0;
    if(pass>=tot/2)once("half",tam?"一半了，客人还会一直来哦":"一半了，腿别放松");
    if(tot-pass<=8&&pass>8)once("last",tam?"最后一盘！用力舂下去！":"最后了！全部使出来！");},
  stopMusic(){const S=this.st;if(S&&S.bus){try{const g=S.bus;g.gain.setTargetAtTime(0,AU.ctx.currentTime,.05);setTimeout(()=>{try{g.disconnect()}catch(_){}},400);}catch(e){}S.bus=null;}},
  open(){const F=bagFighters(G);if(!F.length){toast("没有可以练习的选手");return;}
    const pick=(G.mini&&G.mini.bagLast&&F.find(f=>f.id===G.mini.bagLast))||F.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
    this.st={phase:"hub",mode:"bag",id:pick.id,dk:(G.mini&&G.mini.bagDk)||"normal",practice:false};this.mount();this.draw();},
  openMode(m,act,mail){const F=bagFighters(G);if(!F.length){toast("没有可以练习的选手");return;}try{AU.startMusic("mini");}catch(e){}const pick=(G.mini&&G.mini.bagLast&&F.find(f=>f.id===G.mini.bagLast))||F.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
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
    if(S.phase==="hub"){el.innerHTML=`<div class="mbox px"><h2>${JOY_PX}小游戏</h2><p class="meta center">每个游戏每周可领一次奖励 · 练习模式可无限重玩</p>
       <div class="mghub">${Object.entries(MG_MODES).map(([k,X])=>{const op=X.open(G),pl=mgPlayed(G,k);return `<button class="mgitem ${pl?"done":""}" data-mb="mode" data-v="${k}" ${op?"":"disabled"}><span class="mi">${X.icon}</span><span><b>${X.title}</b><small>${op?(pl?"本周奖励已领取 ✓":X.note):"尚未开放"}</small></span><span class="chev">▸</span></button>`;}).join("")}</div>
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">回拳馆</button></div></div>`;return;}
    if(S.phase==="pick"){const best=((G.mini&&G.mini.best)||{})[S.mode]||{};
      el.innerHTML=`<div class="mbox px mbpk"><h2>${M.icon} ${M.title}</h2>
       <p class="meta">音符飘到圆圈时按下 · <b class="mbL">${M.L}</b> = ${M.Ls}（左按钮 / F）· <b class="mbR">${M.R}</b> = ${M.Rs}（右按钮 / J）</p>
       <div class="mbpick">${F.map(x=>`<button class="mbf ${x.id===S.id?"on":""}" data-mb="pick" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small></button>`).join("")}</div>
       <div class="sgtabs">${Object.entries(BAG_DIFF).map(([k,d])=>`<button class="${k===S.dk?"on":""}" data-mb="dk" data-v="${k}">${d.name}</button>`).join("")}</div>
       <div class="songs">${songsOf(S.dk).map(x=>{const b=songBest(G,S.mode,x.id),on=(S.song||songPickDefault(G,S.dk).id)===x.id,rec=songPickDefault(G,S.dk).id===x.id;
         return `<button class="songc ${on?"on":""}" data-mb="song" data-v="${x.id}" style="--bg:url(a/${songBg(x,S.mode)});--sc:${x.col}"><span class="sgt"><b>${esc(x.n)}</b><small>${esc(songSub(x,S.mode))}</small><em>${x.bpm} BPM${rec?` · <i>本周曲目</i>`:""}</em></span>
           <span class="sgb">${b?`<b class="g${b.g}">${b.g}</b><small>${b.s.toLocaleString()}</small>${b.fc?`<i>FC</i>`:""}`:`<small>还没玩过</small>`}</span></button>`;}).join("")}</div>
       <p class="meta center">${S.card?(S.practice?"卡片小游戏 · 可以练习无数次":"卡片小游戏 · 首次通关依评级获得星屑 ✦"):S.practice?"本周已经玩过了 · 这次是练习模式，没有奖励":S.mode==="bag"?"每周一次的奖励：踢拳能力值 · 士气 · 星屑 ✦ · 评级S解锁卡片":"每周一次的奖励：阿黛姨的工钱 · 名望 · 星屑 ✦ · 评级S解锁卡片"}</p>
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">以后再说</button><button class="btn primary" data-mb="go">开始！▸</button></div></div>`;return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mplay mbx"><div class="mhud"><b>${esc(f.name)}</b><span>连击 <b id="mbc">0</b></span><span>分数 <b id="mbs">0</b></span><button class="xbtn" data-mb="close" aria-label="离开">✕</button></div>
       ${S.songObj?`<div class="mbsong" style="--sc:${S.songObj.col}"><b>${esc(S.songObj.n)}</b><small>${BAG_DIFF[S.songObj.dk].name} · ${S.songObj.bpm} BPM</small></div>`:""}
       ${S.mode==="somtam"&&!S.duel?`<div class="tamvs"><span class="me">阿黛姨 <b id="tamme">0</b> 盘</span><i id="tambar"><u style="width:50%"></u></i><span class="op"><b id="tamop">0</b> 盘 鱼姐</span></div>`:""}
       <canvas id="mbcv" width="360" height="300"></canvas>
       ${S.duel?"":`<div class="rncom" id="mbcom"><img src="${S.mode==="somtam"?"a/npc_vendor_red.webp":faceSrc("coach")}" alt="" class="${S.mode==="somtam"?"tall":""}"><span id="mbcomt">${S.mode==="somtam"?"阿黛姨：客人来了哦！要舂得跟得上哦":"丹师傅：仔细听鼓声，跟着踢"}</span></div>`}
       <div class="mbtns"><button class="mbtn L ${S.mode}" id="mbL"><b>${M.L}</b><small>${M.Ls} · F</small></button><button class="mbtn R ${S.mode}" id="mbR"><b>${M.R}</b><small>${M.Rs} · J</small></button></div></div>`;
      const pd=k=>e=>{e.preventDefault();this.hit(k);};document.getElementById("mbL").addEventListener("pointerdown",pd("L"));document.getElementById("mbR").addEventListener("pointerdown",pd("R"));return;}
    if(S.phase==="abort"){el.innerHTML=`<div class="mbox px"><h2>中途停止了</h2><p class="meta center">因为游玩时切换了App或关闭了屏幕，曲子停止了 · 本周的奖励资格还在</p><div class="mfoot roadbtns"><button class="btn" data-mb="close">关闭</button><button class="btn primary" data-mb="again">再来一次</button></div></div>`;return;}
    if(S.phase==="result"){const R=S.res,sb=R.song?songBest(G,S.mode,R.song.id):null;
      el.innerHTML=`<div class="mbox px mres">${R.song?`<div class="mbsong big" style="--sc:${R.song.col};--bg:url(a/${songBg(R.song,S.mode)})"><b>${esc(R.song.n)}</b><small>${BAG_DIFF[R.song.dk].name} · ${R.song.bpm} BPM</small></div>`:`<h2>练习结果</h2>`}
       ${S.mode==="somtam"&&R.rival!=null?`<p class="center tamres">${R.score>=R.rival?`<b class="goldt">赢过鱼姐的店！</b>&nbsp; 卖出 ${Math.floor(R.score/220)} 盘 比 ${Math.floor(R.rival/220)}`:`鱼姐的店卖得比较多 · ${Math.floor(R.score/220)} 对 ${Math.floor(R.rival/220)} 盘`}</p>`:""}
       ${R.songBest&&R.prev&&R.prev.s?`<p class="center"><b class="newrec">这首曲子的新纪录！</b>原纪录 ${R.prev.s.toLocaleString()}</p>`:R.song&&sb&&!R.songBest?`<p class="center meta">这首曲子的纪录 ${sb.s.toLocaleString()} · 评级 ${sb.g||"-"}</p>`:""}<div class="mgrade g${R.grade}">${R.grade}</div>
       ${R.c.miss===0&&R.maxc>0?`<div class="fullcombo">FULL COMBO!</div>`:""}<p class="center"><b>${R.score}</b> 分 · 最高连击 ${R.maxc} · 准确率 ${Math.round(R.acc*100)}%</p>
       <p class="center meta">完美 ${R.c.perfect} · 很好 ${R.c.great} · 还行 ${R.c.ok} · 失误 ${R.c.miss}${R.best?" · <b class=\"goldt\">新纪录！</b>":""}</p>
       ${S.practice?`<p class="center meta">练习模式 · 没有奖励</p>`:`<p class="center">${R.rw}</p>`}
       <div class="mfoot roadbtns">${shpKey("song")}<button class="btn" data-mb="again">再来一局（练习）</button><button class="btn primary" data-mb="close">返回拳馆</button></div></div>`;}},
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
    if(t<4*bt){const n=4-Math.floor(Math.max(0,t)/bt),e=t<0?0:(t%bt)/bt,sc=calm?1:1.5-.5*Math.min(1,e*4);x.save();x.translate(W/2,SH*.45);x.scale(sc,sc);x.textBaseline="middle";MGA.txt(x,t<0?"状态":String(n),0,0,t<0?40:56,"#fff","#000",7);x.restore();}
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
  reward(grade,acc){const S=this.st;if(S.card)return this.rewardCard(grade);if(S.mail){const ml=(G.mail||[]).find(x=>x.id===S.mail);if(ml){ml.done=true;ml.grade=grade;}}else{G.campUsed=S.act||MG_ACT[S.mode];G.campNote=`${CAMP_ACTIONS[G.campUsed].name} · 评级 ${grade}`;}return S.mode==="somtam"?this.rewardTam(grade,acc):this.rewardBag(grade,acc);},
  rewardTam(grade,acc){const S=this.st,f=G.F[S.id],D=BAG_DIFF[S.dk],out=[];
    const pay=Math.round({S:1200,A:850,B:550,C:250}[grade]*D.mul/50)*50;G.cash+=pay;out.push(`<b class="goldt">฿${pay.toLocaleString()}</b>`);
    if(grade==="S"||grade==="A"){G.rep=Math.round(((G.rep||0)+(grade==="S"?.3:.15))*100)/100;out.push(`名望 +${grade==="S"?.3:.15}`);}
    f.fatigue=Math.min(100,(f.fatigue||0)+2);f.morale=Math.min(100,(f.morale||0)+3);out.push("士气 +3");
    const du=Math.max(1,Math.round({S:3,A:2,B:1,C:1}[grade]*D.mul));G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
    out.push(esc(TAM_LINE[grade]));
    if(grade==="S"){G.flags.tamS=(G.flags.tamS||0)+1;}
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 新卡片 ×${got.length}`);}}
    return `<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;},
  rewardBag(grade,acc){const S=this.st,f=G.F[S.id],D=BAG_DIFF[S.dk],out=[];
    const g=Math.round(acc*.3*D.mul*100)/100;const up=k=>{const cap=Math.min(stCap(f),(f.potential||14)+1.5);const before=f.a[k];f.a[k]=Math.min(cap,Math.round((f.a[k]+g/2)*100)/100);return f.a[k]>before;};
    if(g>0){const a=up("kick"),b=up("punch");if(a||b)out.push(`踢/拳 +${(g/2).toFixed(2)}`);else out.push("踢/拳已达潜能上限");}
    const mo={S:8,A:5,B:3,C:1}[grade];f.morale=Math.min(100,(f.morale||0)+mo);out.push(`士气 +${mo}`);
    f.fatigue=Math.min(100,(f.fatigue||0)+4);out.push("疲劳 +4");
    const du=Math.max(1,Math.round({S:6,A:4,B:2,C:1}[grade]*D.mul));G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
    if(grade==="S"||grade==="A"){add(G,f.id,"bond",2);out.push(`${esc(f.name)}变得更亲近： `);}
    if(grade==="S"){G.flags.bagS=(G.flags.bagS||0)+1;if(S.dk==="hard")G.flags.bagSH=(G.flags.bagSH||0)+1;}
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 新卡片 ×${got.length}`);}}
    return `<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;},
  claim(){this.close();}};
Object.assign(ACT,{minibag:()=>BAG.open()});
const TAM_LINE={S:"阿黛姨：“又有力又准！每个星期都来帮忙吧”",A:"阿黛姨：“很好很好，客人都夸木瓜没有舂烂呢”",B:"阿黛姨：“木臼没破，就算及格吧”",C:"阿黛姨：“木瓜飞掉一半了……没关系，慢慢练”"};
Object.assign(CARDS,{
 m_bag:{c:"kati",r:"R",t:"跟爷爷一样的节奏",hint:"小游戏“踩着鼓点打沙袋”获得评级S",bg:"camp",need:G=>(G.flags.bagS||0)>=1,steps:[
  {n:"nar",t:"旧音箱传来的鼓声响遍拳馆，卡蒂一个音都没漏掉，把沙袋踢到了最后"},
  {n:"coach",t:"这首曲子，阿猜以前每天早上训练都放。我年轻的时候，一次都没能跟到最后"},
  {n:"kati",f:"happy",l:"fight",t:"从我连路都走不稳的时候，就一直听这首曲子了。咚、锵、咚、咚、锵……身体自己就记住了"},
  {n:"kati",f:"flustered",l:"fight",t:"经理，你看到了吗？全部都对上了！……要是爷爷还在，一定会亲自帮我打鼓"}]},
 m_tam:{c:"mali",r:"R",t:"第一百盘青木瓜沙拉",hint:"小游戏“帮阿黛姨做青木瓜沙拉”获得评级S",bg:"market",need:G=>(G.flags.tamS||0)>=1,steps:[
  {n:"nar",t:"星期五傍晚，阿黛姨店前的队伍一直排到寺庙前，今天的木臼已经舂了快一百盘"},
  {n:"mali",f:"happy",l:"casual",t:"这种舂法，跟妈妈一样。舂三下，拌一下，舂三下，拌一下……茉莉是听着这个声音长大的"},
  {n:"nar",t:"阿黛姨递来特别的一盘，上面堆满花蟹，菜单上可没有"},
  {n:"mali",f:"flustered",l:"casual",t:"经理先请～。这是茉莉自己舂的哦……会辣吗？辣椒只放了七根而已～"}]},
 m_baghard:{c:"rin",r:"SR",t:"没有空隙的纪录",hint:"在“困难”难度获得评级S",bg:"camp",need:G=>(G.flags.bagSH||0)>=1,steps:[
  {n:"nar",t:"琳拿着夹板，从头到尾站在沙袋旁边，三色笔一次都没有动过"},
  {n:"rin",f:"surprised",l:"casual",t:"……速度124，每一个音符。没有任何一个地方可以写上错误"},
  {n:"rin",f:"flustered",l:"casual",t:"我平常喜欢填满的表格。可是今天的表格一片空白……我却更喜欢这张"},
  {n:"rin",f:"flustered",l:"casual",t:"请不要那样笑，经理……这一页我要贴在房间墙上。不是觉得骄傲，只是……有一点点骄傲而已"}]}});

// ===== v1.67: MINIGAME — camp merch live stream (answer comments in time) =====
const LIVE_ITEMS=[
 {k:"shirt",name:"诗里猜拳馆T恤",price:290,margin:120,open:G=>true},
 {k:"wrap",name:"拳馆花纹缠手带",price:150,margin:60,open:G=>true},
 {k:"oil",name:"猜师傅特制泰拳油",price:120,margin:55,open:G=>G.week>=12||(G.season||1)>=2},
 {k:"key",name:"拳馆宠物钥匙圈",price:89,margin:40,open:G=>(G.pets||[]).length>0},
 {k:"shorts",name:"拳馆花纹泰拳短裤",price:450,margin:180,open:G=>(typeof campLevel==="function"&&campLevel(G)>=3)||(G.season||1)>=2}];
const LIVE_HOST={kati:"老客人对卡蒂很好 · 答对时增加更多观众",mali:"说话温柔，很会卖 · 销售额 +20%",rin:"回答快 · 作答时间 +1.5秒",fah:"TikTok明星 · 观众多40%",ploy:"不怕酸民 · 酸民留言不会让观众减少"};
const LIVE_NAMES=["摩的大哥","绿叔","卡蒂粉丝#1","阿黛姨","拳馆学员","上班族姐姐","肌肉健身房大哥","小学老师","市场摊贩","技校生"]/* the regulars (ลุงหมวกทอง · บัญชีปลอม123 · น้องแพรว) only show up as themselves */;
/* each comment: kind, text, answers [label, score] — score 1 = right, 0 = meh, -1 = wrong. "sale" adds orders when answered well */
const LIVE_POOL=[
 {k:"price",t:"ITEM多少钱？",a:[["清楚说出价格，免运费！",1],["请私讯询问",0],["虽然贵，但是值得",-1]],sale:1},
 {k:"size",t:"有哪些尺寸？身材比较大也穿得下吗？",a:[["有S〜XXL，量给大家看",1],["单一尺寸，谁都能穿",-1],["不知道",0]],sale:1},
 {k:"ship",t:"我在普吉岛，外地也能寄吗？",a:[["全国配送，2〜3天到",1],["请来拳馆自取",-1],["先问过老师再说",0]],sale:1},
 {k:"order",t:"我要买2件！！",a:[["谢谢！请私讯确认哦",1],["请稍等一下",0],["忘记写下来了",-1]],sale:2},
 {k:"order",t:"我要三个，侄子的份也要",a:[["订单OK，加送贴纸",1],["三个会不会太多？",-1],["可以……大概吧",0]],sale:3},
 {k:"bargain",t:"可以便宜一点吗？我买两个",a:[["改送钥匙圈",1],["直接打五折！",-1],["不打折",0]],sale:2},
 {k:"hype",t:"穿了踢腿会变强吗？笑",a:[["踢沙袋给大家看！",1],["不会",0],["看运气",-1]]},
 {k:"waikru",t:"跳拜师舞给我们看！",a:[["稍微跳一段",1],["下次吧",0],["害羞，不要",-1]]},
 {k:"fan",t:"最喜欢HOST了！！看完庙会比赛过来的",a:[["谢谢，送你爱心",1],["（无视，继续卖）",-1],["害羞……不回答",0]]},
 {k:"fan",t:"上一场比赛太棒了！",a:[["一边聊比赛，一边推荐商品",1],["只是运气",0],["你是哪位？",-1]]},
 {k:"troll",t:"小拳馆能卖什么啊",a:[["谢谢你来看 🙏",1],["长篇大论反驳",-1],["关掉直播逃跑",-1]],troll:1},
 {k:"troll",t:"这种颜色的衣服谁会穿啊笑",a:[["穿上走给大家看",1],["沮丧地沉默",-1],["就是你啊",0]],troll:1},
 {k:"poach",t:"听说要被大拳馆挖走了？？",a:[["笑着说：哪里都不去，这里是家",1],["沉默",0],["说那间拳馆的坏话",-1]],troll:1},
 {k:"loss",t:"昨天怎么输了？好失望",a:[["谢谢你的支持，我会再回来的",1],["裁判不公平",-1],["不想说",0]],troll:1},
 {k:"pet",t:"给我们看拳馆的狗狗！",a:[["抱到镜头前",1],["不行",-1],["等一下",0]],need:G=>(G.pets||[]).some(p=>p.k==="dog")},
 {k:"pet",t:"橘猫在哪里！！",a:[["叫它来给大家看",1],["在睡觉",0],["什么猫？",-1]],need:G=>(G.pets||[]).some(p=>p.k==="cat")},
 {k:"coach",t:"丹师傅也出来嘛",a:[["把师傅拉来挥挥手",1],["师傅很忙",0],["师傅很害羞",0]]},
 {k:"q",t:"ITEM可以用洗衣机洗吗？",a:[["可以，冷水，翻面洗",1],["不知道",-1],["手洗比较好",0]],sale:1}];
/* v1.91.217 (Man): every host talks in her own voice — lines are "mood|text" (h happy · s shy · d sad · a angry · u startled); r = reaction by comment kind (g good · b bad), meh for a so-so answer */
const LIVE_VOICE={"kati":{"greet":["h|大家好！我是诗里猜拳馆的卡蒂，今天带来了好东西","h|直播开始了～ 昨天从庙会过来的朋友，举个手！","s|咦……已经在拍了吗，经理？啊，大家好！"],"idle":["h|刚进来的朋友，跟卡蒂打声招呼吧！","h|这个{I}是爷爷最喜欢的，他要是还在，一定会穿上给大家看","s|经理在镜头后面捏一把冷汗。我会好好卖的，别担心！","h|请多按爱心！会变成卡蒂拳头的力量！"],"meh":["d|那个……好的，等一下再好好回答哦","s|哇，我不太会回答，对不起","d|是……（看向经理）"],"og":["h|真的谢谢大家！爷爷一定也在笑","h|下次直播再见，我会练习讲得更好！"],"ob":["d|今天卖得不太好……不过卡蒂不会放弃","d|对不起，经理，下次我会更努力"],"r":{"price":{"g":["h|{I}这个价格还免运费！爷爷教过我，好东西就要老实说价钱","h|比每个月丢一只的鞋子还便宜哦！"],"b":["u|啊……我说错了，请等一下，呜呜"]},"size":{"g":["h|从S到XXL都有。卡蒂穿M，你看，我量给大家看！","h|最大的丹师傅穿得下，最小的拳馆的猫也穿得下！"],"b":["u|单一尺寸……咦，不对，我说错了！"]},"ship":{"g":["h|泰国全国都能寄，普吉岛两三天就到！","h|我会带着爱包装。包太紧会很难打开，先跟大家道歉"],"b":["d|来拳馆自取……普吉岛太远了吧，呃……"]},"order":{"g":["h|谢谢！我写下来了，请传讯息确认哦","h|太好了！有订单了！经理，你看到了吗！？","h|这张订单我会附上手写感谢卡……虽然字不漂亮"],"b":["u|咦，是谁订的……我把纸条弄丢了！"]},"bargain":{"g":["h|不能打折，不过送钥匙圈。讲价还是爷爷比较厉害","s|爷爷说，讲价讲三十分钟就可以打折……要讲三十分钟吗？"],"b":["u|五折！……咦，经理在摇头"]},"hype":{"g":["h|看好哦！（砰地踢沙袋）穿上这个就能踢得很重！","h|（踢沙袋，隔壁的衣服箱子倒了）……大家，看到威力了吧！？"],"b":["d|看运气……我也不知道"]},"fan":{"g":["s|谢谢你的支持，好害羞，送你爱心哦","h|那场比赛真的很辛苦。不过听到加油声，我就又能打了！","s|我要把大家的名字写在第一副拳套上！……不行，已经写满了"],"b":["d|那个……请问你是哪位"]},"troll":{"g":["h|拳馆小，可是心很大。谢谢你来看！","h|谢谢！爷爷说过，会抱怨的人，就是还在看的人"],"b":["a|你怎么说这种话！爷爷的拳馆才不是什么小不点！"]},"poach":{"g":["h|卡蒂哪里都不去，这里就是我的家","h|大拳馆会给很多钱，可是没有阿丹姨的咖喱面。以上！"],"b":["a|是谁说的！我才不会丢下爷爷的拳馆！"]},"loss":{"g":["d|谢谢你的支持，下次我会赢着回来！","d|输的那晚我抱着拳套哭，早上五点就起来跑步了"],"b":["a|裁判不公平！……啊，这个不能说"]},"waikru":{"g":["h|好！（跳一小段拜师舞）这是爷爷最先教我的动作","h|（跳完拜师舞，向镜头鞠躬）也献给正在看的大家"],"b":["s|好害羞……请在真正的拳台上看哦"]},"mgr":{"g":["s|经理吗……（移开镜头）还是来看商品吧！","s|经理好不好看……我不回答。不过，我没有摇头哦"],"b":["s|好、好看是当然的！……咦，我刚刚说了什么？"]},"pet":{"g":["h|来了！（抱到镜头前）跟大家打个招呼","h|它刚吃完饭，脸上还沾着饭粒，很可爱吧？"],"b":["d|今天不行，它跑掉了"]},"coach":{"g":["h|丹师傅！挥挥手！（师傅竖起大拇指）","h|丹师傅六十八岁，可是膝盖听说是五十岁。他还秀了肌肉！"],"b":["d|师傅很忙……在睡觉"]},"q":{"g":["h|可以用洗衣机洗，冷水，先翻面。爷爷亲传的","h|可以洗。不过别让茉莉洗，我的衣服已经缩水两件了"],"b":["u|要怎么洗来着……我都是请阿丹姨帮忙洗"]},"love":{"g":["s|恋人吗……（偷瞄镜头后面）还是来看{I}吧！","s|卡蒂的恋人是……沙袋！（耳朵红了）"],"b":["s|经理？在、在哪里？我才没有那样说！"]},"rival":{"g":["h|那边的拳馆也很强。不过诗里猜的东西，每一件都是用心做的","h|在那边买有折扣，在这边买有卡蒂的爱心"],"b":["a|那间拳馆啊！拳台上见真章！"]},"food":{"g":["h|拳馆门口，阿丹姨的咖喱面！吃了一定打得好","h|阿丹姨的椰香饼三个、水一瓶，还有爷爷的加油"],"b":["u|吃了什么……椰香饼三盘。啊"]},"foreign":{"g":["h|Hello! Ship to Japan… yes! 那个，就是Yes！","h|Thank you! 谢谢! Arigato!……我只会这几句"],"b":["u|哈……哈啰？经理，救命！"]},"dare":{"g":["s|猫咪姿势吗……喵（遮住脸）结束了！","s|喵……（摆猫手，不小心出拳）……是拳手猫"],"b":["a|不要！卡蒂是拳手"]},"gift":{"g":["h|哇，谢谢你的花！我会供给爷爷","h|好漂亮的花！我会供给爷爷，再传照片给你"],"b":["d|啊……没看到，对不起"]},"night":{"g":["h|直播结束我就去睡，明天早上五点要跑步！","s|丹师傅在喊我早点睡，最后五分钟！"],"b":["d|还不困……（打哈欠）"]},"kid":{"g":["h|带孩子来星期六的儿童班吧，卡蒂来教！","h|星期六带他来吧，先教拜师舞，再教踢腿哦"],"b":["u|当泰拳选手吗……会痛哦，请好好考虑"]},"quality":{"g":["h|布料厚，可是很透气，卡蒂也穿着练了一个月","h|我来拉拉看（用尽全力拉）……没破！可是手好痛"],"b":["d|会薄吗……我没注意过"]},"spam":{"g":["h|不可以宣传别家的商品哦～ 不过可以买{I}！","a|这里只卖诗里猜拳馆的东西。不守规矩就踢你哦！"],"b":["a|讯息传好了……咦，不对！"]},"complain":{"g":["d|真的很抱歉，我现在马上查包裹编号","d|我去配送中心一趟。明天没到的话，我跑步送过去！"],"b":["a|不可能，我真的寄了！"]},"color":{"g":["h|有拳馆的红色和黑色，粉红色被经理挡下来了"]},"ev_pet":{"g":["h|抓到了！（连商品一起抱起来）今日特典，买一件附赠牙印！"]},"ev_coach":{"g":["h|师傅，穿上这个！……大家看，六十八岁的肌肉也穿得下！"]},"ev_power":{"g":["u|（手电筒照着下巴）昨晚凌晨三点，传来打沙袋的声音……是睡不着的丹师傅。商品可以买哦"]},"ev_lag":{"g":["s|可以截图哦！……不过不要传给经理！"]},"ev_bug":{"g":["a|（一把拍开！）……走了。这就是跟爷爷学的拳"]},"ev_rack":{"g":["h|（从衣服堆里探出头）你们看，有这么多，得请大家都买才行！"]},"ev_auntie":{"g":["h|阿姨，我马上来！……大家买完后，到阿丹姨的店出示单据，咖喱面有优惠哦"]},"ev_leak":{"g":["h|（放好水盆，滴……滴……）今天的营业额全部拿去修屋顶！"]}}},"mali":{"greet":["h|大家好～ 茉莉来了哦，今天的好东西，价格也很开心～","h|诗里猜拳馆直播中！有南部的朋友吗？请打“猜也”～","s|妈妈也在看吧……茉莉要全部卖光～"],"idle":["h|这个{I}茉莉每天都穿，穿了皮肤也会变漂亮～ 开玩笑的～","h|帮忙转发直播的朋友，茉莉会记住你的名字，帮你加油哦～","s|经理，笑一个～ 大家都在看哦","h|留言好安静哦～ 茉莉唱歌等大家吧～"],"meh":["d|嗯～ 茉莉也不知道，等一下去问问哦～","s|那个，这题可以跳过吗～","d|好～（用笑混过去）"],"og":["h|卖光了～ 今晚可以寄钱给妈妈了，谢谢大家～","h|最喜欢大家了～ 下次直播见哦～"],"ob":["d|今天有点安静呢～ 没关系，茉莉会笑着的～","d|对不起，经理～ 下次茉莉会卖得更可爱～"],"r":{"price":{"g":["h|这个价格还免运费哦～ 比十盘椰香饼还划算～","h|就是这个价格～ 大家买了，茉莉就能寄钱给妈妈，妈妈也说谢谢～"],"b":["u|会贵吗～ 那个，茉莉也觉得有点贵……啊！"]},"size":{"g":["h|从S到XXL都有哦～ 茉莉量给大家看，大号的很宽松～","h|大号也可以当睡衣～ 茉莉穿过丹师傅的衣服睡觉哦～"],"b":["u|单一尺寸，大家都能穿～ ……大概吧"]},"ship":{"g":["h|泰国全国都能寄哦～ 连茉莉在南部的老家也寄得到～","h|收件地址全部由茉莉亲手写，还会画爱心哦～"],"b":["d|来拳馆自取……会很远吗～ 啊"]},"order":{"g":["h|谢谢你～ 再送贴纸哦～","h|订单确定～ 不可以反悔哦～","h|订单确定～ 不准跑哦，茉莉记住你的头像了～"],"b":["u|咦，茉莉写的是谁的名字～ 救命～"]},"bargain":{"g":["h|不能打折，不过附送茉莉的笑容和钥匙圈～","h|不能打折～ 不过会唱猜也的歌的话，就多送两个～"],"b":["u|五折～……经理的脸都白了"]},"hype":{"g":["h|请看猜也的架势～（在镜头前走三角步）漂亮吗～","h|（踢完转圈，头发缠到脸上）……这就是猜也的架势，附头发特效～"],"b":["d|会不会踢得更重～ 不知道耶～"]},"fan":{"g":["s|呀～ 谢谢你，茉莉好害羞～","h|那场比赛之后，茉莉在休息室偷偷哭了～ 谢谢你的支持～","s|这条留言，茉莉会留着，累的时候再拿出来看～"],"b":["d|来不及看完～ 对不起"]},"troll":{"g":["h|谢谢你来看～ 冷静一下，要不要吃点点心～","h|好坏心哦～ 不过送你爱心～ 一个～ 不对，两个～"],"b":["a|小拳馆又怎样～ 不准在茉莉面前说这种话！"]},"poach":{"g":["h|哪里都不去哦～ 因为这里有茉莉最喜欢的人们～","h|大拳馆没有会秀肌肉的丹师傅～ 茉莉就在这里～"],"b":["a|是谁传的这种谣言～ 茉莉会记住的！"]},"loss":{"g":["d|谢谢你一直支持～ 茉莉会回来的，说好了～","d|输了以后，茉莉吃了二十个椰香饼……然后就回去练习了～"],"b":["a|裁判黑哨～ ……啊，开玩笑的啦"]},"waikru":{"g":["h|好～（跳猜也派拜师舞）是爸爸教茉莉的～","h|（拜师舞跳到一半，不小心对镜头笑）……对不起，师傅～"],"b":["s|好害羞～ 请在拳台上看哦"]},"mgr":{"g":["s|经理吗～ 很好看……啊，来看商品吧～","s|很好看哦～ 不过工作到忘记吃饭，所以茉莉都会送点心过去～"],"b":["s|（把镜头转向经理）就是这个人～ ……为什么大家这么激动"]},"pet":{"g":["h|来了哦～（抱到镜头前）跟茉莉一样可爱呢～","h|它在舔茉莉的手～ 是不是把茉莉当成点心了～"],"b":["d|现在不在哦～ 去市场逛了"]},"coach":{"g":["h|丹师傅～ 挥挥手（害羞逃走的师傅）","h|他对镜头害羞，不过在门后面挥手哦～ 看得到吗～"],"b":["d|师傅不来～ 他说镜头很难为情"]},"q":{"g":["h|可以用洗衣机洗哦，冷水，翻面洗～","s|可以用洗衣机洗～ 不过别让茉莉洗哦，茉莉把卡蒂姐的衣服洗缩水两件了～"],"b":["u|要怎么洗呢……茉莉都是手洗～"]},"love":{"g":["s|有没有恋人啊～ 秘密～ 先买{I}茉莉就告诉你～","s|茉莉的恋人是……椰香饼～ 又香又甜，还不会背叛～"],"b":["s|经理吗～ 那、那个，茉莉才没有那样说！"]},"rival":{"g":["h|哪间拳馆都很好哦～ 不过茉莉这边附笑容～","h|那边比较便宜，可是没有附茉莉的笑容哦～"],"b":["a|那间拳馆啊～ 输给过茉莉哦！"]},"food":{"g":["h|猜也的咸蛋～ 妈妈寄来的，很香哦～","h|妈妈也寄了猜也的咸鱼～ 吃了拳头会强百分之三～ 是琳姐提供的情报～"],"b":["u|比赛前……吃了二十个椰香饼～"]},"foreign":{"g":["h|Hello~ ship to Japan yes yes~ Arigato~","h|Welcome~ 哪个国家都能寄哦～ 可能要花点时间～"],"b":["u|哈啰～ 那个……You……Good morning～？"]},"dare":{"g":["s|猫咪姿势吗～ 喵～（猫手）结束了～","s|喵～（双手猫爪，再眨眼）……好害羞～"],"b":["a|不要～ 很害羞嘛！"]},"gift":{"g":["h|谢谢你的花～ 茉莉会编成花环给妈妈～","h|这么多！可以编三个花环了～"],"b":["d|啊，没看到～ 对不起"]},"night":{"g":["h|要睡了哦～ 直播结束马上睡，祝你好梦～","s|茉莉要记拳馆的账，所以会熬夜～ 经理也还没睡哦～"],"b":["d|还不睡……账还没记完～"]},"kid":{"g":["h|请来吧～ 茉莉教大家猜也的架势，很可爱哦～","h|请带他来哦～ 茉莉教架势，下课还附椰香饼～"],"b":["u|泰拳选手吗～ 很辛苦哦……请好好考虑～"]},"quality":{"g":["h|布料很好，在大太阳下练习也不热哦～","h|很柔软哦～ 茉莉还拿来当被子盖着睡过一次～"],"b":["d|会热吗～ 嗯……一点点吧～"]},"spam":{"g":["h|这里不能卖面霜哦～ 改买茉莉的{I}吧～","h|不需要面霜～ 茉莉皮肤好，是因为常常笑～ 开玩笑的～"],"b":["a|讯息传好了～ ……咦，这个是骚扰业者！"]},"complain":{"g":["d|真的对不起～ 茉莉马上确认，再多送赠品哦～","d|真的对不起～ 会重新寄，还附点心哦～"],"b":["a|不可能啦～ 茉莉真的寄了！"]},"color":{"g":["h|现在有红色和黑色～ 粉红色也拜托了，不过经理还没回复～"]},"ev_pet":{"g":["h|{P}～ 还给茉莉～ ……各位，这就是经过真正动物耐用测试的商品～"]},"ev_coach":{"g":["h|丹师傅～ 摆个姿势～（认真秀肌肉）留言暴增了～"]},"ev_power":{"g":["u|（手电筒照着下巴）在猜也，有一种停电就会买东西的鬼～ ……有人想当吗～？"]},"ev_lag":{"g":["h|很漂亮吧～ 可以拿去当头像哦～"]},"ev_bug":{"g":["a|（一把拍开！）……才不可怕～ 我们老家的更大只～"]},"ev_rack":{"g":["h|（探出头）衣服堆里的茉莉～ 买我现在身上这件，可以直接带走哦～"]},"ev_auntie":{"g":["h|阿丹姨的咖喱面是清迈第一～ 请一起来吃～"]},"ev_leak":{"g":["h|（滴……）附免费音效的直播～ 买东西帮忙修屋顶吧～"]}}},"rin":{"greet":["h|直播开始，我是琳。今天的商品一件，资料齐全","h|大家好。上次直播平均观众三十二人，今天的目标是增加两成","s|……镜头已经在拍了，不用挥手，经理"],"idle":["h|根据统计，开播三十分钟后卖得最好，请继续观看","h|{I}通过了十二次洗涤测试，没有褪色，有记录","s|经理，请不要对着镜头笑，我无法专心","h|每分钟留言数正在下降……有问题请提出"],"meh":["d|那个问题，数据还不足","d|……先跳过","s|稍后回答，我记下来了"],"og":["h|销售额超过目标，谢谢大家。……我有点高兴","s|这次直播会作为案例研究记录……不是觉得骄傲，只有一点点"],"ob":["d|未达目标，我会分析原因","d|今天的数据不漂亮，不过数据不会骗人"],"r":{"price":{"g":["h|{I}含运费就是这个价格，比市场平均便宜百分之十五","h|换算成每天的穿着成本，不到一铢，我算过了"],"b":["u|价格是……我说错数字了，以前从来没有发生过这种事"]},"size":{"g":["h|S到XXL，尺寸表在屏幕上。胸围一百零七厘米的话，建议XL","h|不确定尺寸，请传胸围给我，我来计算，误差在二点五厘米以内"],"b":["u|单一尺寸……不对，资料有误，抱歉"]},"ship":{"g":["h|寄送泰国全国，普吉岛平均二点三天","h|这家快递的准时率是百分之九十四，根据六个月的数据"],"b":["d|自取……距离是九百公里，完全不合理"]},"order":{"g":["h|订单已记录，请在十分钟内传讯息确认","h|累计增加了，谢谢你","h|这是本次直播第十三笔订单。这不是不吉利的数字，因为没有数据支持"],"b":["u|我忘记记录了……不可能"]},"bargain":{"g":["h|不能打折，不过附送钥匙圈，比打九五折划算","h|打折会减少拳馆的利润。没有利润，我的眼镜也换不了……钥匙圈就够了"],"b":["u|打五折……我真的说了吗"]},"hype":{"g":["h|没有数据证明踢腿会变强，不过自信确实会增加（踢一脚）","h|（踢一脚）冲击力相同，不过观众增加了五人，有效果"],"b":["d|看运气……我不该用这个词的"]},"fan":{"g":["s|……谢谢你。我把你的名字记在支持者名单上了","h|那场比赛我准备了三种计划，用的是第二个","s|……我会把你的名字，写在黑色笔记本上，不是对手的那一页"],"b":["d|请问你是哪位，我没有资料"]},"troll":{"g":["h|谢谢收看，观众增加了一人","h|谢谢你看了七分钟，比一般观众的平均还长"],"b":["a|你的发言没有根据。而且，我不喜欢"]},"poach":{"g":["h|大拳馆我已经辞过一次了，不会回去。这里愿意听数据","h|大拳馆有数据，却不愿意听。这里会听，所以我在这里"],"b":["a|那个谣言没有出处，是谁散播的"]},"loss":{"g":["h|第三回合防守掉了两次，已经修正，请看下一场","d|那场的影片我看了四十次……第四十一次，才终于不再不甘心"],"b":["a|裁判有三个回合评分错误，影片也……现在不该说这个"]},"waikru":{"g":["h|拜师舞，六十秒。每个动作都有意义（缓缓起舞）","h|（一拍不差地缓缓起舞）……刚好六十秒"],"b":["d|没有时间了，直播剩下不到一分钟"]},"mgr":{"g":["s|……数据不足以评价，下一个","s|经理一天工作超过十四个小时。比起评价外表，我更担心这个"],"b":["s|外表的水准……我不回答！"]},"pet":{"g":["h|来了（抱起来）比上个月重了两百克","h|它在睡觉，呼吸次数正常，可爱程度在统计上显著"],"b":["d|不在画面里"]},"coach":{"g":["h|丹师傅，十秒就好（师傅挥手）谢谢","h|丹师傅，请说一句话（师傅：“多买点”）谢谢，非常简短"],"b":["d|师傅走不开"]},"q":{"g":["h|可以机洗，三十度以下，请翻面","h|可以用洗衣机洗。不过不建议交给茉莉，缩水几率是六成"],"b":["u|……那个项目没有测试过"]},"love":{"g":["s|那个问题跟商品无关。……跳过","s|状态：不公开。回到{I}","s|恋爱不是我能测量的变数。……下一题"],"b":["s|经、经理？没有数据！没有！"]},"rival":{"g":["h|那边便宜百分之八，不过布料品质低百分之二十","h|我有十二个项目的比较表，我们赢了十一项"],"b":["a|我以前在那里工作过，不想谈"]},"food":{"g":["h|糙米、鸡胸肉、两颗蛋。碳水化合物要在比赛三小时前吃","h|糙米、鸡胸肉、茉莉的椰香饼一个。……最后一项请不要记录"],"b":["u|……茉莉的椰香饼，十二个。请不要告诉任何人"]},"foreign":{"g":["h|Yes, we ship to Japan. About five to seven days.","h|Shipping to Japan takes five to seven days. I tracked it."],"b":["d|那个……Sorry, out of stock. ……不对，我太慌张了"]},"dare":{"g":["s|猫咪姿势……只有一次（喵）……禁止录屏","s|喵。……这是我人生第一次，也是最后一次"],"b":["a|在统计上没有意义，所以不做"]},"gift":{"g":["s|谢谢你，已记录为本月第十一份礼物","s|……这束花我会留着。不是感动，只是数据说应该这么做"],"b":["d|没看到，对不起"]},"night":{"g":["h|我十点半睡。睡眠不足会让出拳精准度下降百分之十二","h|再十二分钟就睡，闹钟也设好了"],"b":["d|还不睡……我在看对手的影片"]},"kid":{"g":["h|请从基础班开始，第一天就记录自己的数据，我也是这样","h|请给他买一本笔记本，让他把看过的比赛全部写下来。我八岁就是这样开始的"],"b":["u|泰拳选手吗……受伤几率很高哦"]},"quality":{"g":["h|一百八十克的棉布，透气性高于平均","h|我拉了两百次，缝线没有断，结果在试算表里"],"b":["d|会不会热……数据还不齐全"]},"spam":{"g":["h|这个账号有百分之九十的几率是骚扰业者，跳过","a|我检举了，花了四秒"],"b":["a|……我不小心点开了，是我大意了"]},"complain":{"g":["d|很抱歉。请给我订单编号，今天之内会确认","d|请传包裹编号给我，我会打电话，记录全程的时间"],"b":["a|系统显示已寄出，问题在那一边"]},"color":{"g":["h|投票结果，百分之四十的人想要藏青色，我已经向经理提案了"]},"ev_pet":{"g":["h|奔跑速度大约时速十二公里，而{I}毫发无伤，真的很耐用"]},"ev_coach":{"g":["h|师傅，三十秒。请穿上，转一圈。……观众增加四十人，数据明确"]},"ev_power":{"g":["u|（手电筒照着下巴）根据统计，停电时销售额会上升……是我刚刚编的，不过请试着买买看"]},"ev_lag":{"g":["s|那张图会成为我人生最想删除的数据……不过，截图请便"]},"ev_bug":{"g":["a|（拍开一次）反应时间零点三秒，继续"]},"ev_rack":{"g":["h|（眼镜歪着探出头）架子的承重低于计算……紧急清仓"]},"ev_auntie":{"g":["h|阿丹姨的店平均一天九十碗，中午前来会附一颗蛋"]},"ev_leak":{"g":["h|每三秒滴一滴。每卖一件，可以修零点二平方米的屋顶"]}}},"ploy":{"greet":["h|你们好，我是珀洛伊。今天要卖拳馆的东西，好好听着","h|开始了。大家先坐，不用急","s|……我不擅长直播，不过试试看"],"idle":["h|刚进来的，吃饭了没？","h|这个{I}，我早上五点跑山时都穿，很耐穿","s|经理，不用站在那里捏冷汗，交给姐姐","h|不是每个人都要买，陪我一起看就够了"],"meh":["d|嗯……等一下帮你问","d|这个姐姐也不太清楚，抱歉","s|……（慢慢点头）"],"og":["h|谢谢大家，修拳馆屋顶的钱有了","s|……比想象的好玩，下次直播我也来"],"ob":["d|今天还不行，抱歉，经理","d|没关系，跌倒了就站起来，我一直都是这样"],"r":{"price":{"g":["h|{I}这个价格免运费，一铢都没有加","h|这个价格，是姐姐直接跟工厂谈的，谈到对方怕了为止"],"b":["d|贵是贵，不过值得……这种说法不好"]},"size":{"g":["h|从S到XXL都有，大号很宽松，姐姐个子高也穿得下","h|最大的那件，连姐姐穿都有点松，表示真的很大"],"b":["u|单一尺寸……不对，我说错了"]},"ship":{"g":["h|泰国全国都能寄，普吉岛两三天","h|家在拳馆附近的话，姐姐早上五点跑步送过去"],"b":["d|来拳馆自取……确实太远了"]},"order":{"g":["h|谢谢，我记下来了，也传个确认讯息给我","h|穿上以后拍张照，也给姐姐看看","h|谢谢，我会用这辈子折得最整齐的方式寄出去"],"b":["u|等一下……我写成别人的名字了"]},"bargain":{"g":["h|不能打折，不过附送钥匙圈","h|不能打折。不过能陪姐姐跑完五公里，就算你便宜"],"b":["u|五折……经理，你怎么那种表情"]},"hype":{"g":["h|看着（膝盖轰然撞上沙袋）衣服不会让你变强，不过不会破","h|（膝击撞得围绳摇晃）……穿了不会变强，不过看起来会很强"],"b":["d|踢腿会不会变强……我想不会"]},"fan":{"g":["s|谢谢……很少有人这么说，我很高兴","h|那场比赛膝盖撑得住，是因为有人在加油","s|会这样跟我说的人不多……真的谢谢"],"b":["d|你是谁……我不记得"]},"troll":{"g":["h|拳馆小，可是里面的人都很大。谢谢你来","h|没事，从十岁起，更过分的话我都听过"],"b":["a|再说一次看看，我在听"]},"poach":{"g":["h|我已经换过一次拳馆，不会换第二次，这里是姐姐自己选的","h|我待过大拳馆。这边的饭比较好吃，也没有人会叫受伤的人上场"],"b":["a|以前拳馆的事，不要问"]},"loss":{"g":["d|输就是输，我会练得更多。谢谢你继续支持","d|输了以后，我跑山跑到腿发抖，明天再重新开始"],"b":["a|裁判他……算了，不说了"]},"waikru":{"g":["h|好（缓缓跳起拜师舞）爸说，拜师舞是感谢","h|（呵叻派拜师舞）妈最喜欢这套动作"],"b":["s|膝盖还撑不住坐下的动作，下次吧"]},"mgr":{"g":["s|经理是个好人……就这样，来看商品","s|经理工作太多了……我只希望，至少能准时吃饭"],"b":["s|（把镜头转过去）……转头不看了，大家别闹"]},"pet":{"g":["h|过来（抱到镜头前）跟大家打个招呼","h|这孩子喜欢在姐姐腿上睡，因为全馆我最不会动"],"b":["d|在睡觉，我不叫它起来"]},"coach":{"g":["h|丹师傅，请出来一下（师傅微笑）","h|丹师傅不出来，不过有话要说：“防守抬高”"],"b":["d|师傅很忙，让他休息"]},"q":{"g":["h|可以用洗衣机洗，冷水，先翻面","h|机洗手洗都行。姐姐喜欢安静，所以手洗"],"b":["u|要怎么洗……都是我妈帮我洗的"]},"love":{"g":["s|恋人……先不回答，来看{I}","s|……先不回答。脸已经在发烫了"],"b":["s|经理……不是啦。大家别闹"]},"rival":{"g":["h|每间拳馆都有好东西。不过这里，是姐姐自己选的","h|那边便宜。不过这边，有姐姐盯着布料不能太薄"],"b":["a|那间拳馆的事我很清楚……别拿来比"]},"food":{"g":["h|妈泡的乌龙茶，还有粥","h|妈做的三层便当，最下面一层永远是点心"],"b":["u|比赛前什么都不吃……这样不好，别学我"]},"foreign":{"g":["h|Yes, ship to Japan. Thank you","h|Thank you. Ship… yes.（看向经理）对吗？"],"b":["u|Sorry… no English.（看向经理）"]},"dare":{"g":["s|猫咪姿势……（举起手）喵。结束。好丢脸","s|……喵。别告诉拳馆的孩子们"],"b":["a|不做"]},"gift":{"g":["s|谢谢，其实不用送这么多","s|谢谢……我会插进花瓶，摆在猜师傅的拳套旁边"],"b":["d|没看到，抱歉"]},"night":{"g":["h|大家该去睡了，明天五点我来叫你们跑步","h|大家去睡，我数到三"],"b":["d|还没睡，拳馆的文件还没弄完"]},"kid":{"g":["h|先从跑步和跳绳开始，心比拳头先","h|先让他早上五点起床绕家跑，撑过三天再带来拳馆"],"b":["u|泰拳选手啊……会受很多痛"]},"quality":{"g":["h|厚度刚好，穿着练了三个月，还没破","h|跑山穿了三个月，还是很干净。不过姐姐容易流汗，你们要勤洗"],"b":["d|会薄吗……也许有点薄"]},"spam":{"g":["h|这里不能卖别的东西，请去自己的直播卖","h|这则我先删掉，谢谢你的体谅"],"b":["a|……不小心传出讯息了"]},"complain":{"g":["d|抱歉，把订单编号传给我，姐姐来查","d|抱歉，把编号传给我，明天早上我自己去邮局"],"b":["a|已经寄了，我没有说谎"]},"color":{"g":["h|现在有两种颜色，有人想要紫色的话，我去拜托经理"]},"ev_pet":{"g":["h|（单手抓住）好，商品没事，这孩子也没事"]},"ev_coach":{"g":["h|师傅，请把衣服穿上。……是这件。谢谢"]},"ev_power":{"g":["u|（手电筒照着下巴）怕鬼的孩子，来姐姐这边。……还有，也买点东西"]},"ev_lag":{"g":["s|我刚才是那种表情……？好吧，就当免费送大家"]},"ev_bug":{"g":["a|（看都没看就拍开）……继续"]},"ev_rack":{"g":["h|（单手扶起架子）……看到没？人跟架子都很结实"]},"ev_auntie":{"g":["h|阿姨，请留两碗。……来拳馆的人，姐姐请吃咖喱面"]},"ev_leak":{"g":["h|（默默放好水盆）……继续吧，商品没有湿"]}}},"fah":{"greet":["h|……已经开始了？是珐啦。要买就买，不买就给珐看着！","h|欢迎来到珐的直播，不准中途离开！","s|才没有紧张！……镜头在哪"],"idle":["h|谁离开了，珐都看得到哦！","h|这个{I}的图案是珐选的，很帅吧","s|你，不要从镜头后面那样看珐！","h|好安静……那珐画老虎等你们"],"meh":["d|什么啦，问这么难的问题","d|就说不知道了！","s|那个……下一题！"],"og":["h|卖光了！……才没有高兴，只有一点点啦","s|大家，谢啦……下次直播也不准忘记来！"],"ob":["d|没卖掉……没差，珐才不在意","d|……你，现在什么都别说"],"r":{"price":{"g":["h|{I}这个价格免运费，没有比这更便宜的了！","h|比二十根东北香肠还便宜，自己想想看！"],"b":["a|贵是贵，可是值得！不喜欢就不要买啊！"]},"size":{"g":["h|从S到XXL，大块头也穿得下，要珐帮你量也行啦","h|不知道尺寸就买两件啊！很简单吧"],"b":["a|就单一尺寸，硬塞进去！"]},"ship":{"g":["h|泰国全国都寄，普吉岛也会到，不用担心啦","h|全国都寄，要是太慢，珐骑奶奶的摩托车送去！"],"b":["a|自己来拿啦！……很远？算了，没差"]},"order":{"g":["h|记下来了，也传确认讯息来，不准忘记！","s|买了好多哦……谢啦，才没有感动","s|……珐会在盒子上画一只小老虎。不是特地为你，只是手闲着"],"b":["u|咦，忘记写了！"]},"bargain":{"g":["h|才不打折！……不过可以送你钥匙圈","a|想杀价！？……好啦，就便宜五铢，不准跟别人说！"],"b":["u|五折！……你干吗那种表情"]},"hype":{"g":["h|看好了！（用力踢到最高）穿上绝对变帅","h|（高踢晃动的沙袋直击镜头）……是故意的！特别角度"],"b":["d|看运气……算了啦"]},"fan":{"g":["s|喜、喜欢珐……？那个……谢啦","h|那场比赛啊，珐也觉得自己很帅！","s|才没有哭！……是灰尘跑进眼睛"],"b":["a|你谁啊，不认识！"]},"troll":{"g":["h|谢谢来看，不买也没差啦！","h|骂人可以，不过要买东西，这样才公平"],"b":["a|你说什么！给珐出去！"]},"poach":{"g":["s|哪里都不去……因为这里有不会丢下珐的人","s|……就说不走了！因为这里有，那个……算了啦！反正就是不走！"],"b":["a|是谣言！是谁传的！"]},"loss":{"g":["d|……输就是输，下一场珐会赢回来给你们看！","a|输了又怎样！下次珐踢到裁判都要闪开！"],"b":["a|才没有输！是裁判眼睛瞎了！"]},"waikru":{"g":["h|好啊！（快转版拜师舞）很帅吧","h|（用老虎姿势结束拜师舞）……这是珐自己想的，帅不帅？"],"b":["s|好害羞！……才没有害羞！"]},"mgr":{"g":["s|你、你？哪里好看了！……好啦，有一点点","s|不好看！……可是也不丑，就是……算了啦！"],"b":["a|一点都不好看！就说不好看了！"]},"pet":{"g":["h|你们看！（抱起来）比你们可爱多了","h|看，它只让珐抱，别人都会被抓"],"b":["d|不给你们看！"]},"coach":{"g":["h|丹师傅，快出来！（师傅挥手）你们看","h|丹师傅！出来啦！……他挥手了，你看，他怕珐"],"b":["d|师傅很忙，自己去问他啦"]},"q":{"g":["h|洗衣机，冷水，翻面，超简单","h|用洗衣机就好，奶奶洗了又晒，都没褪色"],"b":["u|怎么洗……都是奶奶帮珐洗的"]},"love":{"g":["s|什、什么恋人啊！快点买{I}啦！","s|没有恋人！也不想要！……快点买{I}啦"],"b":["s|不是！珐跟你才没有……才没有什么啦！"]},"rival":{"g":["h|那间拳馆？我们这里帅多了","h|那边有便宜的商品，这边有珐，自己选"],"b":["a|那间拳馆啊，有种拳台上见！"]},"food":{"g":["h|东北香肠！不准抢哦","h|三根东北香肠配糯米饭，比赛两小时前吃，不准学！"],"b":["u|比赛前……香肠十根。啊"]},"foreign":{"g":["h|Yes! Ship to Japan. ……你，这样对吗？","h|Ship to Japan! ……珐的英文很厉害吧"],"b":["u|啊、啊？英文？听不到！"]},"dare":{"g":["s|猫咪姿势……真拿你们没办法，喵！不准截图！","s|喵！……谁截图，珐就去你家！"],"b":["a|才不做！"]},"gift":{"g":["s|送珐花……？那个……谢啦","s|……这花是要给奶奶的，才不是珐要自己留着"],"b":["d|什么都没有啊"]},"night":{"g":["h|快去睡！不用担心珐啦","h|你们先去睡，珐再画一只老虎就睡"],"b":["d|还没……外面在下雨，睡不着"]},"kid":{"g":["h|带来吧，珐教他踢腿，不准哭哦","h|交给珐！珐教他高踢，跌倒了也不准哭"],"b":["u|泰拳选手……很痛哦，不怕吗？"]},"quality":{"g":["h|布料很好，骑奶奶的摩托车跑一整天都不热","h|骑摩托车淋雨也没破，比这个直播的观众还耐用"],"b":["d|会不会热……谁知道啊"]},"spam":{"g":["h|面霜去别的地方卖！这里是{I}的店","a|走开！已经封锁你了！"],"b":["a|传出去了……真是的！"]},"complain":{"g":["d|……抱歉。订单编号给珐，珐来查","d|……编号给珐，珐骑奶奶的摩托车去邮局问"],"b":["a|早就寄了！不信就算了！"]},"color":{"g":["h|珐说要黑色虎纹，经理却说太贵，不公平！"]},"ev_pet":{"g":["h|给珐回来！……你们看，连{P}都想要，你们还不买？"]},"ev_coach":{"g":["h|丹师傅！穿上！……好，从今天起，师傅就是珐直播的专属模特儿"]},"ev_power":{"g":["u|（手电筒照着下巴）黑漆漆才不可怕！……现在买的人，珐会记住名字"]},"ev_lag":{"g":["a|不准做成搞笑图！……要做的话，也要标注珐"]},"ev_bug":{"g":["a|（一把拍开！）才不怕！……是它怕珐"]},"ev_rack":{"g":["h|（探出头）是故意的！架子倒下大特卖，有多丢脸就打多少折！"]},"ev_auntie":{"g":["h|阿姨！两颗蛋！……大家来拳馆的话要吃了再走，真的很好吃"]},"ev_leak":{"g":["h|这点雨没什么！……多买一点，这样就能修屋顶"]}}},"alicia":{"greet":["h|Hello everyone! 我是艾丽西亚，今天要卖诗里猜拳馆的exclusive周边","h|Welcome~ Sportygal的粉丝都从哪里来的？写给我看！","s|卖东西的直播……没有剧本还是第一次，but okay!"],"idle":["h|这个{I} very premium哦，穿上就feel like a champion","s|经理，stop laughing! 我听得到哦","h|想要艾丽西亚签名的人，请买两个……just kidding~"],"meh":["d|Hmm… next question please","s|我不知道……let me check"],"og":["h|Sold out! 比演唱会还棒，thank you so much!"],"ob":["d|Not my best day……不过，我会变得stronger再回来"],"r":{"price":{"g":["h|这个价格免运费，非常reasonable"]},"order":{"g":["h|Thank you darling~ 传个确认讯息给我哦"]},"hype":{"g":["h|Watch this!（高踢）Princess style~"]},"fan":{"g":["s|Oh my……谢谢你，送你heart"]},"troll":{"g":["h|Thank you for watching~ 酸民会让我更强"],"b":["a|Excuse me?! 再说一次看看！"]},"love":{"g":["s|Boyfriend? That's classified~ 来看{I}吧"],"b":["s|经理？N-no! 不是那样的！"]},"foreign":{"g":["h|Yes, we ship worldwide! Japan five to seven days~"]},"dare":{"g":["s|Cat pose? ……meow。不准上传哦！"]},"gift":{"g":["h|Roses! Thank you~ 我好喜欢"]}}},"baibua":{"greet":["s|大家好……我是拜布，今天来卖拳馆的东西呢","h|直播开始了，清迈的朋友，来打声招呼哦"],"idle":["h|这个{I}，帮忙妈妈的按摩店时也可以穿哦","s|……好多人在看呢，手都在抖了"],"meh":["s|哇……我不知道呢","d|对不起，先跳过哦"],"og":["h|真的谢谢大家，我好高兴呢"],"ob":["d|卖得不太多……我会再努力的"],"r":{"price":{"g":["h|这个价格免运费，没有多加钱哦"]},"order":{"g":["s|谢谢你，我写下来了呢"]},"hype":{"g":["h|（只是轻轻一膝，声音却超大）就像这样"]},"fan":{"g":["s|谢谢你……好害羞呢"]},"troll":{"g":["h|谢谢你来看，别生气哦"],"b":["a|那样说话，不太好哦"]},"love":{"g":["s|恋人……没有……可以不要问吗"]},"food":{"g":["h|北部咖喱炖肉和糯米饭呢"]},"dare":{"g":["s|猫咪姿势……喵（遮住脸）"]}}},"tabtim":{"greet":["h|大家好——！塔婷来了，一起嗨起来吧！","h|开始了哦，各位！呵叻的朋友，写一下！"],"idle":["h|这个{I}，舂青木瓜沙拉时好穿，踢腿时也好穿啦！","h|怎么这么安静啦！写点什么嘛，人家好寂寞哦！"],"meh":["d|哎哟，人家也不知道啦","s|先跳过啦，哈哈哈"],"og":["h|卖光了！弟弟妹妹的学费有了，真的谢谢你们！"],"ob":["d|今天没卖掉……没关系，下次再来！"],"r":{"price":{"g":["h|这个价格免运费啦，超划算！"]},"order":{"g":["h|真的谢谢你哦！传讯息给我"]},"hype":{"g":["h|看好啦！（砰地一踢）腿长就是有力！"]},"fan":{"g":["s|哇，谢谢啦，人家会害羞"]},"troll":{"g":["h|没事没事，先一起吃青木瓜沙拉吧！"],"b":["a|你说什么！来拳台上啊！"]},"love":{"g":["s|没有恋人啦……忙着供弟弟妹妹上学"]},"food":{"g":["h|咸蟹发酵鱼青木瓜沙拉！是人家亲手舂的"]},"dare":{"g":["h|猫咪姿势？人家本来就被叫橘猫啦，喵！"]}}},"chaba":{"greet":["h|……查芭。直播。卖。开始","s|你们好……好多人。我，不太会说话"],"idle":["h|{I}。能穿着捕鱼。风大也不会飞走","s|……经理，帮我写稿"],"meh":["d|不知道","d|……下一个"],"og":["h|全卖掉了。好。厉害"],"ob":["d|没卖掉……再出海就是"],"r":{"price":{"g":["h|这个价格。免运费。完毕"]},"order":{"g":["h|写了。谢谢"]},"hype":{"g":["h|（对手靶连打十拳）像这样"]},"fan":{"g":["s|……谢谢（耳朵红了）"]},"troll":{"g":["h|谢谢，来看"],"b":["a|来码头。谈谈"]},"pet":{"g":["s|可爱……超可爱（紧紧抱住）"]},"food":{"g":["h|鱼肠咖喱。好吃"]},"dare":{"g":["s|……喵"]}}},"_":{"greet":["h|大家好，这里是诗里猜拳馆的直播，一起来看商品吧"],"idle":["h|刚来的朋友，尽管打声招呼哦","h|这个{I}，真的是好东西哦"],"meh":["d|嗯……等一下再回答哦","s|先跳过哦"],"og":["h|真的谢谢大家！"],"ob":["d|今天不太理想，下次再来"],"r":{"price":{"g":["h|{I}这个价格免运费"],"b":["u|啊，我说错价格了"]},"size":{"g":["h|从S到XXL都有"],"b":["u|单一尺寸……不对"]},"ship":{"g":["h|泰国全国都能寄"],"b":["d|请来自取……会很远吗"]},"order":{"g":["h|谢谢，请传确认讯息哦"],"b":["u|咦，忘记写了"]},"bargain":{"g":["h|不能打折，不过会附送钥匙圈"],"b":["u|五折……咦"]},"hype":{"g":["h|看好哦！（踢沙袋）"],"b":["d|看运气"]},"fan":{"g":["s|谢谢你的支持"],"b":["d|请问是哪位"]},"troll":{"g":["h|谢谢你来看"],"b":["a|怎么可以那样说话！"]},"poach":{"g":["h|哪里都不去，这里就是家"],"b":["a|是谁传的谣言！"]},"pet":{"g":["h|来了！（抱到镜头前）"],"b":["d|现在不在"]},"coach":{"g":["h|丹师傅跟大家挥手了"],"b":["d|师傅走不开"]},"q":{"g":["h|可以用洗衣机洗，冷水，请翻面"],"b":["u|我也不知道"]},"love":{"g":["s|秘密，来看{I}吧"],"b":["s|才不是那样！"]},"rival":{"g":["h|我们拳馆的东西，都是用心做的"],"b":["a|拳台上见！"]},"loss":{"g":["d|谢谢你的支持，下次会再回来"],"b":["a|是裁判黑哨！"]},"waikru":{"g":["h|（跳一小段拜师舞）就像这样"],"b":["s|好害羞，下次吧"]},"mgr":{"g":["s|经理吗……来看商品吧"],"b":["s|不回答！"]},"color":{"g":["h|现在有三种颜色，很快会开始预订新颜色"],"b":["u|每种颜色都有……咦，不对"]},"food":{"g":["h|拳馆门口的咖喱面"],"b":["u|吃得有点太多了"]},"foreign":{"g":["h|Yes, ship to Japan!"],"b":["u|哈……哈啰？"]},"dare":{"g":["s|喵……结束了"],"b":["a|不做！"]},"gift":{"g":["h|谢谢你的礼物"],"b":["d|没看到"]},"night":{"g":["h|直播结束就去睡"],"b":["d|还不困"]},"kid":{"g":["h|欢迎来拳馆的儿童班"],"b":["u|会痛哦，请好好考虑"]},"quality":{"g":["h|布料很好，也很透气"],"b":["d|也许有点热"]},"spam":{"g":["h|这里不能卖别的商品"],"b":["a|不小心传出讯息了"]},"complain":{"g":["d|对不起，请告诉我订单编号"],"b":["a|早就寄了！"]},"ev_pet":{"g":["h|抓到了！是拳馆宠物测试过的商品！"],"b":["a|{P}！！马上放下！"]},"ev_coach":{"g":["h|师傅，请穿给大家看！（师傅秀肌肉）"],"b":["u|师傅！！请先穿上衣服！！"]},"ev_power":{"g":["u|（手电筒照着下巴）在黑暗中继续直播……现在买的人就是勇者"],"b":["d|先关一下哦……（画面全黑）"]},"ev_lag":{"g":["s|请截图，算是赠品"],"b":["u|请删掉，拜托！"]},"ev_bug":{"g":["a|（一把拍开！）解决了"],"b":["u|呀啊啊啊！！（画面五秒没有人）"]},"ev_rack":{"g":["h|（从衣服堆里探出头）特别大特价！因为架子倒了，所以降价！"],"b":["a|是谁把架子放在这里的！"]},"ev_auntie":{"g":["h|是拳馆门口阿丹姨的咖喱面，来的话一定要吃吃看！"],"b":["d|（空空的椅子……远处传来吸咖喱面的声音）"]},"ev_leak":{"g":["h|（放好水盆）继续！营业额会拿去修屋顶！"],"b":["a|这个屋顶已经漏了三年了！到底谁要修啊！"]}}}};
/* host-only comments (k:"mine", r = her reaction per score) and more shared comment kinds */
LIVE_POOL.push(...[{"k":"mine","host":"kati","t":"猜师傅一定也以卡蒂为荣","a":[["微笑道谢，稍微聊聊爷爷",1],["沉默了很久",0],["生硬地转移话题",-1]],"r":{"1":"s|……谢谢你。爷爷常说，好的拳头要用在对的地方。今天我把它用来卖衣服","0":"d|……（红着眼眶笑了）","-1":"d|啊……来看下一个商品吧"}},{"k":"mine","host":"kati","t":"卡蒂老师教星期六的儿童班吗？我家孩子想学","a":[["邀请来上课，告诉对方时间",1],["说已经额满",-1],["请对方问丹师傅",0]],"r":{"1":"h|有教！星期六九点，请一定带他来，我会先教拜师舞","0":"d|请问丹师傅……我怕说错时间","-1":"d|已经额满了……（其实还有空位）"}},{"k":"mine","host":"kati","t":"爷爷买给你的第一副拳套，还在吗？","a":[["拿到镜头前给大家看",1],["说是私人物品",0],["说已经丢了",-1]],"r":{"1":"s|还在，每晚都放在枕头底下（举起来给大家看）爷爷当时杀价杀了三十分钟呢","0":"s|那个，请让我当作自己的宝贝","-1":"u|丢了……？不不不，我说错了！绝对不会丢！"}},{"k":"mine","host":"mali","t":"茉莉～ 妈妈在看哦","a":[["跟妈妈挥手，说自己很好",1],["假装没看到",-1],["只是微笑",0]],"r":{"1":"s|妈妈～！茉莉很好哦，饭也吃了，不用担心～（声音有点发抖）","0":"s|（笑容满面，眼睛红红的）","-1":"d|……来看下一个商品吧～"}},{"k":"mine","host":"mali","t":"也有卖椰香饼吗？好想吃","a":[["聊起椰香饼店的梦想",1],["说没有卖",0],["说椰香饼不好吃",-1]],"r":{"1":"h|还没有～ 不过总有一天，会在妈妈家隔壁开店，要来吃哦～","0":"d|没有卖～ 不过有钥匙圈～","-1":"u|不好吃……？ 茉莉在说什么啊！"}},{"k":"mine","host":"mali","t":"有卖猜也的咸蛋吗？","a":[["介绍故乡的店",1],["说卖光了",0],["在镜头前一个人吃给大家看",-1]],"r":{"1":"h|这里没有，不过猜也阿姨的店可以寄哦，茉莉帮你跟她说～","0":"d|卖光了，茉莉全部吃掉了～","-1":"h|（吃给大家看）超级好吃～ ……咦，大家都走掉了？"}},{"k":"mine","host":"rin","t":"为什么琳直播时戴眼镜，比赛却要摘掉？","a":[["聊妈妈买给自己的眼镜",1],["回答说是私事",0],["把眼镜摘掉",-1]],"r":{"1":"s|考上的时候，妈妈买给我的。我只换镜片，镜框一直是同一副。……不想在比赛时弄坏","0":"d|这是私事","-1":"u|（摘下眼镜）……我看不到留言了"}},{"k":"mine","host":"rin","t":"告诉我们琳最近一场比赛的统计！","a":[["用数字回答，顺便推荐商品",1],["传十页的长文件",0],["拒绝",-1]],"r":{"1":"h|出手六十三次，命中四十一次，百分之六十五。我是穿着这个{I}打的","0":"d|文件传好了，十页……观众减少了三人","-1":"d|不公开"}},{"k":"mine","host":"rin","t":"琳，可以笑一个吗？一次就好","a":[["害羞地笑一次",1],["说自己已经在笑了",0],["面无表情地回答",-1]],"r":{"1":"s|……（笑）以上。刚才那就是一次","0":"d|我在笑，零点五毫米","-1":"a|……"}},{"k":"mine","host":"ploy","t":"高个子的姐姐！！还记得我吗？你以前教过我","a":[["温暖地打招呼，问起练习的事",1],["说不记得了",-1],["只是微笑",0]],"r":{"1":"s|记得哦……还在练吗？防守要抬高","0":"s|（温柔地微笑）","-1":"d|抱歉……我真的想不起来"}},{"k":"mine","host":"ploy","t":"珀洛伊，膝盖已经好了吗？","a":[["老实回答，谢谢对方关心",1],["说自己没有受过伤",-1],["转移话题",0]],"r":{"1":"h|好多了，每天早上都在复健。谢谢你关心","0":"d|来看商品吧","-1":"a|才没有受伤……（紧紧握拳）"}},{"k":"mine","host":"ploy","t":"珀洛伊每天喝的茶是什么茶？","a":[["聊妈妈泡的茶",1],["说只是普通的茶",0],["说是咖啡",-1]],"r":{"1":"s|是妈泡的乌龙茶。她总是让我带着保温瓶，所以从来没断过","0":"d|普通的茶","-1":"u|咖啡……可是姐姐不喝咖啡"}},{"k":"mine","host":"fah","t":"珐手臂上的老虎刺青是真的吗？","a":[["露出老虎，简短聊聊",1],["说是贴纸",0],["遮住手臂生气",-1]],"r":{"1":"s|是真的。十五岁的时候奶奶带珐去的。她说老虎不是凶猛，而是守护的意思","0":"h|是贴纸啦！……开玩笑的","-1":"a|不关你的事！"}},{"k":"mine","host":"fah","t":"在打雷了，珐会怕吗？","a":[["深呼吸，继续直播",1],["说一点都不怕",0],["关掉直播逃跑",-1]],"r":{"1":"s|（抖了一下）……没事。有这么多人在看，珐不是一个人","0":"u|才、才不怕！（轰隆）呀啊！","-1":"u|（画面黑了三秒）"}},{"k":"mine","host":"fah","t":"可以画老虎给我们看吗？","a":[["在镜头前画给大家看",1],["说自己很忙",0],["改成画猫",-1]],"r":{"1":"h|这已经是第五十七只了哦（举起纸）很帅吧","0":"d|下次啦","-1":"u|咦……变成猫了"}},{"k":"mine","host":"alicia","t":"Sportygal什么时候回归！！","a":[["笑着暗示快了",1],["说不知道",0],["说已经解散了",-1]],"r":{"1":"h|Soon~ 梅贝尔和米妮也跟大家问好","0":"d|得问公司才行……sorry","-1":"u|W-wait，不是啦！开玩笑的！Sportygal永远在一起！"}},{"k":"mine","host":"baibua","t":"拜布家的按摩店，一般人也能去吗？","a":[["邀请来按摩，介绍莲花池",1],["说不知道",0],["说已经关门了",-1]],"r":{"1":"h|可以哦！欢迎来按摩，早晨的莲花池非常漂亮呢","0":"s|得问妈妈才行呢……","-1":"u|关门……不是啦！绝对不会关的！"}},{"k":"mine","host":"tabtim","t":"橘猫！！舂青木瓜沙拉给我们看！","a":[["在镜头前舂给大家看",1],["说没有木臼",0],["用尽全力，把木臼舂破",-1]],"r":{"1":"h|好啊！（咚咚）呵叻风味，又辣又好吃啦！","0":"d|木臼在妈妈家啦","-1":"u|（啪）……木臼破了。哈哈哈，对不起啦"}},{"k":"mine","host":"chaba","t":"查芭，可以给我们看你坐船吗？","a":[["聊跟家人出海的事",1],["说现在不在海边",0],["说船沉了",-1]],"r":{"1":"h|五岁起，跟爸爸出海。南风，查芭会看","0":"d|现在在清迈……没有海","-1":"d|……不好笑"}},{"k":"love","t":"HOST有恋人吗？","a":[["笑着把话题拉回商品",1],["老老实实长篇回答",0],["捉弄经理，拉到镜头前",-1]]},{"k":"mgr","t":"镜头后面的人是经理吗？好看吗？","a":[["笑着推荐商品",1],["把镜头转向经理",0],["满脸通红说不出话",-1]]},{"k":"rival","t":"黄金虎拳馆那边比较便宜哦","a":[["说说我们拳馆的优点",1],["说不知道",0],["贬低那边的拳馆",-1]],"sale":1,"troll":1},{"k":"food","t":"HOST比赛前都吃什么？","a":[["说出真正的菜单",1],["说是秘密",0],["没完没了地聊点心菜单",-1]]},{"k":"foreign","t":"Hello! Do you ship to Japan?","a":[["用英语回答可以寄",1],["请经理代为回答",0],["用泰语滔滔不绝地说",-1]],"sale":2},{"k":"dare","t":"在镜头前摆猫咪姿势！","a":[["害羞地摆出猫咪姿势",1],["说下次再说",0],["断然拒绝",-1]]},{"k":"gift","t":"送你玫瑰 🌹x10","a":[["念出送礼人的名字道谢",1],["只是点点头",0],["没注意到",-1]],"sale":1},{"k":"night","t":"这么晚了还醒着！","a":[["可爱地说，直播结束就去睡",1],["对着镜头打哈欠",0],["说自己每天三点才睡",-1]]},{"k":"kid","t":"我家孩子说想当HOST那样的泰拳选手","a":[["邀请来儿童班",1],["简短鼓励",0],["说会痛，最好别学",-1]],"sale":1},{"k":"quality","t":"ITEM的布料会薄吗？会不会热？","a":[["拉布料给大家看，说明材质",1],["说不知道",-1],["说因人而异",0]],"sale":1},{"k":"spam","t":"有卖美白霜，请私讯💋","a":[["笑着带过",1],["念出声来",0],["传讯息问价格",-1]],"troll":1},{"k":"complain","t":"上星期订的，到现在还没到！！","a":[["道歉并马上处理",1],["请对方再等一下",0],["回嘴说早就寄了",-1]],"troll":1},{"k":"order","t":"买1件，要送恋人当生日礼物","a":[["道谢并祝生日快乐",1],["照常接单",0],["问恋人的名字",-1]],"sale":1},{"k":"order","t":"一次买五件，要送给学校的选手！","a":[["接下订单，加送赠品给队伍",1],["接下来，却手忙脚乱",0],["说库存不够",-1]],"sale":5},{"k":"hype","t":"踢沙袋给我们看！","a":[["认真踢给大家看",1],["轻轻踢",0],["踢完跌倒",-1]]},{"k":"fan","t":"看了上一场比赛，我都哭了，加油！","a":[["真心道谢",1],["普通地道谢",0],["没注意到",-1]]},{"k":"poach","t":"听说拳馆要关了？？","a":[["斩钉截铁说拳馆不会消失",1],["说不知道",-1],["沉默",0]],"troll":1},{"k":"color","t":"ITEM还有别的颜色吗？","a":[["告诉对方现有颜色，推荐预订",1],["说只有一种颜色",0],["说每种颜色都有",-1]],"sale":1}]);
/* v1.91.218 (Man): something goes wrong mid-stream ({P} a camp pet) · a camp-mate walks into frame · regular viewers whose story carries on from live to live */
const LIVE_EV=[{"k":"ev_pet","ev":1,"t":"⚡ {P}叼着{I}从镜头前跑过去了！","a":[["追上去抓给大家看",1],["假装没注意到",0],["大声责骂",-1]],"need":"pet","sale":1},{"k":"ev_coach","ev":1,"t":"⚡ 光着上半身的丹师傅从镜头后面走过","a":[["请师傅展示商品",1],["用手遮住镜头",0],["尖叫",-1]],"sale":2},{"k":"ev_power","ev":1,"t":"⚡ 停电！只剩手机的灯光","a":[["从下巴往上照，讲鬼故事，继续卖",1],["等电来",0],["结束直播",-1]],"sale":1},{"k":"ev_lag","ev":1,"t":"⚡ 网络断了……画面卡在怪表情","a":[["自嘲，请大家截图",1],["默默重新整理",0],["拜托大家删掉照片",-1]]},{"k":"ev_bug","ev":1,"t":"⚡ 蟑螂飞过来，停在镜头上！","a":[["一掌拍开",1],["轻轻赶走",0],["逃出画面",-1]]},{"k":"ev_rack","ev":1,"t":"⚡ 衣架倒下，被压在底下！","a":[["探出头摆姿势，继续卖",1],["请大家等一下，先收拾",0],["抱怨到忘了要卖东西",-1]],"sale":2},{"k":"ev_auntie","ev":1,"t":"⚡ 阿丹姨从店里大喊：咖喱面好了哦——！","a":[["邀请大家来吃阿姨的咖喱面",1],["喊回去说马上来",0],["丢下直播跑去吃",-1]]},{"k":"ev_leak","ev":1,"t":"⚡ 大雨让屋顶漏水，滴滴答答滴在头上","a":[["放好水盆，继续卖",1],["换到别的地方",0],["没完没了地抱怨屋顶",-1]],"sale":1}];
const LIVE_CAMEO={in:{"kati":["h|卡蒂来打扰了！{H}，卖得好吗？","s|（探头进画面）经理叫我来帮忙……"],"mali":["h|茉莉借一下镜头哦～ {H}，请让让～","h|大家～ 跟{H}买东西，会附送茉莉的笑容哦～"],"rin":["h|{H}，销售额比目标低百分之七，我来帮忙","s|……我只是路过，没有要入镜"],"ploy":["h|{H}，离傍晚练习还有十分钟。……咦，在直播？","h|大家，跟{H}买点东西吧，拜托了"],"fah":["h|{H}太不会卖了，珐来示范！","s|才不是来帮忙的！只是路过！"]},pair:{"mali>kati":"h|卡蒂姐～ 每次有人问起经理，你的脸就会变红呢～","kati>mali":"h|茉莉！你烤的椰香饼焦掉了！","fah>rin":"a|琳，稍微笑一下啦，大家都要睡着了！","rin>fah":"h|珐，你对观众大吼的次数，平均一分钟三次","kati>ploy":"h|珀洛伊姐！请笑一个，大家会很高兴的！","ploy>fah":"h|珐，对来看的人说话要温柔一点","mali>rin":"h|琳姐～ 像茉莉这样说“请跟我买嘛～”看看～","fah>kati":"a|卡蒂，不要一直看镜头后面，经理又不会消失！","rin>mali":"h|茉莉，这次直播你一共拖了四十二次“～”","ploy>kati":"h|卡蒂，直播结束后跟姐姐去跑步"},a:[["邀她一起卖",1],["把镜头让出来",0],["把她赶出画面",-1]],host:{"kati":{"g":"h|{G}来帮我了！销售额暴增！","b":"a|{G}，请出去！这是我的直播！"},"mali":{"g":"h|{G}～ 来茉莉旁边嘛，观众会变成两倍哦～","b":"a|{G}，不可以比茉莉还抢眼～"},"rin":{"g":"s|……{G}，可以让你帮忙。你进来以后，观众增加了三成","b":"a|{G}不在计划里，请出去"},"ploy":{"g":"h|{G}，过来，帮姐姐一下","b":"d|{G}，你先去练习，我等一下就来"},"fah":{"g":"s|{G}……真拿你没办法，帮忙也可以啦。珐可没有拜托你哦！","b":"a|{G}，出去！这是珐的直播！"},"_":{"g":"h|{G}来帮忙了！","b":"a|{G}，请先出去一下"}},meh:"u|（镜头被{G}抢走）……那个，这是我们的直播耶"};
const LIVE_REG=[{"who":"金帽叔叔","st":[{"t":"可以便宜一点吗？叔叔每次都来哦","a":[["夸奖叔叔，附送钥匙圈",1],["便宜五铢",0],["绝对不打折",-1]],"r":{"1":"h|金帽叔叔又来了！今天帽子也亮晶晶的呢，送您钥匙圈","0":"d|就五铢哦，叔叔……（叔叔留言：“五铢也开心”）","-1":"a|不打折，叔叔！（叔叔连传十个😢）"},"sale":1},{"t":"上次拿到了钥匙圈，今天再让我杀一点价……","a":[["提议原价买就唱歌",1],["再送一个钥匙圈",0],["说他小气",-1]],"r":{"1":"h|原价购买的话，我就唱一段，怎么样！","0":"d|再一个是吧，叔叔……您家里应该到处都是钥匙圈了吧","-1":"a|叔叔小气鬼！（叔叔把头像换成哭脸）"}},{"t":"我用原价买了！唱歌给我听！","a":[["真的唱给叔叔听",1],["普通地道谢",0],["假装忘了约定",-1]],"r":{"1":"s|（唱了一段乡村歌，有点走音）……唱完了，叔叔！好丢脸！","0":"h|谢谢叔叔！","-1":"u|是什么歌来着……（叔叔留言：“我记下来了哦”）"},"sale":2},{"t":"我带五个朋友来了！不用打折！","a":[["道谢，金帽叔叔永远都在",1],["问朋友是谁",0],["请他像平常一样杀价",-1]],"r":{"1":"h|金帽叔叔永远都在！大家也谢谢叔叔！","0":"h|您的朋友，也都戴金帽子吗？","-1":"u|咦，请杀价啊叔叔，这样我好不习惯……（困惑的叔叔）"},"sale":5}]},{"who":"假账号123","st":[{"t":"又贵又是垃圾商品 www","a":[["谢谢对方每次都来看",1],["不理会",0],["回嘴",-1]],"r":{"1":"h|假账号123，你每次都来呢，全勤奖，谢谢！","0":"d|……","-1":"a|哪里是垃圾了！先穿穿看再说！"}},{"t":"……好吧，其实也没那么垃圾","a":[["推荐对方试一件",1],["笑着逗他，是不是改变心意了",0],["要求道歉",-1]],"r":{"1":"h|要不要试一件？不喜欢可以退货哦","0":"h|咦～ 心动了吗～？","-1":"a|请先道歉！"}},{"t":"买了……晨跑的时候在穿。是真的不错","a":[["真心道谢",1],["说“就跟你说吧”",0],["取笑他以前说过坏话",-1]],"r":{"1":"s|真的谢谢你。……我好高兴","0":"h|就跟你说吧～","-1":"a|你以前说是垃圾的吧！"},"sale":1},{"t":"我把名字改成“粉丝团123”了","a":[["欢迎加入",1],["说以前的名字比较好",0],["不相信",-1]],"r":{"1":"h|粉丝团123，恭喜你加入我们！","0":"h|假账号123明明比较帅","-1":"d|真的吗……不敢相信"},"sale":1}]},{"who":"拳馆隔壁的阿姨","st":[{"t":"哎，大家有没有看到阿姨的一只拖鞋？","a":[["在镜头前一起找",1],["说没看到",0],["跟阿姨说，这是卖东西的直播",-1]],"r":{"1":"h|（找桌子底下）……没有耶，阿姨！大家也在屏幕那边帮忙找找！","0":"d|没看到，阿姨","-1":"d|阿姨，这是卖商品的直播……（阿姨留言：“那拖鞋呢？”）"}},{"t":"找到拖鞋了！是拳馆的狗放在厕所门口的","a":[["替狗道歉",1],["笑出来",0],["说不是拳馆的狗",-1]],"r":{"1":"s|我替它道歉，阿姨，我买新的给您","0":"h|哈哈哈，它一定是喜欢阿姨的味道","-1":"u|是哪里的狗呢……（拳馆的狗叼着另一只拖鞋从镜头前走过）"}},{"t":"阿姨做了北部咖喱炖肉，谁来拿一下","a":[["道谢，让观众羡慕一下",1],["说等一下去拿",0],["说在减重",-1]],"r":{"1":"h|谢谢阿姨！大家很羡慕吧？隔壁特制的北部咖喱炖肉！","0":"h|我等一下去拿，阿姨","-1":"d|我在减重，阿姨……（阿姨留言：“那给丹师傅吃”）"}},{"t":"我要订衣服，给整条巷子的孙子！","a":[["道谢，阿姨是英雄",1],["问有几个孙子",0],["说卖光了",-1]],"r":{"1":"h|阿姨是拳馆的英雄！","0":"h|您有几个孙子呢……（阿姨留言：“数不清”）","-1":"u|卖光了……咦，不对，还有！"},"sale":4}]},{"who":"普琉妹妹","st":[{"t":"我开始学泰拳了！可是踢腿还碰不到沙袋","a":[["在镜头前教简单的动作",1],["说以后就碰得到",0],["说她腿短",-1]],"r":{"1":"h|看好哦，先抬膝，再踢，像这样！试试看！","0":"h|以后就碰得到了，加油！","-1":"u|啊，腿短……不是啦，我是说还会再长高！"}},{"t":"踢腿碰到沙袋了——！！","a":[["在镜头前一起高兴",1],["说她很厉害",0],["问是不是小沙袋",-1]],"r":{"1":"h|太好了——！！大家给普琉妹妹掌声！","0":"h|好厉害！","-1":"d|是小沙袋吗……（普琉留言：“😭”）"}},{"t":"学校比赛我也赢了！！妈妈说可以买拳馆的衣服","a":[["邀她来拳馆玩",1],["简短祝贺",0],["问对手几岁",-1]],"r":{"1":"h|恭喜！星期六来拳馆吧，我带你看儿童班！","0":"h|恭喜！","-1":"d|对手几岁啊……抱歉，我没有恶意"},"sale":1},{"t":"长大以后，我要当这间拳馆的选手！","a":[["跟她约定",1],["说会等她",0],["说练习又累又痛哦",-1]],"r":{"1":"s|说好了哦（伸出小指）……这间拳馆会等普琉妹妹的","0":"h|我们等你","-1":"d|会很痛哦……不过很值得"},"sale":1}]}];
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
      const it=this.item(),st=merchOf(G).st[it.k]||0,M=merchOf(G),w=gameWeek(G),ch=[];if(!S.practice){if(M.hype&&w<=M.hype.until)ch.push(`🔥 胜利后热卖 观众 ×${M.hype.m}`);if(M.promo&&M.promo.live)ch.push("📣 看了广告来的观众 +30%");}
      el.innerHTML=`<div class="mbox px mfull lvpick"><div class="lvhero"><img class="lvhs" src="${this.src("h")}" alt=""><div class="lvhero-t"><span class="lvlive">● LIVE</span><b>${esc(G.F[S.host].name)}</b><small>${esc(LIVE_HOST[S.host]||"")}</small>${ch.map(x=>`<span class="lvchip">${x}</span>`).join("")}</div></div>
       <div class="lvsec"><b>谁来直播</b><div class="mbpick">${F.map(x=>`<button class="mbf ${x.id===S.host?"on":""}" data-lv="host" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small></button>`).join("")}</div></div>
       <div class="lvsec"><b>服装</b><div class="seg lvseg">${[["casual","👕 便服"],["fight","🥊 比赛服"]].map(([k,n])=>`<button data-lv="look" data-v="${k}" aria-pressed="${k===S.look}">${n}</button>`).join("")}</div></div>
       <div class="lvsec"><b>卖什么 <button class="linkbtn" data-lv="stock">📦 仓库 / 下单制作</button></b>${merchGridHTML(G,S.item,k=>`data-lv="item" data-v="${k}"`)}
        <p class="lvitline">${merchImg(it.k)}<span><b>${it.name}</b> ฿${it.price}<small class="${st?"":"negt"}">${st?`库存 ${st} 件`:"没有库存 · 只能预购"}</small></span></p></div>
       <p class="meta center">${S.practice?"本周已经直播过了 · 这次是练习模式，没有收入，也不会减少库存":"每周可直播1次 · 留言会一条一条来，请及时回答（也可以按1/2/3键）"}${best?` · 战绩 ${best} 件`:""}</p>
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">以后再说</button><button class="btn primary big" data-lv="go">● 开始直播！</button></div></div>`;return;}
    if(S.phase==="stock"){const sel=merchItem(S.msel||S.item).open(G)?(S.msel||S.item):"shirt";el.innerHTML=`<div class="mbox px mfull"><h2>📦 拳馆商品仓库 <small class="meta">现金 ฿${Math.round(G.cash).toLocaleString()}</small></h2>${merchPageHTML(G,sel,k=>`data-lv="msel" data-v="${k}"`,`data-lv="mbuyq" data-v="${sel}"`)}<div class="mfoot roadbtns"><button class="btn primary" data-lv="pick">◂ 回去选商品</button></div></div>`;return;}
    if(S.phase==="play"){const h=G.F[S.host];
      el.innerHTML=`<div class="mplay lv"><div class="lvphone"><img class="lvstand" id="lvst" src="${this.src("h")}" alt=""><img class="lvguest" id="lvg" alt=""><div class="lvsay" id="lvsay"></div>
        <div class="lvtop"><span class="lvlive">● LIVE</span><span>👁 <b id="lvv">0</b></span><span>🛒 <b id="lvs">0</b></span><span id="lvt">40</span></div>
        <div class="lvname">${esc(h.name)} · ${esc(this.item().name)}</div><div class="lvhearts" id="lvh"></div>
        <div class="lvfeed" id="lvfeed"></div></div>
        <div class="lvq" id="lvq"></div></div>`;this.showQ();return;}
    if(S.phase==="result"){const R=S.res;
      /* v1.91.222 (Man): results — host + closing line, number tiles, and a chart of viewers with sales per 5 seconds */
      const oL=this.split(R.out||"h|"),m=S.money||{},T=(ic,l,v,c="")=>`<div class="lvt ${c}"><small>${ic} ${l}</small><b class="num">${v}</b></div>`;
      el.innerHTML=`<div class="mbox px mfull lvres"><div class="lvres-h"><h2>直播结束</h2><div class="mgrade g${R.grade}">${R.grade}</div></div>
       <div class="lvend"><img src="${this.src(oL.m)}" alt=""><p>${esc(oL.t)}</p></div>
       <div class="lvtiles">${T("🛒","销售数量",`${S.sold} 件`)}${S.practice?"":T("💰","销售额",`฿${(m.rev||0).toLocaleString()}`,"gold")}${S.practice?"":T("📈","利润约",`฿${(m.profit||0).toLocaleString()}`,"gold")}${T("👀","最高观众数",S.peak)}${T("✅","好回答",`${S.good}/${S.asked}`)}</div>
       ${this.chart()}${R.best?`<p class="center"><b class="goldt">🏆 新纪录！</b></p>`:""}
       ${S.practice?`<p class="center meta">练习模式 · 没有收入，也不会减少库存</p>`:`<div class="center">${R.rw}</div>`}
       <div class="mfoot roadbtns"><button class="btn" data-lv="again">再播一次（练习）</button><button class="btn primary" data-mb="close">回拳馆</button></div></div>`;}},
  chart(){const S=this.st,V=S.vh||[],D=S.dur||45000;if(V.length<2)return "";const W=320,H=120,P=24,mx=Math.max(10,...V.map(v=>v[1])),sbm=Math.max(1,...(S.sb||[0]).map(x=>x||0)),x=t=>P+(W-P-6)*t/D,y=v=>8+(H-38)*(1-v/mx);
    const line=V.map(([t,v],i)=>`${i?"L":"M"}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join(""),bins=Math.ceil(D/5000);
    const bars=Array.from({length:bins},(_,i)=>{const n=(S.sb||[])[i]||0;if(!n)return "";const h=22*n/sbm;return `<rect x="${(x(i*5000)+2).toFixed(1)}" y="${(H-6-h).toFixed(1)}" width="${(x(5000)-P-4).toFixed(1)}" height="${h.toFixed(1)}" class="lvcb"><title>${n}</title></rect><text x="${(x(i*5000+2500)).toFixed(1)}" y="${(H-8-h).toFixed(1)}" class="lvcn">${n}</text>`;}).join("");
    const mk=(S.mk||[]).map(([t,ic])=>`<text x="${x(t).toFixed(1)}" y="12" class="lvcm">${ic}</text><line x1="${x(t).toFixed(1)}" x2="${x(t).toFixed(1)}" y1="15" y2="${H-6}" class="lvcl"/>`).join("");
    return `<div class="lvchart"><div class="lvchart-h"><span><i class="k1"></i>观众</span><span><i class="k2"></i>每5秒销售额</span></div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="直播期间观众与销售额图表">
      <text x="${P-4}" y="${y(mx)+4}" class="lvca" text-anchor="end">${mx}</text><text x="${P-4}" y="${H-28}" class="lvca" text-anchor="end">0</text>${mk}
      <path d="${line}L${x(V[V.length-1][0]).toFixed(1)},${y(0)}L${x(V[0][0]).toFixed(1)},${y(0)}Z" class="lvcf"/><path d="${line}" class="lvcv"/>${bars}
      <text x="${P}" y="${H}" class="lvca">0秒</text><text x="${W-6}" y="${H}" class="lvca" text-anchor="end">${Math.round(D/1000)} 秒</text></svg></div>`;},
  item(){return LIVE_ITEMS.find(i=>i.k===this.st.item)||LIVE_ITEMS[0];},
  /* v1.91.217 (Man): the host on camera — half-body portrait whose face follows what she says */
  src(m){const S=this.st,id=S.host,look=S.look==="fight"?"fight":"casual";
    const mood=look==="casual"?{h:"normal",s:"flustered",u:"flustered",d:"pout",a:"pout"}[m]||"normal":{h:"happy",s:"happy",u:"surprised",d:"sad",a:"angry"}[m]||"happy";
    try{return castId(id)?stand(id,look,mood):faceSrc(id,"happy");}catch(e){return faceSrc(id,"happy");}},
  split(l){const i=String(l||"").indexOf("|");return i===1?{m:l[0],t:l.slice(2)}:{m:"h",t:String(l||"")};},
  fill(t){const S=this.st;return t.replace(/\{I\}/g,this.item().name).replace(/\{P\}/g,S.pet||"拳馆的狗").replace(/\{H\}/g,G.F[S.host].name);},
  /* a camp-mate walks into frame: her half-body slides in from the right and she says her line */
  cameo(g){const S=this.st,el=document.getElementById("lvg"),pair=LIVE_CAMEO.pair[g+">"+S.host],l=this.split(pair||this.fresh(LIVE_CAMEO.in[g]));
    if(el){const look=S.look==="fight"?"fight":"casual",mood=look==="casual"?{h:"normal",s:"flustered",u:"flustered",d:"pout",a:"pout"}[l.m]:{h:"happy",s:"happy",u:"surprised",d:"sad",a:"angry"}[l.m];el.src=stand(g,look,mood||"normal");el.classList.add("in");}
    const b=document.getElementById("lvsay");if(b){b.innerHTML=`<b>${esc(G.F[g].name)}</b> ${esc(this.fill(l.t))}`;b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop");}},
  voice(){return LIVE_VOICE[this.st.host]||LIVE_VOICE._;},
  /* a line nobody has heard yet this live, if there is one */
  fresh(arr){const S=this.st;if(!arr||!arr.length)return null;const left=arr.filter(x=>!S.said.has(x)),l=(left.length?left:arr)[Math.floor(Math.random()*(left.length||arr.length))];S.said.add(l);return l;},
  pickLine(kind,mood){const v=this.voice(),l=this.fresh(v[kind])||this.fresh(LIVE_VOICE._[kind])||"h|";return mood?mood+"|"+this.split(l).t:l;},
  react(c,sc){if(c.r&&c.r[sc])return c.r[sc];
    if(c.ev&&sc===0)return "u|……（僵住三秒后继续直播）";
    if(c.k==="cameo"){const h=LIVE_CAMEO.host[this.st.host]||LIVE_CAMEO.host._,l=sc>0?h.g:sc<0?h.b:LIVE_CAMEO.meh;return l.replace(/\{G\}/g,G.F[c.guest].name);}const v=this.voice(),k=sc>0?"g":"b";
    if(sc===0)return this.pickLine("meh");
    return this.fresh(((v.r||{})[c.k]||{})[k])||this.fresh(((LIVE_VOICE._.r||{})[c.k]||{})[k])||this.pickLine(sc>0?"idle":"meh",sc>0?"h":"d");},
  /* orders past what is in stock become pre-orders (said once, in the feed) */
  sale(n){const S=this.st;S.sold+=n;S.sb=S.sb||[];const bi=Math.floor((performance.now()-S.t0)/5000);S.sb[bi]=(S.sb[bi]||0)+n;this.pushFeed(`🛒 +${n} 件`,"sale");if(!S.preSaid&&S.sold>S.stock0){S.preSaid=1;this.pushFeed("📝 库存没了！从现在起接受预购","bad");}},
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
    if(!S.duel&&!S.practice&&merchOf(G).angry>0){merchOf(G).angry--;const cp=LIVE_POOL.find(c=>c.k==="complain");if(cp)at(1,{c:cp,ord:[0,1,2].sort((x,y)=>R(1001+x)-R(1001+y)),who:"预购的客人"});}
    regs.forEach((ri,j)=>{const r=LIVE_REG[ri],st=r.st[Math.min(r.st.length-1,G.mini.lvReg[ri]||0)];at(2+j*5,{c:Object.assign({k:"reg",reg:ri},st),ord:[0,1,2].sort((x,y)=>R(990+j*3+x)-R(990+j*3+y)),who:r.who});});
    S.i=0;S.view=Math.round(25+(G.rep||5)*3)*(S.host==="fah"?1.4:1);
    if(!S.duel&&!S.practice){const M=merchOf(G),w=gameWeek(G);if(M.hype&&w<=M.hype.until){S.view=Math.round(S.view*M.hype.m);S.boost=(S.boost||[]).concat(`🔥 胜利后热卖 观众 ×${M.hype.m}`);}if(M.promo&&M.promo.live){M.promo.live=0;S.view=Math.round(S.view*1.3);S.boost=(S.boost||[]).concat("📣 看了广告来的观众 +30%");}}
    S.stock0=S.duel||S.practice?1e9:(merchOf(G).st[S.item]||0);S.peak=S.view;S.sold=0;S.good=0;S.asked=0;S.feed=[];S.cur=null;S.phase="play";S.t0=performance.now();S.dur=S.duel?30000:40000;S.next=S.t0+900;
    this.draw();this.say(this.pickLine("greet"));for(const b of S.boost||[])this.pushFeed(b,"sale");AU.lsfx&&AU.lsfx("live");if(!S.duel){try{AU.setHeat(0);AU.startMusic("live");}catch(e){}}const loop=()=>{if(!this.st||this.st.phase!=="play")return;this.tick();this.raf=requestAnimationFrame(loop);};this.raf=requestAnimationFrame(loop);},
  qTime(){return (this.st.host==="rin"?6000:4500);},
  showQ(){const S=this.st;const q=document.getElementById("lvq");if(!q)return;if(!S.cur){q.innerHTML=`<p class="meta center">等待下一条留言……</p>`;return;}
    const d=S.cur,c=d.c,txt=this.fill(c.t.replace("ITEM",this.item().name).replace("HOST",G.F[S.host].name));
    q.innerHTML=`<div class="lvc${c.ev?" ev":c.k==="cameo"?" cam":c.k==="reg"?" reg":""}"><b>${esc(c.ev?"⚡ 突发状况！":c.k==="cameo"?"🎬 有人闯进画面！":d.who)}</b><span>${esc(txt)}</span><div class="lvbar"><i id="lvbar"></i></div></div>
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
    else if(sc<0){AU.lsfx&&AU.lsfx("bad");if(!(c.troll&&S.host==="ploy"))S.view=Math.max(5,Math.round(S.view*.85));this.pushFeed("💨 有些观众离开了","bad");}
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
      if(left<=0){AU.lsfx&&AU.lsfx("late");S.asked++;S.view=Math.max(5,Math.round(S.view*.93));this.pushFeed("⌛ 时间到","bad");this.say(this.pickLine("meh","u"));S.cur=null;S.next=now+450;this.showQ();}}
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
  reward(grade){const S=this.st,it=this.item(),f=G.F[S.host],out=[];G.campUsed=S.act||"live";G.campNote=`${CAMP_ACTIONS.live.name} · 评级 ${grade}`;
    /* v1.91.220: sold pieces leave the stockroom; anything past it is a pre-order due in two weeks */
    const M=merchOf(G),have=M.st[it.k]||0,fromSt=Math.min(S.sold,have),pre=S.sold-fromSt,rev=S.sold*it.price,cogs=fromSt*MERCH_COST[it.k]+pre*merchUnit(it.k,50);
    M.st[it.k]=have-fromSt;merchNote(G,{[it.k]:S.sold});if(pre>0)M.pre.push({k:it.k,n:pre,due:gameWeek(G)+2});G.cash+=rev;M.wk.rev+=rev;
    S.money={rev,profit:Math.max(0,rev-cogs),pre};if(pre>0)out.push(`<span class="negt">📝 预购 ${pre} 件 · 需在2周内出货</span>`);
    if(M.tut===0&&(pre>0||M.st[it.k]<=15)){M.tut=1;M.tutK=it.k;}
    const rp={S:.4,A:.25,B:.1,C:0}[grade];if(rp){G.rep=Math.round(((G.rep||0)+rp)*100)/100;out.push(`名望 +${rp}`);}
    const du={S:5,A:3,B:2,C:1}[grade];G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
    if(grade==="S"||grade==="A"){add(G,f.id,"bond",2);out.push(`${esc(f.name)}变得更亲近： `);}
    f.morale=Math.min(100,(f.morale||0)+3);out.push("士气 +3");
    G.flags.liveN=(G.flags.liveN||0)+1;if(grade==="S")G.flags.liveS=(G.flags.liveS||0)+1;
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 新卡片 ×${got.length}`);}}
    return `<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;}};
MG_MODES.live={icon:"📱",title:"拳馆直播卖货",note:"及时回答留言 · 可获得销售利润和名望",open:G=>G.week>=8||(G.season||1)>=2,custom:true};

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
const RUN_LINE={S:"丹师傅按下码表，沉默了两秒：“……这该不会是顺风吧”",A:"丹师傅点点头：“今天腿不错，去踢沙袋吧”",B:"“跑得可以，不过中段别掉速”，丹师傅笑着说",C:"“腿别停！冲到终点为止！”丹师傅在跑道边大喊"};
const RUN_MODES={solo:{n:"100米计时",d:"跟自己最佳纪录的影子竞速，独自跑",dist:100},
  duel:{n:"一对一对决",d:"100米单挑 · 挑战拳馆伙伴，或依序挑战县里的5个人",dist:100},
  m400:{n:"400米 4人",d:"绕跑道1圈 · 把量条满满维持到最后，最后120米之前自己控制配速",dist:400}};
const RACE_TEAMS={me:{c:"#e2443c",n:"红",hue:0},tiger:{c:"#e8b62c",n:"黄",hue:46},teach:{c:"#3a8ee0",n:"蓝队",hue:214},obt:{c:"#3aa65a",n:"绿",hue:128}};
/* people of the district who turn up to run: the morning running club, the school, the sub-district office */
const RUN_LOCALS=[["loc_ton","通先生 晨跑会",13,15],["loc_praew","普琉妹妹",11,10],["loc_wang","摩的司机旺叔",9,13],["loc_fai","法怡妹妹 学校选手",14,11]];
/* v1.91.198 each colour keeps its anchor every year (they get quicker), the rest of the team changes year to year */
const SP_SQUADS={teach:[["sp_t1","努伊老师 体育老师"],["sp_t2","颂猜老师"],["sp_t3","恩老师"],["sp_t4","帕云校长"],["sp_t5","比尔老师 新任老师"],["sp_t6","准老师 泰语"],["sp_t7","奥老师 电脑"],["sp_t8","出叔 校工"]],
  obt:[["sp_o1","副村长通先生"],["sp_o2","颂巴上士"],["sp_o3","芳妹妹 公所职员"],["sp_o4","查隆村长"],["sp_o5","颂萨区长"],["sp_o6","阿M 救援队"],["sp_o7","本咪阿姨 卫生义工"],["sp_o8","乔伊叔 垃圾车"]]};
/* v1.91.198 (Man: more people to race) — the district ladder: five runners from the slow to the fast, each with a way of running and something to say.
   fast = flies off the line and fades after 60 m · steady = the same all the way · kick = starts slow and finishes like a train */
const RUN_LADDER=[
 {id:"loc_wang",n:"摩的司机旺叔",sp:8,st:8,style:"fast",react:.1,hue:30,tag:"起跑快，不过后段会没力",pre:"整天骑摩的，腿还是很快哦，小心我的起跑",win:"哈哈哈，起跑最重要！给我记住了",lose:"累死了……叔叔回车站休息去"},
 {id:"loc_praew",n:"普琉妹妹",sp:11,st:10,style:"steady",hue:280,tag:"跑得稳",pre:"不准放水哦。普琉可是跟努伊老师练了一整个学期",win:"赢了选手姐姐！明天要跟全班炫耀！",lose:"明年我会长更高！到时候再来挑战"},
 {id:"loc_ton",n:"通先生 晨跑会",sp:13,st:15,style:"steady",hue:190,tag:"耐力好，不会掉速",pre:"我们晨跑会每天早上五点半绕护城河一圈，起不来的人谢绝参加",win:"呼吸的节奏就是一切，一起来跑吧",lose:"好好好，选手的腿是真的，我认了"},
 {id:"loc_fai",n:"法怡妹妹 学校选手",sp:15,st:13,style:"kick",react:.24,hue:330,tag:"起跑慢，不过后段会加速",pre:"法怡是全县100米代表，后段从来没输过任何人",win:"最后的直线是法怡的",lose:"……可以告诉我丹师傅的号码吗？法怡也想在拳馆练习"},
 {id:"dare_suea",n:"黄金虎的黑虎",sp:16,st:13,style:"fast",react:.11,hue:46,tag:"前段后段都快",suea:true,pre:"能走到我面前，还挺有本事的。不过到此为止",win:"早跟你说了，谁都会输给我",lose:"……不错。我会再来的"}];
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
    if(S.md==="solo"){const g=((G.mini||{}).runGhost||{})[S.id];const L=[runLane(me,{me:true,c:"#e2443c"})];if(g)L.unshift(runLane(me,{name:"纪录的影子",ghost:g,c:"#9fd8ff"}));return L;}
    if(S.md==="duel"&&S.dsub==="town"){const i=Math.min(S.rung||0,RUN_LADDER.length-1),L=RUN_LADDER[i];return [runLane(ladderNpc(i),{c:"#ffd34a",style:L.style,react:(L.react??.17)+.12,eff:.92}),runLane(me,{me:true,c:"#e2443c"})];}
    if(S.md==="duel"){const o=G.F[S.opp]||runLocal(0);return [runLane(o,{c:"#ffd34a"}),runLane(me,{me:true,c:"#e2443c"})];}
    /* 400 m: camp mates first, then whoever from the morning club turns up */
    const O=F.slice().sort((a,b)=>runVmax(b)-runVmax(a)).slice(0,3);let i=0;while(O.length<3){const q=runLocal(i++),a=me.a||{};q.a.speed=Math.min(q.a.speed,(a.speed||10)+.5);q.a.stamina=Math.min(q.a.stamina,(a.stamina||10)+1);O.push(q);} /* the morning club sends runners near our level */
    return [...O.map((f,k)=>runLane(f,{c:["#ffd34a","#5ab0ff","#7be08a"][k]})),runLane(me,{me:true,c:"#e2443c"})];},
  dist(){const S=this.st;return S.race?S.race.dist:S.duel?100:RUN_MODES[S.md].dist;},
  /* stars for the pick screen: how this runner compares with ours over this distance */
  vsTag(f){const me=this.runner();if(!me||!f)return "";const d=this.dist(),a=runPar(me,d),b=runPar(f,d),r=b/a;
    return r<.985?`<em class="rk hard">比你强</em>`:r<1.015?`<em class="rk even">势均力敌</em>`:`<em class="rk easy">比你弱</em>`;},
  ladderHTML(){const S=this.st,got=(G.mini||{}).ladder||0;
    return `<b class="meta">县内赛跑挑战榜 · 已战胜 ${got}/${RUN_LADDER.length}</b><div class="rladder">${RUN_LADDER.map((L,i)=>{const open=i<=got,f=open?ladderNpc(i):null;
      return `<button class="rrung ${i===S.rung?"on":""} ${i<got?"beat":""}" data-rn="rung" data-v="${i}" ${open?"":"disabled"} style="--hc:hsl(${L.hue} 70% 55%)"><i>${i+1}</i><span><b>${open?esc(L.n):"???"}</b><small>${open?esc(L.tag):`先赢 ${esc(RUN_LADDER[i-1].n)} 才行`}</small></span>${open?this.vsTag(f):""}${i<got?`<em class="rk beat">已战胜</em>`:""}</button>`;}).join("")}</div>
      ${RUN_LADDER[S.rung]?`<div class="rsay"><b>${esc(RUN_LADDER[S.rung].n)}:</b> "${esc(RUN_LADDER[S.rung].pre)}"</div>`:""}`;},
  /* relay: whole squads against each other, leg by leg */
  vsTeam(L,M){if(!M||!M.legs)return "";const sum=X=>X.legs.reduce((t,g)=>t+runPar(g.f,100),0),r=sum(L)/sum(M);
    return r<.985?`<em class="rk hard">比你强</em>`:r<1.015?`<em class="rk even">势均力敌</em>`:`<em class="rk easy">比你弱</em>`;},
  statBar(f){const v=runVmax(f),c=runCap(f),sv=Math.max(1,Math.min(5,Math.round((v-7.6)/.38))),sc=Math.max(1,Math.min(5,Math.round((c-11)/2.2)));
    const pip=(n)=>[0,1,2,3,4].map(i=>`<b class="${i<n?"on":""}"></b>`).join("");return `<span class="rstat"><i>速度</i>${pip(sv)}</span><span class="rstat"><i>耐力</i>${pip(sc)}</span>`;},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const F=bagFighters(G),me=this.runner();
    if(S.phase==="pick"){const B=(G.mini&&G.mini.best)||{},M=RUN_MODES[S.md],ext=S.duel||S.race;
      const card=(x,on,act)=>`<button class="mbf rcard ${on?"on":""}" data-rn="${act}" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small>${this.statBar(x)}${act==="opp"?this.vsTag(x):""}</button>`;
      const lanes=me?this.field():[];
      el.innerHTML=`<div class="mbox px rnpick"><h2>🏃 ${ext?esc((S.duel||S.race).label||"赛跑"):"诗里猜拳馆跑道"}</h2>
       ${ext?"":`<div class="sgtabs">${Object.entries(RUN_MODES).map(([k,m])=>`<button class="${k===S.md?"on":""}" data-rn="md" data-v="${k}" >${m.n}</button>`).join("")}</div>
       <p class="meta">${M.d}${S.md==="solo"?` · 100米纪录 ${B.run?`<b class="goldt">${B.run.toFixed(2)} 秒</b>`:"还没有"}`:S.md==="m400"?` · 400米纪录 ${B.run400?`<b class="goldt">${B.run400.toFixed(2)} 秒</b>`:"还没有"}`:""}</p>`}
       ${ext&&(S.duel||S.race).note?`<p class="meta center">${esc((S.duel||S.race).note)}</p>`:""}
       ${S.race&&S.race.fixedMe?"":`<b class="meta">谁来跑</b><div class="mbpick">${F.map(x=>card(x,x.id===S.id,"me")).join("")}</div>`}
       ${!ext&&S.md==="duel"?`<div class="sgtabs sub"><button class="${S.dsub!=="town"?"on":""}" data-rn="dsub" data-v="camp" ${F.length<2?"disabled":""}>拳馆伙伴</button><button class="${S.dsub==="town"?"on":""}" data-rn="dsub" data-v="town">县里的人</button></div>`:""}
       ${!ext&&S.md==="duel"&&S.dsub!=="town"?`<b class="meta">挑战谁</b><div class="mbpick">${F.filter(x=>x.id!==S.id).map(x=>card(x,x.id===S.opp,"opp")).join("")}</div>`:""}
       ${!ext&&S.md==="duel"&&S.dsub==="town"?this.ladderHTML():""}
       ${me&&(ext||S.md!=="duel")&&!(S.md==="duel"&&S.dsub==="town")?`<div class="rfield">${lanes.filter(l=>!l.me).map(l=>`<span style="--tc:${l.c}"><b>${esc(l.ghost?"纪录的影子":l.legs?l.teamName:l.name)}</b>${l.ghost?`<small>${l.ghost.t.toFixed(2)} 秒</small>`:l.legs?this.vsTeam(l,lanes.find(q=>q.me)):this.vsTag(l.f)}</span>`).join("")||`<span><b>独自跑</b><small>还没有纪录的影子</small></span>`}</div>`:""}
       <p class="meta center">${ext?"":S.practice?"本周已经玩过了 · 这次是练习模式，没有奖励":"每周一次奖励：速度/耐力 · 士气 · 星屑"}</p>
       <div class="mfoot roadbtns">${ext&&!(S.race&&S.race.canBack)?"":`<button class="btn" data-mb="close">下次吧</button>`}<button class="btn primary" data-rn="go" ${me?"":"disabled"}>前往起跑线 ▸</button></div></div>`;return;}
    if(S.phase==="set"||S.phase==="race"){const L=this.meLane(),cur=L?this.legF(L):me;
      el.innerHTML=`<div class="mplay rn"><div class="mhud"><b>${esc((cur||me||{}).name||"")}</b><span id="rnmsg">${S.phase==="set"&&!S.armed?"按下前往起跑线":""}</span><span><b id="rnt">0.00</b> 秒</span><button class="xbtn" data-mb="close" aria-label="离开">✕</button></div>
       <canvas id="rncv" width="360" height="${S.lanes.length>2?300:236}"></canvas>
       <div class="rncom" id="rncom"><img src="a/npc_caster.webp" alt=""><span id="rncomt">${S.com||"播报席也准备好了！"}</span></div>
       <div class="mbtns ${S.relay&&!(S.phase==="set"&&!S.armed)?"two":"one"}">${S.phase==="set"&&!S.armed?`${S.lockT&&S.fs&&performance.now()<S.lockT?`<button class="mbtn ready foul" id="rnready" disabled><img src="${faceSrc((cur||me).id,"flustered")}" alt=""><b>抢跑！</b><small>${S.fs>=2?"这次取消资格":"重来 · 等绿灯亮了再按"}</small></button>`:`<button class="mbtn ready" id="rnready"><img src="${faceSrc((cur||me).id,"happy")}" alt=""><b>各就各位</b><small>准备好就点一下</small></button>`}`:S.relay?`<button class="mbtn L run" id="rnL"><b>跑！</b><small>把量条填满 · Space</small><i class="rng"><em id="rnG"></em></i></button><button class="mbtn pass" id="rnP"><b>交棒！</b><small>圆圈重叠时 · Enter</small></button>`:`<button class="mbtn L run" id="rnL"><b>跑！</b><small>把量条填满 · Space</small><i class="rng"><em id="rnG"></em></i></button>`}</div></div>`;
      const rb=document.getElementById("rnready");if(rb)rb.addEventListener("pointerdown",e=>{e.preventDefault();this.arm();});
      const bl=document.getElementById("rnL");if(bl)bl.addEventListener("pointerdown",e=>{e.preventDefault();this.tap("L");});
      const bp=document.getElementById("rnP");if(bp)bp.addEventListener("pointerdown",e=>{e.preventDefault();this.pass();});
      const cv=document.getElementById("rncv");if(cv&&S.relay)cv.addEventListener("pointerdown",e=>{e.preventDefault();this.pass();});
      this.paint();return;}
    if(S.phase==="result"){const R=S.res,ext=S.duel||S.race;
      el.innerHTML=`<div class="mbox px rnres"><h2>${R.dq?"抢跑！":R.place===1?(S.lanes.length>1?"第一名冲线！":"冲线！"):`冲线名次： ${R.place}`}</h2>${R.grade?`<div class="mgrade g${R.grade}">${R.grade}</div>`:""}
       <div class="rtable">${R.order.map((l,i)=>`<div class="${l.me?"me":""}" style="--tc:${l.c}"><b>${i+1}</b><span>${esc(l.team?RACE_TEAMS[l.team].n+" · ":"")}${esc(l.ghost?"纪录的影子":l.legs?(l.teamName||l.name):l.name)}</span><em>${l.me&&R.dq?"抢跑":l.t.toFixed(2)+" 秒"}</em></div>`).join("")}</div>
       ${R.best?`<p class="center"><b class="newrec">新纪录！</b>${R.prev?` 原纪录 ${R.prev.toFixed(2)} 秒`:""}</p>`:""}
       ${R.say?`<div class="rsay"><b>${esc(R.say.n)}:</b> "${esc(R.say.t)}"</div>`:""}
       ${R.ladUp?`<p class="center"><b class="newrec">${(G.mini.ladder||0)>=RUN_LADDER.length?"县里挑战榜，5人全部战胜！":`解锁下一位挑战对手： ${esc(RUN_LADDER[G.mini.ladder].n)}`}</b> · ✦ +2</p>`:""}
       ${R.why&&R.why.length?`<div class="rwhy"><b>${R.place>1?"输的原因":"还能跑得更快"}</b>${R.why.map(x=>`<p>${esc(x[1])}<small>${esc(x[2])}</small></p>`).join("")}</div>`:R.p4&&!R.dq&&R.empty!=null?`<p class="center">体力耗尽于 <b class="redt">${Math.round(R.empty)} 米处</b></p>`:""}
       <p class="center meta">起跑 ${R.react.toFixed(2)} 秒${R.passes?` · 交棒 ${R.passes}`:""}${R.fs?` · 抢跑 ${R.fs} 次`:""}${R.par?` · 目标时间： ${esc(me?me.name:"")} ${R.par.toFixed(2)} 秒`:""}</p>
       ${ext?(R.rw?`<p class="center">${R.rw}</p>`:""):S.practice?`<p class="center meta">练习模式 · 没有奖励</p>`:`<p class="center">${R.rw}</p>`}
       <div class="mfoot roadbtns">${ext?`<button class="btn primary" data-rn="next">下一步 ▸</button>`:`<button class="btn" data-rn="again">再跑一次（练习）</button><button class="btn primary" data-mb="close">回拳馆</button>`}</div></div>`;}},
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
  arm(){const S=this.st;if(!S||S.phase!=="set"||S.armed)return;S.armed=true;S.lights=0;S.green=0;S.com="选手已就位！";AU.sfx&&AU.sfx("ui");this.draw();
    const m=document.getElementById("rnmsg");if(m)m.textContent="各就各位……";
    const on=i=>{if(!this.st||this.st.phase!=="set"||!S.armed)return;S.lights=i;S.lightT=performance.now();if(i===1)this.say("各就各位……预备……");AU.tone&&AU.init&&AU.init()&&AU.tone(AU.ctx.currentTime+.01,{f:440,type:"square",dur:.12,peak:.14});
      if(i<3)this.to=setTimeout(()=>on(i+1),520);
      else this.to=setTimeout(()=>{if(!this.st||this.st.phase!=="set"||!S.armed)return;S.phase="race";S.gun=performance.now();S.green=S.gun;S.started=true;RMK.punch(this,1.3,"#7dff8f");
        const m3=document.getElementById("rnmsg");if(m3)m3.textContent="起跑！";this.musStart();AU.init&&AU.init()&&AU.tone(AU.ctx.currentTime+.01,{f:880,type:"square",dur:.35,peak:.18});AU.sfx&&AU.sfx("bell");try{navigator.vibrate&&navigator.vibrate(40)}catch(_){} },380+Math.random()*700);};
    this.to=setTimeout(()=>on(1),340);},
  tap(k){const S=this.st;if(!S)return;const b=document.getElementById("rnL");if(b){b.classList.remove("hit");void b.offsetWidth;b.classList.add("hit");}
    /* v1.91.261 (Man: a foul threw you straight out, confusing) — a tap right after arming is ignored, a foul pauses with a clear message
       and re-arms by itself after a second, and only the second foul of the race ends it (after the message has been read) */
    if(S.phase==="set"){const nowT=performance.now();if(S.lockT&&nowT<S.lockT)return;if(!S.armed){this.arm();S.lockT=nowT+450;return;}
      S.fs++;clearTimeout(this.to);AU.sfx&&AU.sfx("ui");try{navigator.vibrate&&navigator.vibrate([60,60,60])}catch(_){}
      S.armed=false;S.lights=0;S.lockT=nowT+1400;
      if(S.fs>=2){S.com="第2次抢跑 · 这次取消资格";this.draw();const m2=document.getElementById("rnmsg");if(m2)m2.textContent="第2次抢跑 · 取消资格";setTimeout(()=>{if(this.st===S&&S.phase==="set")this.finish(true);},1400);return;}
      S.com="抢跑！绿灯亮之前就冲出去了 · 等绿灯亮了再按";this.draw();const mm=document.getElementById("rnmsg");if(mm)mm.textContent="抢跑！重来 · 再一次就取消资格";
      setTimeout(()=>{if(this.st===S&&S.phase==="set"&&!S.armed&&S.fs<2){this.arm();}},1400);return;}
    const L=this.meLane();if(S.phase!=="race"||!L||L.done)return;const now=performance.now();
    if(!S.react){S.react=(now-S.gun)/1000;S.rate=RUN_FULL*.7;} /* the first tap is the push off the blocks */
    const dt=S.lastT?(now-S.lastT)/1000:.25;S.lastT=now;S.rate=Math.min(12,S.rate*.6+(1/Math.max(.07,dt))*.4);
    if(S.lastTap&&now-S.lastTap>550)S.chain=0;S.lastTap=now;S.chain=(S.chain||0)+1;S.maxChain=Math.max(S.maxChain||0,S.chain);S.chainT=now;
    const pz0=this.pace(S,L);if(pz0&&pz0!=="kick"){const ph=this.beatPh(now),off=Math.min(ph,1-ph)*60/152;S.hit={t:now,good:off<.09};}if(S.chain%25===0&&(!pz0||pz0==="kick")){S.mile={n:S.chain,t:now};S.shk=now;try{navigator.vibrate&&navigator.vibrate(25)}catch(_){}AU.init&&AU.init()&&AU.tone(AU.ctx.currentTime+.01,{f:1320,type:"square",dur:.12,peak:.1});}
    S.dust=(S.dust||[]).concat([{t:now}]).slice(-6);},
  /* relay: tap the track when the incoming runner is in the box — late in the box is a flying start, early drops the baton */
  pass(){const S=this.st;if(!S||S.phase!=="race"||!S.relay)return;const L=this.meLane();if(!L||L.done||L.leg>=L.legs.length-1||L.wait>0)return;
    const z=L.legX;if(z<78){this.passMsg("还没到交棒区！",false);return;}
    const q=z>=92?"perfect":z>=86?"good":"early";this.handover(L,q);},
  passMsg(t,good){const S=this.st;S.passMsg={t,good,at:performance.now()};this.say(t);},
  handover(L,q){const S=this.st,nx=L.legs[L.leg+1],carry=L.legX-100;L.leg++;L.legX=Math.max(0,carry);L.vmax=nx.vmax;L.cap=nx.cap;L.sta=1;
    L.v=L.v*({perfect:.92,good:.72,early:.4,late:.15,ai:.8}[q]);if(q==="early")L.wait=.45;if(q==="late")L.wait=.5;
    if(L.me){S.passes.push(q);this.passMsg({perfect:"完美交棒！",good:"交棒成功！",early:"太早了！差点掉棒",late:"忘记接棒！重新起跑"}[q],q==="perfect"||q==="good");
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
    if(S.react&&!F.go)once("go",()=>S.react<.2?`起跑了！ ${me} 起跑快得像子弹！`:S.react>.4?`起跑了！ ${me} 起跑慢了一拍！`:`起跑了！所有人同时冲了出去！`);
    if(!S.react&&el>.6&&!F.slow)once("slow",()=>`绿灯了！ ${me} 还没有动！`);
    const mk=lead?lead.x:L.x,q=D/4;
    if(!others.length){if(L.x>=D/2)once("q2",()=>L.ghost?"过半了，紧紧跟着纪录的影子！":`过半了， ${me} 完全没有掉速！`);}
    else{if(mk>=q)once("q1",()=>Math.abs(gap)<1.5?`${D/4} 米！肩并肩啊各位观众！`:`${D/4} 米， ${nm(lead)} 领先！`);
      if(mk>=D/2)once("q2",()=>Math.abs(gap)<1.5?`过半了！胜负还看不出来！`:gap>8?`过半了， ${me} 已经远远甩开了！`:gap>0?`过半了， ${me} 领先！`:`过半了， ${nm(lead)} 领先， ${me} 追上来了！`);
      if(mk>=D*.75)once("q3",()=>Math.abs(gap)<2?`最后直线！大家并排了！`:gap<0?`最后直线， ${me} 得加速了！`:`最后直线， ${me} 还在领先！`);
      if(mk>=D-10&&Math.abs(gap)<1.2)once("photo",()=>`难分难解！说不定要看终点照片！`);}
    if(D>=400&&!S.relay&&!L.done){if((S.hotT||0)>1.2&&L.x<D-150&&(F.hotN||0)<2&&(!F.hotAt||now-F.hotAt>6000)){F.hotN=(F.hotN||0)+1;F.hotAt=now;this.say(`${me} 用力过度了，小心在最后一个弯前耗尽体力！`);}
      if(L.x>=D-120)once("kick",()=>`最后120米！毫无保留全部使出来， ${me}!`);}
    if(D>=400&&L.sta<.15&&!L.done)once("empty",()=>`${me} 体力耗尽了！腿开始变重！`);
    if(S.relay&&L.legX>=78&&L.leg<L.legs.length-1&&!F["z"+L.leg]){F["z"+L.leg]=1;this.say(`进入交棒区！点跑道把棒子交给 ${L.legs[L.leg+1].f.name}!`);}
    if(S.lastT&&now-S.lastT>700&&!L.done&&(!S.fadeT||now-S.fadeT>2500)&&el>1){S.fadeT=now;this.say(`${me} 慢下来了！再撑一下！`);}},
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
       const bt=b.querySelector("b"),sm=b.querySelector("small");if(bt)bt.textContent=pz==="ok"?"保持节奏":pz==="hot"?"放慢！":pz==="kick"?"加速！！":"跑！";
       if(sm)sm.textContent=pz?"圆圈缩到跑者身上时按下 · Space":"把量条填满 · Space";if(!pz||pz==="kick")b.style.removeProperty("--bp");}}}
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
    if(D>=400&&!S.relay){const kx=px(D-120);if(kx>-30&&kx<W+10){x.fillStyle="#ffd34a";x.fillRect(kx-1,top,3,H-top);x.font='900 13px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.textAlign="left";x.lineWidth=4;x.strokeStyle="#140a1e";x.strokeText("加速！120米",kx+5,top+26);x.fillStyle="#ffd34a";x.fillText("加速！120米",kx+5,top+26);}}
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
      const h=S.hit,ha=h?(now-h.t)/450:2;if(ha<1){x.font='900 16px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.textAlign="center";x.lineWidth=4;x.strokeStyle="#140a1e";const tx=h.good?"很好！":"…";
        x.globalAlpha=1-ha;x.strokeText(tx,cx,cy-r0-8-ha*14);x.fillStyle=h.good?"#7dff8f":"#ffffff";x.fillText(tx,cx,cy-r0-8-ha*14);x.globalAlpha=1;}
      x.restore();}}
    {const bp=document.getElementById("rnP"),zone=S.relay&&me&&!me.done&&me.leg<me.legs.length-1&&me.legX>=72&&me.wait<=0;
     if(bp){bp.classList.toggle("live",!!zone);bp.classList.toggle("now",!!zone&&me.legX>=92);}
     if(zone){const fy=ly(n-1),cx=px((me.leg+1)*100),cy=fy-sh*.45,r0=22,k=Math.max(0,(95-me.legX)/23),r=r0+k*70,ok=me.legX>=92,mid=me.legX>=86;
      const zx=px(me.leg*100+78),zx2=px(me.leg*100+100);x.save();x.fillStyle="rgba(255,211,74,.22)";x.fillRect(zx,top,zx2-zx,H-top);
      x.lineWidth=4;x.strokeStyle="#140a1e";x.beginPath();x.arc(cx,cy,r0,0,7);x.stroke();x.lineWidth=3;x.strokeStyle="#ffffff";x.beginPath();x.arc(cx,cy,r0,0,7);x.stroke();
      x.lineWidth=6;x.strokeStyle=ok?"#5dff7a":mid?"#ffd34a":"#ff8a3a";x.globalAlpha=.9;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();x.globalAlpha=1;
      x.font='900 18px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.textAlign="center";x.lineWidth=5;x.strokeStyle="#140a1e";const tx=ok?"点！":"接力棒……";
      x.strokeText(tx,cx,cy-r0-12);x.fillStyle=ok?"#5dff7a":"#ffd34a";x.fillText(tx,cx,cy-r0-12);x.restore();}}
    if(S.passMsg&&now-S.passMsg.at<900){const e=(now-S.passMsg.at)/900;x.save();x.globalAlpha=1-e;x.textAlign="center";x.font='900 24px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=6;x.strokeStyle="#140a1e";x.strokeText(S.passMsg.t,W/2,sky-10-e*14);x.fillStyle=S.passMsg.good?"#7dff8f":"#ff8a6a";x.fillText(S.passMsg.t,W/2,sky-10-e*14);x.restore();}
    /* start lights */
    if(S.phase==="set"&&S.armed||S.phase==="race"&&now-S.gun<900){const g=S.phase==="race",cx=W/2,cy=H*.24;x.save();x.fillStyle="#141018";x.fillRect(cx-74,cy-24,148,48);x.strokeStyle="#000";x.lineWidth=3;x.strokeRect(cx-74,cy-24,148,48);
      for(let i=0;i<3;i++){const lit=g||S.lights>i,col=g?"#3dff6a":"#ff2a2a";const lx=cx-46+i*46;x.fillStyle=lit?col:"#3a2a30";x.beginPath();x.arc(lx,cy,16,0,7);x.fill();if(lit){x.globalAlpha=.35;x.beginPath();x.arc(lx,cy,24,0,7);x.fill();x.globalAlpha=1;}}
      if(!g&&S.lights>0){const e=(now-S.lightT)/300,sc=1+.6*Math.max(0,1-e);x.font=`900 ${Math.round(54*sc)}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;x.textAlign="center";x.textBaseline="middle";x.lineWidth=8;x.strokeStyle="#000";x.strokeText(String(4-S.lights),cx,cy+66);x.fillStyle="#fff";x.fillText(String(4-S.lights),cx,cy+66);}
      if(g){const e=(now-S.gun)/900,sc=1.8-.8*Math.min(1,e*3);x.globalAlpha=Math.max(0,1-Math.max(0,e-.6)/.4);x.font=`900 ${Math.round(64*sc)}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;x.textAlign="center";x.textBaseline="middle";x.lineWidth=10;x.strokeStyle="#0a3a14";x.strokeText("起跑！",cx,cy+70);x.fillStyle="#7dff8f";x.fillText("起跑！",cx,cy+70);
        for(let i=0;i<14;i++){const a=i/14*6.283,r=40+e*160;x.fillStyle="#ffe066";x.fillRect(cx+Math.cos(a)*r-3,cy+70+Math.sin(a)*r*.6-3,6,6);}}
      x.restore();}
    /* tap chain counter */
    const pz=this.pace(S,me);
    if(pz&&pz!=="kick"){const col=pz==="ok"?"#7dff8f":pz==="hot"?"#ff9a2a":"#ffffff",big=pz==="ok"?(S.bandT||0).toFixed(1)+" 秒":pz==="hot"?"放慢！":"再加速一点",sub=pz==="ok"?"维持节奏！":pz==="hot"?"体力快没了":"还不是绿色区";
      x.save();x.translate(W-12,72);x.rotate(-.06);x.textAlign="right";x.textBaseline="alphabetic";x.font='italic 900 34px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=7;x.strokeStyle="#140a1e";x.strokeText(big,0,0);x.fillStyle=col;x.fillText(big,0,0);
      x.font='900 14px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=4;x.strokeText(sub,0,18);x.fillStyle="#fff";x.fillText(sub,0,18);x.restore();}
    else if(S.phase==="race"&&S.chain>=3){const age=now-S.chainT,alive=age<550||(me&&me.done),fade=alive?1:Math.max(0,1-(age-550)/500);
      if(fade>0){const k=S.chain,bump=RM?1:1+.35*Math.max(0,1-age/120),col=k>=75?"#ff4a4a":k>=50?"#ff9a2a":k>=25?"#ffd34a":"#ffffff",jx=!RM&&k>=50&&alive?(Math.random()-.5)*2:0;
        x.save();x.globalAlpha=fade;x.translate(W-12+jx,72);x.rotate(-.08);x.scale(bump,bump);x.textAlign="right";x.textBaseline="alphabetic";
        x.font='italic 900 40px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=7;x.strokeStyle="#140a1e";x.strokeText(String(k),0,0);x.fillStyle=col;x.fillText(String(k),0,0);
        x.font='900 14px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=4;x.strokeText("连击！",0,18);x.fillStyle="#fff";x.fillText("连击！",0,18);x.restore();}}
    if(S.mile&&now-S.mile.t<900){const e=(now-S.mile.t)/900,cx=W/2,cy=sky*.62;x.save();x.globalAlpha=1-e;x.textAlign="center";x.textBaseline="middle";
      x.font=`900 ${Math.round(30*(1+.4*Math.max(0,1-e*4)))}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;x.lineWidth=7;x.strokeStyle="#3a1400";const tx=S.mile.n>=75?"燃烧起来了！":S.mile.n>=50?"腿停不下来！":"引擎全开！";x.strokeText(tx,cx,cy-e*16);x.fillStyle="#ffd34a";x.fillText(tx,cx,cy-e*16);
      if(!RM)for(let i=0;i<12;i++){const a=i/12*6.283,r=20+e*120;x.fillStyle=i%2?"#ffd34a":"#ff7a3a";x.fillRect(cx+Math.cos(a)*r-3,cy+Math.sin(a)*r*.55-3,6,6);}x.restore();}
    if(S.phase==="race"&&me&&!me.done&&lead>=D-25&&!RM){const p=.5+.5*Math.sin(now/((S.mBeat||.39)*1000)*Math.PI*2);const g2=x.createLinearGradient(0,0,26,0);g2.addColorStop(0,`rgba(255,60,60,${.25+.2*p})`);g2.addColorStop(1,"rgba(255,60,60,0)");x.fillStyle=g2;x.fillRect(0,0,26,H);x.save();x.translate(W,0);x.scale(-1,1);x.fillStyle=g2;x.fillRect(0,0,26,H);x.restore();}
    x.restore();RMK.over(S,x,W,H,now,0);x.save();
    /* top strip: everyone's position on a mini track, then our tank (400 m and relay) with the cruise band */
    x.fillStyle="rgba(10,6,20,.72)";x.fillRect(0,0,W,me&&(D>=400||S.relay)?36:20);x.fillStyle="#3a3158";x.fillRect(8,8,W-16,4);
    if(S.relay)for(let k=1;k<4;k++){x.fillStyle="#ffd34a";x.fillRect(8+(W-16)*k/4-1,6,2,8);}
    for(const L of S.lanes){const X=8+(W-16)*Math.min(1,L.x/D);x.fillStyle=L.c;x.globalAlpha=L.ghost?.55:1;x.fillRect(X-3,L.me?4:6,6,L.me?12:8);x.globalAlpha=1;if(L.me){x.strokeStyle="#fff";x.lineWidth=1;x.strokeRect(X-3.5,3.5,7,13);}}
    if(me&&(D>=400||S.relay)){const bw=120,bx=8,by=22,q=me.v/Math.max(1,me.vmax);x.fillStyle="#fff";x.font="bold 9px sans-serif";x.textAlign="left";x.fillText("体力",bx,by+8);
      x.fillStyle="#241c38";x.fillRect(bx+22,by,bw,9);x.fillStyle=me.sta>.45?"#5be06a":me.sta>.18?"#ffd34a":"#ff5a4a";x.fillRect(bx+22,by,bw*me.sta,9);x.strokeStyle="#000";x.strokeRect(bx+22.5,by+.5,bw,9);
      if(D>=400){const ex=bx+bw+32;x.fillStyle="#fff";x.fillText("步伐",ex,by+8);const mx=ex+30,mw=W-mx-10;x.fillStyle="#241c38";x.fillRect(mx,by,mw,9);{const cq=me.x<D-120?runCruise(me,D):1,b0=Math.max(.72,cq-.05);x.fillStyle="rgba(91,224,106,.6)";x.fillRect(mx+mw*b0,by,mw*(cq-b0),9);}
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
    const passTxt=S.passes&&S.passes.length?S.passes.map(q=>({perfect:"完美",good:"不错",early:"太早",late:"太晚"}[q])).join(" · "):"";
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
    if(slow>.12)L.push([slow,`点得太慢，量条只填到 ${pct}%`,"到终点前保持量条全满，不需要更多连点"]);
    if(late>.08)L.push([late,`起跑慢了 ${S.react.toFixed(2)} 秒`,"绿灯一亮就马上点"]);
    const st=win?gap-slow-late:0,far=D>=400;
    if(win&&(st>.05||!L.length))L.push([Math.max(st,.01),far?`${f.name}耐力不如 ${win.name}`:`${f.name}跑得比较慢，对手是 ${win.name}`,(f.fatigue||0)>=50?`${f.name}疲劳了，先休息再来比赛`:far?`进行训练菜单“${PRESETS.cond.name}”提升耐力`:`进行训练菜单“${PRESETS.cond.name}”提升速度`]);
    return L.sort((a,b)=>b[0]-a[0]).slice(0,2);},
  reward(grade,win){const S=this.st,f=this.runner(),out=[];G.campUsed=S.act||"run";G.campNote=`${CAMP_ACTIONS.run.name} · 评级 ${grade}`;
    const g={S:.16,A:.12,B:.08,C:.04}[grade],cap=Math.min(stCap(f),(f.potential||14)+1.5),key=S.md==="m400"?["stamina","speed"]:["speed","stamina"];
    const up=k=>{const b=f.a[k];f.a[k]=Math.min(cap,Math.round((f.a[k]+g)*100)/100);return f.a[k]>b;};
    if(up(key[0])|up(key[1]))out.push(`速度/耐力 +${g}`);else out.push("速度/耐力已达上限");
    const mo=win?6:3;f.morale=Math.min(100,(f.morale||0)+mo);out.push(`士气 +${mo}`);f.fatigue=Math.min(100,(f.fatigue||0)+(S.md==="m400"?7:5));out.push(`疲劳 +${S.md==="m400"?7:5}`);
    const o=S.md==="duel"&&S.dsub!=="town"&&G.F[S.opp];if(o){o.fatigue=Math.min(100,(o.fatigue||0)+3);const R=S.res;if(Math.abs(R.t-R.ot)<.3){add(G,o.id,"bond",1);add(G,f.id,"bond",1);out.push("比分太接近，两个人都笑了出来");}
      if(win&&runPar(o,100)<runPar(f,100)){G.dust=(G.dust||0)+2;out.push("战胜了更强的对手！✦ +2");}}
    const du={S:5,A:3,B:2,C:1}[grade];G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);out.push(esc(RUN_LINE[grade]));
    G.flags.runN=(G.flags.runN||0)+1;if(grade==="S")G.flags.runS=(G.flags.runS||0)+1;
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 新卡片 ×${got.length}`);}}
    return `<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;}};
MG_MODES.run={icon:"🏃",title:"拳馆跑道",note:"100米计时 · 一对一对决 · 400米4人 · 可获得速度/耐力和星屑",open:G=>(G.week>=6||(G.season||1)>=2)&&bagFighters(G).length>=1,custom:true};
MG_ACT.run="run";
/* v1.90: district sports day — once a year from week 24: 100 m sprint, tug of war and a 3-leg relay against the other colours; points per event */
const SPORTS_WK=24;
const SP_TEAMS=[{k:"me",n:"红队 · 诗里猜拳馆",c:"#d9473b"},{k:"tiger",n:"黄队 · 黄金虎拳馆",c:"#e2b23a"},{k:"teach",n:"蓝队 · 县教师队",c:"#3a86d9"},{k:"obt",n:"绿队 · 公所队",c:"#3aa65a"}];
const SP_EV=[{k:"run",n:"100米赛跑",ic:"🏃",d:"选1位跑者，与另外3队代表在4条跑道竞速"},{k:"run400",n:"400米赛跑",ic:"🏃",d:"绕1圈4条跑道 · 把量条满满维持到最后，最后120米之前自己控制配速"},{k:"tug",n:"拔河",ic:"🪢",d:"全馆一起拉 · 连点来拉，指针到绿色区时喊“嘿咻！”"},{k:"relay",n:"4×100米接力",ic:"🏅",d:"全馆最快的4人各跑100米 · 把量条填满，在交棒区抓准时机点跑道"}];
function sportsDue(G){return !G.ended&&G.week>=SPORTS_WK&&G.week<=SPORTS_WK+4&&!(G.sports||{})[G.season||1]&&roster(G).length>=1;}
function sportsDayYear(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */if(!sportsDue(G)){done();return;}SPORTS.open(done);}
/* v1.91.195 the four colours each send real runners: Golden Tiger's fighters (the fastest of them), the district school's teachers, the sub-district office;
   the teachers and the office get a little quicker every year, Golden Tiger is as quick as its fighters are */
function spSquad(k){const y=G.season||1,T=RACE_TEAMS[k];
  if(k==="me"){const R=roster(G).filter(f=>!f.injury).sort((a,b)=>runVmax(b)-runVmax(a));let i=0;while(R.length<4)R.push(runNpc("sp_stu"+i,["东克拉 拳馆学员","考潘妹妹 拳馆学员","明明 拳馆学员","小波 拳馆学员"][i++],10,10,0));return R;}
  if(k==="tiger"){const R=SPORTS.rivals().slice(0,4);if(G.dare&&G.dare.done)R.unshift(runDareRival(false));R.splice(4);let i=0;while(R.length<4)R.push(runNpc("sp_y"+i,["小虎 黄金虎","幼虎 黄金虎","吼虎 黄金虎","黄虎 黄金虎"][i++],Math.min(17,12.5+y*.7),Math.min(17,12.5+y*.6),T.hue));return R;} /* v1.91.491: town runners top out below a trained boxer (17 vs 20) */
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
    const intro=`黄队跑道 ${sq.tiger[0].name} · 蓝队 ${sq.teach[0].name} · 绿队 ${sq.obt[0].name} · 各队的种子选手都准备好了！`;
    if(E.k==="relay"){const mk=k=>{const L=lane(k,sq[k][0],k==="me");L.legs=sq[k].slice(0,4).map(f=>({f}));L.teamName=RACE_TEAMS[k].n;return L;};
      return {label:"运动会 · 4×100米接力",note:`第1–4棒： ${sq.me.slice(0,4).map(f=>f.name).join(" → ")} · 点击填满量条，进入黄色区时点跑道交棒（Enter也可以）· 在交棒区后段点 = 交棒更顺`,
        dist:400,fixedMe:true,intro,me:sq.me[0],lanes:()=>[...keys.map(mk),mk("me")],cb,next:back};}
    const d=E.k==="run400"?400:100,pickF=k=>k==="tiger"?sq.tiger[d===400?1:0]||sq.tiger[0]:sq[k].guest?(d===400?sq[k][0]:sq[k].guest):sq[k][d===400?1:0];
    return {label:`运动会 · 赛跑 ${d} 米`,note:`4队4跑道 · 第1名3分、第2名2分、第3名1分 · 对手： ${keys.map(k=>`${RACE_TEAMS[k].n} ${pickF(k).name}`).join(" · ")}`,dist:d,intro:(()=>{const gk=["teach","obt"].find(k=>sq[k].guest&&pickF(k)===sq[k].guest);return gk?`有特别来宾！ ${sq[gk].guest.name} 代表出赛，队伍是 ${RACE_TEAMS[gk].n}${gk==="obt"?"公所队":"教师队"}！是谁请来的啊！`:`黄队跑道 ${pickF("tiger").name} · 蓝队 ${pickF("teach").name} · 绿队 ${pickF("obt").name} · 准备好了！`;})(),
      lanes:me=>[...keys.map(k=>lane(k,pickF(k),false)),lane("me",me,true)],cb,next:back};},
  startEv(){const S=this.st,E=SP_EV[S.ev];
    if(E.k==="tug"){S.ph="tug";TUG.start(res=>{if(!this.st)return;this.rank(res.win);S.res=res;S.ph="res";this.draw();});return;}
    const R=this.race(E);RUN.pick(R.fixedMe?{race:R,id:R.me.id}:{race:R});},
  table(){const S=this.st;return `<div class="sp-tab">${SP_TEAMS.slice().sort((a,b)=>S.pts[b.k]-S.pts[a.k]).map(T=>`<div class="sp-row${T.k==="me"?" me":""}" style="--tc:${T.c}"><i></i><span>${esc(T.n)}</span><b>${S.pts[T.k]}</b></div>`).join("")}</div>`;},
  finish(){const S=this.st,order=SP_TEAMS.map(t=>t.k).sort((a,b)=>S.pts[b]-S.pts[a]||(a==="me"?-1:b==="me"?1:0)),place=order.indexOf("me")+1,y=G.season||1;
    const mo=place===1?6:place===2?4:2,du=place===1?6:place===2?4:2,out=[];
    for(const f of roster(G))f.morale=Math.min(100,(f.morale||0)+mo);out.push(`全员士气 +${mo}`);G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
    if(place===1){G.rep=(G.rep||0)+1;out.push("名望 +1");G.flags.sportsWin=(G.flags.sportsWin||0)+1;}
    G.sports=G.sports||{};G.sports[y]={place,pts:{...S.pts}};
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 新卡片 ×${got.length}`);}}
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
    if(S.ph==="intro"){el.innerHTML=`<div class="mbox px sp"><h2>🎌 县运动会 第${G.season||1}年 </h2>
       <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span>县里又邀请我们拳馆参加运动会了，今年我们是红队，黄金虎拳馆是黄队，学校老师是蓝队，公所是绿队……不准输给黄金虎哦！</span></div>
       ${(()=>{const g=spGuest();return g?`<div class="rsay"><b>场边传闻：</b>今年 ${g.team==="obt"?"公所队":"教师队"} 请来了真正的泰拳选手当特别来宾…… ${esc(g.f.name)}!</div>`:"";})()}
       ${this.table()}<p class="meta">${SP_EV.length} 项目： ${SP_EV.map(e=>e.ic+" "+e.n).join(" · ")} · 第1名3分、第2名2分、第3名1分 · 总分获胜 = 名望 +1 · 全员士气 · 星屑</p>
       <div class="mfoot roadbtns"><button class="btn" data-sp="end">今年不去</button><button class="btn primary" data-sp="go">前往运动场 ▸</button></div></div>`;return;}
    if(S.ph==="ev"){el.innerHTML=`<div class="mbox px sp"><h2>${E.ic} 项目第${S.ev+1}项 /${SP_EV.length}: ${E.n}</h2><p class="meta">${E.d}</p>${this.table()}
       <div class="mfoot roadbtns"><button class="btn primary" data-sp="start">开始 ▸</button></div></div>`;return;}
    if(S.ph==="tug"){TUG.draw();return;}
    if(S.ph==="res"){const R=S.res||{},L=S.log[S.log.length-1]||{},pl=L.place||0,run=E.k!=="tug";
      const line=R.none?"这个项目没有人能参加，今年就让给别队吧":pl===1?(E.k==="relay"?"最后一棒第一个冲线！全馆的人冲进场内，在跑道中央抱成一团":E.k==="tug"?"绳子整条到了红队！黄队在运动场中央叠成一堆倒下":"红队第一个冲线！诗里猜啦啦队的鼓声响遍运动场")
        :E.k==="tug"?"绳子整条到了黄队……丹师傅说，明年多吃点饭":`红队冲线名次： ${pl} · ${RACE_TEAMS[L.order[0]].n} 拿下第1名`;
      el.innerHTML=`<div class="mbox px sp"><h2>${E.ic} ${E.n} · ${R.none?"未参加":pl===1?"红队第1名！":`红队名次： ${pl}`}</h2><p class="center">${line}</p>
       ${run&&R.order?`<div class="rtable">${R.order.map((o,i)=>`<div class="${o.team==="me"?"me":""}" style="--tc:${RACE_TEAMS[o.team].c}"><b>${i+1}</b><span>${RACE_TEAMS[o.team].n}</span><em>${o.t.toFixed(2)} 秒</em></div>`).join("")}</div>`:""}${this.table()}
       <div class="mfoot roadbtns"><button class="btn primary" data-sp="next">${S.ev+1<SP_EV.length?"下一个项目 ▸":"查看总成绩 ▸"}</button></div></div>`;return;}
    if(S.ph==="final"){const P=S.place,y=G.season||1,ord=SP_TEAMS.map(t=>t.k).sort((a,b)=>S.pts[b]-S.pts[a]||(a==="me"?-1:b==="me"?1:0)),now=S.skip?" now":"",D=[900,2300,3700,5400];
      const team=k=>SP_TEAMS.find(t=>t.k===k),pod=[1,0,2].map(i=>{const k=ord[i],t=team(k);return `<div class="pd p${i+1}${k==="me"?" me":""}${now}" style="--tc:${t.c};--d:${D[3-i]}ms"><b>${i+1}</b><small>${esc(RACE_TEAMS[k].n)}</small></div>`;}).join("");
      el.innerHTML=`<div class="mbox px sp spcer${P===1?" win":""}" data-sp="skip"><h2>县运动会成绩公布 第${y}年 </h2>
       <div class="sppod${now}"><img class="spmc" src="a/npc_caster.webp" alt="">${pod}${P===1?`<div class="spconf${now}"></div>`:""}</div>
       <div class="ctscore">${[3,2,1,0].map((i,j)=>{const k=ord[i],t=team(k);return `<div class="ctrow rk${i+1}${k==="me"?" me":""}${now}" style="--d:${D[j]}ms"><span>${i<3?["🥇","🥈","🥉"][i]:"　"} 名次 ${i+1} · ${esc(t.n)}</span><i></i><b>${S.pts[k]} 分</b></div>`;}).join("")}
        <div class="ctrow tot${now}" style="--d:6200ms"><span>${P===1?"🏆 红队诗里猜拳馆获得运动会冠军！":`红队诗里猜拳馆名次： ${P}`}<small>${S.out.map(x=>x.replace(/<[^>]+>/g,"")).join(" · ")}</small></span><i></i><b></b></div></div>
       <div class="ctip ctrow${now}" style="--d:6800ms"><img src="${faceSrc("coach")}" alt=""><span>${P===1?"这座奖杯，猜师傅只拿过一次，那时候拳馆还有十五个人……今天，又拿到了啊":"运动会输了没关系，拳台上输可不行！回去练习"}</span></div>
       <p class="meta center">点击跳过</p><div class="mfoot roadbtns"><button class="btn primary" data-sp="end">回拳馆</button></div></div>`;}}};
/* tug of war — v1.91.491 (Man: couldn't work out how to play at all) — one big button only. Tap it fast to pull;
   a tap while the swinging marker is in the green band is a team heave (×3). A how-to card and a 3-2-1 come first,
   and the camp's strength (power + stamina) makes each pull stronger, so a strong camp wins more easily. */
const TUG={st:null,
  start(cb){const R=roster(G),pw=R.length?R.reduce((s,f)=>s+(f.a.power||10)+(f.a.stamina||10),0)/R.length/20:1;
    this.st={p:0,t0:0,prev:0,cb,vis:0,pw:Math.max(.85,Math.min(1.6,pw)),mk:0,dir:1,done:false,ready:false,opp:Math.min(.05,.034+.003*(G.season||1)),heaves:0};this.draw();},
  stop(){cancelAnimationFrame(this.raf);clearTimeout(this.to);clearInterval(this.cd);this.st=null;},
  go(){const S=this.st;if(!S||S.ready)return;S.ready=true;RMU.H=0;RMK.music(S,"rm_tug");this.draw();let n=3;const c=document.getElementById("tgcd");
    this.cd=setInterval(()=>{n--;const c2=document.getElementById("tgcd");if(n>0){if(c2)c2.textContent=n;AU.sfx&&AU.sfx("ui");return;}
      clearInterval(this.cd);if(c2)c2.remove();if(!this.st)return;S.t0=performance.now();this.say("拉——！！");AU.sfx&&AU.sfx("hit");RMK.punch(this,1.2);this.loop();},430);if(c)c.textContent=n;},
  /* v1.91.538 (Man: rapid tapping hurts the hands; the games must be relaxed): one well-timed tap a swing is now enough to win. The first tap in the green band is the
     whole team's heave; tapping outside it still pulls a little, and more taps inside the same swing add no second heave */
  tap(){const S=this.st;if(!S||S.done||!S.t0)return;const inn=S.mk>.36&&S.mk<.64,ok=inn&&!S.used;S.p+=(ok?.095:.011)*S.pw;
    if(ok){S.used=1;S.heaves++;RMK.punch(this,.9);S.hv=performance.now();this.say("嘿哟！！一起拉");AU.sfx&&AU.sfx("rgheave");AU.sfx&&AU.sfx("whrise"+Math.min(8,S.heaves));}else AU.sfx&&AU.sfx("tick");this.bump("tgL",ok);},
  heave(){this.tap();},
  bump(id,ok){const b=document.getElementById(id);if(b){b.classList.remove("hit","big");void b.offsetWidth;b.classList.add("hit");if(ok)b.classList.add("big");}},
  say(t){const m=document.getElementById("tgmsg");if(m)m.textContent=t;},
  loop(){const step=()=>{const S=this.st;if(!S||S.done)return;const now=performance.now(),dt=Math.min(.05,S.prev?(now-S.prev)/1000:.016),el=(now-S.t0)/1000;S.prev=now;
      S.mk+=S.dir*dt*1.15;if(S.mk>1){S.mk=1;S.dir=-1;}if(S.mk<0){S.mk=0;S.dir=1;}if(S.mk<.34||S.mk>.66)S.used=0;MGA.tug(S,now);
      if(el>.45)S.p-=S.opp*1.28*dt*(1+.3*Math.sin(el*2.2));if(el>11.6||Math.abs(S.p)>.7)RMU.last();RMU.H=S.p>.35?1:0;
      const f=document.getElementById("tgflag"),k=document.getElementById("tgmk"),t=document.getElementById("tgt"),z=document.querySelector(".tug-meter");if(f)f.style.left=(50-Math.max(-1,Math.min(1,S.p))*42)+"%";if(k)k.style.left=(S.mk*100)+"%";if(t)t.textContent=Math.max(0,15.6-el).toFixed(1);
      if(z)z.classList.toggle("on",S.mk>.36&&S.mk<.64&&!S.used);
      if(S.p>=1||S.p<=-1||el>=15.6){this.end(S.p>0);return;}this.raf=requestAnimationFrame(step);};this.raf=requestAnimationFrame(step);},
  end(win){const S=this.st;S.done=true;this.say(win?"红队获胜！":"黄队获胜……");AU.sfx&&AU.sfx(win?"level":"ui");if(win)AU.sfx&&AU.sfx("rgcrowd");RMK.back(S);const cb=S.cb,p=S.p;const cel=()=>{if(this.st!==S)return;MGA.tug(S,performance.now());this.raf=requestAnimationFrame(cel);};this.raf=requestAnimationFrame(cel);this.to=setTimeout(()=>{cancelAnimationFrame(this.raf);this.st=null;cb({win,p});},1700);},
  draw(){const el=document.getElementById("minibag");const S=this.st;if(!el||!S)return;
    if(!S.ready){el.innerHTML=`<div class="mbox px tughow"><h2>🪢 拔河 · 玩法</h2>
      <ol><li>黄色标记会左右摆动。<b>标记在绿区时按「拉！」</b> 全队一起发力</li><li>绿区外按也能拉，但力气小很多。<b>不用连按</b></li><li>抢在黄队之前，把旗拉到<b class="redt">红队</b>底线 · 15秒结束时，旗在哪边哪边赢</li></ol>
      <p class="meta center">全拳馆的力气（力量＋耐力）越高，拉得越有劲</p>
      <div class="mfoot roadbtns"><button class="btn primary" id="tggo">准备好了，开始 ▸</button></div></div>`;
      document.getElementById("tggo").addEventListener("click",()=>this.go());return;}
    el.innerHTML=`<div class="mplay tug"><div class="mhud"><b>🪢 拔河</b><span id="tgmsg">标记进入绿区时按下</span><span class="mhr"><b id="tgt">15.6</b> 秒</span></div>
     <canvas id="tgcv" aria-hidden="true"></canvas>
     <div class="tug-field"><span class="tug-team r">◀ 红队</span><div class="tug-rope"><i class="tug-mid"></i><b id="tgflag" class="tug-flag"></b></div><span class="tug-team y">黄队</span></div>
     <div class="tug-meter"><i class="tug-zone"></i><b id="tgmk"></b></div>
     <div class="mbtns one"><button class="mbtn L tugbig" id="tgL"><b>拉！</b><small>在绿区时 · Space / F / J</small></button></div><b id="tgcd" class="tugcd">3</b></div>`;
    MGA.tug(S,performance.now());const pd=f=>e=>{e.preventDefault();f();};document.getElementById("tgL").addEventListener("pointerdown",pd(()=>this.tap()));}};
Object.assign(CARDS,{
 sp_team_r:{c:"kati",r:"R",t:"第二座奖杯",hint:"在县运动会获得冠军",bg:"sportsday",need:G=>(G.flags.sportsWin||0)>0,steps:[
  {n:"nar",t:"傍晚的县立学校操场，红队啦啦队的鼓声还没停。校长把金色塑料奖杯交给诗里猜拳馆"},
  {n:"coach",t:"第一座奖杯，是拳馆还有十五个人的时候，猜师傅拿下的。这是第二座……摆在旁边吧"},
  {n:"kati",f:"happy",l:"casual",t:"大家一起拍照吧！丹师傅站中间，不要逃哦"},
  {n:"nar",t:"没有一个人乖乖站好，照片全都糊了。不过还是裱了起来，现在还挂在办公室里"}]}});

Object.assign(CARDS,{
 m_live:{c:"kati",r:"R",t:"拳馆的第一次直播",hint:"第一次在拳馆直播卖东西",bg:"live_corner",need:G=>(G.flags.liveN||0)>=1,steps:[
  {n:"nar",t:"手机架在沙包堆上，旁边是卡蒂，和烫得最平整的拳馆衣服。镜头开着，观众3人"},
  {n:"kati",f:"flustered",l:"casual",t:"大……大家好，这里是诗里猜拳馆，今天要卖衣服……观众三位，其中一位是丹师傅"},
  {n:"coach",t:"（“丹·诗里猜”的留言）买1件"},
  {n:"kati",f:"happy",l:"casual",t:"师傅！你不就站在我后面吗！……不过，谢谢你，这是拳馆的第一张订单"}]},
 m_livehot:{c:"fah",r:"SR",t:"直播大成功",hint:"直播卖货拿到S级",bg:"live_corner",need:G=>(G.flags.liveS||0)>=1,steps:[
  {n:"nar",t:"观众超过一千人，订单让手机震个不停，全馆的人一起往琳的笔记本上记"},
  {n:"fah",f:"happy",l:"casual",t:"看吧！珐就说直播需要珐！才秀一件衣服，就有十张订单！"},
  {n:"rin",f:"pout",l:"casual",t:"订单全部记录完毕，没有重复，也没有遗漏。……仓库的衣服只剩两件，第三十一位客人，谁去通知"},
  {n:"coach",t:"猜师傅那时候，拳馆的衣服一年只卖得掉十件……今天五分钟就卖完了。世道真的变了啊"}]}});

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
const LOY_TIERS=[["gold","金",1200],["silver","钱",800],["bronze","铜",400]]; /* v1.89.31: easier so most players see more than one ending */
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
    G.kru=G.kru||[];if(G.kru.includes(v)){toast("这个兑换码在此存档已经用过了");return true;}
    G.kru.push(v);if(G.kru.length>40)G.kru.shift();const n=KRU_DUST[tier];G.dust=(G.dust||0)+n;save();AU.sfx("gift");
    toast(tier==="W"?`丹师傅给活动优胜者的奖励，获得星屑 ✦ ${n}`:`谢谢你参加活动，获得星屑 ✦ ${n}`);return true;}
  if(/^KRU[PW][0-9A-Z]{5}$/.test(v)){toast("这个丹师傅兑换码已经过期了，请期待下星期的活动");return true;}return false;}
const loyInvite=G=>addMail(G,{kind:"event",ev:"loy",from:"寺庙前的青木瓜沙拉店，阿黛姨",title:"今晚是水上市场的水灯节！",body:"经理，今晚我在水上市场的庙会摆水灯摊，带拳馆的孩子们来玩吧。好吃的一大堆，青木瓜沙拉阿姨请客！不过，听说安全帽帮要来闹事……你们肯来，阿姨也放心"});
function redeemCode(raw){const v=(raw||"").toUpperCase().replace(/\s+/g,"");if(!v){toast("请先在输入框里填写兑换码，再点兑换");return;}let key="";try{key=btoa(v);}catch(e){}const R=REDEEM[key];
  if(!R&&kruRedeem(v))return;
  if(!R){AU.sfx("miss");toast("找不到这个兑换码，请再确认一次拼写");return;}
  if((R.k==="xmas"||R.k==="loy")&&G){G.flags=G.flags||{};G.flags.evAsk=1;}
  if(R.k==="xmas"){if(typeof xmasRedeem==="function")xmasRedeem();return;}
  if(R.k==="gate"){G.unlocked=true;try{localStorage.setItem(GATE.key,"1");}catch(e){}save();AU.sfx("level");toast("第2年解锁了！");return;}
  if(R.k==="loy"){const t=todayStr();if(!evTest()){if(t<R.from){toast("这个兑换码从11月18日起可以使用，请留意专页和Discord的公告");return;}/* v1.89.19: the Loy Krathong code stays redeemable after the festival (only the gacha machine is seasonal) */}
    if(loyOf(G)){toast("这个兑换码在此存档已经用过了，请看信箱里的邀请函");return;}
    G.ev=G.ev||{};G.ev.loy={got:G.week,season:G.season||1,best:0,tiers:{},runs:0,yr:loyYr()};
    loyInvite(G);
    G.chatIn=G.chatIn||{};for(const id of CANON_IDS){const f=G.F[id];if(f&&f.met&&(f.bond||0)>=8&&!G.chatIn[id])G.chatIn[id]=G.week;}
    save();AU.sfx("level");toast("水灯节活动的邀请函到了！看看信箱吧");}}
/* v1.89.26: fetch the event's art up front (sprites, specials, ring art, portraits) so the first scene and bout don't pop in */
function loyPreload(){if(loyPreload.done)return;loyPreload.done=1;try{
  for(const id of ["kati","mali","rin","ploy","fah"]){img(id+"_loykrathong_sheet.webp");img(id+"_loykrathong_special.webp");for(const m of ["happy","flustered","angry","sad"])warm(stand(id,"thai",m));}
  img("mali_loykrathong_dodge.webp");for(const s of ["gang1","gang2","gang3","gangsilver","gang4","gang5","thief","thief2"])img(s+"_sheet.webp");
  for(const b of ["bg_loy_ring.webp","bg_loy_night.webp","bg_river.webp","bg_river_dawn.webp"])img(b);
  for(const n of ["gang_group","gang_silver","gang_goldblack","gang_boss","gang_boss_face","thief","thief2","vendor_red"])warm(`${ASSET}npc_${n}.webp`);}catch(e){}}
/* v1.91.266 rival-camp letters: a price-cut course, a coach being poached, a small camp asking for help */
function campMailAct(m){if(m.done)return `<p class="meta center">${esc(m.res||"")}</p>`;if(m.expired)return "";
  if(m.ev==="br")return `<div class="qopts">${(m.opts||[]).map(([k,t,c])=>`<button class="btn" data-act="campans" data-id="${m.id}" data-v="${k}" ${c&&G.cash<c?"disabled":""}>${t}</button>`).join("")}</div>`; /* v1.92: branch camps (branch.js) */
  const s=STAFF[m.sk],O=m.ev==="cut"?[["match","降价15%应战，直到对方课程结束"],["promo",`推出免费体验课优惠 ${fmt(m.cost)}`],["none","不在意（短期内新学员会减少）"]]
   :m.ev==="inj"?(G.F[m.fid]&&G.F[m.fid].injury?[["physio",`私人物理治疗诊所 ${fmt(m.cost)} · 恢复更快 ${Math.round(injPct(G.F[m.fid],"physio")*100)}%`],["massage",`泰式按摩师${injMassageCost(G)?" "+fmt(injMassageCost(G)):" （由占姨免费按摩）"} · 恢复快20%`],["rest","在拳馆休养（免费）"]]:[["rest","收到"]])
   :m.ev==="frn"?[["yes","试试看，开课程"],["no","还没准备好"]]
   :m.ev==="host"?[...Object.entries(HOST).map(([k,H])=>[k,`${H.n} ${fmt(H.c)} · 名望 +${H.rep} · 想来学的人 +${H.dem}`]),["no","今年先不要"]]
   :m.ev==="vcut"?[["ads",`在旅游平台登广告 ${fmt(m.cost)}`],["none","放弃"]]
   :m.ev==="poach"?[["keep",`加薪挽留 +30%（${fmt(s?Math.round(staffWage(G,m.sk)*.3/100)*100:0)}/周）`],["let",`让她走，收取转会费 ${fmt(m.amt)}`]]
   :[["help","去帮忙（选手疲劳 +4 · 名望 +1 · 获得友好拳馆）"],["no","拒绝"]];
  if(m.ev==="goal")return `<div class="sgoal"><div class="sglist">${Object.entries(SGOAL).map(([k,S])=>`<button class="btn sgbtn" data-act="campans" data-id="${m.id}" data-v="${k}"><b>${S.n}</b><small>${S.d}</small><small class="goldt">奖励： ${S.r}</small></button>`).join("")}<button class="btn" data-act="campans" data-id="${m.id}" data-v="no">今年不设目标</button></div></div>`;
  return `<div class="qopts">${O.map(([k,t])=>`<button class="btn" data-act="campans" data-id="${m.id}" data-v="${k}" ${((k==="promo"||k==="physio"||k==="ads")&&G.cash<m.cost)||(m.ev==="host"&&HOST[k]&&G.cash<HOST[k].c)?"disabled":""}>${t}</button>`).join("")}</div>`;}
function evMailAct(m){if(m.ev==="xmas"||m.ev==="xtum"||m.ev==="xrem")return typeof xmasMailAct==="function"?xmasMailAct(m):"";loyPreload();if(m.ev==="dress"){const f=G.F[m.fid],L=loyOf(G);if(!f||!L)return "";const has=L.dress&&L.dress[f.id];
    return has?(f.camp==="player"?`<p class="meta center">已领取服装</p><button class="btn" data-act="loydresswear" data-v="${f.id}">${f.outfit==="loy"?"穿着中":`穿上这套服装： ${esc(f.name)}`}</button>`:`<p class="meta center">已领取服装 · 可以穿上的时机：当 ${esc(f.name)} 加入拳馆</p>`)
      :`<button class="btn primary" data-act="loydress1" data-v="${m.id}">领取泰式服装： ${esc(f.name)}</button>`;}
  if(m.ev==="tuy"){const L=loyOf(G);return m.done||!L||!tuyReady(G)?`<p class="meta center">已经抓到阿堆了</p>`:m.expired?"":`<button class="btn primary" data-act="tuy">去抓阿堆</button>`;}
  if(m.ev==="thief"){const L=loyOf(G);return m.done||!L||!thiefReady(G)?`<p class="meta center">已经抓到阿墩了</p>`:m.expired?"":`<button class="btn primary" data-act="thief">去抓阿墩</button>`;}
  if(m.ev==="kongka"){const B=KONGKA[m.wish];return B?(m.done?`<p class="meta center">已获得祝福 · ${B.n}</p>`:`<button class="btn primary" data-act="kongka" data-v="${m.id}">领取祝福 · ${B.d}</button>`):"";}
  const L=loyOf(G);if(!L)return "";const tr=loyTier(L.best,L.boss);const T=L.tiers||{};
  const ends=["bronze","silver","gold"].filter(k=>T[k]).map(k=>`<button class="btn sm" data-act="loyend" data-v="${k}">结局：${LOY_TIERS.find(x=>x[0]===k)[1]} · ${LOY_END[k].t}</button>`).join("");
  return `${L.runs?`<p class="meta center">最佳分数 <b class="goldt num">${L.best}</b>${tr?` · 奖励等级<b>${tr.n}</b>`:""}</p>`:""}<button class="btn primary" data-act="evloy">${L.runs?"再次挑战水边决战":"前往水灯节庙会"}</button>
  ${tuyOn(G)?`<button class="btn gold" data-act="tuy" ${!tuyReady(G)?"disabled":""}>${!tuyReady(G)?"已经抓到阿堆了（明天会再来）":"抓住红面罩的阿堆"}</button>`:""}
  ${thiefOn(G)?`<button class="btn" data-act="thief" ${!thiefReady(G)?"disabled":""}>${!thiefReady(G)?`已经追捕过阿墩了（${thiefAgain(G)})`:"抓住偷水灯的阿墩"}</button>`:`<p class="meta center">阿墩会在游戏内的水灯节期间回来（第${THIEF_WK[0]}周 –${THIEF_WK[1]} 每年），阿黛姨会写信通知你</p>`}
  ${L.intro?`<div class="evrep"><button class="btn sm" data-act="loyintro">再看一次开场</button>${ends}${loyCanFloat(L)?`<button class="btn sm gold" data-act="loywishopen">🪷 大家一起去放水灯</button>`:""}</div>`:""}
  ${L.wish?`<p class="meta center">经理的愿望：“${esc((LOY_WISH.find(w=>w.k===L.wish)||{}).t||"")}"</p>`:""}
`;} /* v1.91.97: the "Thai dress off the ring" toggle is gone with the feature */
function loyIntro(G){const S=[
  {n:"nar",bg:"loy_night",t:"农历十二月的满月之夜，屏河上的水上市场比往年还热闹，卖水灯的船排满岸边，烛光在水面上闪烁"},
  {n:"npc",who:"阿黛姨",t:"来啦，经理！我带了女儿的泰式服装来，让大家穿上吧。快快快，去换衣服！"},
  {n:"nar",t:"十分钟后"},
  {n:"kati",f:"flustered",l:"thai",t:"经理……这件衣服腰好紧，会不会很怪？……不要那样一直盯着看啦！"}];
  if(inCamp(G,"mali"))S.push({n:"mali",f:"happy",l:"thai",t:"卡蒂姐，超级漂亮！披肩是茉莉帮忙别上的哦～ 那茉莉呢……漂亮吗，经理"});
  if(inCamp(G,"rin"))S.push({n:"rin",f:"flustered",l:"thai",t:"穿筒裙的话，步幅会限制在四十厘米左右，不适合战斗……不过，也不坏"});
  if(G.F.ploy){if(inCamp(G,"ploy"))S.push({n:"ploy",f:"flustered",l:"thai",t:"……阿黛姨说姐姐适合紫色。我不太懂，不过不脱了"});
    else S.push({n:"nar",t:"人群中，一个穿紫色泰式服装的女人站在香蕉叶水灯摊前，是对手拳馆的珀洛伊"},{n:"ploy",f:"flustered",l:"thai",t:"……刚好而已。我从赞助商的拍摄现场溜出来散步，还没来得及拒绝，就被阿黛姨套上了"});}
  if(G.F.fah){if(inCamp(G,"fah"))S.push({n:"fah",f:"happy",l:"thai",t:"看好了！穿泰式服装，手肘照样挥得很顺！谁帮珐拍张照！"});
    else S.push({n:"fah",f:"happy",l:"thai",t:"哎呀，诗里猜拳馆！珐刚好来玩。珐也被阿黛姨套上了，哈哈哈。很漂亮吧！"});}
  S.push({n:"npc",who:"阿黛姨",t:"大家都好漂亮哦！……不过，你们看那边，戴安全帽的家伙又来了"},
  {n:"npc",who:"金盔老大",t:"这个水上市场要给我们缴摊位费！不缴就收摊滚回去，卖青木瓜沙拉的老太婆！"},
  {n:"coach",t:"等等，别在庙会中央闹事……这里有很多孩子和老人家"},
  {n:"npc",who:"金盔老大",t:"不想闹的话，就上那个码头的拳台！你们派三个人，我们有八个人，再加上老子，不休息连着打！你们赢了，我们帮派就再也不来这里！"},
  {n:"kati",f:"happy",l:"thai",t:"我们接受！阿姨说这件裙子有弹性，打起来也不会破！经理，请选选手"});
  const gs=loyGuests(G);
  if(gs.some(f=>f.id==="ploy"))S.push({n:"ploy",f:"angry",l:"thai",t:"姐姐不是你们拳馆的人……不过，我每年都来这个市场买东西。人不够的话，我上"});
  if(gs.some(f=>f.id==="fah"))S.push({n:"fah",f:"happy",l:"thai",t:"珐也上！安全帽帮的话，珐免费帮你打，不收出场费！……一盘椰香饼就好啦"});
  if(gs.length)S.push({n:"nar",t:`${gs.map(f=>f.name).join("和")} 以特别来宾身份来帮忙，可以选她参加水边决战，不影响正式拳馆`});
  return S;}
/* v1.89.25: the rules as a popup (first time, and from the gauntlet header) */
function loyRulesHTML(){const T=LOY_TIERS,E=LOY_END;return `<h2>水边决战 · 规则</h2>
  <ul class="glist lrules"><li>派3位选手，每人连打3场，场间体力不会完全恢复，输了就换下一位上场</li><li>第9场是金盔老大（3回合）</li>
  <li><b>依分数有3种结局</b><div class="lrtier"><span class="pill">铜 ${T[2][2]}</span>${E.bronze.t}</div><div class="lrtier"><span class="pill">银 ${fmtN(T[1][2])}</span>${E.silver.t}</div><div class="lrtier"><span class="pill gold">金 ${fmtN(T[0][2])} + 打倒老大</span>${E.gold.t}</div></li>
  <li>泰式服装SR卡：铜1张 · 银2张 · 金3张</li><li>可以输，可以无限重玩，解锁过的结局可在邀请函里重看</li><li>以铜以上结束决战，可以跟女孩们去放水灯1次 · 拿到金就能随时去放</li><li>这场决战的比赛不会受伤，也不计入主游戏战绩</li></ul>
  <div class="center endbtns"><button class="btn primary" data-act="loyrulesok">明白了</button></div>`;}
const fmtN=n=>Number(n).toLocaleString("en-US");
const LOY_END={
 bronze:{t:"安全帽帮，撤退",steps:[{n:"nar",bg:"loy_night",t:"安全帽帮的小弟退到对岸挤成一团，还没有投降，不过已经不敢靠近阿黛姨的摊子了"},
  {n:"npc",who:"阿黛姨",t:"做得好，大家！水灯也卖了不少，今晚的椰香饼阿姨请客"}]},
 silver:{t:"整个市场都在加油",steps:[{n:"nar",bg:"loy_night",t:"水上市场的人们围住临时拳台，欢呼声盖过了烟火声"},
  {n:"coach",t:"挺有两下子嘛……不过，离老大还差一截。今年时间还多着呢"},
  {n:"npc",who:"阿黛姨",t:"那些泰式服装就送给大家了，想去哪都穿着去吧。能穿来做好事，阿姨也高兴"}]},
 gold:{t:"漂在水上的金盔",steps:[{n:"nar",bg:"loy_night",t:"金盔老大倒在码头上，金色安全帽掉进河里，跟一百盏水灯一起漂走了"},
  {n:"nar",t:"安全帽底下，是个金发往后梳、戴墨镜叼雪茄的男人。市场里的每个人，都是第一次看到老大的真面目"},
  {n:"npc",who:"金盔老大",img:"gang_boss_face",t:"老子的安全帽！！……不准看老子的脸！好啦好啦，不来这个市场了，今年啦！就今年！"},
  {n:"npc",who:"阿黛姨",t:"我又给大家每人多做了一套泰式服装，出门也好，约会也好，想去哪都穿着去吧！"}],
  tail:[{n:"nar",t:"诗里猜拳馆的名字，在水上市场被谈论了一整夜，之后的每个夜晚也是"}]}};
/* v1.89.24: the ending follows the three who fought — the first heroine sent is the lead, the others chip in */
const LOY_REACT={
 bronze:{kati:"明年那些人绝对会再来，我要练得更勤！",mali:"裙子破了一点……阿黛姨，别生气哦",rin:"铜是三个等级中最低的，我记下来了，明年会不一样",ploy:"还没打到老大……下次会打到的",fah:"还不过瘾！那个金盔，珐一拳都还没打到耶！"},
 silver:{kati:"整个市场都在喊我的名字……爷爷，你听到了吗",mali:"这么多人加油，茉莉想再跳一次舞！",rin:"欢呼声大约九十分贝……我没有在笑",ploy:"……我不习惯这种欢呼。不过，还不错",fah:"听到没！？在喊珐的名字！有没有人拍影片！？"},
 gold:{kati:"我们做到了！阿黛姨，再也不用缴摊位费了！",mali:"金盔也跟着水灯漂走了～ 希望霉运也一起漂走",rin:"九场比赛，没有休息。结果跟计算的一样……差不多",ploy:"打倒老大了……我很骄傲。不过不会说第二次",fah:"看吧，跟珐说的一样！明年再来的话，就再打一次！"}};
const LOY_LEAD={
 bronze:{kati:[["nar","码头底下传来吱吱的叫声，一只小水獭被水灯的绳子缠住了。卡蒂不管裙摆会湿，蹲下来帮它解开"],["flustered","它跟过来了，经理……不肯离开我。可以养在拳馆吗？可以吧？"]],
  mali:[["nar","码头底下传来吱吱的叫声，一只小水獭被水灯的绳子缠住了。茉莉一边笑，一边被咬着手指，帮它解开"],["happy","它好像喜欢茉莉！经理，养在拳馆吧，茉莉来照顾～"]],
  rin:[["nar","码头底下传来吱吱的叫声，一只小水獭被水灯的绳子缠住了。琳跪下来，一个结三秒，冷静地解开"],["flustered","在找到主人之前，由我来照顾。拳馆有够大的水槽……不是对它有感情了"]],
  ploy:[["nar","码头底下传来吱吱的叫声，一只小水獭被水灯的绳子缠住了。珀洛伊默默帮它解开，水獭马上就爬上了她的手臂"],["flustered","……它不下来。拳馆有它的位置吧"],["flustered","……它不下来。姐姐的拳馆禁止养动物，可以帮我养吗？我会偶尔来看它"]],
  fah:[["nar","码头底下传来吱吱的叫声，一只小水獭被水灯的绳子缠住了。珐穿着泰式服装就跳进河里，帮它解开"],["happy","救到了！虽然湿透了，不过来得值得！养在拳馆吧，珐来喂它！"],["happy","救到了！养在你们拳馆吧，珐每个星期都会去看它。用看水獭当借口哦！"]]},
 silver:{kati:[["flustered","经理……阿黛姨给了我一盏水灯。要不要一起放……只有一盏。因为她只给了我一盏"]],
  mali:[["happy","经理，阿黛姨给了茉莉一盏水灯，一起去放吧。愿望已经想好了，不过是秘密～"]],
  rin:[["flustered","阿黛姨给了我一盏水灯。两个人，一盏水灯……从数学上来说，只能一起放了"]],
  ploy:[["flustered","阿姨给了我一盏水灯……我没有跟谁一起放过。要不要一起试试？"]],
  fah:[["happy","水灯只有一盏！两个人去放。敢抢的人，吃珐一记肘击！"]]},
 gold:{kati:[["flustered","……经理，可以穿这套衣服去约会吗……不是约会！是出门！出门！"]],
  mali:[["flustered","可以穿这套衣服去约会吗……茉莉是认真问的哦，不是在开玩笑～"]],
  rin:[["flustered","穿这套衣服跟你出门，根据数据，似乎不坏……我不是在邀约"]],
  ploy:[["flustered","这套衣服是阿姨送的……有空的话，可以再带我来市场一次吗？在没有人打架的时候"]],
  fah:[["happy","这套衣服可以去约会了！对！珐刚刚说了约会！不会收回！"]]}};
function loyCastOf(cast){const ids=[...new Set(cast||[])].filter(id=>LOY_REACT.gold[id]&&G.F[id]);return ids.length?ids:["kati"];}
function loyLeadOf(cast){return loyCastOf(cast)[0];}
/* v1.89.31: beat the boss but missed the gold score — the bronze/silver ending says so instead of "not even close to the boss" */
const LOY_BOSS_DOWN={bronze:[{n:"nar",bg:"loy_night",t:"金盔老大倒在拳台中央。可是码头上挤满还没被打倒的小弟，老大拍拍灰尘站起来，跟小弟退到对岸，还没有投降"},
  {n:"npc",who:"阿黛姨",t:"做得好，大家！连老大都打倒了！水灯也卖了不少，今晚的椰香饼阿姨请客"}],
 silver:{coach:"连老大都打倒了啊！……不过要让整个帮派投降，分数还不够，下次要赢得更漂亮"}};
function loyEndSteps(k,cast,boss){const E=LOY_END[k],ids=loyCastOf(cast),lead=ids[0];let S=[...E.steps];
  if(boss&&k==="bronze")S=[...LOY_BOSS_DOWN.bronze];if(boss&&k==="silver")S=S.map(x=>x.n==="coach"?{n:"coach",t:LOY_BOSS_DOWN.silver.coach}:x);
  for(const id of ids.slice(1,3))S.push({n:id,f:"happy",l:"thai",t:LOY_REACT[k][id]});
  if(ids.length===1)S.push({n:lead,f:"happy",l:"thai",t:LOY_REACT[k][lead]});
  const L=LOY_LEAD[k][lead]||LOY_LEAD[k].kati,guest=isLoyGuest(G.F[lead]);
  L.forEach((x,i)=>{if(x[0]==="nar"){S.push({n:"nar",t:x[1]});return;}
    if(L.length===3&&i===(guest?1:2))return;S.push({n:lead,f:x[0],l:"thai",t:x[1]});});
  return S.concat(E.tail||[]);}
const LOY_THIEF={name:"偷水灯的阿墩",
 line:{kati:"马上还来！那盏水灯是我家隔壁奶奶的！",mali:"那盏水灯，茉莉也跟阿姨一起折了！还给我们！",rin:"我数过了，你拿走了十七盏，请全部归还",ploy:"这是阿姨送的衣服，不能弄湿……不过如果只能潜水去拿，姐姐不会犹豫",fah:"珐从去年就盯上你了！这次不会放过你！"},
 pre:[{n:"nar",bg:"loy_night",t:"扑通！有人跳进河里，把大家水灯上的零钱搜刮一空，塞了满满一个塑料袋"},
  {n:"npc",who:"阿黛姨",t:"又是阿墩！每年都偷别人水灯里的零钱，今年竟然想连水灯一起搬走！"},
  {n:"npc",who:"偷水灯的阿墩",t:"水灯自己漂过来，我只是捡起来而已！想要回去，就上码头来！"}],
 win:[{n:"nar",bg:"loy_night",t:"阿墩轰的一声掉进河里，浮着的那袋零钱，大家一起捞起来还给了寺庙"},
  {n:"npc",who:"阿黛姨",t:"做得好！我给大家烤了椰香饼，吃饱了再回去"}],
 lose:[{n:"nar",bg:"loy_night",t:"阿墩笑着抱住那袋零钱往河里逃……结果半路上袋子破了，零钱全沉了下去"},
  {n:"npc",who:"偷水灯的阿墩",t:"喂！我的钱！！……明年再来！"},{n:"npc",who:"阿黛姨",t:"没关系，至少他什么都没拿走"}]};
const LOY_TUY={name:"红面罩的阿堆",
 pre:[{n:"nar",bg:"loy_night",t:"半夜，一个用红色毛线帽遮住脸的身影，扛着一袋水灯沿着河岸奔跑"},
  {n:"npc",who:"阿黛姨",t:"那是阿堆，阿墩的弟弟！哥哥老是被抓，就派弟弟来了，这次连整个袋子都拿走！"},
  {n:"npc",who:"红面罩的阿堆",t:"阿墩哥太弱了，我可跟他不一样。有本事的，就到码头来抢回去！"}],
 win:[{n:"nar",bg:"loy_night",t:"阿堆仰面倒在码头中央，毛线帽歪掉盖住了眼睛，整袋水灯滚了回来"},
  {n:"npc",who:"红面罩的阿堆",t:"……别跟阿墩哥说我输了哦！"},
  {n:"npc",who:"阿黛姨",t:"这对兄弟还真像。做得好，椰香饼来个大盘的！"},{n:"npc",who:"阿黛姨",t:"附近的人托我把茶水钱交给拳馆，收下吧"}],
 lose:[{n:"nar",bg:"loy_night",t:"阿堆把零钱弹到空中，漂亮地接住，带着袋子消失在黑暗里"},
  {n:"npc",who:"红面罩的阿堆",t:"明天再来！回去重练吧！"},{n:"npc",who:"阿黛姨",t:"没关系，他明天一定会再来，阿姨会盯着"}]};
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
  const row=LOY_CARDS.map(k=>{const C=CARDS[k],has=!!own[k];return `<div class="ccard pxc lk ${has?"":"lock"}" style="--rc:${CARD_R.SR.c}" title="${has?esc(C.t):"尚未拥有"}">${cardArtHTML(C,true)}<small>${has?esc(G.F[C.c].name):"?"}</small></div>`;}).join("");
  const msg=!left?`<b class="goldt">已集齐泰式服装SR卡 ${LOY_CARDS.length} 张！</b> 所有结局可在邀请函里重看 · 以铜以上结束决战，可以再跟女孩们去放水灯`
    :after?`<b>还差 ${left} 张</b> · 这场决战可无限重玩，按“再次挑战”集齐吧 · 先派还没有卡的女孩上场，就会得到她的卡`
    :`<b>泰式服装SR卡 ${got}/${LOY_CARDS.length}</b> · 决战铜得1张、银2张、金3张 · 先派谁上场，就先得到谁的卡 · 可以一直玩到集齐`;
  return `<div class="lkrow"><div class="lkcards">${row}</div><p class="meta">🎴 ${msg}</p></div>`;}
function gauntHTML(){const L=loyOf(G);if(!L){UI.modal=null;return "";}const R=L.run;
  const head=`<h2>水灯夜的水边决战</h2><p class="meta">三个人，每人连打三场，场间体力不会完全恢复，输了就换下一位 · 最后一场是金盔老大 · 依分数有3种结局，可无限重玩 <button class="btn sm ghost" data-act="loyrules">规则</button></p>${!R?loyCardRow():""}`;
  const ladder=(cur)=>`<div class="gl">${LOY_LADDER.map((k,i)=>{const lg=R&&R.log[i];const st=lg?(lg.res==="W"?"ok":lg.res==="D"?"dr":"ng"):R&&i===cur?"now":"";
    return `<div class="glr ${st}"><canvas width="40" height="40" data-qsprite="${QK[k].sprite}"></canvas><span><b>${i+1}. ${esc(QK[k].name)}</b><small>${lg?lg.txt:R&&(R.done||i<cur)?"跳过（前一位选手已败）":i===8?"老大 · 3回合":"2回合"}</small></span><i>${lg?(lg.res==="W"?"+"+lg.pts:lg.res==="D"?"+"+lg.pts:"✕"):""}</i></div>`;}).join("")}</div>`;
  if(!R){const pool=gauntPool(),P=L.pick||[];const need=Math.min(3,pool.length);
    return head+`<p><b>选择选手顺序</b> <small class="meta">（${P.length}/${need}）点击排列上场先后</small></p><div class="gpick">${pool.map(f=>{const i=P.indexOf(f.id);
      return `<button class="gpk ${i>=0?"on":""}" data-act="gpick" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>${isLoyGuest(f)?"来宾 · ":""}Lv.${f.lvl}</small></span>${i>=0?`<i>${i+1}</i>`:""}</button>`;}).join("")}</div>
      ${pool.length<3?`<p class="meta">拳馆选手不足3人，因此同一位选手会再次上场（每次重新上场体力全满）</p>`:""}
      <div class="center endbtns"><button class="btn primary" data-act="gstart" ${P.length<need?"disabled":""}>开始决战</button><button class="btn" data-act="closeModal">以后再说</button></div>${ladder(-1)}`;}
  if(R.done){const tr=loyTier(R.score,R.boss);return head+`<div class="gres2"><p class="meta">总分</p><p class="gsc num">${R.score}</p>${tr?`<span class="pill gold">奖励等级： ${tr.n}</span>`:`<span class="pill">尚未达到奖励等级（铜 ${LOY_TIERS[2][2]})</span>`}
    ${(R.got||[]).length?`<ul class="glist">${R.got.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}${loyCardRow(1)}<p class="meta">最佳 ${L.best} · 金 ${LOY_TIERS[0][2]}+ 且必须打倒金盔老大</p></div>
    <div class="center endbtns">${R.newEnd?`<button class="btn gold" data-act="loyend" data-v="${R.newEnd}">观看结局（新！）</button>`:loyCanFloat(L)&&L.wish?`<button class="btn gold" data-act="loyfloat">🪷 去放水灯</button>`:""}<button class="btn primary" data-act="gretry">再次挑战</button><button class="btn" data-act="closeModal">回拳馆</button></div>${ladder(-1)}`;}
  const f=G.F[R.order[R.slot]];
  return head+`<div class="gnow"><p class="meta">分数 <b class="goldt num">${R.score}</b> · 第${R.slot+1}位 /3 · 第${R.k+1}场 /9</p>
    <div class="gcur">${faceImg(f)}<span><b>${esc(f.name)}</b><small>战力 ${Math.round(R.hp)} · 体力 ${Math.round(R.sta)}</small><div class="meter"><i style="--v:${clamp(R.hp,0,100)}%;--bc:${R.hp>50?"var(--green)":R.hp>25?"var(--warn)":"var(--red)"}"></i></div></span></div></div>
    <div class="center endbtns"><button class="btn primary" data-act="gfight">上场 第${R.k+1}场 </button><button class="btn" data-act="gquit">结束决战（保留目前分数）</button></div>${ladder(R.k)}`;}
/* v1.89.24: short lines between bouts — each helmet's first taunt, the hand-over when the next girl steps in, and the boss's own entrance */
const LOY_TAUNT={gang1:"女人穿裙子打架？哈哈哈，自己就会滑倒吧！",gang2:"这件夹克啊，比老太婆整个摊子还贵，别沾到血",
 gang3:"前面两个只是小喽啰，我可是副团长，这顶红黑安全帽从来不向任何人低头",gang4:"这顶银盔我每天早上都擦，从来没留下过半个拳印，今晚也一样",
 gang6:"想见老大，先打倒我这个右手。虽然还没有人打倒过我"};
const LOY_BOSS_IN=[{n:"nar",t:"小弟让出一条路，金盔老大走下船，把皮草大衣扔给小弟，十根手指的金戒指都在发光"},
 {n:"npc",who:"金盔老大",t:"老子可没数输了几个小弟！今晚老子亲手来收摊位费！"}];
const LOY_BOSS_REPLY={kati:["angry","爷爷说过，泰拳是为了保护没办法打的人而存在的。今晚，由我来守护这个市场！"],mali:["happy","那么多戒指，打到好像会很痛……不过，茉莉不会让你打到的～"],
 rin:["angry","拳力很强，不过脚步比任何一个小弟都慢，我算过了"],ploy:["angry","……你话真多。我不喜欢。上来吧"],fah:["happy","终于！珐等了一整晚，就是要打那顶金盔！"]};
const LOY_OUT={kati:["对不起……我撑不住了，接下来拜托你！","三场打完了！接下来拜托你！"],mali:["好痛……茉莉接下来的份拜托你，别输哦～","茉莉的份结束了～ 换你上场哦！"],
 rin:["结果低于预期，请帮我把数字修正过来","三场，照计划完成，可以交接"],ploy:["……失误了，接下来拜托你","结束，剩下的交给你"],fah:["讨厌！珐都还没打过瘾……你替珐去打！","三场，轻轻松松！下一个，手伸出来！"]};
const LOY_IN={kati:"棒子接到了！接下来换我！",mali:"击掌～ 茉莉来了哦",rin:"了解，我从剩下的数字开始",ploy:"去休息，姐姐接着打",fah:"换珐了！让开让开！"};
const LOY_IN_GUEST={ploy:"姐姐不是这间拳馆的人……不过今晚，我代替你们打",fah:"特别来宾上台！今晚珐免费！"};
function loyBanter(R,f){const S=[],kind=LOY_LADDER[R.k];R.seenK=R.seenK||{};
  if(R.slot>0&&R.j===0){const pid=R.order[R.slot-1],p=G.F[pid];if(p&&pid!==f.id){const prev=R.log[R.k-1],lost=!prev||prev.res==="L";
    S.push(LOY_OUT[pid]?{n:pid,f:lost?"sad":"happy",l:"thai",t:LOY_OUT[pid][lost?0:1]}:{n:"nar",t:`${p.name} 走下拳台，击掌交棒给 `});
    const gin=isLoyGuest(f)&&LOY_IN_GUEST[f.id];S.push(LOY_IN[f.id]?{n:f.id,f:"angry",l:"thai",t:gin||LOY_IN[f.id]}:{n:"nar",t:`${f.name} 接替走上拳台`});}}
  if(!R.seenK[kind]){R.seenK[kind]=1;
    if(kind==="gang5"){S.push(...LOY_BOSS_IN);const r=LOY_BOSS_REPLY[f.id];S.push(r?{n:f.id,f:r[0],l:"thai",t:r[1]}:{n:"nar",t:`${f.name} 没有回答，只是举起了防守`});}
    else if(LOY_TAUNT[kind])S.push({n:"npc",who:QK[kind].name,t:LOY_TAUNT[kind]});}
  return S;}
/* v1.89.24: the event's closing night — float krathongs with the five girls and make a wish (flavour only; nothing changes in the main game) */
const LOY_WISH=[
 {k:"safe",t:"希望大家这一年平平安安，不受伤",lines:[["kati","happy","我也许了一样的愿……希望每个出门的人，每次都能好好回家"],["ploy","happy","……不错。对选手来说，是最好的愿望"]]},
 {k:"champ",t:"希望诗里猜拳馆夺冠",lines:[["fah","happy","许这个愿的话，就得练得更勤！珐也加入！"],["rin","flustered","几率还不够高……不过，数字由我来提升"]]},
 {k:"together",t:"希望明年大家也能一起放水灯",lines:[["mali","happy","说好了哦～ 明年也要五个人到齐"],["ploy","flustered","……我会来的"]]},
 {k:"heart",t:"恋爱的愿望（在心里偷偷许）",heart:1}];
const LOY_WISH_HEART={kati:"……经理，你许了什么愿？脸好红哦……不说也没关系啦",mali:"许了什么愿呢～ 茉莉知道，不过不说～",
 rin:"许愿没有统计上的效果……不过，如果跟我的内容一样，就没关系",ploy:"……姐姐也许了一样的愿。别问是什么",fah:"喂！干吗那样笑！许的是珐的事对吧！"};
/* v1.89.24: the wish is answered — a letter from Phra Mae Khongkha with one real blessing, once per year */
const KONGKA={safe:{n:"清流的祝福",d:"全馆选手疲劳 −20",fx:(G,m)=>roster(G).forEach(f=>f.fatigue=clamp((f.fatigue||0)-20,0,100))},
 champ:{n:"胜利的祝福",d:"全馆选手士气 +10",fx:(G,m)=>roster(G).forEach(f=>f.morale=clamp((f.morale||0)+10,0,100))},
 together:{n:"丰饶的祝福",d:"拳馆资金 ฿10,000",fx:(G,m)=>{G.cash+=10000;}},
 heart:{n:"心的祝福",d:"与回头看你的人亲密度 +3",fx:(G,m)=>{if(m.hid&&G.F[m.hid])add(G,m.hid,"bond",10); /* add() scales by BOND_MUL (.3) → about +3 */}}};
const kongkaReady=G=>{const L=loyOf(G);return !!L&&L.kongkaS!==(G.season||1);};
const loyWishIds=()=>["kati","mali","rin","ploy","fah"].filter(id=>G.F[id]);
function loyWishOpen(done){const L=loyOf(G);if(!L){done&&done();return;}UI.lwDone=done||null;UI.lwSkip=false;UI.lwT0=performance.now();UI.modal={type:"loywish"};AU.startMusic&&AU.startMusic("date");render();}
function loyWishHTML(){const ids=loyWishIds(),T=LW_TL(ids.length),now=UI.lwSkip?" now":"",L=loyOf(G),prev=L&&L.wish&&LOY_WISH.find(w=>w.k===L.wish);
  if(UI.modal.ph==="float")return `<h2>水边放水灯</h2><div class="cfxwrap ctwrap" data-act="lwfloatdone" role="button" aria-label="继续"><canvas class="campcv" width="640" height="360" data-loywish="${ids.join(",")}"></canvas></div><p class="meta center">经理的水灯慢慢漂向河中央，一大片烟火刚好升上天空</p>`;
  return `<h2>水边放水灯</h2><div class="cfxwrap ctwrap" data-act="lwskip" role="button" aria-label="跳过场景"><canvas class="campcv" width="640" height="360" data-loywish="${ids.join(",")}"></canvas></div>
   <p class="meta center lwq wkgo${now}" style="${"--d:"+T.end+"ms"}">五盏水灯漂向河中央，轮到经理许愿了${prev?` · 上次许的愿是“${esc(prev.t)}"`:""}</p>
   <div class="lwopts">${LOY_WISH.map(w=>`<button class="btn wkgo${now}" style="${"--d:"+T.end+"ms"}" data-act="loywish" data-v="${w.k}">${esc(w.t)}</button>`).join("")}</div>

   <div class="mfoot"><button class="btn wkgo${now}" style="${"--d:"+T.end+"ms"}" data-act="lwclose">以后再说</button></div>`;}
function loyWishPick(k){const W=LOY_WISH.find(w=>w.k===k),L=loyOf(G);if(!W||!L)return;L.wish=k;L.wishN=(L.wishN||0)+1;L.floatTok=0;const bless=kongkaReady(G);
  UI.modal={type:"loywish",ph:"float"};UI.lwSkip=true;UI.lwF0=performance.now();AU.sfx&&AU.sfx("level");render();
  UI.lwGo=()=>{UI.lwGo=null;UI.lwF0=0;UI.modal=null;loyWishScene(W,L,bless,k);};setTimeout(()=>{if(UI.lwGo)UI.lwGo();},3800);}
function loyWishScene(W,L,bless,k){
  const S=[{n:"nar",bg:"loy_night",t:`你闭上眼睛，双手合十，许愿说“${W.t}"`}];let hid=null;
  if(W.heart){const ids=loyWishIds();const top=(G.romance&&ids.includes(G.romance)?G.romance:null)||ids.slice().sort((a,b)=>((G.F[b].bond||0)+(G.F[b].bondX||0))-((G.F[a].bond||0)+(G.F[a].bondX||0)))[0];
    hid=top;S[0].t="你闭上眼睛，双手合十，在心里静静许愿，五个人同时回过头来";S.push({n:top,f:"flustered",l:"thai",t:LOY_WISH_HEART[top]});}
  else for(const [id,f,t] of W.lines)if(G.F[id])S.push({n:id,f,l:"thai",t});
  S.push({n:"nar",t:"烟火声再次响起，五盏水灯依偎着漂走，消失在河弯处"});
  if(bless){const B=KONGKA[k];L.kongkaS=G.season||1;addMail(G,{kind:"event",ev:"kongka",wish:k,hid,from:"河神恒河女神",title:"顺流漂来的信",
      body:`一封折得整整齐齐的香蕉叶信，天没亮就漂到拳馆前的码头边，带着淡淡的茉莉花香 · “你的水灯已漂到我这里，附上的愿望是“${W.t}”，纯净之心必得祝福，收下吧” · ${B.n}: ${B.d}${k==="heart"&&hid&&G.F[hid]?` (${G.F[hid].name})`:""}`});}
  save();const done=UI.lwDone;UI.lwDone=null;playScene(S,()=>{AU.startMusic("hub");if(done)done();else render();},{bg:"river",look:"thai"});}
function gauntNextSlot(R){R.slot++;R.j=0;R.k=R.slot*3;R.hp=100;R.sta=100;if(R.slot>=3||R.k>=9)gauntFinish(R);}
function gauntFinish(R){const L=loyOf(G);R.done=true;L.runs=(L.runs||0)+1;L.best=Math.max(L.best||0,R.score);if(R.boss)L.boss=1;R.got=[];
  const tr=loyTier(R.score,R.boss);const order=["bronze","silver","gold"];
  if(tr)L.floatTok=1; /* v1.90.3: each run that reaches bronze+ earns one krathong float — no free replay button */
  if(tr){for(const k of order.slice(0,order.indexOf(tr.k)+1))if(!L.tiers[k]){L.tiers[k]=1;R.newEnd=k;L.endCast=L.endCast||{};L.endCast[k]=[...R.order];L.endBoss=L.endBoss||{};L.endBoss[k]=R.boss?1:0;R.got.push(...loyReward(k,R.order));}const nC={bronze:1,silver:2,gold:3}[tr.k]||1;for(let i=0;i<nC;i++){const c=loyCardDrop(G,R.order);if(c)R.got.push(c);else break;}}
  for(let i=0;i<9;i++)delete G.F["q_evloy_"+i];save();}
function loyReward(k,R0){const out=[];
  if(k==="bronze"){out.push("阿黛姨为全员准备了椰香饼（活动内奖励）");if(typeof PETS!=="undefined"&&PETS.otter&&typeof adoptPet==="function"&&!hasPet(G,"otter")){adoptPet(G,"otter",null,(o=>G.F[o]&&G.F[o].camp==="player"?o:"kati")(loyLeadOf(R0)));{const L=loyOf(G);if(L)L.petPend=G.pets.length-1;}out.push("小水獭跟到拳馆来了！（结局之后可以取名）");}}
  if(k==="silver"){out.push("角色资料里解锁了泰式服装");}
  if(k==="gold"){out.push("活动页面获得称号“水上市场冠军”");if(typeof loyGold==="function"){const c=loyGold(G);if(c)out.push(c);}}
  return out;}
/* v1.89.27: the first bout a girl wins on the river ring, Auntie Taew sends her Thai dress by letter — a wearable pixel outfit for the main game (looks only) */
const LOY_DRESS_NOTE={kati:"卡蒂的红色衣服，裙子的缝线我重新缝了两层，这次怎么打都不会破了",mali:"茉莉的天蓝色衣服。你在回合休息时偷偷自己补裙摆吧？所以我多加了一层里布",
 rin:"琳的绿色衣服，照你写的，改得分毫不差，步幅宽了十二厘米哦",ploy:"珀洛伊的紫色衣服，从去年就开始做，总算交到你手上了。不用拍照的时候，就穿它吧",
 fah:"珐的黑金衣服，我多加了金线，因为你说挥肘的时候，想让观众尖叫嘛"};
function loyDressMail(G,f){const L=loyOf(G);if(!L||!f||!LOY_DRESS_NOTE[f.id])return;L.dress=L.dress||{};L.dressMail=L.dressMail||{};if(L.dress[f.id]||L.dressMail[f.id])return;L.dressMail[f.id]=1;
  addMail(G,{kind:"event",ev:"dress",fid:f.id,from:"寺庙前的青木瓜沙拉店，阿黛姨",title:`泰式服装： ${f.name}`,body:`${LOY_DRESS_NOTE[f.id]} · 可作为像素服装，在拳馆、训练和拳台上穿着，可在衣柜选择，角色是 ${f.name}`});}
function gauntAfter(){const L=loyOf(G),R=L&&L.run,F=LASTF;if(!R||!F){UI.modal={type:"gaunt"};render();return;}
  const r=F.result,res=r.win==="D"?"D":r.win==="A"?"W":"L",rds=R.k===8?3:2;let pts=0,txt="";
  if(res==="W"){pts=100+(/KO|น็อก/.test(r.type||"")?60:0)+Math.max(0,rds-F.round)*30+Math.round(Math.max(0,F.A.hp)*.6);txt=/KO|น็อก/.test(r.type||"")?`KO胜 第${F.round}回合 `:"点数胜";if(R.k===8)R.boss=1;}
  else if(res==="D"){pts=30;txt="平";}else txt=/KO|น็อก/.test(r.type||"")?`KO负 第${F.round}回合 `:"判定负";
  R.log[R.k]={res,pts,txt};R.score+=pts;if(res==="W")loyDressMail(G,G.F[R.order[R.slot]]);
  if(res==="L")gauntNextSlot(R);
  else{R.hp=Math.min(100,Math.max(0,F.A.hp)+20); /* v1.90.4: +20 between bouts (was +15) now that HP comes back slower between rounds */R.sta=Math.min(100,Math.max(0,F.A.sta)+20);R.j++;R.k++;if(R.j>=3)gauntNextSlot(R);else if(R.k>=9)gauntFinish(R);}
  save();UI.modal={type:"gaunt"};render();}
Object.assign(ACT,{
  goldrematch:()=>{if(!goldRematchReady(G))return;const f=roster(G).find(f=>!f.injury);if(!f){toast("选手全都受伤了");return;}G.gangRematchAt=campWeekIndex(G)+4;save();
    playScene([{n:"nar",bg:"gang_hq",t:"早市后面的仓库，昏暗的灯光下，红盔小弟们围着地图坐着。诗里猜拳馆的人一走进来，所有人都跳了起来"},{n:"npc",who:"金盔老大",t:"敢到老子的地盘来，好大的胆子！把仓库里面清一清，今天老子要讨回来！"}],()=>startQuest({q:"gang",qk:"gang5",rematch:true},f.id,()=>{}),{bg:"gang_hq",look:"fight"});},
  redeem:()=>{const el=document.getElementById("redeemcode");redeemCode(el&&el.value);if(el)el.value="";render();},
  evloy:()=>evStartLoy(),
  gpick:d=>{const L=loyOf(G);if(!L)return;L.pick=L.pick||[];const i=L.pick.indexOf(d.v);if(i>=0)L.pick.splice(i,1);else if(L.pick.length<Math.min(3,gauntPool().length))L.pick.push(d.v);render();},
  gstart:()=>{const L=loyOf(G);if(!L)return;const P=L.pick||[];if(!P.length)return;const order=[0,1,2].map(i=>P[i%P.length]);
    L.run={order,slot:0,j:0,k:0,hp:100,sta:100,score:0,log:[],boss:0};save();render();},
  gfight:()=>{const L=loyOf(G),R=L&&L.run;if(!R||R.done)return;const f=G.F[R.order[R.slot]];const qid=evGang(G,R.k,loyBoost(f,1));
    const bk={id:"bev"+R.k,a:f.id,b:qid,week:G.week,tier:"evloy",rounds:R.k===8?3:2,ev:1,carry:{hp:R.hp,sta:R.sta},bg:"bg_loy_ring.webp"};
    UI.modal=null;const go=()=>openFight2(bk,gauntAfter),S=loyBanter(R,f);save();if(S.length)playScene(S,go,{bg:"loy_night",look:"thai"});else go();},
  gquit:()=>{const L=loyOf(G),R=L&&L.run;if(!R||R.done)return;gauntFinish(R);render();},
  loydress1:d=>{const m=(G.mail||[]).find(x=>x.id===d.v),L=loyOf(G);if(!m||!L)return;L.dress=L.dress||{};L.dress[m.fid]=1;m.done=true;AU.sfx&&AU.sfx("level");toast(`获得水灯夜泰式服装： ${G.F[m.fid].name}`);save();render();},
  loydresswear:d=>{const f=G.F[d.v];if(!f||f.camp!=="player")return;f.outfit="loy";AU.sfx&&AU.sfx("ui");save();render();},
  loyrulesok:()=>{const L=loyOf(G);if(L)L.rulesSeen=1;save();UI.modal={type:"gaunt"};render();},
  loyrules:()=>{UI.modal={type:"loyrules"};render();},
  gretry:()=>{const L=loyOf(G);if(!L)return;L.run=null;L.pick=[];render();},
});

/* ===== v1.81: Loy Krathong round 2 — Thai-dress scenes, SR cards, the krathong thief, the otter, Thai dress off-stage ===== */
const LOY_CARDS=["lk_kati","lk_mali","lk_rin","lk_ploy","lk_fah"];
(()=>{
const LOY_HINT="水灯节活动 · 水边决战获得",LG_HINT="水灯节扭蛋 · 每年只在节日期间举办";
const T=(n,f,t)=>({n,f,l:"thai",t}),N=t=>({n:"nar",t}),P=(who,t)=>({n:"npc",who,t});
Object.assign(CARDS,{
 lk_kati:{c:"kati",r:"SR",ev:1,t:"水灯节庙会的走失儿童",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("烟火声和南旺舞台上的乡村歌混在一起，肉丸摊旁边，一个小男孩在哭，手里拿着被压扁一半的面包水灯"),
  T("kati","sad","经理，那孩子已经在那里站了十分钟，都没有人去跟他说话"),
  N("你还没回答，卡蒂已经穿过人群，在小男孩面前蹲了下来，裙摆铺在地上"),
  T("kati","happy","别哭哦。我叫卡蒂，那位是经理，人很温柔哦。我们一起去找妈妈吧"),
  P("小男孩","妈妈叫我在这里等……可是水灯被踩到了，妈妈一定会生气"),
  {choice:[{t:"“我买一盏新的水灯给你”",fx:G=>{G.cash-=40;add(G,"kati","bond",2);},then:[N("在隔壁摊子买了香蕉叶水灯给他，小男孩就像按下开关一样不哭了"),T("kati","flustered","……经理，你知道吗？爷爷也是这样买水灯给我的，在我庙会走丢的时候")]},
   {t:"“让卡蒂扛在肩上吧，这样看得到妈妈”",fx:G=>add(G,"kati","bond",3),then:[N("卡蒂毫不犹豫地把小男孩扛上肩膀，裙子得稍微拉起来一点，她自己却一点都不在意"),T("kati","happy","很高吧！来找妈妈。你的眼睛比我好，让我见识一下！")]}]},
  P("小男孩","等一下……姐姐是在水边拳台跟安全帽的人打的那个吧！超级帅的！……啊，是妈妈！在椰香饼的船那边！"),
  N("妈妈跑过来一再道谢，还硬塞了两袋椰香饼到卡蒂手里"),
  P("小男孩","卡蒂姐姐……那个人是姐姐的恋人吗？"),
  T("kati","flustered","咦！？不是啦！是经理！……还没，不是……不对！好啦，快去妈妈那边！"),
  N("小男孩挥手离开，庙会中央只剩下满脸通红的卡蒂站在你旁边，手里的椰香饼还热热的"),
  T("kati","flustered","……一人一袋吧。还有……刚才我说的话，别放在心上哦，只是说错了一个字而已")]},
 lk_mali:{c:"mali",r:"SR",ev:1,t:"临时上阵的诺帕玛小姐",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("呼叫诺帕玛小姐选美参赛者的广播响了第三次，七号好像突然生病来不了"),
  N("坐在评审席的阿黛姨，注意到穿金色泰式服装的茉莉，露出了市场里谁都知道逃不掉的笑容"),
  P("阿黛姨","茉莉！就是你了。衣服也穿好了，头发也盘好了，快上台！"),
  T("mali","flustered","咦！？阿姨，茉莉只会缝东西，那种走台步不行啦！经理，救命！"),
  {choice:[{t:"“去吧，你的衣服已经是全场最漂亮的了”",fx:G=>add(G,"mali","bond",3),then:[T("mali","flustered","……你这样说，茉莉就没办法拒绝了嘛。好吧，我上！")]},
   {t:"“不想去的话，我去跟阿姨说”",fx:G=>add(G,"mali","bond",2),then:[T("mali","happy","……没关系。光是你这样说，茉莉就有勇气了。我去去就回～")]}]},
  N("舞台上的茉莉，一直跟长鼓的节奏差半拍，却还是笑容满面，连观众席都跟着笑了"),
  N("这时，三号参赛者的披肩在舞台中央断了，她脸色发白，愣在原地"),
  T("mali","happy","请不要动哦，马上就好～"),
  N("茉莉抽出插在头发里的针，三十秒就把披肩缝好了，掌声比公布结果时还响亮"),
  P("主持人","今年的评审特别奖……七号，诗里猜拳馆的茉莉小姐！"),
  N("后台，茉莉紧紧抱着花束，在码头阶梯上坐到你旁边"),
  T("mali","flustered","……经理。在舞台上，茉莉一个评审都没看，一直都只看着一个人"),
  T("mali","flustered","不可以问是谁哦！……明年的话就可以问，如果茉莉还能再站上舞台")]},
 lk_rin:{c:"rin",r:"SR",ev:1,t:"码头的合婚占卜",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("码头的算命师向琳招手，招牌写着“看手相，准到起鸡皮疙瘩 三十铢”"),
  T("rin","happy","用三十铢验证准确度。经理请负责记录，说中的话就画圈"),
  P("码头的算命师","你想太多了。爱熬夜，喜欢数字，不太跟别人说自己的感受"),
  T("rin","flustered","……四项中了三项。说不定是读了我的举止，不算"),
  P("码头的算命师","还有……卦象说，跟你合得来的人就在很近的地方，近到就像现在站在你旁边"),
  N("琳慢慢看向你，镜片映着烛光，看不见她的眼睛"),
  T("rin","happy","那种占卜准确的几率，取决于站在旁边的人数。现在……是一个人"),
  {choice:[{t:"“那准确率就是百分之百了”",fx:G=>add(G,"rin","bond",3),then:[T("rin","flustered","……样本数一，不能下结论！……不过，这个数据我不会删除")]},
   {t:"“我离远一点，让数据保持中立”",fx:G=>add(G,"rin","bond",1),then:[T("rin","pout","……不用动。控制变数请留在原位")]}]},
  T("rin","flustered","……数据不足，需要增加样本。明年可以再跟我一起来吗？为了重新验证"),
  N("琳把占卜纸仔细折好收进包包，明明她平常连收据都马上丢进垃圾桶"),
  T("rin","happy","还有，经理，有一处记录错误。最后一项，不是问号，是圈")]},
 lk_ploy:{c:"ploy",r:"SR",ev:1,t:"广告模特儿，逃亡中",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("码头上，一个穿紫色泰式服装的人躲到你身后，三个摄影师往另一个方向跑过去"),
  T("ploy","flustered","嘘！就这样别动。赞助商让我拿着水灯，笑着站了两个小时"),
  T("ploy","happy","你知道吗？连续笑两个小时，脸颊比被踢还痛"),
  N("珀洛伊贴在你背后，直到摄影师消失在人群里，才终于走出来"),
  T("ploy","sad","我拍了十年拿着水灯的照片……可是一次都没有自己放过，因为拍完就会被收回去"),
  {choice:[{t:"给她一盏阿黛姨摊子的水灯",fx:G=>{G.cash-=40;add(G,"ploy","bond",3);},then:[N("你递上香蕉叶水灯，珀洛伊像接过冠军奖杯一样，用双手接下")]},
   {t:"“在阿黛姨的摊子，自己折一盏吧”",fx:G=>add(G,"ploy","bond",3),then:[N("珀洛伊这辈子第一次折香蕉叶水灯，有一边花瓣歪了，她却不准任何人修"),T("ploy","happy","歪了也没关系，因为这是我做的")]}]},
  N("珀洛伊用微微发抖的手自己点上蜡烛，蹲下来小心翼翼地把水灯放到水上，昂贵的泰式服装裙摆湿了一半"),
  N("她合十合了很久，一直到水灯漂出十几米"),
  T("ploy","flustered","……别跟任何人说我拜了这么久，也别问我许了什么愿"),
  T("ploy","happy","愿望实现的话，明年你就会知道……走吧，摄影师要回来了")]},
 lk_fah:{c:"fah",r:"SR",ev:1,t:"天灯对决",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("河边广场上，珐和茉莉各点了一盏天灯，约好谁升得高，放烟火时就站在经理旁边"),
  T("fah","angry","珐的又大，灯芯又粗！压倒性胜利！要认输趁现在哦，茉莉！"),
  T("mali","happy","茉莉的上面写了愿望哦～ 阿黛姨说，写了愿望的天灯一定升得高"),
  T("fah","pout","那是阿姨随便讲的！……你，借笔。珐也要写"),
  {choice:[{t:"把笔给她，不偷看",fx:G=>add(G,"fah","bond",3),then:[N("珐背过身写了好久，画线涂掉两次，又用好小好小的字重新写")]},
   {t:"偷看她在写什么",fx:G=>add(G,"fah","bond",1),then:[T("fah","angry","不准看！！……不是写你啦！是泰拳！全部都是泰拳！")]}]},
  N("珐的天灯飞快升起……却卡在第一棵雨树的树枝上，像下错地方的星星，在枝头一闪一闪"),
  N("茉莉的天灯从旁边缓缓优雅地飘过，变成一个小点，混进了真正的星星里"),
  T("fah","flustered","……刚才的不算！是树太诈了！那棵树绝对站在茉莉那边！"),
  T("fah","flustered","……好啦，珐站另一边。你有两边嘛，站哪边都不算犯规"),
  N("第一发烟火在夜空绽放，你的两边都站着人，直到最后一发烟火熄灭，谁都没有要离开的意思"),
  T("fah","happy","……明年再比一次。珐会选没有树的地方，你也要来看，不准放珐鸽子！")]},
 // ===== ตู้กาชาลอยกระทง (lg:1) =====
 lg_kati_n:{c:"kati",r:"N",lg:1,t:"经理的香蕉叶水灯",hint:LG_HINT,bg:"camp",need:()=>false,steps:[
  N("水灯节的下午，卡蒂在拳馆门口折香蕉叶水灯，叶子堆到膝盖那么高"),
  T("kati","happy","经理，一起折吧！花瓣像这样对折，用牙签固定就好，很简单哦"),
  N("三十分钟后，卡蒂折了七盏，每一盏都一样漂亮。你只折了一盏，看起来像顶安全帽"),
  T("kati","flustered","……这个好帅哦！庙会上绝对不会撞款！我想放这盏，可以用我的七盏跟你换吗？")]},
 lg_kati_r:{c:"kati",r:"R",lg:1,t:"烫舌头的椰香饼",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("船上的椰香饼摊，香味飘满整个码头。明明说要减重，卡蒂却买了三盘来"),
  T("kati","happy","满月这天是特别的。丹师傅也不在，没有人看到"),
  N("卡蒂咬下热腾腾的第一口，整整僵住了三秒"),
  T("kati","sad","……好烫。舌头，烫到了。经理，我讲话，讲不好了"),
  {choice:[{t:"把椰香饼吹凉再给她",fx:G=>add(G,"kati","bond",2),then:[T("kati","flustered","……谢谢你。比点心还温柔呢……我是说帮我吹凉的人！不是点心！")]},
   {t:"“丹师傅在看哦，就站在你后面”",fx:G=>add(G,"kati","bond",1),then:[N("卡蒂吓得一抖，回头一看，后面一个人都没有"),T("kati","pout","你捉弄我，经理！这盘不分你了！")]}]}]},
 lg_kati_sr:{c:"kati",r:"SR",lg:1,t:"卡蒂的愿望",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("过了半夜，码头安静下来，只剩卡在岸边的水灯，还亮着烛光"),
  T("kati","happy","我每年都许愿拳馆能继续开下去，已经七年都是同样的愿望了。爷爷说，许很多次，神明就会记得"),
  T("kati","sad","爷爷去世那年，我没有来放。整晚一个人坐在拳馆里，总觉得一出去，连拳馆也会不见"),
  {choice:[{t:"“今年拳馆已经不会不见了”",fx:G=>add(G,"kati","bond",3),then:[T("kati","flustered","……嗯。因为有经理在")]},
   {t:"静静地听",fx:G=>add(G,"kati","bond",2),then:[N("卡蒂像是无意识地轻轻靠上你的肩膀，就这样没有再动")]}]},
  T("kati","happy","所以今年，我许了新的愿望，七年来第一次"),
  T("kati","flustered","……许了什么是秘密。不过，经理也在里面。就这样")]},
 lg_mali_n:{c:"mali",r:"N",lg:1,t:"给鱼吃的面包水灯",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("茉莉拿着一盏跟饭碟一样大的面包水灯，上面装饰着整朵真正的万寿菊"),
  T("mali","happy","是面包水灯哦，不会弄脏水，鱼也能吃。茉莉从早上五点就开始烤～"),
  N("水灯漂不到两米，就被几十条鲶鱼团团围住，连同蜡烛一起沉了下去"),
  T("mali","flustered","……愿望都还没许完！鱼的肚子比茉莉的愿望还强！经理，你笑什么啦！")]},
 lg_mali_r:{c:"mali",r:"R",lg:1,t:"量尺寸的时间",hint:LG_HINT,bg:"camp",need:()=>false,steps:[
  N("茉莉从早上就在帮全馆的人缝补披肩，针插上密密麻麻插满了针"),
  T("mali","happy","经理，不要动哦，茉莉要量尺寸了。明年帮你做一套泰式服装，跟大家一套的哦"),
  N("卷尺绕过你的肩膀，茉莉在小本子上写下数字，量到胸围时，手停住了"),
  T("mali","flustered","……这个数字，茉莉写在特别的那一页了。不准说要看本子！整本都不行！"),
  {choice:[{t:"“可以做成跟茉莉的衣服一样的颜色吗？”",fx:G=>add(G,"mali","bond",3),then:[T("mali","flustered","一样的天蓝色吗！？……可以，当然可以。新年前就会做好！")]},
   {t:"“什么颜色都好，茉莉来选”",fx:G=>add(G,"mali","bond",1),then:[T("mali","happy","那就选经理看起来最好看的颜色～ ……也就是说，全部颜色都是")]}]}]},
 lg_mali_sr:{c:"mali",r:"SR",lg:1,t:"河边的南旺舞",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("码头旁的舞台传来怀念的南旺舞曲，穿着泰式服装的人们围成圈，慢慢绕着灯火转"),
  T("mali","happy","经理！来跳舞吧！不会跳也没关系，跟在茉莉后面走，手腕像这样转就好～"),
  {choice:[{t:"加入圆圈",fx:G=>add(G,"mali","bond",3),then:[N("整首曲子你都没踩在拍子上，可是茉莉也错得一模一样，所以圆圈里只有你们两个人整整齐齐")]},
   {t:"“我先在旁边看”",fx:G=>add(G,"mali","bond",1),then:[N("茉莉一个人跳了两圈，每次经过你面前，都什么也不说地伸出手"),N("第三圈，你牵起了那只手")]}]},
  T("mali","flustered","……妈妈说过，满月之夜一起跳过舞的人，明年也能再一起跳"),
  T("mali","happy","也许是妈妈编的，不过妈妈说的话，茉莉全都相信～")]},
 lg_rin_n:{c:"rin",r:"N",lg:1,t:"屏河水灯统计",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("琳在码头按着计数器，每漂过一盏水灯就按一下"),
  T("rin","happy","这一个小时有1,284盏。泡沫塑料做的占3%，比去年减少了9%。这份数据我会交给市政府"),
  T("rin","flustered","……请不要露出那种表情，经理。我也会放水灯的，不过要等数完"),
  N("半夜一点，琳把自己小小的香蕉叶水灯当作第4,071盏放出去，自己按下了计数器")]},
 lg_rin_r:{c:"rin",r:"R",lg:1,t:"蹩脚的自拍",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("茉莉把手机塞给琳，叫她跟经理拍张照，“当作泰式服装的纪念”"),
  T("rin","flustered","我第一次自拍。前置镜头会让脸部比例变形约30%，不可信"),
  N("第一张只有下巴，第二张只有天空，第三张有一半是琳的手指"),
  {choice:[{t:"接过手机帮忙拍",fx:G=>add(G,"rin","bond",3),then:[N("第四张拍得很好。琳像拍证件照一样站得直直的，不过从照片上都看得出，她的耳朵红了"),T("rin","flustered","……请把原档传给我，用最高画质。是为了保存数据")]},
   {t:"“第三张也很可爱”",fx:G=>add(G,"rin","bond",2),then:[T("rin","pout","那是手指，不是脸……你喜欢的话，可以留着。我不阻止")]}]}]},
 lg_rin_sr:{c:"rin",r:"SR",lg:1,t:"第一百盏天灯",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("琳静静拿着天灯，等里面的空气变热，嘴唇轻轻地数着数字"),
  T("rin","happy","计算完毕。到产生足够浮力为止需要47秒，放得太早会掉下来"),
  T("rin","sad","……小时候每年都放得太早，一次都没有升起来过。爸爸说，是因为我太急躁"),
  {choice:[{t:"拿住天灯的另一边，一起数",fx:G=>add(G,"rin","bond",3),then:[N("两个人齐声数到四十七，在同一个瞬间放开了手")]},
   {t:"“今天不用急，我会等你”",fx:G=>add(G,"rin","bond",2),then:[N("琳冷静地继续数，在刚好四十七秒时放开了手")]}]},
  N("天灯一点都没有倾斜，笔直升起，加入了屏河上空几百盏灯火之中"),
  T("rin","flustered","……升起来了。这是我人生第一次"),
  T("rin","happy","新的假设：不是因为急躁，而是因为没有人陪我一起数。需要每年重新验证")]},
 lg_ploy_n:{c:"ploy",r:"N",lg:1,t:"泰式服装的广告牌",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("会场入口立着三米高的运动饮料广告牌，穿泰式服装的珀洛伊拿着水灯，笑容满面"),
  N("本人就站在那块广告牌底下，戴着鸭舌帽和口罩"),
  T("ploy","flustered","别一直盯着广告牌看……那天我困得要命。那个笑容，重拍了四十次"),
  T("ploy","happy","不过你想跟广告牌合照的话，我不阻止。因为那是我这辈子最好的笑容")]},
 lg_ploy_r:{c:"ploy",r:"R",lg:1,t:"十年前的一盏水灯",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("珀洛伊坐在码头边垂着双腿，一盏一盏看着漂过去的水灯"),
  T("ploy","sad","进黄金虎拳馆的第一年，我十二岁。大家都回家跟家人放水灯，留下来的只有我"),
  T("ploy","sad","老板给了我五十铢，叫我去买水灯。我买了，可是没有放，就这样拿着坐到蜡烛熄灭"),
  {choice:[{t:"“今年你已经不是一个人了”",fx:G=>add(G,"ploy","bond",3),then:[T("ploy","flustered","……我知道。不说也没关系的。不过，既然你说了……嗯，好吧")]},
   {t:"递给她一根备用蜡烛",fx:G=>add(G,"ploy","bond",2),then:[T("ploy","happy","怕又熄掉？……准备得真周到，跟真的助手一样")]}]}]},
 lg_ploy_sr:{c:"ploy",r:"SR",lg:1,t:"没有人认出的夜晚",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("珀洛伊把玩具店的英雄面具戴在鸭舌帽上，墨镜挂在领口，没有一个人回头看她"),
  T("ploy","happy","三个小时了，都没有人找我拍照。这样逛庙会，从小时候以来还是第一次"),
  N("珀洛伊吃了两串肉丸，射击赢了一只熊娃娃，你每次射偏，她都放声大笑"),
  {choice:[{t:"“这位英雄，射击比冠军还准呢”",fx:G=>add(G,"ploy","bond",2),then:[T("ploy","happy","因为里面就是冠军啊")]},
   {t:"“面具也很适合你，不过摘下来更漂亮”",fx:G=>add(G,"ploy","bond",3),then:[T("ploy","flustered","……幸好我戴着面具。因为现在，我的脸红透了")]}]},
  N("道别时，珀洛伊把熊娃娃塞到你手里"),
  T("ploy","flustered","帮我寄放在拳馆。哪天我当大家认识的珀洛伊当累了，就去看它……不是看你，是看熊")]},
 lg_fah_n:{c:"fah",r:"N",lg:1,t:"特大号鞭炮",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("珐抱着一个装满鞭炮的布袋，得意得像刚赢了比赛"),
  T("fah","happy","这是店里最大的！在这里一放，让全市场都知道珐来了！"),
  P("阿黛姨","银发小丫头！敢在这里放，阿姨就打你屁股！去那边放！"),
  T("fah","pout","……哦，阿姨。不对，是，阿姨。你，拿着袋子，偷偷往那边移动")]},
 lg_fah_r:{c:"fah",r:"R",lg:1,t:"大烟火",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("今晚最大的烟火就在头顶绽放，声音大到店里的玻璃都在震"),
  N("珐跳了起来，下意识地紧紧抓住你的手臂"),
  T("fah","flustered","……才不怕！是声音太大了！珐只是……怕你被吓到而已！"),
  {choice:[{t:"“那就这样抓着吧，说不定还会被吓到”",fx:G=>add(G,"fah","bond",3),then:[T("fah","flustered","……好啊！是为了你哦！完全是为了你！"),N("之后又放了十二发烟火，珐却一次都没有放开手")]},
   {t:"“有老虎刺青的冠军，居然怕烟火”",fx:G=>add(G,"fah","bond",1),then:[T("fah","angry","谁怕了！……不准跟别人说。要是传到茉莉耳朵里，珐就踢你！")]}]}]},
 lg_fah_sr:{c:"fah",r:"SR",lg:1,t:"两盏水灯",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("珐带来两盏水灯，一盏漂漂亮亮，另一盏小小的，叶子的缝线歪歪扭扭"),
  T("fah","happy","漂亮的是珐的。歪的那盏……还没决定要给谁，只是多做了一盏而已"),
  T("fah","sad","小时候每年都一个人放，每次都做两盏。想说也许会有人陪珐一起放，结果两盏都是自己放掉"),
  {choice:[{t:"“歪的那盏，可以给我吗？”",fx:G=>add(G,"fah","bond",3),then:[T("fah","flustered","……干吗选歪的！……好啦，那盏花了最多时间")]},
   {t:"“今年两个人一起放吧”",fx:G=>add(G,"fah","bond",3),then:[T("fah","flustered","……你讲得倒轻松……好啦，两个人就两个人")]}]},
  N("两盏水灯一起漂走，歪的那盏一直追着漂亮的那盏，一点都没有离开"),
  T("fah","happy","你看，小的也好好跟上了，因为珐缝得很牢。明年也做两盏，不准让珐一个人哦！")]},
 lg_team_ssr:{c:"kati",r:"SSR",lg:1,t:"农历十二月，满月之夜",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("半夜一点，庙会结束了，码头只剩下诗里猜拳馆的人，和漂在河上的无数烛光"),
  {n:"coach",t:"猜师傅每年都带我来这里。他说拳馆就跟水灯一样，没有人撑着，就会沉下去"},
  T("kati","happy","今年我们的水灯漂得最远哦，丹师傅"),
  T("mali","happy","因为是茉莉折的嘛！……卡蒂姐也帮了一点点忙"),
  T("rin","happy","在我看得到的范围内是最远的，虽然受限于眼镜的性能"),
  T("ploy","happy","明年我也会来跟这间拳馆一起放，没有赞助商，也没有镜头"),
  T("fah","happy","珐也来！明年珐的水灯会漂得最远！"),
  {choice:[{t:"“明年、后年，每年都一直一起”",fx:G=>{for(const id of ["kati","mali","rin","ploy","fah"])add(G,id,"bond",2);},then:[N("没有人回答，不过大家都稍微靠拢，重新坐在了一起")]},
   {t:"用猜师傅的旧相机拍张合照",fx:G=>{for(const id of ["kati","mali","rin","ploy","fah"])add(G,id,"bond",2);},then:[N("闪光灯亮了一下。洗出来的照片里有一半的人闭着眼睛，却没有人准许重拍")]}]},
  N("诗里猜拳馆的水灯一直漂到看不见，直到码头最后一根蜡烛熄灭，谁都没有站起来")]}});

})();
/* v1.89.24: the riverside SR card stories keep their choices, but nothing (bond, cash) leaks into the main game */
(()=>{const mute=st=>(st||[]).forEach(x=>{if(x&&x.choice)x.choice.forEach(o=>{o.fx=()=>{};mute(o.then);});});for(const k of LOY_CARDS)if(CARDS[k])mute(CARDS[k].steps);})();
function loyCardDrop(G,order){G.cards=G.cards||{};const left=LOY_CARDS.filter(k=>!G.cards[k]);if(!left.length)return null;
  const pref=(order||[]).map(id=>"lk_"+id).filter(k=>left.includes(k));const L=loyOf(G);const id=pref[0]||left[((L&&L.runs)||0)%left.length];
  G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false}; /* v1.89.24: event card — no bond or stardust carried into the main game */
  return `新SR卡：“${CARDS[id].t}”（可在图鉴查看）`;}
function loyGold(G){const L=loyOf(G);if(!L)return null;return "解锁经理的泰式服装和水灯帽（随时可以穿 · 设置 › 角色编辑）";} /* v1.91.117 (Man): the gold tier now dresses the manager */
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
const thiefAgain=G=>"下周会再来";
const tuyOn=G=>!!loyOf(G)&&thiefDaily();
const tuyReady=G=>{const L=loyOf(G);return tuyOn(G)&&L.tuyDay!==todayStr();};
function thiefFix(G){const L=loyOf(G);if(!L)return;loyYear(G);if(L.thiefFrom==null&&L.runs>0&&L.thiefWk==null)L.thiefFrom=absWeek(G);thiefMail(G);tuyMail(G);}
function tuyMail(G){if(!tuyReady(G)||loyOf(G).noTuy===todayStr().slice(0,4))return;if((G.mail||[]).some(m=>m.ev==="tuy"&&!m.done&&!m.expired))return;
  addMail(G,{kind:"event",ev:"tuy",from:"寺庙前的青木瓜沙拉店，阿黛姨",title:"阿墩的弟弟，阿堆出现了！",exp:G.week+1,
    body:"经理，这次不是阿墩，是他弟弟，红面罩的阿堆，比哥哥还坏，把整袋水灯都扛走了。他只有现在才出现，快派厉害的孩子们来"});}
const campPow=G=>{const R=roster(G).map(f=>ovr(f.a)).sort((a,b)=>b-a).slice(0,3);return R.length?R.reduce((s,x)=>s+x,0)/R.length:8;};
const campLv=G=>{const R=roster(G).map(f=>f.lvl||1).sort((a,b)=>b-a).slice(0,3);return R.length?Math.round(R.reduce((s,x)=>s+x,0)/R.length):1;};
function thiefMail(G){if(!thiefReady(G)||loyOf(G).noThief===(G.season||1))return;if((G.mail||[]).some(m=>m.ev==="thief"&&!m.done&&!m.expired))return;
  addMail(G,{kind:"event",ev:"thief",from:"寺庙前的青木瓜沙拉店，阿黛姨",title:"又是阿墩！",exp:G.week+1,
    body:"经理，一到水灯节，偷水灯的阿墩就一定会出现。昨晚也从大家的水灯里，搜刮了一整袋零钱。帮忙抓住他吧，我烤好椰香饼等你们"});}
const THIEF_SCALE={m:1.04,mt:1.07,e:.5}; /* v1.91.7: scaled to the girl who steps up (her stats + half her skill/gear edge), not the camp average — a stand-out fighter no longer flattens him */
function thiefBase(G,f){const g=typeof loyBoost==="function"?loyBoost(f):f,me=ovr(g.a)+(g.camp==="player"?THIEF_SCALE.e*hiddenEdge(g):0);return Math.max(campPow(G),me);}
function evThief(G,f,tuy){const K=QK.gang1,target=Math.max(6,thiefBase(G,f)*(tuy?THIEF_SCALE.mt:THIEF_SCALE.m)),t=Math.min(tuy?19.5:19.2,target),rng=mulberry32((G.seed^(tuy?0x7b3:0x7a1))+absWeek(G)*17);const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);const id="q_evthief";
  const nm=tuy?LOY_TUY.name:LOY_THIEF.name;const o=baseFighter(id,{name:nm,full:nm,div:"X",camp:"quest",color:tuy?"#a8202c":"#6b7a2e",potential:t+2,a});
  o.vet=Math.min(12,Math.max(0,target-ovr(a)));o.nlsk=QSK.gang.slice(0,tuy?3:2);o.sprite=tuy?"thief2":"thief";o.kind="gang1";o.grp="gang";o.lvl=campLv(G)+(tuy?2:1);o.fatigue=0;o.morale=70;G.F[id]=o;return id;}
function thiefHTML(){const pool=gauntPool(),tuy=UI.thiefK==="tuy";return `${tuy?`<h2>追捕红面罩阿堆</h2><p class="meta">3回合，不会受伤 · 比阿墩强，奖励也更多 · 赢了获得经验值和星屑 ✦（输了也有安慰奖星屑）· 只在此期间出现： ${dayTxt(THIEF_DAYS[0])} – ${dayTxt(THIEF_DAYS[1])} 每天一次</p>`:`<h2>抓偷水灯的贼</h2><p class="meta">2回合，不会受伤 · 赢了获得经验值和星屑 ✦（输了也有安慰奖星屑）· 阿墩会随拳馆变强 · 只在水灯节期间，每周1次</p>`}
  <div class="gpick">${pool.map(f=>`<button class="gpk" data-act="thiefgo" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>${isLoyGuest(f)?"来宾 · ":""}Lv.${f.lvl}</small></span></button>`).join("")}</div>
  <div class="center endbtns"><button class="btn" data-act="closeModal">以后再说</button></div>`;}
function thiefGo(fid){const L=loyOf(G);if(!L)return;const f=G.F[fid];if(!f)return;UI.modal=null;const tuy=UI.thiefK==="tuy",X=tuy?LOY_TUY:LOY_THIEF;
  const pre=[...X.pre,f.canon&&LOY_THIEF.line[fid]?{n:fid,f:"angry",l:"thai",t:LOY_THIEF.line[fid]}:{n:"nar",t:`${f.name} 走上码头，卷起袖子准备开打`}];
  playScene(pre,()=>{const qid=evThief(G,f,tuy);const bk={id:"bthief",a:fid,b:qid,week:G.week,tier:"evloy",rounds:3,ev:1,bg:"bg_loy_ring.webp"};
    openFight2(bk,()=>{const F=LASTF,win=F&&F.result&&F.result.win==="A",ko=win&&/KO|น็อก/.test(F.result.type||"");if(tuy)L.tuyDay=todayStr();else L.thiefWk=absWeek(G);delete G.F.q_evthief;
      for(const m of G.mail||[])if(m.ev===(tuy?"tuy":"thief")&&!m.done)m.done=true;
      const yr=G.season||1,xp=Math.round((win?30+10*yr:10)*(tuy?1.5:1)),du=tuy?(win?(ko?8:6):2):(win?(ko?5:4):1);if(f.camp==="player")gainXP(G,f,xp);G.dust=(G.dust||0)+du;
      /* v1.90.10 (Man): the villagers chip in when you win — Tuy ฿2,000 + ฿1,000 a year (KO +50%), Tum ฿200 */const cash=win?(tuy?Math.round((2000+1000*yr)*(ko?1.5:1)/100)*100:200):0;if(cash)G.cash+=cash;
      const rw=[cash?`资金 +${fmt(cash)}`:"",f.camp==="player"?`${f.name} EXP +${xp}`:"",`星屑 ✦ +${du}`].filter(Boolean).join(" · ");
      if(win){if(tuy)L.tuyN=(L.tuyN||0)+1;else L.thiefN=(L.thiefN||0)+1;}save();
      playScene(win?[...X.win,{n:"nar",t:tuy?`抓到阿堆了 ${L.tuyN} 次 · ${rw}`:`抓到阿墩了 ${L.thiefN} 次 · ${rw}`}]:[...X.lose,{n:"nar",t:`没关系，经验就是经验 · ${rw}`}],()=>{AU.startMusic("hub");UI.tab="home";save();render();},{bg:"river",look:"thai"});});},{bg:"river",look:"thai"});}
Object.assign(ACT,{
  loyintro:()=>{UI.modal=null;playScene(loyIntro(G),()=>{AU.startMusic("hub");render();},{bg:"river",look:"thai"});},
  loyend:d=>{const E=LOY_END[d.v];if(!E)return;const L=loyOf(G);if(L&&L.run&&L.run.newEnd===d.v)L.run.newEnd=null;UI.modal=null;
    playScene(loyEndSteps(d.v,L&&L.endCast&&L.endCast[d.v],L&&L.endBoss&&L.endBoss[d.v]),()=>{AU.startMusic("hub");const back=()=>{if(L&&L.run&&L.run.done)UI.modal={type:"gaunt"};if(L&&L.petPend!=null){UI.petName=L.petPend;L.petPend=null;save();}render();};
      if(L&&(!L.wish||L.floatTok))loyWishOpen(back);else back();},{bg:"river",look:"thai"});},
  loywish:d=>loyWishPick(d.v),lwfloatdone:()=>{if(UI.lwGo)UI.lwGo();},
  kongka:d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m||m.done)return;const B=KONGKA[m.wish];if(!B)return;m.done=true;B.fx(G,m);save();UI.modal=null;
    playScene([{n:"nar",bg:"river_dawn",t:"经理走到拳馆前的码头。晨雾还没散，昨晚的水灯又漂回了岸边，蜡烛早已熄灭，却还留着茉莉花香"},{n:"nar",t:`经理合十感谢河水 · 获得 ${B.n} · ${B.d}`}],()=>{AU.sfx&&AU.sfx("level");render();},{bg:"river_dawn",look:"casual"});},lwskip:()=>{UI.lwSkip=true;render();},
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
    return `<div class="gacha loyg soon"><span><b class="goldt">水灯节扭蛋</b> <small>开放 ${dayTxt(LOY_FEST.from)} 至 ${dayTxt(LOY_FEST.to)} · 泰式服装卡 ${all} 张 · 可以先存星屑</small></span><button class="btn sm" disabled aria-disabled="true">🔒 开放 ${dayTxt(LOY_FEST.from)}</button></div>`;}
  if(!loyFest())return "";const own=Object.keys(CARDS).filter(k=>CARDS[k].lg&&(G.cards||{})[k]).length,all=Object.keys(CARDS).filter(k=>CARDS[k].lg).length;
  return `<div class="gacha loyg"><span><b class="goldt">水灯节扭蛋</b> <small>开放至 ${dayTxt(LOY_FEST.to)} 为止 · 泰式服装卡 ${own}/${all} 张 · SSR保底还差 ${Math.max(1,LG_PITY-(G.lgPity||0))} 次 · 抽到的卡会永远留在图鉴里</small></span><button class="btn sm gold" data-act="gopen" data-v="loy">🏮 水灯节扭蛋 ${LG_COST}✦</button></div>`;}
function codeContentHTML(){const L=loyOf(G),X=typeof xmasOf==="function"&&xmasOf(G);if(!L&&!X)return "";
  return `<div class="set"><span><b>活动</b><small>随时可以回去玩</small></span><span class="obtns">${X?`<button class="btn sm" data-act="xmhub">圣诞节 ▸</button>`:""}${L?`<button class="btn sm" data-act="loyhub">水灯节 ▸</button>`:""}</span></div>`;}
function loyHubHTML(){return `<h2>水灯夜的水边决战</h2><p class="meta">全年都能玩 · 可以在这里重看开场和看过的结局</p><div class="center endbtns col">${evMailAct({})}</div>${loyGachaHTML()}`;}
Object.assign(ACT,{
  loygacha:()=>{const r=loyPull(G);if(!r){if(loySoon())toast(`水灯节抽卡开放：${dayTxt(LOY_FEST.from)}`);else if(!loyFest())toast("水灯节抽卡已结束，下次节日见");return;}AU.sfx&&AU.sfx(["SSR","SR"].includes(CARDS[r.id].r)?"level":"ui");save();UI.modal={type:"gacha",res:r};render();},
  loyhub:()=>{UI.modal={type:"loyhub"};render();},
  xmhub:()=>{const m=(G.mail||[]).find(x=>x.kind==="event"&&x.ev==="xmas");if(m)ACT.mopen({v:m.id});else{UI.modal={type:"xmhub"};render();}}, /* v1.91.520 (Man): the Christmas event was missing from the code list */
});
// v1.86: card levels — longer stories, a Lv.2 epilogue and a Lv.3 special scene (and a minigame on the SSR cards)
// choices here carry no bond effects: cards can be replayed, the bond comes from levelling the card up
const cN=t=>({n:"nar",t}),cP=(who,t)=>({n:"npc",who,t});
const CARD_LV={
 g_kati_sr:{main:[cN("画的下方，有一行颤抖的手写字：“这条腰带，给不放弃拳馆的人”"),{n:"kati",f:"sad",l:"casual",t:"爷爷是病重以后才写的。我今天第一次发现"},{n:"kati",f:"happy",l:"casual",t:"那这条腰带，就已经不只是我的了。因为经理也没有放弃拳馆"}],lv2:[cN("隔天早上，腰带的画裱了框，挂在训练场入口的上方"),{n:"coach",t:"卡蒂，为什么把这幅画挂在这里"},{n:"kati",f:"happy",l:"casual",t:"为了让大家每天早上都看到，丹师傅。看到我们是为了什么在练习"},{n:"coach",t:"……猜师傅一定在笑。孙女跟他一个样，是个死脑筋"}],lv3:[cN("某天晚上，卡蒂拿着爷爷的画，把你拉到市场深处的银匠铺"),{n:"kati",f:"happy",l:"casual",t:"叔叔，可以照这幅画做腰带吗？不是真金也没关系"},cP("银匠","这幅画……不是阿猜的字吗。四十年前，他来订过一模一样的东西，可是钱不够"),{n:"kati",f:"sad",l:"casual",t:"爷爷他……来订过吗"},cP("银匠","从那天起，我就一直留着模子，等着他回来的那一天"),{choice:[{t:"“今天，他的孙女替他来了”",then:[{n:"kati",f:"flustered",l:"casual",t:"……经理你这样说，会害我在店里哭出来的"}]},{t:"默默替卡蒂付了订金",then:[cN("后来发现的卡蒂，轻轻拍了你的肩膀三下，然后抱着你的手臂，一路抱回拳馆")]}]},cN("诗里猜拳馆的第一条仿制腰带，放在猜师傅的照片旁边，等着真正的那条来作伴"),{n:"kati",f:"happy",l:"casual",t:"爷爷，再等一下下哦。经理和我，会把真的带来"}],lv3t:"第一条腰带"},
 g_mali_sr:{main:[{n:"mali",f:"flustered",l:"casual",t:"……如果看到写经理很温柔的地方，那就没关系了，因为是真的"},cN("茉莉把信放进信封，却还没有封口"),{n:"mali",f:"sad",l:"casual",t:"茉莉每个月都给妈妈写信，可是一封都没寄过。因为她看了会担心，每封信写的都是受伤的事"},{n:"mali",f:"happy",l:"casual",t:"这个月也许可以寄吧，如果经理愿意在最后写点什么的话～"}],lv2:[cN("两周后，邮差送来一个水蓝色信封，收件人是茉莉"),{n:"mali",f:"happy",l:"casual",t:"妈妈回信了！！……说“帮我谢谢那位照顾我女儿的经理”"},{n:"mali",f:"flustered",l:"casual",t:"经理，你在茉莉的信最后写了什么啦！？妈妈在问，是不是茉莉的恋人！"}],lv3:[cN("星期天早上，一位穿茉莉花图案上衣的中年女士站在拳馆门口，提着大大的叠层便当"),{n:"mali",f:"flustered",l:"casual",t:"妈妈！？你怎么来的，先说一声嘛！"},cP("茉莉的妈妈","妈妈是来看看，女儿是不是真的过得好。信上说变胖了，得亲眼确认才行"),cN("茉莉的妈妈一整个下午坐在拳台边，看茉莉踢手靶，一句话都没有说"),cP("茉莉的妈妈","踢得比你爸爸还漂亮……妈妈不担心了。不过三餐要好好吃哦"),{choice:[{t:"“三餐我会好好盯着她吃”",then:[{n:"mali",f:"happy",l:"casual",t:"妈妈！你听到没？经理答应了哦～"}]},{t:"邀茉莉的妈妈跟全馆一起吃饭",then:[cN("五层便当十分钟就空了，丹师傅还学到了三种咖喱的做法")]}]},{n:"mali",f:"happy",l:"casual",t:"今天是茉莉今年最棒的一天，比赢比赛的日子还棒"}],lv3t:"妈妈来拳馆的日子"},
 g_rin_sr:{main:[cN("琳拿起另一支笔，把X后面的问号划掉"),{n:"rin",f:"happy",l:"casual",t:"我代入过所有的值：薪水、名声、机会。不管代入哪个，等式都不成立"},{n:"rin",f:"flustered",l:"casual",t:"没试过的值只剩一个。不过，我没有勇气写在纸上"}],lv2:[cN("隔天，同一张纸贴在录像室的白板上"),cN("最后一行改过了：“X＝这间拳馆”。不过“这间拳馆”底下，还有没擦干净的另一个词"),{n:"rin",f:"flustered",l:"casual",t:"……请不要试着读擦掉的词，只是墨水晕开了而已"}],lv3:[cN("琳用讯息传来一张行程表，标题是“野外实验 第1次”"),{n:"rin",f:"happy",l:"casual",t:"假设是：两个人去同一家咖啡馆五次，变数X就会变成常数。需要收集数据"},cN("第一次，琳把一切都记了下来；第三次变少了；第五次，连打开笔记本都忘了"),{n:"rin",f:"flustered",l:"casual",t:"……第五次没有数据。因为我在听你说话，忘记写了"},{choice:[{t:"“那得再重做五次才行”",then:[{n:"rin",f:"happy",l:"casual",t:"同意。科学上，结果必须能够重现"}]},{t:"“那么，实验的结果是？”",then:[{n:"rin",f:"flustered",l:"casual",t:"结论：X是常数。至于数值，我不告诉你"}]}]},{n:"rin",f:"happy",l:"casual",t:"第一次到第五次的实验记录，保管在上锁的抽屉里，是机密数据"}],lv3t:"假设的验证"},
 g_ploy_sr:{main:[cN("珀洛伊急忙把照片收进包包，却没有要离开的意思"),{n:"ploy",f:"happy",l:"casual",t:"妈从第二年起就不来看比赛了，说心脏受不了。可是每次比赛后，都会打电话问是赢还是输"},{n:"ploy",f:"flustered",l:"casual",t:"知道这件事的只有我们两个，别跟任何人说，尤其是珐"}],lv2:[cN("珀洛伊的下一场比赛，会场最后面，站着一个用宽檐帽遮住脸的女人"),cN("珀洛伊赢了，然后抢在向裁判行礼之前，先朝会场后方低头行礼"),{n:"ploy",f:"happy",l:"casual",t:"我知道哦。寄票给我妈的，是你吧……不用瞒了，妈全都告诉我了"}],lv3:[cN("珀洛伊把你叫到镇上的老照相馆，就是二十年前拍那张照片的店"),{n:"ploy",f:"happy",l:"casual",t:"妈说，想在旧照片旁边放一张新的，所以我来了……可是，我不想一个人拍"},cP("摄影师","这位同伴，请再靠近一点。对对。小姐笑一个，像赢了比赛那样"),{n:"ploy",f:"flustered",l:"casual",t:"像赢了那样……？我赢了从来没有笑过……这样可以吗？"},{choice:[{t:"在按下快门的瞬间偷偷做鬼脸",then:[cN("珀洛伊放声笑了出来，快门就在那一刻按下，拍到了有史以来最棒的笑容")]},{t:"站好，正常微笑",then:[cN("拍出来一张端正漂亮的照片。珀洛伊看了很久，又要求再拍一张。第二张里，她把头靠在了你的肩上")]}]},{n:"ploy",f:"happy",l:"casual",t:"包包里的照片变成两张了。旧的那张，是替我害怕的人；新的那张，是站在我旁边的人"}],lv3t:"第二张照片"},
 g_fah_sr:{main:[cN("珐一直看到彩虹完全消失，才终于转过头来"),{n:"fah",f:"happy",l:"casual",t:"妈妈以前喜欢在雨里跳舞，淋得湿透还在笑。爸爸说她很怪，可是珐觉得超帅的"},{n:"fah",f:"flustered",l:"casual",t:"到现在只要一下雨，珐就想站到广场中央。可是怕全馆的人说珐很怪"}],lv2:[cN("某天下午下起大雨，珐默默看着广场"),cN("你先走进雨里，挥手叫她"),{n:"fah",f:"happy",l:"casual",t:"你疯了吧！！……等一下，珐也要去！！"},{n:"fah",f:"flustered",l:"casual",t:"好冷……可是，好久没这么开心了"}],lv3:[cN("雨季的第一场雨，珐把大家都拉出来，诗里猜拳馆全员站在广场中央"),{n:"fah",f:"happy",l:"casual",t:"珐的规矩！一年的第一场雨，大家都要跳舞！不准逃到屋檐下！"},{n:"coach",t:"你们几个，全都会感冒……算了，我也跳一首"},{choice:[{t:"跳机器人舞给珐看",then:[{n:"fah",f:"happy",l:"casual",t:"啊哈哈哈，你是全世界跳最烂的！再一次！再一次！"}]},{t:"牵起珐的手绕着广场转",then:[{n:"fah",f:"flustered",l:"casual",t:"……转太快了！……不准放手哦"}]}]},cN("傍晚雨停了，河上又挂起彩虹。珐没有指给任何人看，因为大家已经一起在看了"),{n:"fah",f:"happy",l:"casual",t:"妈妈……珐找到愿意陪珐一起发疯的人了"}],lv3t:"雨中的舞"},
 g_team_ssr:{main:[{n:"coach",t:"这卷底片，是拳馆快倒闭那天，猜师傅买的。他说，要留着给让拳馆重新站起来的那群人拍合照"},{n:"kati",f:"sad",l:"casual",t:"……爷爷早就知道，会有这一天吗"},{n:"coach",t:"不是知道，只是相信。有时候，那比知道还要强"}],lv2:[cN("底片从照相馆洗回来了，大家围着放大的照片看"),{n:"mali",f:"happy",l:"casual",t:"茉莉闭着眼睛！！为什么没有人告诉茉莉啦！！"},{n:"rin",f:"happy",l:"casual",t:"我数过了，这张照片全员都是100%的笑容，只有丹师傅是60%"},{n:"coach",t:"我已经尽力在笑了，我的脸就长这样"}],lv3:[cN("从拍合照那天起刚好一年，丹师傅把猜师傅的旧鼓拖到广场中央"),{n:"coach",t:"猜师傅那时候，每年大家都跟着鼓声踢沙袋，跟不上拍子的人，要洗一个星期的碗"},{n:"kati",f:"happy",l:"casual",t:"我记得！我每年都跟不上，洗碗洗到手都皱了"},cN("大家都站到沙袋前，然后鼓棒被塞到了经理手里"),{n:"coach",t:"今天的鼓由经理打。拍子乱掉的话，洗碗的就是经理哦"},{n:"kati",f:"happy",l:"casual",t:"经理！请打第一下！"}],lv3t:"拳馆合为一体的节拍",mg:"bag",mgt:"为全馆打鼓带节奏"},
 g_mali_ssr:{lv2:[cN("两周后，猜也寄来一个大包裹，收件人不是茉莉，而是“经理收”"),cN("里面有两盒咸蛋、一瓶虾辣椒酱，还有一封大大的字写的信"),cN("“致经理：我请隔壁的孩子代笔。请跟茉莉说早点睡。还有，每次打电话，我女儿都在笑，谢谢你”"),{n:"mali",f:"pout",l:"casual",t:"妈妈寄给经理的，比给茉莉的还多！……茉莉才没有闹别扭哦，只有一点点啦"}],lv3:[cN("到了出夏节庆典的季节，茉莉又邀你回老家，这次妈妈在庙会摆了青木瓜沙拉摊"),cP("茉莉的妈妈","客人满满的！茉莉用那个木臼，经理用这个木臼，动作快！"),{n:"mali",f:"happy",l:"casual",t:"经理，你会舂青木瓜沙拉吗？不会也没关系，跟着庙会的鼓声舂就好"},{n:"mali",f:"happy",l:"casual",t:"要开始了哦！第一盘！"}],lv3t:"茉莉妈妈的青木瓜沙拉摊",mg:"somtam",mgt:"在庙会帮茉莉的妈妈做青木瓜沙拉"},
 g_rin_ssr:{lv2:[cN("琳每晚都在写新的笔记本，不过里面一个数字都没有"),{n:"rin",f:"happy",l:"casual",t:"这是心情的记录。今天卡蒂把饭煮焦了，茉莉笑到呛到，丹师傅偷偷喂了猫"},{n:"rin",f:"flustered",l:"casual",t:"这一页，是留给你的……写什么都可以。我不会分析，我保证"},{n:"rin",f:"flustered",l:"casual",t:"……我稍微分析了一下。字往右倾，代表是个乐观的人"}],lv3:[cN("琳拿着两支鼓棒和一张纸来到训练场，纸上写着“实验1：禁止计划”"),{n:"rin",f:"happy",l:"train",t:"请随便乱打鼓，不用预告。我只靠直觉来踢"},{n:"coach",t:"眼镜妹居然没有计划就练习，世界要毁灭了吧"},{n:"rin",f:"flustered",l:"train",t:"丹师傅请安静！……我准备好了。虽然完全不知道会来什么"}],lv3t:"没有计划的实验",mg:"bag",mgt:"随便乱打鼓，让琳靠直觉踢"},
 g_ploy_ssr:{lv2:[cN("星期天早上，珀洛伊的妈妈带着三层便当来到拳馆"),cP("珀洛伊的妈妈","珀洛伊小时候啊，怕黑，到十二岁都还开着灯睡觉呢。帮她保密哦"),{n:"ploy",f:"flustered",l:"casual",t:"妈！！……别记，现在马上从脑子里删掉"},{n:"ploy",f:"happy",l:"casual",t:"……偶尔也来我妈家坐坐。她把我赢的照片全都留着，说想给你看有拍到你的那些"}],lv3:[cN("珀洛伊带你到妈妈家，墙上贴着从第一场比赛起的照片，房间角落有一个小沙袋，皮破了，看得见里面的棉絮"),{n:"ploy",f:"happy",l:"casual",t:"这是我的第一个沙袋。小时候妈会拍手，我就跟着节奏出膝"},cP("珀洛伊的妈妈","现在没办法拍手了，手腕上了年纪啊。经理，可以请你代替我打鼓吗"),{n:"ploy",f:"flustered",l:"train",t:"……隔了二十年才又打这个沙袋。节奏，拜托你了"}],lv3t:"珀洛伊的第一个沙袋",mg:"bag",mgt:"像珀洛伊的妈妈拍手那样，为膝击打节奏"},
 g_kati_ssr:{lv2:[cN("下一场比赛后，卡蒂给你看她的手腕，上面系着一条细细的白线，是爷爷蒙空上的旧线"),{"n":"kati","f":"happy","l":"casual","t":"我分成了两条。一条是我的……另一条是经理的，请把手伸出来"},{"n":"kati","f":"flustered","l":"casual","t":"不准解开哦。爷爷说，蒙空的线，在已经不需要的时候，自己就会断掉"}],lv3:[cN("一年一度的庙会，村民拜托诗里猜拳馆跳开幕的拜师舞，可是鼓手没有来"),{"n":"kati","f":"happy","l":"thai","t":"经理，可以请你打鼓吗？像小时候爷爷打给我听的那样，慢慢的节奏"},{"n":"kati","f":"flustered","l":"thai","t":"我跟着经理的鼓声跳，准备好了！"}],lv3t:"爷爷的拜师舞鼓声",mg:"bag",mgt:"为庙会开幕，替卡蒂的拜师舞打鼓"},
 g_fah_ssr:{lv2:[cN("珐递来一张拍立得，是暴风雨过后早晨的天空，右下角有大大的签名"),{n:"fah",f:"happy",l:"casual",t:"是那天早上拍的。最漂亮的天空，是暴风雨之后的天空。给珐好好收着，不准弄丢"},{n:"fah",f:"flustered",l:"casual",t:"还有……今年雨季，晚上打雷的话，可以去敲你的门吗？才不是怕，只是问问"}],lv3:[cN("暴风雨又来了，不过这次的珐，把鼓拖到了办公室中央"),{n:"fah",f:"happy",l:"casual",t:"珐想到了！打雷的时候，你就把鼓打得更大声，珐跟着鼓声踢"},{n:"fah",f:"happy",l:"train",t:"这样珐就只听得到你的鼓声，听不到打雷。很聪明吧！"},{n:"fah",f:"flustered",l:"train",t:"开始咯！打雷来了！"}],lv3t:"盖过雷声的鼓",mg:"bag",mgt:"用鼓声盖过雷声，让珐踢"},
 lg_kati_sr:{lv2:[cN("隔天早上，卡蒂的小水灯卡在码头底下的岸边，蜡烛已经熄了"),cN("水灯底部有一张折得小小的纸，湿了一半，只看得出一个词：“经理”"),{n:"kati",f:"flustered",l:"thai",t:"不准看！！……神明已经看过了，经理就不用看了！"}],lv3:[cN("隔年的水灯节，卡蒂带来两盏水灯，一盏写着爷爷的名字，另一盏写着拳馆的名字"),{n:"kati",f:"happy",l:"thai",t:"今年我不许愿了，我是来道谢的"},{n:"kati",f:"sad",l:"thai",t:"谢谢拳馆还在。谢谢爷爷把经理带来……我真的觉得，是爷爷的功劳"},{choice:[{t:"“那今年，由我替你许愿”",then:[{n:"kati",f:"flustered",l:"thai",t:"你许了什么啊，经理……不用说！我会害羞到当场晕倒的"}]},{t:"跟卡蒂一起点亮两根蜡烛",then:[cN("风很大，蜡烛熄了三次，两个人用手挡着，终于点着了")]}]},cN("两盏水灯一起漂走，写着爷爷名字的在前面，写着拳馆名字的跟在后面"),{n:"kati",f:"happy",l:"thai",t:"明年我要做三盏，第三盏写上经理的名字哦"}],lv3t:"卡蒂的两盏水灯"},
 lg_mali_sr:{lv2:[cN("隔年，同样的南旺舞台，同样的曲子，茉莉天刚黑就在圆圈边等着"),{n:"mali",f:"happy",l:"thai",t:"你看！妈妈说得没错吧！今年又可以一起跳舞了哦～"},{n:"mali",f:"flustered",l:"thai",t:"……今年经理连拍子都对上了，偷偷练习过吧"}],lv3:[cN("南旺舞的主办人来找茉莉，说带领圆圈的领舞突然生病，来不了了"),cP("南旺舞主办人","穿黄衣服的小姐，可以代替她带领大家吗？我看你漂亮的舞已经看了两年了"),{n:"mali",f:"flustered",l:"thai",t:"是说茉莉吗！？茉莉只是模仿妈妈跳，没有学过……"},{choice:[{t:"“圆圈里茉莉跳得最漂亮，去吧”",then:[cN("茉莉用发抖的手站到圆圈最前面，可是音乐一开始，整个圆圈都跟着她的手转了起来")]},{t:"“我会在最前排跳”",then:[cN("你在最前面跳着，茉莉每一拍都看向你，连自己在带领圆圈都忘了")]}]},cN("曲子结束，整个广场响起掌声，主办人递来一个茉莉花环"),{n:"mali",f:"happy",l:"thai",t:"这个茉莉要带回去给妈妈……还有，一半是经理的哦～"}],lv3t:"带领圆圈的舞者"},
 lg_rin_sr:{lv2:[cN("隔天晚上，琳传来一个表格档案，名称是“天灯实验结果_v2”"),{n:"rin",f:"happy",l:"thai",t:"我一个人又试放了三盏天灯，三盏都掉下来了"},{n:"rin",f:"flustered",l:"thai",t:"统计上的结论：让天灯升起来的变数，是你。明年也请再跟我一起数"}],lv3:[cN("隔年的水灯节，琳搬着装了一百盏天灯的纸箱出现"),{n:"rin",f:"happy",l:"thai",t:"第一盏已经升上去了，剩下的九十九盏，是补偿没有升起来的那些年，我倒推计算过了"},cN("两个小时后，两个人数到四十七，数了九十九次，每一盏天灯都笔直升起"),{choice:[{t:"“最后一盏，要不要倒着数？”",then:[{n:"rin",f:"happy",l:"thai",t:"从四十七倒数……我没有做过。是新的变数呢，有意思"}]},{t:"“最后一盏，琳想放的时候就放”",then:[{n:"rin",f:"flustered",l:"thai",t:"……不用数吗？我从来没有不数就放开过任何东西"}]}]},cN("第一百盏天灯升起，混进星星里，再也分不出来"),{n:"rin",f:"happy",l:"thai",t:"一百盏，完成了……明年再从一开始数吧，一起"}],lv3t:"第一百盏天灯"},
 lg_ploy_sr:{lv2:[cN("隔周，水灯节的熊娃娃坐在了诗里猜拳馆的奖杯架上"),cN("有一天，熊不见了，留下一张纸条：“借走一晚抱着睡，明天晚上还 — 英雄”"),{n:"ploy",f:"flustered",l:"thai",t:"……我不知道哦，是哪里的英雄呢"}],lv3:[cN("隔年的水灯节，诗里猜拳馆门口放着两个英雄面具，纸条上写着“九点，寺庙前”"),{n:"ploy",f:"happy",l:"thai",t:"今年英雄有两个，这样两个人都不会被认出来"},cN("两个英雄把会场逛了个遍。珀洛伊射飞镖输给八岁的孩子，却一句抱怨都没有"),{choice:[{t:"邀她在放烟火时摘下面具",then:[{n:"ploy",f:"flustered",l:"thai",t:"……要是被认出来怎么办？"},cN("没有人回头，大家都仰望着烟火。看着珀洛伊的，只有你一个")]},{t:"戴着面具看烟火",then:[{n:"ploy",f:"happy",l:"thai",t:"看烟火的英雄。没有照片，也没有签名……要是今晚能再长一点就好了"}]}]},{n:"ploy",f:"happy",l:"thai",t:"明年也这样吧，英雄两个人，别带其他人来"}],lv3t:"两位英雄，重返庙会"},
 lg_fah_sr:{lv2:[cN("庙会后，珐传来一张照片，在水道尽头的水门，两盏水灯紧靠在一起卡在那里"),{n:"fah",f:"happy",l:"thai",t:"你看！一直到最后都黏在一起呢。珐特地去看了，走了两公里耶！"},{n:"fah",f:"flustered",l:"thai",t:"……才不是担心。只是想知道歪的那盏有没有事"}],lv3:[cN("隔年的水灯节，珐从中午就在拳馆的廊边缝水灯，这次有三盏"),{n:"fah",f:"pout",l:"thai",t:"不要问！……好啦，第三盏是你的。你自己也要缝，珐只缝了一半"},cN("第三盏水灯比去年歪的那盏还要歪，珐笑到流眼泪"),{choice:[{t:"“歪的比较好，一看就知道是谁的”",then:[{n:"fah",f:"happy",l:"thai",t:"说得也是！找遍整条河，这么丑的也只有这一盏！"}]},{t:"“可以帮我缝直一点吗？”",then:[{n:"fah",f:"flustered",l:"thai",t:"……手把手一起缝也可以啦。珐很温柔这件事，不准跟别人说哦"}]}]},cN("三盏水灯并排漂走，漂亮的那盏在前面，歪的两盏紧紧跟着，一点都没有离开"),{n:"fah",f:"happy",l:"thai",t:"再也没有人要一个人放了呢，珐也是，歪掉的水灯也是"}],lv3t:"第三盏水灯"},
 lg_team_ssr:{lv2:[cN("水灯节夜晚的合照洗出来了，因为闪光灯，全员都是红眼睛"),{n:"fah",f:"happy",l:"thai",t:"啊哈哈哈，大家都好像鬼！珐最喜欢这张照片！"},{n:"ploy",f:"happy",l:"thai",t:"可以给我一张吗……没有要拿来做什么，只是留着"}],lv3:[cN("隔年，市政府请诗里猜拳馆在大水灯游行的最前面，担任长鼓队"),{n:"coach",t:"鼓队全员要踩着同样的拍子走。走错的话，全镇都看得到"},{n:"rin",f:"happy",l:"thai",t:"曲子我分析过了，每分钟132拍，误差容许到三十毫秒"},{n:"fah",f:"happy",l:"thai",t:"珐要打最大的鼓！"},{n:"ploy",f:"flustered",l:"thai",t:"……我在最前面举旗子就好，我不跳舞"},cN("经理负责打领头的鼓，全队的人都在等着"),{n:"kati",f:"happy",l:"thai",t:"经理！请打第一下！"}],lv3t:"诗里猜拳馆长鼓队",mg:"bag",mgt:"打长鼓带领游行队伍"},
};
Object.entries(CARD_LV).forEach(([id,X])=>{const C=CARDS[id];if(!C)return;if(X.main&&!C.mainDone){C.steps=C.steps.concat(X.main);C.mainDone=1;}C.lv2=X.lv2;C.lv3=X.lv3;C.lv3t=X.lv3t;if(X.mg){C.mg=X.mg;C.mgt=X.mgt;}C.rev=1;});
// v1.86 batch 2: one-copy story cards can't level, so their own stories grow instead (✦NEW for readers who saw the short version)
const CARD_MAIN={
 e_beatploy:[{n:"nar",t:"卡蒂还戴着拳套就走进房间，在门口停了下来"},{n:"kati",f:"happy",l:"fight",t:"珀洛伊姐……我是来道谢的。要是姐姐没有那么强，我也不会变得这么强"},{n:"ploy",f:"flustered",l:"fight",t:"……来跟刚输掉的对手道谢？诗里猜拳馆的人，全都很怪"},{n:"nar",t:"珀洛伊伸出还缠着一半缠手带的手，卡蒂紧紧握住了那只手"},{n:"ploy",f:"happy",l:"fight",t:"下次不用道谢，只要痛痛快快地打一场"}],
 e_fahjoin:[{n:"nar",t:"第一个晚上，珐睡不着，偷偷溜出来，坐在拳馆门口的长椅上"},{n:"fah",f:"sad",l:"casual",t:"好安静……在黄金虎，整个晚上都是电扇声和教练的吼声，珐好像已经习惯吵了"},{n:"coach",t:"（丹师傅把一杯热可可放在旁边）睡不着就喝这个。这间拳馆每晚都这么安静，很快就会习惯的"},{n:"fah",f:"flustered",l:"casual",t:"……丹师傅，你比珐想的还温柔嘛。珐说过这种话，不准跟别人说哦"},{n:"fah",f:"happy",l:"casual",t:"明天珐要比谁都早起！第一份煎蛋卷，绝对是珐的！"}],
 e_ployjoin:[{n:"nar",t:"三周后，珀洛伊把拐杖靠在墙上，第一次用自己的脚走了起来"},{n:"kati",f:"happy",l:"casual",t:"珀洛伊姐走路了！！茉莉！琳姐！快来！"},{n:"ploy",f:"flustered",l:"casual",t:"安静点，卡蒂……只是走路而已，又不是当上世界冠军"},{n:"ploy",f:"happy",l:"casual",t:"不过……除了赢以外，有人为我的事高兴，这里还是第一次"},{n:"ploy",f:"happy",l:"casual",t:"以后茶由姐姐来泡，每天早上五点，不准睡过头"}],
 h_kati:[{n:"nar",t:"十分钟后，卡蒂的房门又打开了一点点"},{n:"kati",f:"flustered",l:"casual",t:"……我忘了说，晚安"},{n:"nar",t:"门砰地关上，听得到卡蒂扑到床上的声音"},{n:"coach",t:"（隔壁房间传来）都半夜了！是要睡觉还是要打鼓，选一个！"},{n:"kati",f:"happy",l:"casual",t:"对不起，丹师傅！……我太高兴，忍不住就"}],
 h_mali:[{n:"nar",t:"茉莉封好信封，拉着你走到市场前的邮筒"},{n:"mali",f:"flustered",l:"casual",t:"一起投进去吧。一、二……经理！茉莉还没说“三”耶！"},{n:"nar",t:"信在邮筒里，咚地发出小小的声音落下"},{n:"mali",f:"happy",l:"casual",t:"寄出去了……真的寄出去，是人生第一次"},{n:"mali",f:"happy",l:"casual",t:"已经逃不掉了哦，经理。妈妈在等你去打招呼～"}],
 h_rin:[{n:"nar",t:"琳合上笔记本，整本推到你面前"},{n:"rin",f:"happy",l:"casual",t:"这本笔记，请你拿着。最重要的数据，应该放在相关变数的旁边"},{n:"rin",f:"flustered",l:"casual",t:"第十四本的第一页，我会写新的算式，变数有两个"},{n:"rin",f:"happy",l:"casual",t:"第二个变数是谁，不用猜。答案已经坐在这里了"}],
 h_ploy:[{n:"nar",t:"珀洛伊又捡起一颗扁石头，递给了你"},{n:"ploy",f:"happy",l:"casual",t:"换你了。要是跳超过七下，奖励是……嗯，还没决定。之后再想"},{n:"nar",t:"你的石头跳了三下就沉了"},{n:"ploy",f:"happy",l:"casual",t:"啊哈哈，三下。没关系，明天再练，同样的地方，同样的时间"},{n:"ploy",f:"flustered",l:"casual",t:"……不是约你约会哦，是练习打水漂。懂吗？"}],
 h_fah:[{n:"nar",t:"全馆的人躲在窗后偷看，卡蒂和茉莉的悄悄话，比普通人的喊叫声还大"},{n:"fah",f:"pout",l:"casual",t:"那些人在偷看！！……好啊！珐才不会害羞！"},{n:"fah",f:"flustered",l:"casual",t:"……虽然有一点点害羞"},{n:"nar",t:"珐像裁判举起胜者的手一样，拉起你的手，高举向天空"},{n:"fah",f:"happy",l:"casual",t:"珐宣布！诗里猜拳馆的经理，已经是雨后的珐的人了！有意见的人，来跟珐单挑！"}],
 m_baghard:[{n:"nar",t:"那天晚上，那张空白的行程表真的贴到了琳房间的墙上，下面有小小的字"},{n:"nar",t:"“没有任何地方需要修正的一天 — 这支队伍，已经够强了”"},{n:"rin",f:"happy",l:"casual",t:"你看到了吗……那么小的字你也看得见，视力太好了，经理"}],
 m_livehot:[{n:"nar",t:"第三十一位客人，是青木瓜沙拉店的阿黛姨"},{n:"npc",who:"阿黛姨",t:"没关系，阿姨可以等下一批货。在衣服上写大家的签名吧"},{n:"fah",f:"happy",l:"casual",t:"珐的签名最大！写满整个背！"},{n:"rin",f:"happy",l:"casual",t:"我在右下角写小小的，留出全员的位置……照计算好的比例"}],
 e_champ:[{n:"nar",t:"隔天早上，整条巷子的人都聚到拳馆门口，阿黛姨带了三臼青木瓜沙拉，银匠叔叔带来包腰带用的绸布"},{n:"kati",f:"happy",l:"casual",t:"怎么来了这么多人！？……是来看腰带的吗？"},{n:"coach",t:"是来看起死回生的拳馆啊。十年前，这条巷子里没有一个人相信，诗里猜能撑下来"},{n:"nar",t:"卡蒂把腰带高举过头，整条巷子响起掌声，连隔壁的斗鸡都跟着叫了起来"},{n:"kati",f:"happy",l:"casual",t:"明年也要来看哦！诗里猜会带第二条回来！"}],
};
Object.entries(CARD_MAIN).forEach(([id,L])=>{const C=CARDS[id];if(!C||C.mainDone2)return;C.steps=C.steps.concat(L);C.mainDone2=1;C.rev=Math.max(C.rev||0,1);});
// v1.86 batch 3: N/R cards — gacha/Loy cards gain Lv.2 epilogues and Lv.3 scenes, story cards grow their main story
const CARD_LV3={
 g_kati_n:{main:[{n:"kati",f:"happy",l:"casual",t:"这条是茉莉的，这条是琳姐的，我全都认得出来，看大拇指的地方是怎么破的"},{n:"nar",t:"风一吹，一条缠手带从晒衣绳上脱落，刚好掉在你的肩膀上"},{n:"kati",f:"flustered",l:"casual",t:"啊，那条是我的！……经理，可以帮我重新夹好吗"}],lv2:[{n:"nar",t:"傍晚，卡蒂收下晒干的缠手带，一圈圈卷好，排进篮子里"},{n:"kati",f:"happy",l:"casual",t:"经理帮我夹的那条，我下一场比赛要用"},{n:"kati",f:"flustered",l:"casual",t:"……没有什么特别的意思哦，只是它晒得最干而已"}],lv3:[{n:"nar",t:"拳馆的纪念日，卡蒂递来一个布袋，里面是一副新的红色缠手带"},{n:"kati",f:"happy",l:"casual",t:"是用第一场比赛的奖金买的，我收了整整一年"},{n:"kati",f:"happy",l:"casual",t:"经理也得学会缠才行，我来教你。先左手，手腕绕三圈"},{choice:[{t:"伸出手让她缠",then:[{n:"nar",t:"卡蒂缠得非常慢，比给自己缠时慢了三倍，可是谁都不着急"}]},{t:"“我自己会缠，卡蒂在旁边看就好”",then:[{n:"kati",f:"happy",l:"casual",t:"缠错了！松松垮垮的……借我，我重新缠"}]}]},{n:"kati",f:"happy",l:"casual",t:"这样我们连缠手带的颜色都一样了，真的是同一队的"}],lv3t:"新的缠手带"},
 g_mali_n:{main:[{n:"nar",t:"手里最后一颗糖，茉莉没有分出去，收进了衬衫口袋"},{n:"mali",f:"flustered",l:"train",t:"这颗是经理的……最酸的罗望子口味，茉莉选的哦～"}],lv2:[{n:"nar",t:"隔周，茉莉老家寄来包裹，里面是三打罗望子糖"},{n:"mali",f:"happy",l:"casual",t:"妈妈寄来的！说“也分给经理哦”……妈妈怎么会知道啊"},{n:"mali",f:"flustered",l:"casual",t:"……那颗糖的事，茉莉没有跟妈妈说哦，真的没有说"}],lv3:[{n:"nar",t:"假日下午，茉莉占领了拳馆厨房，把罗望子和糖一起熬煮，全馆都是甜甜的香味"},{n:"mali",f:"happy",l:"casual",t:"是妈妈的食谱哦，煮到有黏性再搓圆，经理也帮忙搓吧"},{n:"nar",t:"茉莉的糖每颗都一样圆。你的有爱心、有星星，还有谁都看不出是什么形状的"},{choice:[{t:"“这个是茉莉的形状”",then:[{n:"mali",f:"flustered",l:"casual",t:"哪里像茉莉了！？……不过，这颗茉莉不吃，要留着"}]},{t:"边搓边偷吃试味道",then:[{n:"mali",f:"flustered",l:"casual",t:"经理！你已经吃了五颗了！……好吃吗？"}]}]},{n:"mali",f:"happy",l:"casual",t:"明年茉莉要把这个食谱做的糖寄给妈妈，写上经理也帮忙搓了"}],lv3t:"妈妈的糖果食谱"},
 g_rin_n:{main:[{n:"nar",t:"那一周，琳的统计页上，绿色墨水比平常任何一周都多"},{n:"rin",f:"happy",l:"casual",t:"绿色多的那一周，选手成绩提升8%。建议你以后继续保持笑容，这是为了拳馆"}],lv2:[{n:"nar",t:"琳的绿笔写到一半，没水了"},{n:"rin",f:"flustered",l:"casual",t:"……比红色和蓝色加起来还快用完，这是意料之外的数据"},{n:"nar",t:"隔天早上，琳的桌上放着一打绿笔，没有署名"},{n:"rin",f:"happy",l:"casual",t:"……谢谢你。虽然不知道是谁，那位很爱笑的人"}],lv3:[{n:"nar",t:"琳站在文具店前，在两支笔之间犹豫了十五分钟"},{n:"rin",f:"flustered",l:"casual",t:"我想加第四种颜色。要记录的是……你不是对选手，而是对我笑的时间"},{n:"rin",f:"happy",l:"casual",t:"变数必须分开，不然数据会混在一起"},{choice:[{t:"选粉红色",then:[{n:"rin",f:"flustered",l:"casual",t:"粉红色……一点都不正式。不过，我会用"}]},{t:"选紫色",then:[{n:"rin",f:"happy",l:"casual",t:"紫色在红色和蓝色之间，在失误和命中之间……刚刚好"}]}]},{n:"nar",t:"隔周，琳的统计页上出现了第四种颜色，不多，却每天都有"}],lv3t:"第四种颜色"},
 g_ploy_n:{main:[{n:"nar",t:"你默默坐到珀洛伊旁边，没有对猫伸手"},{n:"nar",t:"两分钟后，猫自己走回来，用头蹭了蹭珀洛伊的膝盖"},{n:"ploy",f:"flustered",l:"casual",t:"……它会回来，是因为你安静地坐在旁边，不是姐姐的功劳"}],lv2:[{n:"nar",t:"那只猫每天傍晚，都会在珀洛伊来跑步的时间，准时在码头等着"},{n:"ploy",f:"happy",l:"casual",t:"我给它取了名字，叫“裁判”。因为它盯着姐姐跑步的样子，像在打分数"},{n:"ploy",f:"flustered",l:"casual",t:"……不准笑，这名字很好吧"}],lv3:[{n:"nar",t:"下了一整夜大雨，早上，珀洛伊站在诗里猜拳馆门口，雨衣胸口探出一只湿透的猫"},{n:"ploy",f:"sad",l:"casual",t:"黄金虎禁止养动物……你们拳馆可以收留它吗？只要一阵子就好"},{n:"coach",t:"这间拳馆啊，无处可去的家伙谁都收，猫也一样。给我"},{choice:[{t:"“珀洛伊也可以每天来看裁判哦”",then:[{n:"ploy",f:"happy",l:"casual",t:"……每天都可以？那姐姐每天傍晚都跑步经过这里"}]},{t:"从珀洛伊的雨衣里把猫抱过来",then:[{n:"nar",t:"猫一点都没有挣扎，只是一直回头看珀洛伊，小声地叫着"}]}]},{n:"ploy",f:"happy",l:"casual",t:"拜托你了，裁判……也替姐姐照顾这间拳馆的经理吧"}],lv3t:"裁判的搬家"},
 g_fah_n:{main:[{n:"nar",t:"第三十一张照片，珐拉住你的手臂，把你拉进画面里"},{n:"fah",f:"happy",l:"casual",t:"就是这张，就是这张！珐的脸最怪，可是珐最喜欢！"},{n:"fah",f:"flustered",l:"casual",t:"……禁止上传。珐要自己设成桌布，不准给别人看"}],lv2:[{n:"nar",t:"三天后，茉莉偷看到在休息室睡着的珐的手机画面"},{n:"mali",f:"happy",l:"casual",t:"珐姐把两个人的照片设成桌布了！！茉莉看到了！！"},{n:"fah",f:"flustered",l:"casual",t:"茉莉！！！……才不是两个人的照片！那只是……有人擅自入镜！"}],lv3:[{n:"nar",t:"隔年的庙会，珐把你拉进大头贴机，帘子拉上，只剩两个人和一个四方形的画面"},{n:"fah",f:"happy",l:"casual",t:"这个可以拍四张！珐从昨晚就在想姿势了。先来，生气的猫！"},{n:"nar",t:"第一张是生气的猫，第二张是对镜头出拳，第三张是笑到忘了姿势的珐"},{choice:[{t:"第四张，两个人一起比爱心",then:[{n:"fah",f:"flustered",l:"casual",t:"……这个姿势珐没有练过！……好啦，只能一张哦"}]},{t:"第四张，像举起冠军奖杯一样把珐抱起来",then:[{n:"fah",f:"happy",l:"casual",t:"呀啊！珐是奖杯吗！？……是全世界最漂亮的奖杯吧！"}]}]},{n:"fah",f:"happy",l:"casual",t:"这张贴纸珐要贴在手机背面，有人问的话，就说是练习搭档"}],lv3t:"大头贴机"},
 lg_kati_n:{lv2:[{n:"nar",t:"你那盏像安全帽的水灯，比卡蒂漂亮的七盏漂得还要远"},{n:"kati",f:"happy",l:"thai",t:"你看到了吗！？安全帽造型比较抗风！我要把做法记下来"},{n:"kati",f:"flustered",l:"thai",t:"……明年也要再折一盏哦。我以后不放漂亮的了"}],lv3:[{n:"nar",t:"隔年的水灯节，卡蒂在拳馆门口卖水灯，招牌写着“安全帽造型水灯 经理亲传”"},{n:"kati",f:"happy",l:"thai",t:"卖得超好的！巷子里的孩子们超喜欢，说像选手一样很帅"},{n:"nar",t:"庙会快结束时，水灯只剩一盏，卡蒂一整晚都把它放在自己身边"},{choice:[{t:"“最后一盏不卖吗？”",then:[{n:"kati",f:"flustered",l:"thai",t:"这盏不卖，因为是经理折的……这盏，我要跟经理一起放"}]},{t:"跟卡蒂一起数营业额",then:[{n:"nar",t:"卡蒂把一半的营业额捐给寺庙，剩下的一半买椰香饼请全馆吃"}]}]},{n:"kati",f:"happy",l:"thai",t:"今年我什么愿都没许，因为已经全都得到了"}],lv3t:"拳馆门口的水灯摊"},
 lg_kati_r:{lv2:[{n:"nar",t:"隔天，卡蒂一整天都口齿不清，每句话听起来都像含着糖在说"},{n:"coach",t:"卡蒂，你今天讲什么我完全听不懂。吃了烫嘴的椰香饼吧？"},{n:"kati",f:"flustered",l:"thai",t:"没油，当西傅！我没油粗什么椰香饼！"}],lv3:[{n:"nar",t:"隔年，同一艘船的椰香饼摊人手不够，老板娘看到卡蒂，向她招手"},{n:"npc",who:"卖椰香饼的阿姨",t:"这不是去年烫到舌头的小姑娘吗！来帮忙倒面糊吧，免费让你吃"},{n:"nar",t:"卡蒂倒面糊，你负责起模。第一盘歪歪扭扭，到了第三盘，已经漂亮得让阿姨称赞"},{choice:[{t:"给卡蒂吃之前，先把椰香饼吹凉",then:[{n:"kati",f:"flustered",l:"thai",t:"……今年没有烫到舌头，换成脸在发烫"}]},{t:"跟卡蒂比赛谁起模起得漂亮",then:[{n:"kati",f:"happy",l:"thai",t:"我赢了！……阿姨说是平手。阿姨，你偏心经理！"}]}]},{n:"kati",f:"happy",l:"thai",t:"明年满月的晚上，也来帮阿姨的忙吧。自己烤的，好吃多了"}],lv3t:"经理做的椰香饼"},
 lg_mali_n:{lv2:[{n:"nar",t:"隔年，茉莉烤了两盏面包水灯，一盏大，一盏小"},{n:"mali",f:"happy",l:"thai",t:"先丢小的，把鱼引到那边去，这样大的就能一直漂到许完愿～"},{n:"mali",f:"flustered",l:"thai",t:"这可是花了一年想出来的作战哦，不准笑"}],lv3:[{n:"nar",t:"茉莉的作战只撑了三秒，河里最大的那条鲶鱼对小的看都不看，直接来吃大的"},{n:"mali",f:"flustered",l:"thai",t:"这条鱼比茉莉还聪明！！经理，救命！"},{choice:[{t:"把自己的面包水灯给茉莉",then:[{n:"mali",f:"happy",l:"thai",t:"经理也烤了吗！？……好歪哦。不过这样，鱼也会怕得不敢吃～"}]},{t:"帮忙让茉莉能更快许完愿",then:[{n:"nar",t:"两个人用这辈子最快的速度合十许愿，在水灯沉下去的前一刻，刚好赶上"}]}]},{n:"mali",f:"happy",l:"thai",t:"明年也烤一份给鱼，一盏给鱼，一盏给我们"}],lv3t:"河里的鲶鱼大王"},
 lg_mali_r:{lv2:[{n:"nar",t:"一个月后，经理桌上放着一个布包，里面是跟茉莉的衣服同色的棉布衣"},{n:"mali",f:"happy",l:"thai",t:"穿穿看！……刚刚好！茉莉的卷尺不会说谎～"},{n:"mali",f:"flustered",l:"thai",t:"……特别那一页上的数字，也没有说谎哦"}],lv3:[{n:"nar",t:"隔年的水灯节，诗里猜拳馆全员穿着茉莉缝制的服装，走在大水灯游行队伍里"},{n:"npc",who:"游行主持人",t:"是泰拳馆诗里猜！今年游行最漂亮的服装，请问是哪位做的！"},{n:"mali",f:"flustered",l:"thai",t:"是茉莉！……花了一个月，手指被针扎了十七次"},{choice:[{t:"拉起茉莉的手高举，请大家给她掌声",then:[{n:"mali",f:"happy",l:"thai",t:"经理！……整条街的人，都在为茉莉鼓掌～"}]},{t:"“这套衣服是游行队伍里最漂亮的”",then:[{n:"mali",f:"flustered",l:"thai",t:"当然是最漂亮的，因为那套，茉莉放了最多心意"}]}]},{n:"mali",f:"happy",l:"thai",t:"明年茉莉要帮整条巷子的人都做一套，这样就有我们拳馆自己的游行队伍了"}],lv3t:"游行队伍的整套服装"},
 lg_rin_n:{lv2:[{n:"nar",t:"三天后，市政府打电话给琳，说想把她的数据用在减少泡沫塑料水灯的告示牌上"},{n:"rin",f:"happy",l:"thai",t:"我的数据会刊登在河边的告示牌上，红色的数字，大小一米"},{n:"rin",f:"flustered",l:"thai",t:"……我请他们在下面放上诗里猜拳馆的名字，不是我自己的名字"}],lv3:[{n:"nar",t:"隔年的水灯节，琳当上了市里水灯计数义工的队长，脖子上挂着名牌"},{n:"rin",f:"happy",l:"thai",t:"今年我有一位助手，职称是统计助手。码头左侧由你负责"},{n:"nar",t:"半夜一点，两边的数字只差了三"},{choice:[{t:"“是我这边数错了”",then:[{n:"rin",f:"happy",l:"thai",t:"误差0.07%，以新手来说很优秀"}]},{t:"“那三盏，会不会是我们自己的？”",then:[{n:"rin",f:"flustered",l:"thai",t:"……找到了。我一开始就先数了我们两个人的水灯，那是私人数据"}]}]},{n:"rin",f:"happy",l:"thai",t:"明年也请当我的助手。这个职位，不对其他人招募"}],lv3t:"水灯计数义工"},
 lg_rin_r:{lv2:[{n:"nar",t:"琳把手机里的照片全部重看一遍，删掉了只拍到下巴的那张"},{n:"rin",f:"flustered",l:"thai",t:"画面有一半是手指的那张，我不删……因为那是我人生第一张，想跟某个人一起入镜的照片"},{n:"rin",f:"happy",l:"thai",t:"我会学习自拍，已经看了三篇文章"}],lv3:[{n:"nar",t:"隔年，琳把手机举成四十五度，把脸转向灯光，在心里数到三"},{n:"rin",f:"happy",l:"thai",t:"这个角度，脸部比例的变形最小，侧面的光可以减少眼下的阴影。数到三请笑"},{n:"nar",t:"照片完美无缺，琳默默盯着屏幕看"},{choice:[{t:"“比手指那张漂亮呢”",then:[{n:"rin",f:"flustered",l:"thai",t:"……可是我，比较喜欢手指那张。没有统计上的理由"}]},{t:"趁琳放松的瞬间再拍一张",then:[{n:"rin",f:"flustered",l:"thai",t:"这不在流程里！……那张照片，也请传给我"}]}]},{n:"rin",f:"happy",l:"thai",t:"这两张，我存进了名为“重要数据”的文件夹"}],lv3t:"照流程的自拍"},
 lg_ploy_n:{lv2:[{n:"nar",t:"你真的跟广告牌拍了照，传给了珀洛伊"},{n:"ploy",f:"happy",l:"thai",t:"（回传一张大笑的老虎贴图）……可以设成头像哦，有胆量的话"},{n:"ploy",f:"flustered",l:"thai",t:"（五分钟后）等等，开玩笑的！不准真的设！"}],lv3:[{n:"nar",t:"隔年，饮料公司说想重拍泰式服装的广告牌，珀洛伊只提了一个条件：在诗里猜拳馆拍"},{n:"npc",who:"广告摄影师",t:"珀洛伊小姐，可以像去年那样笑吗？那个笑容，评价非常好"},{n:"ploy",f:"flustered",l:"thai",t:"那个笑容重拍了四十次耶……喂，你可以站到摄影机后面吗？"},{choice:[{t:"在摄影机后面做鬼脸",then:[{n:"nar",t:"珀洛伊从第一张就笑容满面，摄影师说，这是他工作以来最快的一次拍摄"}]},{t:"站在摄影机后面，只是点点头",then:[{n:"nar",t:"珀洛伊看着你，自然地笑了，第三张就拍到了要用的照片"}]}]},{n:"ploy",f:"happy",l:"thai",t:"新广告牌的角落，也有诗里猜拳馆的标志，是我要求的，就当场地费"}],lv3t:"在诗里猜拍新广告牌"},
 lg_ploy_r:{lv2:[{n:"nar",t:"那天晚上，珀洛伊放了今年的水灯，里面放进一张折得小小的纸"},{n:"ploy",f:"sad",l:"thai",t:"是十几年前的收据，五十铢，我一直放在包包里"},{n:"ploy",f:"happy",l:"thai",t:"该放手了……那盏水灯，终于漂走了"}],lv3:[{n:"nar",t:"隔年，珀洛伊带了五个没有回家的黄金虎新练习生来逛庙会"},{n:"ploy",f:"happy",l:"thai",t:"一个人五十铢，去买自己喜欢的水灯，要好好放出去。不准拿着坐到蜡烛熄掉哦"},{n:"nar",t:"五个孩子散到各个摊子去，珀洛伊像最大的姐姐一样，一个一个照看"},{choice:[{t:"“珀洛伊真是个好姐姐”",then:[{n:"ploy",f:"flustered",l:"thai",t:"……我只是在做，十二岁时希望有人为我做的事"}]},{t:"帮忙点亮孩子们的蜡烛",then:[{n:"nar",t:"五根蜡烛同时点着，孩子们大喊“一、二、三”，一起放开了水灯"}]}]},{n:"ploy",f:"happy",l:"thai",t:"明年我也会带她们来……你们拳馆也去。因为我想让她们知道，泰拳不只是赢"}],lv3t:"五十铢"},
 lg_fah_n:{lv2:[{n:"nar",t:"市场另一头比较安静，珐点着特大号鞭炮，跑过来躲到你身后"},{n:"nar",t:"砰！声音大到树上的鸟全都飞了起来"},{n:"fah",f:"happy",l:"thai",t:"啊哈哈哈，你看！全市场都知道珐来了！"},{n:"fah",f:"flustered",l:"thai",t:"……躲在你后面的事，不准跟别人说"}],lv3:[{n:"nar",t:"隔年，鞭炮店的阿姨把珐叫进店里"},{n:"npc",who:"鞭炮店的阿姨",t:"银发小丫头，今年开幕烟火的点火人让给你。因为去年你买最多"},{n:"fah",f:"happy",l:"thai",t:"真的吗，阿姨！！珐来点开幕烟火！！"},{choice:[{t:"替珐拿打火机",then:[{n:"fah",f:"happy",l:"thai",t:"你拿火，珐来点，我们是同一队的！……还不准逃哦！"}]},{t:"站远一点，拍手加油",then:[{n:"fah",f:"flustered",l:"thai",t:"干吗站那么远啦！……再过来一点。才不是怕，只是想让你看着"}]}]},{n:"nar",t:"庙会的第一发烟火升上河面，珐一点都没有被吓到。因为在点火之前，她就已经抓住你的手臂了"}],lv3t:"开幕烟火的点火人"},
 lg_fah_r:{lv2:[{n:"nar",t:"接着又绽放了三发烟火，珐还是抓着你的手臂，一次都没放开"},{n:"fah",f:"flustered",l:"thai",t:"……这次不是被吓到哦，只是抓着而已"},{n:"fah",f:"happy",l:"thai",t:"现在放开反而比较奇怪吧，就这样到烟火放完！"}],lv3:[{n:"nar",t:"隔年，珐得到鞭炮店阿姨的许可，带你爬上店的屋顶，是全庙会看烟火最好的特等席"},{n:"fah",f:"happy",l:"thai",t:"这里看得到河上所有的烟火！声音也没有下面那么大。珐事先调查好的哦"},{n:"nar",t:"今年最大的烟火也在头顶绽放。珐没有被吓到，却稍微往旁边靠近了一点点"},{choice:[{t:"“今年已经不怕了吗？”",then:[{n:"fah",f:"flustered",l:"thai",t:"因为旁边有人啊……不抓手臂也没关系了"}]},{t:"先伸出手",then:[{n:"fah",f:"happy",l:"thai",t:"……你又猜到珐在想什么了。好啦，就让你牵！"}]}]},{n:"fah",f:"happy",l:"thai",t:"明年也在同一个地方，同一个屋顶哦。不准带别人来，位子刚好只有两个"}],lv3t:"屋顶上的烟火"},
};
const CARD_MAIN3={
 k_n1:[{n:"nar",t:"那天晚上，卡蒂贴上了第十八处胶带。不是跟其他一样的黑色，而是红色"},{n:"kati",f:"happy",l:"train",t:"这里用红色，因为这是第一个不是我一个人贴的地方"},{n:"kati",f:"flustered",l:"train",t:"……因为经理帮我拿着胶带啊。光是这样，就算数了"}],
 k_r1:[{n:"nar",t:"老板多送了两碗汤，看着卡蒂笑嘻嘻的"},{n:"npc",who:"海南鸡饭店老板",t:"阿猜的孙女带对象来啦？你爷爷交代过，带对象来的那天，要给你们免费"},{n:"kati",f:"flustered",l:"casual",t:"才不是对象，叔叔！！……不过，谢谢招待"}],
 m_n1:[{n:"nar",t:"那天傍晚，猜师傅的架子上挂了新的花环，编得比经理的那个还漂亮一点点"},{n:"mali",f:"flustered",l:"casual",t:"猜师傅的一定要漂亮才行……因为长辈优先嘛"},{n:"mali",f:"happy",l:"casual",t:"不过经理的那个，茉莉编得更慢哦，因为一边编一边在笑"}],
 m_r1:[{n:"nar",t:"最小的孩子把脸凑近画面，只看得到鼻子"},{n:"npc",who:"茉莉的弟弟",t:"经理！茉莉姐姐就拜托你了！姐姐超会吃的哦！"},{n:"mali",f:"flustered",l:"casual",t:"不要讲那个！！……姐姐要挂了哦！掰掰！"}],
 r_n1:[{n:"nar",t:"琳说好只给看一页，却又翻开下一页给你看"},{n:"rin",f:"happy",l:"casual",t:"这一页是全馆的统计。我会一直写，直到这本笔记写满"},{n:"rin",f:"flustered",l:"casual",t:"……下一本也是，如果你还想看的话"}],
 r_r1:[{n:"nar",t:"第三杯早就喝完了，琳却还没有起身"},{n:"rin",f:"happy",l:"casual",t:"我算错了。能坐这么久，不是因为第三杯，是因为眼前的人"},{n:"rin",f:"flustered",l:"casual",t:"……明天也在同一个地方好吗？我只点两杯，因为说不定，你会帮我点第三杯"}],
 p_n1:[{n:"nar",t:"离开房间前，珀洛伊又回头看了你一眼"},{n:"ploy",f:"flustered",l:"fight",t:"你的选手……第三回合的左踢，要不是踢在我的膝盖上，就有效了"},{n:"ploy",f:"happy",l:"fight",t:"帮我告诉她，我记住了。差一点就赢我的对手，我全都记得"}],
 p_r1:[{n:"nar",t:"茶喝完了，珀洛伊什么都没问，又倒了一杯"},{n:"ploy",f:"happy",l:"casual",t:"平常我只泡一杯的……最近常常泡太多，得找人帮忙喝才行"},{n:"ploy",f:"flustered",l:"casual",t:"明天我也会多泡一点，说不定你会经过这附近"}],
 f_n1:[{n:"nar",t:"早上，手机里有一条珐传来的讯息，时间是凌晨四点"},{n:"fah",f:"flustered",l:"casual",t:"（讯息）珐梦到你了……才不是好梦！是你抢走珐的煎蛋卷！"},{n:"fah",f:"happy",l:"casual",t:"（下一条讯息）快点回啦！不回的话再传十张贴图给你！"}],
 f_r1:[{n:"nar",t:"珐摘下吸血鬼牙，把另一副递给了你"},{n:"fah",f:"happy",l:"casual",t:"一起戴！吸血鬼两个人比一个人可怕！……不对，是可爱"},{n:"fah",f:"flustered",l:"casual",t:"明年也要一起庆祝哦，珐会买一对的鬼怪服装"}],
 f_pet:[{n:"nar",t:"那天晚上，毛茸茸的伙伴离开缠手带，蜷在经理的鞋子上睡着了"},{n:"kati",f:"pout",l:"casual",t:"不公平！它选了经理！明明饭碗是我买给它的！"},{n:"coach",t:"动物知道谁是拳馆的主人，死心吧"}],
 f_ny:[{n:"nar",t:"最后一发烟火熄灭好久了，谁都不想从屋顶下来"},{n:"kati",f:"happy",l:"casual",t:"明年我会带草席来铺，还有椰香饼。特等席怎么能没有吃的"},{n:"kati",f:"flustered",l:"casual",t:"……经理，我旁边已经预约好了哦，不准坐别的位子"}],
 f_kt:[{n:"nar",t:"第八层花瓣贴到你的水灯上，并排漂到看不见为止"},{n:"kati",f:"flustered",l:"casual",t:"……粘上去了，不是我故意的哦"},{n:"kati",f:"happy",l:"casual",t:"一定是爷爷想说，还没来的那个人，已经来了"}],
 f_sk:[{n:"nar",t:"丹师傅露出今年最灿烂的笑容，用水管朝整个广场喷水，全员都湿透了"},{n:"coach",t:"猜师傅那时候的泼水节，会泼上一整天，泼到池塘没水为止。好久没这么热闹了"},{n:"kati",f:"happy",l:"casual",t:"明年我要买自己的水管！比师傅的长两米！"}],
 b_kati:[{n:"nar",t:"卡蒂吹熄蜡烛，把插着蜡烛的那个椰香饼递给了你"},{n:"kati",f:"happy",l:"casual",t:"爷爷说，插蜡烛的那个是幸运的，要给最重要的人"},{n:"kati",f:"flustered",l:"casual",t:"……去年没有人，所以我自己吃了。今年，有了"}],
 b_mali:[{n:"nar",t:"三天后，茉莉的老家传来照片，弟弟妹妹捧着连盒子一起压扁的蛋糕，个个笑容满面"},{n:"mali",f:"happy",l:"casual",t:"蛋糕扁掉了呢，啊哈哈。不过大家都说，是全世界最好吃的"},{n:"mali",f:"flustered",l:"casual",t:"明年经理也一起在茉莉家吹蜡烛吧，这样蛋糕就不会压扁了～"}],
 b_rin:[{n:"nar",t:"琳小心地拆开礼物，连包装纸都没有弄破"},{n:"rin",f:"happy",l:"casual",t:"包装纸我要留着……不是因为感动，而是因为它能折得在几何上很漂亮"},{n:"rin",f:"flustered",l:"casual",t:"……骗你的，我很感动"}],
 b_ploy:[{n:"nar",t:"午夜零点整，全镇都在倒数新年，珀洛伊小声数着自己的生日"},{n:"ploy",f:"happy",l:"casual",t:"三、二、一……生日快乐，珀洛伊。今年不是我一个人在说"},{n:"ploy",f:"flustered",l:"casual",t:"明年换你来数吧，姐姐也想听听看"}],
 b_fah:[{n:"nar",t:"在市场边，珐把篮子里最后一颗糖给了你"},{n:"fah",f:"happy",l:"casual",t:"最后一颗是留给你的！银发魔女可不会随便给人哦！"},{n:"fah",f:"flustered",l:"casual",t:"……明年生日，你也要跟珐一起扮成吸血鬼。不准拒绝"}],
 m_bag:[{n:"nar",t:"曲子结束，丹师傅走到旧音箱前，又放了一次同样的曲子"},{n:"coach",t:"再来一次，这次我也来踢……四十年了，总得跟上一次吧"},{n:"kati",f:"happy",l:"fight",t:"丹师傅跟上了！！经理你看，每一拍都对上了！"}],
 m_tam:[{n:"nar",t:"阿黛姨走过来，拍了拍茉莉的肩膀"},{n:"npc",who:"阿黛姨",t:"有这种手艺，不当选手了就来阿姨隔壁开店吧，摊位费免了"},{n:"mali",f:"happy",l:"casual",t:"茉莉不会不当啦，阿姨！不过老了以后，茉莉要跟经理一起开青木瓜沙拉店，并排舂～"}],
 m_live:[{n:"nar",t:"第二次直播，观众增加到十二人，一个是阿黛姨，另一个是银匠叔叔"},{n:"kati",f:"happy",l:"casual",t:"观众变成四倍了！琳姐说是300%的成长"},{n:"kati",f:"flustered",l:"casual",t:"……丹师傅又订了一件衣服。师傅，这已经是你第三件拳馆的衣服了哦"}],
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
    addMail(G,{kind:"lotto",draw:d.season+"_"+d.i,from:"市场前的彩票摊 占姨",title:"这期彩票开奖了！",body:"阿姨帮你查好了，经理的彩票你自己对对看吧。真让人心跳加速呢"});}}
const LOTTO_COL=[["#f6c9d4","#b8536f"],["#cde9c9","#3f8a4f"],["#cfe0f6","#3c6fb0"],["#f6e3b4","#b07a1c"],["#e3d1f2","#7a4fb0"],["#f3d2b8","#b0603c"]];
const LOTTO_DIG={0:"111101101101111",1:"010110010010111",2:"111001111100111",3:"111001111001111",4:"101101111001001",5:"111100111001111",6:"111100111101111",7:"111001001010010",8:"111101111101111",9:"111101111001111"};
const _ltk={};
function lottoTicketURL(num,ci,hl){const key=num+"|"+ci+"|"+(hl||0);if(_ltk[key])return _ltk[key];const S=3,W=96,H=46,c=document.createElement("canvas");c.width=W*S;c.height=H*S;const x=c.getContext("2d");
  const P=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a*S,b*S,w*S,h*S);};const [bg,ink]=LOTTO_COL[ci%6];
  P(0,0,W,H,ink);P(1,1,W-2,H-2,bg);for(let y=3;y<H-2;y+=4)P(1,y,2,2,"#ffffff");P(4,4,W-8,9,ink);P(5,5,W-10,7,bg);
  x.fillStyle=ink;x.font=`700 ${6*S}px "IBM Plex Sans Thai","Chakra Petch",sans-serif`;x.textBaseline="middle";x.fillText("庙会彩票",8*S,8.7*S);x.textAlign="right";x.fillText("฿80",(W-7)*S,8.7*S);
  /* a little pixel elephant in the corner */const el=["0110000","1111110","1111111","1111101","1101100","1001000"];el.forEach((row,yy)=>[...row].forEach((v,xx)=>{if(v==="1")P(80+xx,30+yy,1,1,ink);}));
  const dg=String(num).split(""),dw=3*2,gap=3,tot=dg.length*dw+(dg.length-1)*gap,x0=Math.round((W-tot)/2)-4;
  dg.forEach((d,k)=>{const on=hl&&k>=6-hl;const m=LOTTO_DIG[d];const ox=x0+k*(dw+gap);if(on)P(ox-1,17,dw+2,13,"#f2c94c");for(let r=0;r<5;r++)for(let cc=0;cc<3;cc++)if(m[r*3+cc]==="1")P(ox+cc*2,18+r*2,2,2,on?"#2a1d2e":ink);});
  P(4,H-6,40,1,ink);P(4,H-4,26,1,ink);_ltk[key]=c.toDataURL();return _ltk[key];}
function lottoPickHTML(i){const N=lottoTickets(G,i);return `<h2>帮师傅选号码 · 第${i+1}期 </h2><p class="meta">选1张彩票，每张 ฿80，两周后由信箱公布结果</p>
  <div class="ltgrid">${N.map((n,k)=>`<button class="ltk" data-act="lottobuy" data-v="${k}" aria-label="彩票号码 ${n}" ${G.cash<LOTTO_COST?"disabled":""}><img src="${lottoTicketURL(n,k)}" alt=""></button>`).join("")}</div>
  <div class="mfoot"><button class="btn ghost" data-act="lottoskip">这期不买</button></div>`;}
function lottoLetterAct(m){const [s,i]=String(m.draw).split("_").map(Number),d=lottoSt(G).draws.find(x=>x.season===s&&x.i===i);if(!d||!d.res)return "";const R=d.res,hl=R.out==="first"?6:R.out==="last3"?3:R.out==="last2"?2:0;
  return `<div class="ltres"><div><small>头奖</small><b class="num">${R.first}</b></div><div><small>后3位</small><b class="num">${R.l3}</b></div><div><small>后2位</small><b class="num">${R.l2}</b></div></div>
  <div class="ltmine"><small>经理的彩票</small><img src="${lottoTicketURL(d.pick,d.tk||0,hl)}" alt="${d.pick}"></div>
  ${d.done?`<p class="meta center">${R.prize?"已兑奖 "+fmt(R.prize):"撕掉扔了"}</p>`:R.prize?`<p class="lamt take">+${fmt(R.prize)}</p><button class="btn primary" data-act="lottoclaim" data-v="${m.id}">兑奖 ${fmt(R.prize)}</button>`:`<p class="meta center">一个都没中……</p><button class="btn" data-act="lottoclaim" data-v="${m.id}">撕掉彩票</button>`}`;}
const LOTTO_COACH={first:["六位数全中！？经理……明年可以买新拳台了！……给我买双新拖鞋就好"],
  last3:["后3位中了！四千铢，可以给孩子们买一副新拳套。剩下的拿去买下一期……开玩笑的"],
  last2:["后2位中了！翻二十五倍回来了。我就说这号码出现在我梦里吧……虽然是梦到吃猪脚饭"],
  none:["一个都没中啊……是号码见到经理害羞了吧。下次我来选","八十铢，就当捐给国家了，今年的税已经缴过了","可惜！就只差六个数字……","拿去包炸香蕉，还比较有用"]};
function lottoPending(G){if(!G||G.ended)return null;const L=G.lotto;if(L&&L.ask!=null&&!lottoDraw(G,L.ask))return {type:"lotto",i:L.ask};const m=(G.mail||[]).find(x=>x.kind==="lotto"&&!x.read);return m?{type:"letter",id:m.id}:null;}
XMODAL.lotto=m=>({body:lottoPickHTML(m.i),foot:false});
Object.assign(ACT,{
  lottobuy:d=>{const L=lottoSt(G),i=L.ask;if(i==null||G.cash<LOTTO_COST)return;const dd=lottoBuy(G,i,+d.v);AU.sfx("paid");UI.modal=null;save();render();toast(`购买彩票，号码 ${dd.pick} · 两周后公布结果`);},
  lottoskip:()=>{const L=lottoSt(G),i=L.ask;if(i!=null)lottoBuy(G,i,null);UI.modal=null;save();render();},
  lottoclaim:d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m)return;const [s,i]=String(m.draw).split("_").map(Number),dd=lottoSt(G).draws.find(x=>x.season===s&&x.i===i);if(!dd||!dd.res||dd.done)return;
    dd.done=true;m.done=true;if(dd.res.prize){G.cash+=dd.res.prize;AU.sfx("level");}else AU.sfx("miss");save();const Ls=LOTTO_COACH[dd.res.out],line=Ls[(dd.i+dd.season)%Ls.length];
    UI.modal=null;render();playScene([{n:"coach",t:line}],()=>{render();},{bg:"camp",look:"casual"});}
});

/* v1.91.176 (Man): the runaway cow and rooster come back several times a year — each return opens differently (the first visit keeps its own scene) */
const RUNAWAY_INTRO={
 cow:[[["nar","市场前的路中央，一头大乳牛摆着防守架势站着，前腿踩着任何牛都不该会的步法"],["查隆叔","就是它！小心它的前踢，小姑娘。它每天晚上都在看以前的比赛！"],["surprised","……牛真的在防守！？"]],
  [["nar","同一头乳牛站在咖啡店前，嘴里嚼着，头左右摇晃，好像在练习闪拳"],["查隆叔","昨晚它把电视上的压轴赛看完了，今天又更会闪了！"],["angry","就算会闪，我也会追上去抓住它！"]],
  [["nar","市场前围了一圈人，中央是那头熟悉的乳牛，牛角上缠着一块布，看起来就像蒙空"],["查隆叔","不知道是谁帮它缠的，不过它已经打算上场了！"],["surprised","……连蒙空都戴了。那我是不是该先跳拜师舞？"]],
  [["nar","那头熟悉的乳牛在斑马线等着，看到诗里猜拳馆的车，就跺了两下脚"],["查隆叔","它已经记住拳馆的车了，在等老对手呢！"],["surprised","老对手……是我吗！？"]]],
 rooster:[[["nar","一只小斗鸡站在沙袋上，挺起胸膛，竖着颈毛"],["通老板","别小看它，它还赶跑过整条巷子的大狗呢"],["happy","放马过来吧，公鸡！我可不是狗哦！"]],
  [["nar","那只熟悉的公鸡停在练习拳台的围绳上，从早上五点就叫得全馆都听得到"],["通老板","这家伙喜欢你们的拳台，门一开就飞过来"],["happy","今天我可不会把拳台让给你！"]],
  [["nar","公鸡站在训练场屋顶上，翅膀半张，好像在摆防守架势"],["通老板","它每天晚上都用手机看你们拳馆的影片，那个架势学得一模一样"],["surprised","……那是我的架势！"]],
  [["nar","那只熟悉的公鸡绕着沙袋走，每绕一圈啄一下，好像在热身"],["通老板","我想它只是想加入你们拳馆而已……不过，被它啄到很痛"],["angry","想加入拳馆，先赢过我再说！"]]]};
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
  const ow=L.find(it=>pre(it.k)>st(it.k));if(ow)return {s:"owe",t:`欠货：${ow.name} ${pre(ow.k)-st(ow.k)}件，趁客人催之前快订`,o:(n=>{const a=mk(ow.k,n+Math.max(10,merchRate(G)*3));return a&&a.c<=G.cash*.4?a:mk(ow.k,n);})(pre(ow.k)-st(ow.k))}; /* v1.91.595: enough for what is owed and a few weeks of sales — the exact debt left one piece on the shelf */
  const tot=L.reduce((n,it)=>n+Math.max(0,st(it.k)-pre(it.k)),0),r=merchRate(G),wk=Math.floor(tot/r);if(wk>=6||merchRoom(G)<10)return {s:"ok",t:`库存大约还够卖 ${Math.min(52,wk)}周，还不用订`};
  const N=typeof ofKinds==="function"?Math.max(2,SHOP_KINDS[(G.fac&&G.fac.shop)||0]||0):2,sorted=L.map(it=>M.st[it.k]||0).sort((a,b)=>b-a),kth=sorted[N-1]||0,B=[...L].sort((a,b)=>merchGain(b)-merchGain(a));
  for(const it of B){const q=Math.max(20,r*6,kth-(M.st[it.k]||0)+10),o=mk(it.k,q);if(o&&o.q>=20&&o.c<=G.cash*.4)return {s:"low",t:tot?`剩下的货大约够卖 ${Math.max(1,wk)} 周 · ${it.name}现在利润最高`:`店里卖光了 · ${it.name}现在利润最高`,o};}
  return {s:"low",t:tot?`剩下的货大约够卖 ${Math.max(1,wk)}周，也留点钱补货`:"店里卖光了，先存钱再补货"};}
/* the counter: what went since the money was last collected, and the button to collect it */
function merchDeskHTML(G){if(typeof ofSale!=="function"||typeof flOk!=="function"||!flOk())return "";let s;try{s=ofSale(G);}catch(e){return "";}if(s.old)return "";const h=typeof slOf==="function"&&slOf(G)&&slOf(G).hrs||8,mx=Math.floor(OF_RATE[s.lv]*(typeof fanMul==="function"?fanMul(G):1)*(1+(typeof slOf==="function"&&slOf(G)&&slOf(G).spd||0))*h/8+1e-6);
  return `<div class="mdesk">${ofStall()}<div><small>${s.n?"你不在时卖出了":`关掉游戏也会卖：${h}小时最多 ${mx} 件`}</small>${s.n?`<b class="mds">${Object.entries(s.cut).map(([k,n])=>`<span>${merchImg(k)}×${n}</span>`).join("")}</b>`:`<b class="mds dim">店铺刚开张</b>`}</div>${s.n?`<button class="btn sm gold" data-act="ofclaim">收下 ${fmt(s.rev)}</button>`:""}</div>`;}
function merchTipHTML(G){const T=merchTip(G),S=typeof slOf==="function"&&slOf(G);return `<div class="mtip ${T.s}"><img class="face sm" src="${faceSrc(G.F.mali&&G.F.mali.camp==="player"?"mali":"kati",T.s==="ok"?"happy":"surprised")}" alt=""><p>${T.t}</p>${T.o&&typeof UI!=="undefined"&&UI.tab==="camp"?`<button class="btn sm primary" data-act="merchfill" data-v="${T.o.k}:${T.o.q}">补 ${T.o.q}件<small>${fmt(T.o.c)}</small></button>`:""}</div>`;}
/* sales lift: the week after a win (more after a belt or trophy), and two weeks after an online promo */
function merchBoost(G){const M=merchOf(G),w=gameWeek(G);let m=1;if(M.hype&&w<=M.hype.until)m*=M.hype.m;if(M.promo&&w<=M.promo.until)m*=1.25;return m*(1+repMore(G,"shop"));}
function merchHype(G,m){const M=merchOf(G),w=gameWeek(G);if(!M.hype||M.hype.until<w||M.hype.m<m)M.hype={m,until:w+1};}
function merchWeek(G){const M=merchOf(G),w=gameWeek(G),out=[];M.wk=M.wk||{rev:0,cost:0,shop:0};
  const arr=M.inc.filter(x=>x.at<=w);M.inc=M.inc.filter(x=>x.at>w);for(const a of arr)M.st[a.k]=(M.st[a.k]||0)+a.n;
  if(arr.length)out.push(`📦 工厂的货到了： ${arr.map(a=>`${merchItem(a.k).name} ${a.n}`).join(" · ")}`);
  let sent=0;for(const p of M.pre){const take=Math.min(p.n,M.st[p.k]||0);if(take){M.st[p.k]-=take;p.n-=take;sent+=take;}}M.pre=M.pre.filter(p=>p.n>0);
  if(sent)out.push(`🚚 预购已出货 ${sent} 件`);
  const late=M.pre.filter(p=>p.due<=w);if(late.length){const n=late.reduce((s,p)=>s+p.n,0),ref=late.reduce((s,p)=>s+p.n*merchItem(p.k).price,0),rp=Math.round(Math.min(1,.15*late.length)*100)/100;
    G.cash-=ref;M.wk.rev-=ref;G.rep=Math.max(0,(G.rep||0)-rp);M.angry=(M.angry||0)+1;M.pre=M.pre.filter(p=>p.due>w);out.push(`😠 预购来不及出货 ${n} 件 · 退款 ฿${ref.toLocaleString()} · 名望 −${rp}`);}
  const lv=(G.fac&&G.fac.shop)||0;if(lv){const [a,b]=SHOP_SALE[lv];let n=Math.round((a+Math.random()*(b-a))*(.8+Math.min(.4,(G.rep||0)/150))*merchBoost(G));
    const kinds=LIVE_ITEMS.filter(it=>it.open(G)&&(M.st[it.k]||0)>0).sort((x,y)=>(M.st[y.k]||0)-(M.st[x.k]||0)).slice(0,SHOP_KINDS[lv]);let sold=0,rev=0;const cut={};
    while(n>0&&kinds.some(it=>M.st[it.k]>0))for(const it of kinds){if(n<=0)break;if(M.st[it.k]>0){M.st[it.k]--;n--;sold++;rev+=it.price;cut[it.k]=(cut[it.k]||0)+1;}}merchNote(G,cut);
    if(sold){G.cash+=rev;M.wk.rev+=rev;M.wk.shop+=rev;out.push(`🛍️ 拳馆商店卖出 ${sold} 件 +฿${rev.toLocaleString()}`);}else out.push("🛍️ 拳馆商店没有商品可卖 · 到商品仓库下单吧");}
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
  const L=mali?[{n:"mali",f:"happy",t:`经理～ ${it.name}仓库只剩 ${n} 件了哦～ 下次直播一定不够`},{n:"mali",f:"happy",t:"得跟工厂下单才行～ 一次订多一点比较便宜，不过卖不完就会堆在仓库里哦～"},{n:"mali",f:"flustered",t:"直播时卖光了，茉莉会先接受预购。不过两周内没寄出去，客人会生气哦～"}]
    :[{n:"kati",f:"happy",t:`经理， ${it.name}仓库只剩 ${n} 件了，下次直播一定不够`},{n:"kati",f:"happy",t:"得跟工厂下单才行。一次订多一点比较便宜，不过卖不完就会堆在仓库里哦"},{n:"kati",f:"flustered",t:"直播时卖光了，我会先接受预购。不过两周内没寄出去，客人会生气的"}];
  return [{n:"nar",t:"直播过后，拳馆后面的旧仓库里，从猜师傅时代留下来的商品只剩几箱了"},...L,{n:"nar",t:"商品仓库可从拳馆画面的按钮，或直播前选商品时打开 · 商品下周送到"}];}
function merchTutMaybe(){const M=G&&G.merch;if(!M||M.tut!==1)return false;M.tut=2;save();playScene(merchTutSteps(G),()=>{AU.startMusic("hub");UI.msel=M.tutK||"shirt";ACT.merchopen();},{bg:"camp",look:"casual"});return true;}

/* v1.91.220: the merch line of the books — last 4 weeks and what is sitting in the stockroom */
function merchMonthHTML(G){const M=merchOf(G),H=(G.history||[]).slice(-4),rev=H.reduce((s,h)=>s+(h.mr||0),0)+(M.wk.rev||0),cost=H.reduce((s,h)=>s+(h.mc||0),0)+(M.wk.cost||0),shop=H.reduce((s,h)=>s+(h.ms||0),0)+(M.wk.shop||0);
  const val=LIVE_ITEMS.reduce((s,it)=>s+(M.st[it.k]||0)*MERCH_COST[it.k],0),pc=LIVE_ITEMS.reduce((s,it)=>s+(M.st[it.k]||0),0);
  const row=(l,v)=>`<div class="kv-row"><span>${l}</span><b class="num ${v<0?"neg":"pos"}">${v<0?"−":"+"}${fmt(Math.abs(Math.round(v)))}</b></div>`;
  return `<h3>拳馆商品 · 最近4周</h3>${row("销售数量（直播＋商店）",rev)}${shop?`<div class="kv-row"><span class="meta">— 拳馆商店</span><b class="num">${fmt(shop)}</b></div>`:""}${row("进货费",-cost)}${row("结余",rev-cost)}
   <p class="meta">库存 ${pc} 件 · 压着的成本约 ${fmt(val)}${M.pre.length?` · 预购未出货 ${M.pre.reduce((s,p)=>s+p.n,0)} 件`:""}</p>`;}

/* ===== v1.91.222 (Man): stockroom as an RPG-style inventory — slots, a capacity bar, and a slider to pick how many to order ===== */
const MERCH_CAP=[150,300,500,800];/* stockroom capacity by camp-shop level (stock + what is on its way) */
const merchCap=G=>MERCH_CAP[Math.min(3,(G.fac&&G.fac.shop)||0)];
const merchHeld=G=>{const M=merchOf(G);return LIVE_ITEMS.reduce((s,it)=>s+(M.st[it.k]||0),0)+M.inc.reduce((s,x)=>s+x.n,0);};
const merchRoom=G=>Math.max(0,merchCap(G)-merchHeld(G));
function merchMaxQ(G,k){let q=Math.floor(merchRoom(G)/10)*10;while(q>0&&merchUnit(k,q)*q>G.cash)q-=10;return q;}
const merchLockTxt=k=>({oil:"第12周解锁",key:"需要拳馆宠物",shorts:"拳馆 Lv.3"})[k]||"尚未开放";
/* the slot grid; act(name,value) gives the button attributes */
function merchGridHTML(G,sel,act){const M=merchOf(G),on=typeof ofKinds==="function"?ofKinds(G).map(it=>it.k):[],best=LIVE_ITEMS.filter(it=>it.open(G)).sort((a,b)=>merchGain(b)-merchGain(a))[0];
  return `<div class="igrid">${LIVE_ITEMS.map(it=>{const op=it.open(G),st=M.st[it.k]||0,inc=merchSum(M.inc,it.k),pre=merchSum(M.pre,it.k);
    return `<button class="islot ${it.k===sel?"on":""} ${op?"":"lock"}" ${op?act(it.k):"disabled"} aria-label="${it.name}">${op?merchImg(it.k):`<span class="ilock">🔒</span>`}
      ${op?`<b class="iq ${st||inc?"":"z"}">${st}</b>`:""}<small>${op?it.name:merchLockTxt(it.k)}</small>${op?`<em class="ig">${it===best?"★ ":""}+฿${merchGain(it)}</em>${on.includes(it.k)?`<u class="io">正在卖</u>`:""}${inc?`<u class="io in">+${inc} 下周</u>`:""}${pre>st+inc?`<u class="io ow">欠货 ${pre}</u>`:""}`:""}</button>`;}).join("")}</div>`;}
function merchCapHTML(G){const M=merchOf(G),cap=merchCap(G),h=merchHeld(G),lv=(G.fac&&G.fac.shop)||0,w=gameWeek(G),pre=M.pre.reduce((s,p)=>s+p.n,0),ch=[];
  if(M.hype&&w<=M.hype.until)ch.push(`🔥 胜利后热卖 ×${M.hype.m}`);if(M.promo&&w<=M.promo.until)ch.push("📣 宣传中");if(pre)ch.push(`<span class="negt">📝 未出货 ${pre}</span>`);
  return `<div class="icap one"><b>📦 仓库</b><div class="ibar"><i style="width:${Math.min(100,Math.round(100*h/cap))}%"></i></div><span class="num">${h}<small>/${cap}</small></span></div>${cap-h<10&&lv<3?`<p class="meta icf">仓库满了，升级拳馆小店后可放 ${MERCH_CAP[lv+1]}件</p>`:""}${ch.length?`<div class="ichips">${ch.map(x=>`<span>${x}</span>`).join("")}</div>`:""}`;}
/* detail + order slider for the selected slot */
function merchDetailHTML(G,k,buyAttr){const it=merchItem(k),M=merchOf(G);if(!it.open(G))return "";const st=M.st[k]||0,inc=merchSum(M.inc,k),pre=merchSum(M.pre,k),mx=merchMaxQ(G,k),TP=merchTip(G).o,q=Math.min(mx,TP&&TP.k===k?TP.q:50);
  return `<div class="idet">${merchImg(k,"big")}<div class="idet-i"><b>${it.name}</b><small>每件利润 <b class="pos">฿${merchGain(it)}</b>（售价 ${it.price} 成本 ${MERCH_COST[k]}）</small>
      <div class="istat"><span>库存 <b>${st}</b></span>${pre?`<span>欠货 <b class="negt">${pre}</b></span>`:""}<span>本月售出 <b>${merchSold(G,k)}</b></span></div>${inc?`<div class="iinc">已下单 <b>${inc}</b> 件，下周到货${pre?` · 发完欠货后可卖 <b>${Math.max(0,st+inc-pre)}</b>`:""}</div>`:""}</div>
    <div class="iord">${mx>0?`<div class="iord-h"><span>下单制作 <b id="mqn">${q}</b> 件</span><span class="meta" id="mqd">${merchDiscTxt(q)}</span></div>
      <input type="range" id="mqr" data-mq="${k}" min="10" max="${mx}" step="10" value="${q}" aria-label="下单数量">
      <div class="iord-f"><span>每件 ฿<b id="mqu">${merchUnit(k,q)}</b> · 合计 <b class="goldt">฿<span id="mqt">${(merchUnit(k,q)*q).toLocaleString()}</span></b><small class="meta"> · 剩余现金 ฿<span id="mql">${Math.round(G.cash-merchUnit(k,q)*q).toLocaleString()}</span></small></span>
      <button class="btn primary" ${buyAttr}>下单制作</button></div><small class="meta">订100件以上打95折 · 200件以上打9折 · 商品下周送到</small>`
      :`<p class="meta">${merchRoom(G)<10?"仓库满了 · 先把商品卖掉，或升级商店增加容量":"钱不够（最少10件起）"}</p>`}</div></div>`;}
const merchDiscTxt=q=>q>=200?"9折":q>=100?"95折":"原价";
function merchQtyUpdate(el){const k=el.dataset.mq,q=+el.value,u=merchUnit(k,q),$=id=>document.getElementById(id);
  if($("mqn"))$("mqn").textContent=q;if($("mqd"))$("mqd").textContent=merchDiscTxt(q);if($("mqu"))$("mqu").textContent=u;if($("mqt"))$("mqt").textContent=(u*q).toLocaleString();if($("mql"))$("mql").textContent=Math.round(G.cash-u*q).toLocaleString();}
if(typeof document!=="undefined")document.addEventListener("input",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.mq)merchQtyUpdate(t);});
function merchBuyQ(G,k){const r=document.getElementById("mqr"),q=r?+r.value:0;if(!q||!MERCH_COST[k]||merchHeld(G)+q>merchCap(G))return false;return merchBuy(G,k+":"+q);}
/* the whole stockroom page */
function merchPageHTML(G,sel,selAttr,buyAttr){return `<div class="istore">${typeof UI!=="undefined"&&UI.tab==="camp"?`<button class="linkbtn ihelp" data-act="merchhelp">❔ 商品仓库使用方法</button>`:""}${merchDeskHTML(G)}${merchTipHTML(G)}${merchCapHTML(G)}${merchGridHTML(G,sel,selAttr)}${merchDetailHTML(G,sel,buyAttr)}</div>`;}

/* v1.91.222 (Man): how-to for the stockroom, shown the first time the Merch tab opens (and from the ❔ link) */
function merchHelpMaybe(){if(!G)return;G.flags=G.flags||{};if(G.flags.merchHelp)return;G.flags.merchHelp=1;UI.modal={type:"merchhelp"};save();}
function merchHelpHTML(){const st=[["📦","查看库存","最上方的条是库存与仓库容量 · 角上的数字是现有库存 · 蓝条 = 下周到货 · <b class=\"neg\">红字</b> = 还没发出的预购"],
  ["👆","选择数量","点商品格子，拉动量条选数量 · 100件以上95折 · 200件以上9折 · 合计与余额会立刻更新"],
  ["🚚","下单","下单时付款，商品下周送到 · 仓库满了就无法下单，请升级商店增加容量"],
  ["📱","卖商品","可以在直播卖，商店每周也会自动卖出 · 直播时卖光了也能接受预购，但2周内没出货就得退款，名望也会下降"]];
  return `<h2>📦 商品仓库使用方法</h2><div class="mhelp">${st.map(([ic,t,d],i)=>`<div class="mhs"><span class="mhn">${i+1}</span><span class="mhi">${ic}</span><div><b>${t}</b><p>${d}</p></div></div>`).join("")}</div>`;}
