// ================= MUAY THAI MOE v1.23 — MAILBOX, SIDE QUESTS, ODD FIGHTS, CALENDAR, GRAPHS, NEWS BAR =================
// ---------- odd opponents (sprite sheets in a/<sprite>_sheet.webp, same 6-row layout as the girls) ----------
const QK={
  gang1:{fst:"pressure",name:"赤ヘルの子分",sprite:"gang1",lvl:-1.6,tilt:{punch:1.5,power:1,iq:-2,guard:-1.5,comp:-1},color:"#c8283c",grp:"gang"},
  gang2:{fst:"pressure",name:"黒ジャケットの赤ヘル",sprite:"gang2",lvl:-.8,tilt:{punch:1.5,kick:1,iq:-1.5,comp:-1},color:"#a01f2f",grp:"gang"},
  gang3:{fst:"inside",name:"黒赤ヘルメット団の副リーダー",sprite:"gang3",lvl:.1,tilt:{punch:1.5,knee:1,power:1,iq:-1},color:"#5a1420",grp:"gang"},
  gang4:{fst:"power",name:"銀ヘルメット団のリーダー",sprite:"gangsilver",lvl:.8,tilt:{power:2,punch:1.5,dur:1,foot:-1},color:"#c9ced8",grp:"gang"}, /* v1.89.24: the silver chief gets his own silver sprite */
  gang6:{fst:"power",name:"金黒ヘルメットの右腕",sprite:"gang4",lvl:1.2,tilt:{power:2,kick:1.5,guard:1,dur:1,foot:-1},color:"#d9a520",grp:"gang"}, /* v1.89.24: the boss's gold-and-black right hand (the old gang4 sheet) */
  gang5:{fst:"inside",name:"金ヘルメットのボス",sprite:"gang5",lvl:1.6,tilt:{power:2,punch:2,dur:1.5,comp:1,foot:-1},color:"#f7d24a",grp:"gang"},
  rooster1:{fst:"pressure",name:"短気なチャボ",sprite:"rooster1",lvl:-.9,tilt:{speed:2.5,kick:2,dur:-2,power:-1},color:"#e8a23a",grp:"rooster"},
  rooster2:{fst:"footwork",name:"シンブリーの灰色軍鶏",sprite:"rooster2",lvl:-.2,tilt:{speed:2,kick:2,foot:1,dur:-1.5},color:"#8a8f9a",grp:"rooster"},
  rooster3:{fst:"counter",name:"お寺育ちの白軍鶏",sprite:"rooster3",lvl:.4,tilt:{speed:2,kick:2.5,counter:1,dur:-1.5},color:"#f4f1ea",grp:"rooster"},
  rooster4:{fst:"footwork",name:"赤尾のクロ",sprite:"rooster4",lvl:.9,tilt:{speed:2,kick:2,power:1,guard:1,dur:-1},color:"#c8283c",grp:"rooster"},
  rooster5:{fst:"counter",name:"黄金の軍鶏親分",sprite:"rooster5",lvl:1.5,tilt:{speed:2,kick:2.5,power:1.5,comp:1,dur:-.5},color:"#f7d24a",grp:"rooster"},
  bull1:{fst:"inside",name:"乳牛ママ・牧場脱走中",sprite:"bull1",lvl:-.6,tilt:{power:2,dur:2.5,clinch:1,speed:-2,iq:-1},color:"#f4f1ea",grp:"bull"},
  bull2:{fst:"pressure",name:"曲がり角のアカ",sprite:"bull2",lvl:.7,tilt:{power:2.5,dur:2,knee:1.5,speed:-1.5},color:"#a0522d",grp:"bull"},
  bull3:{fst:"inside",name:"マフィア水牛",sprite:"bull3",lvl:1.4,tilt:{power:3,dur:2.5,clinch:2,speed:-1.5,foot:-1},color:"#2b2530",grp:"bull"},
};
const BELT_WEEKS=[10,18,26,34,42];
const STADIUMS={
 tha:{name:"ターペー・スタジアム",scene:"district",bg:"bg_district.webp",weeks:[10,18,26,34,42],minYear:1,win:15000,defend:10000},
 ping:{name:"ピン川リング",scene:"loy_ring",bg:"bg_loy_ring.webp",weeks:[15,30,45],minYear:2,win:18000,defend:12000},
 lanna:{name:"ラーンナー・リング",scene:"hall",bg:"bg_hall.webp",weeks:[22,38,48],minYear:3,win:22000,defend:14000}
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
    const st=isNew&&dmMine(id)?`<i class="dmstamp">${r===3?"チャンピオン！":"突破！"}</i>`:"";
    return `<div class="dmc ${dmMine(id)?"mine":""} ${won?"won":""} ${lost?"lost":""} ${isNew?"new":""}" style="--d:${(r-1)*.22}s" data-ri="${r}:${ix}" data-id="${id}" ${isNew?`data-r="${r}"`:""}>${G.F[id].canon?`<img src="${faceSrc(id,"happy")}" alt="">`:""}<b>${nm(id)}${id===D.belt.holder?" 👑":""}</b>${st}</div>`;};
  const col=(L,r,t)=>`<div class="dmcol"><h4>${t}</h4>${Array.from({length:L.length/2},(_,i)=>`<div class="dmm">${cell(L[i*2],r,i*2)}${cell(L[i*2+1],r,i*2+1)}</div>`).join("")}</div>`;
  const pad=(L,n)=>[...L.slice(0,n),...Array(Math.max(0,n-L.length)).fill(null)];
  setTimeout(bracketLines,0);if(fresh.length){setTimeout(()=>fresh.forEach(k=>seen.s[k]=1),1600);setTimeout(bracketJuice,30);}
  const action=D.done?`<p class="center goldt">🏆 ${nm(D.champ)} · ${fmt(D.prize||0)}</p><button class="btn primary" data-act="dmclose">ジムへ戻る</button>`:nx?`<button class="btn primary" data-act="dmgo" data-id="${dmMine(nx[0])?nx[0]:nx[1]}" data-v="${dmMine(nx[0])?nx[1]:nx[0]}">${nm(nx[0])} vs ${nm(nx[1])} ▸</button>`:"";
  return `<h2>ベルト争奪トーナメント ${title}</h2><p class="meta">同階級 · 負けたら敗退 · 1試合5ラウンド · 👑 現王者</p><div class="dmb">${col(D.slots,0,"8人")}${col(pad(D.w[0],4),1,"準決勝")}${col(pad(D.w[1],2),2,"決勝")}<div class="dmcol"><h4>🏆</h4><div class="dmm">${D.w[2][0]?cell(D.w[2][0],3,0):'<div class="dmc tbd" data-ri="3:0">?</div>'}</div></div></div>${action}`;}
const QGRP_BG={gang:"bg_market.webp",rooster:"bg_rooster.webp",bull:"bg_farm.webp"};
/* v1.91.83 (Man): the quest foes kept pace with her stats only, so a late-game girl with a full skill tree outgrew even the bosses.
   They now read a fifth of her hidden edge (the season bonus halved to make room) (skills, perks, level) like the Loy thief, carry whatever the stat ceiling cannot hold as ring craft,
   and fight with their own signature skills (cut-in + burst, like the Naka League) — minions one, lieutenants two, bosses three */
const Q_EDGE=.35,Q_VET_MAX=12; /* v1.91.112 (Man): a little easier than .5; past 2 points the edge counts half — the mirror test rates Mali's kit higher than it plays against these lopsided foes, so a straight read doubled her penalty */
const qEdge=e=>e<=2?e:2+(e-2)*.5;
const QSK={
  gang:[{id:"q_g_debt",name:"借金取りパンチ",k:"atk",w:"punch"},{id:"q_g_guard",name:"兄貴分ガード",k:"def"},{id:"q_g_knee",name:"みかじめヒザ蹴り",k:"atk",w:"knee"}],
  rooster:[{id:"q_r_spur",name:"軍鶏の蹴爪キック",k:"atk",w:"kick"},{id:"q_r_flap",name:"羽ばたき回避",k:"def"},{id:"q_r_peck",name:"頭つつきヒジ",k:"atk",w:"elbow"}],
  bull:[{id:"q_b_horn",name:"猛牛の角突き",k:"atk",w:"knee"},{id:"q_b_hide",name:"分厚い牛の皮",k:"def"},{id:"q_b_cud",name:"反すうで体力回復",k:"rec"}]};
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
  return kp?`<small class="mlock">🔒 ${kp==="event"?"イベントの手紙は削除できません":"この手紙の用件が済むと削除できます"}</small>`:`<button class="btn sm ghost" data-act="mdel" data-v="${m.id}">🗑 削除</button>${UI.mdelAsk===m.id?mdelPop("この手紙を削除しますか？",kept?"開いたお祭りは設定に残ります":"",`<button class="btn primary" data-act="mdelok" data-v="${m.id}">削除</button>`):""}`;}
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
const BILLS=[["地区役場",G=>`罰金：${petIntro(G,"rooster")}午前四時の鳴き声が基準値超え（苦情14件）`,300,G=>hasPet(G,"rooster")],
 ["バイクタクシーのワンおじさん","フロントガラス修理代。サンドバッグ蹴りの勢いで何かが塀を越えてきた",800],
 ["ティムおばさんの海南チキンライス店","請求書：そちらの選手のツケ、46皿（クルー・デーンの署名あり）",1840],
 ["製氷組合","今月の氷代 — そちらの氷風呂は郡じゅうの魚工場より氷を使っています",900],
 ["テーウおばさん、ソムタム屋","臼の弁償代：そちらの誰かが、うちの臼で「返しヒジの実演」をした",450],
 ["看板広告事務所","看板税：そちらのジムの看板はお寺の看板より大きいため、追加課税",600,G=>G.fac.brand>=1],
 ["地方電力公社","特別電気代：そちらのスポットライトが明るすぎて、鳥が道に迷っています",1200,G=>(G.fac.lights||0)>=1],
 ["お寺線ソンテウ協会","お寺前のソンテウ駐車料金（そちらの生徒が車内で応援を叫んでいました）",350,G=>(G.fac.van||0)>=1],
 ["地区動物病院",G=>`治療費 ${petIntro(G,"cat").trim()}：カノムクロックの食べすぎ`,500,G=>hasPet(G,"cat")],
 /* v1.91.208 (Man: more pet trouble, it's funny) — each only arrives if the camp has that pet */
 ["朝市のメークロン産サバ屋",G=>`サバ1かご代：${petIntro(G,"cat")}が店先に座ってつぶらな瞳で見つめ、お客さんが買ってあげました…そちらのジムにツケておきます`,380,G=>hasPet(G,"cat")],
 ["ピアックのバイク修理店",G=>`サイドミラー3枚代：${petIntro(G,"rooster")}が鏡に映った自分とケンカして割りました`,540,G=>hasPet(G,"rooster")],
 ["学校前のムーピン屋",G=>`ムーピン23本代：${petIntro(G,"dog")}がおつりを渡しているすきに、お盆ごとくわえていきました`,460,G=>hasPet(G,"dog")],
 ["地区郵便局",G=>`郵便配達員のズボン弁償代：${petIntro(G,"dog")}が路地の入口からジムの前まで追いかけました（片足ぶん、なくなりました）`,350,G=>hasPet(G,"dog")],
 ["地区のお寺",G=>`お寺の池の蓮代：${petIntro(G,"turtle")}がこっそり池に入り、お供え用の蓮を全部食べました`,400,G=>hasPet(G,"turtle")],
 ["区役所・交通係",G=>`交通整理員の人件費：${petIntro(G,"turtle")}がジム前の道を40分かけて横断。お寺の前まで渋滞しました`,300,G=>hasPet(G,"turtle")],
 ["ヘームおじさんの養魚池",G=>`ティラピア9匹代：${petIntro(G,"otter")}が午前三時に池に入り、まんまるのお腹で上がってきました`,650,G=>hasPet(G,"otter")],
 ["ジュムおばさんの洗濯店",G=>`洗い直し一山ぶんの代金：${petIntro(G,"otter")}が水路から上がって、アイロンをかけたばかりの白い布の上を転がりました`,300,G=>hasPet(G,"otter")]];
const QUIZ=[["試合の前、ムエタイ選手がリング上で行う儀式は？",["ワイクルー・ラムムアイ","国歌斉唱","腕立て伏せの披露"],0],
 ["ムエタイは何本の武器の格闘技と呼ばれる？",["六つの武器","八つの武器","十の武器"],1],
 ["ワイクルーのときに選手が頭につけるものを何という？",["モンコン","プラチアット","ハチマキ"],0],
 ["選手が腕に結ぶ布を何という？",["モンコン","プラチアット","サーイシン（聖糸）"],1],
 ["ムエタイの詩「拳の重いコラート、賢いロッブリー、構えの美しいチャイヤー…」。「賢い」と言われるのはどの町？",["コラート","ロッブリー","チャイヤー"],1],
 ["ビルマに捕らえられ、何人ものビルマの選手に勝った伝説のムエタイ選手は？",["ナーイ・カノムトム","ナーイ・カノムクロック","ナーイ・カノムチャン"],0],
 ["ムエタイの試合中に演奏される音楽で、主に使われる楽器は？",["ジャワ笛、ケーク太鼓、チン（小さなシンバル）","ギターとドラムセット","ラナートとキム（木琴と打弦琴）"],0],
 ["一般的なプロのムエタイは何ラウンド制？",["3ラウンド","5ラウンド","12ラウンド"],1],
 ["リング上で、ルールどおりに試合を進める人を何という？",["レフェリー","セコンド","プロモーター"],0],
 ["「ムエタイの日」は何月何日？",["2月6日","3月17日","4月1日"],0],
 ["ムエタイの武器「ソーク」は、体のどこを使う？",["ヒジ","ヒザ","かかと"],0],
 ["試合前に選手の体に塗るオイルを何という？",["ムエタイオイル","ココナッツオイル","サラダ油"],0],
 ["「ワニの尾打ち（ジョーラケー・ファートハーン）」はどんな技？",["体を回しての後ろ回し蹴り","飛びヒザ蹴り","ストレートパンチ"],0],
 ["ムエタイで、相手の首をつかんでヒザを入れることを何という？",["首相撲","投げ","アームロック"],0],
 ["プロのムエタイで、選手が手につけるものは？",["グローブ","靴下","毛布の手袋"],0],
 ["クルー・デーンが試合前にいちばん大事だと言うのは？",["しっかり寝ること","ムーガタを食べること","ニュースの後のドラマを見ること"],0],
 ["シリチャイジムの茶トラ猫がいちばん好きな食べ物は？（番組ファンからの質問）",["カノムクロック","サバ","海南チキンライス"],0],
 ["身分を隠して庶民とムエタイの試合をしたと語り継がれる王様は？",["スア王（虎王）","チャーンプアック王（白象王）","プラーサートトーン王"],0]];

const WIN_BONUS=[
 ["ティムおばさんの海南チキンライス店","勝利ボーナス！","昨夜はお客さんがそちらのジムの応援に夢中でお代を払い忘れたけど、今日は過去最高の売り上げ。少しジムにおすそ分けするよ（46皿のツケはまだ残ってるからね）"],
 ["郡のガソリンスタンド","今週の勝利選手賞","昨日勝ったジムに、当店からボーナスを贈ります。洗車券も1枚つけました（火曜日のみ有効）"],
 ["地元の女子ムエタイファンクラブ","勝ったジムへの募金","LINEグループのみんなで少しずつ出し合いました。小さなジムが勝つ姿を見られてうれしいです。たまにはライブ配信もしてくださいね"],
 ["テーウおばさんのソムタム屋","売り上げの分け前","昨日の試合のあと、「ムエタイ選手級の激辛ソムタム」の注文が殺到。もうけを少し分けてあげる。新しい臼はまだ買ってないけどね"],
 ["市場前のバイクタクシー乗り場","運転手一同のカンパ","みんなでそちらのジムに賭けて当たった。少し分けさせてくれ。気持ちのガソリン代ってことで"],
 ["製氷組合","氷代の返金","勝利おめでとうございます。そちらのおかげで郡の人たちも氷風呂を始めたため、今月の氷代を一部お返しします"]];
const GIG_WEEKS=[10,15,20,25,30,35];
const GIGS=[
 ["新しくできたコンビニ","テープカットの出演料","店先でサンドバッグ蹴りを見せてくださったシリチャイジムの選手の皆さん、ありがとうございました。人だかりで路地の入口が渋滞しました。お約束の出演料です"],
 ["ノーンフェーク村の学校","護身術の実演料","子どもたちは大喜びです。今では学校じゅうが一日中ワイクルーをしながら歩いています。校長先生からジムへのお礼です"],
 ["県の赤十字フェア","ステージ出演料","そちらのジムの舞いは、美人コンテストより多くの観客を集めました。実行委員会より深くお礼申し上げます"],
 ["YouTubeチャンネル「食べてムエタイ」","バズ動画の広告料","そちらの選手が練習後にムーガタを食べる動画が100万再生を突破。広告料の分け前です（店の豚肉は本当に売り切れました）"],
 ["リムピンホテル","観光客向けムエタイクラスの代金","外国のお客様が大変お気に召して、もう一度クラスを予約したいそうです。茶トラ猫とも写真を撮りたいとのこと"],
 ["県のサッカーチーム","体力トレーニング料","そちらのジムと練習したあと、選手全員が三日間足をぷるぷるさせていました。監督は「1バーツも惜しくない」と言っています"]];
// story & flavour letters (once each)
const STORY_MAIL=[
 {id:"ml_landlord",when:G=>G.week>=3,from:"ムアイ姐さん（地主）",title:"ジムの借金の件",body:"新しいマネージャーさんへ。チャイじいちゃんの借金、まだ残ってるからね。4週ごとに自動で引き落とすから、びっくりしないで。追伸：次にうちへ払いに来るときは、抹茶キットカットを一袋持ってきてね。強制じゃないよ（強制）"},
 {id:"ml_kidfan",when:G=>G.flags&&G.flags.firstWin,from:"ナムワーンちゃん（小3）",title:"ムエタイのおねえさんへ",body:"おねえさん、おまつりでたたかうところ、見ました。とってもつよかったです。おねえさんの絵もかきました（同封の絵：角の生えた丸い選手…たぶん縁起がいい）。大きくなったら、おねえさんみたいなせんしゅになります。それか、つみれ屋さんになります"},
 {id:"ml_district",when:G=>G.week>=21&&G.flags.qualDone,from:"郡ムエタイ協会",title:"郡大会へようこそ",body:"地区大会の突破、おめでとうございます。郡大会ではポイントが一からになります。上位4名が第44週の県準決勝へ進みます。服装は整え、軍鶏は会場に連れてこないでください（覚えていますよ）"},
 {id:"ml_ploy",when:G=>G.flags&&G.flags.beat_ploy>=1,from:"黄金虎ジムのプロイ",title:"（とても整った字）",body:"おめでとうございます。今回はカティの勝ちだと認めます。でも、お礼も言わせてください…負けるのが怖いと思わせてくれる人は、ずっといませんでした。今夜から、まだ一度も勝ったことのない人のように練習します。決勝で会いましょう — プロイ"},
 {id:"ml_fah",when:G=>G.flags&&G.flags.beat_fah>=1,from:"黄金虎ジムのファー",title:"読みなさいよ！！",body:"まぐれよ！！（線で消してある）…わかったわよ、強かった。でもファーは、勝ち返すまで毎朝山を走るんだから。マリにもまだ喜ぶなって言っといて！！追伸：差し入れのお菓子、おいしかった（ほめてない）"},
 {id:"ml_semis",when:G=>G.week>=41&&G.flags.finalDone,from:"県ムエタイ協会",title:"県準決勝の招待状",body:"県大会準決勝にご招待いたします。第44週開催、勝者は第49週にベルトをかけて戦います。協会のページで生中継します（昨年の再生数は312回、今年の目標は400回）"},
 {id:"ml_grandpa_fan",when:G=>G.rep>=20,from:"チャンおじさん、チャイじいちゃんの旧友",title:"ジムの噂はおじさんの耳にも届いたよ",body:"シニアのLINEグループで記事を読んだよ。シリチャイジムは本当に帰ってきたんだな。チャイもきっと空の上で笑っている。お金の手助けはできないが、お守りを一つ送るよ。災い除けにいいそうだ（おじさんも自信はない）"}];
// earned money — sponsors only write after real results
const SPONSOR_MAIL=[
 {id:"sp_moo",when:G=>roster(G).some(f=>f.form&&f.form.slice(0,3).join("")==="WWW"),from:"シーおばさんのムーピン屋",title:"シーおばさんから応援の封筒",body:"そちらのジムが三連勝したのを見て、うれしくてムーピンを二本こがしちゃったよ。この封筒で子どもたちに飲み物でも買ってあげて。返さなくていいし、宣伝の看板もいらないからね",amt:1500},
 {id:"sp_oil",when:G=>(G.cal||[]).filter(c=>c.res==="W").length>=8,from:"三頭の象印ムエタイオイル",title:"連勝ジム賞",body:"通算8勝を達成したジムに、当社から賞金を贈ります。一回きりで、契約のしばりはありません（ムエタイオイルを1本同封。においが強いので、先におわびします）",amt:4000},
 {id:"sp_pump",when:G=>G.week>=41&&[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].some(id=>G.F[id]&&G.F[id].camp==="player"),from:"郡役所前のガソリンスタンド",title:"準決勝進出ジムを応援",body:"郡代表のジムを当店が応援します。500バーツの給油で飲料水を無料進呈（お客様向け）。ジムにはこちらの応援金をどうぞ",amt:8000},
 {id:"sp_beatploy",when:G=>G.flags&&G.flags.beat_ploy>=1,from:"女子ムエタイファン協会",title:"大物食い賞",body:"この2シーズンで初めてプロイを倒したジムに、賞金を贈ります。ファンのみんなで出し合いました",amt:5000}];

/* v1.91.198 (Man: give the runners more story) — Suea Dam keeps score. His letters answer the last result; three wins over him bring a last dare at full tilt,
   and once he is beaten in that one he tips his cap and turns up at sports day as Golden Tiger's anchor instead. */
const RUN_DARE={first:["100メートル走の挑戦状","シリチャイジムは毎週走り込みをしているそうだな。お寺の広場で一本、私と走ってみないか？負けても恥じゃない。私には誰でも負けるからな"],
  won:[["もう一本どうだ","前回は足がまだ起きてなかった。ノーカウント、ノーカウント。今週の土曜、いつもの広場で。今は{w}対{l}、まだあきらめないぞ"],["スタートを練習してきた","トンの旦那が、勝ったほうに赤いソーダを一箱出すそうだ。この一週間、毎朝スタートを練習した。{w}対{l}、今度こそ取り返す"]],
  lost:[["お寺の広場がまたにぎやかだ","お寺のまわりでは、まだ前回の話でもちきりだ。{l}対{w}で私がリード。リベンジに来るか？テーウおばさんがソムタムの台を出して待ってるぞ"],["まだ来る度胸はあるか","クルー・デーンが毎朝の走り込みを増やしたらしいな。むだだ。黒虎の足がムエタイ選手に負けるはずがない。今は{l}対{w}で私のリードだ"]],
  final:["最後の挑戦状","もう三回負けた。今回は出し惜しみなしの全力で走る。また負けたら、もう手紙は書かない。でも私が勝ったら…覚悟しておけ"]};
function runDareLetter(){const D=G.dare=G.dare||{w:0,l:0,n:0};const f=t=>t.replace("{w}",D.w).replace("{l}",D.l);
  if(!D.n)return {t:RUN_DARE.first[0],b:RUN_DARE.first[1]};if(D.w>=3)return {t:RUN_DARE.final[0],b:RUN_DARE.final[1],final:1};
  const P=D.last==="W"?RUN_DARE.won:RUN_DARE.lost,x=P[D.n%P.length];return {t:x[0],b:f(x[1])};}
/* always Suea Dam, the one who wrote the letter — a touch quicker than our quickest, a little more on the last dare */
function runDareRival(final){const R=roster(G).slice().sort((a,b)=>runVmax(b)-runVmax(a))[0],y=G.season||1;
  /* v1.91.517: he used to be 1.2 faster than our fastest with a perfect start, so a perfect race still lost. Now a full gauge and a clean start beat him */
  const base=R?Math.max(6,Math.min(20,(R.a.speed||10)*(1-Math.min(.08,(R.fatigue||0)/1000))-(final?.3:1))):11;return runNpc("dare_suea","黄金虎の黒虎",base,Math.min(20,12+y),46);}
const TAM_MAIL=[["お店が満員、手伝って！","この週末はお寺のお祭りで、お客さんの列が本堂の前まで続いてるの。おばさん一人じゃ臼が間に合わない。腕っぷしの強い選手を一人よこしておくれ。お代は腕しだい、ソムタムのおみやげつきだよ"],
 ["観光バスがうちの店に！","観光バスが三台続けて来て、全員が「辛くないソムタム・タイ」を注文したの。もう腕がもげそう、ちょっと手伝いに来ておくれ"],
 ["うちの手伝いが病欠","店の子が熱を出しちゃってね。でも店は開けないと。手の空いてる人、半日でいいから来ておくれ。手間賃ははずむよ"],
 ["新メニュー、カニと塩辛のソムタム","新しいメニューを思いついたの。お披露目にシリチャイジムの選手に臼をついてほしいんだ。見物客も多いし、ジムの宣伝にもなるよ"]];
const LOAN_MAIL=[
 ["金ヘルメットの手下","即金、担保なし、待ち時間なし","金色の名刺が郵便受けにはさまっている。「ジムの金がピンチ？金ヘルメットにおまかせ！本日฿20,000お貸しします。利息は四週ごとにたったの10％。今すぐお電話を」"],
 ["金ヘルメットの手下","最近お金に困ってるって聞いたぜ","四つ折りのチラシに走り書き。「最近ジムが静かっすね、アニキ。現金二万が待ってますぜ。利息の話はあとでゆっくり。ほんとに、ゆっくり」"],
 ["金ヘルメットの親分（営業部）","ムエタイジム様限定キャンペーン","つやつやの四色刷りパンフレット。親指を立てて笑う親分の写真つき。「新規会員さま、かんたん融資、返済はいつでもOK*（*利息は四週ごとに増えます）」"],
 ["金ヘルメットの手下","シリチャイジムのマネージャーへ","エンジンオイルのしみがついた茶封筒。「今月の電気代、まだ払ってないのは知ってるぞ。こっちには二万ある。担保はいらない、質問もしない。聞くのは『いつ返す？』だけだ」"],
 ["金ヘルメットの手下","ご融資クーポン（切り取って保管）","クーポン形に切った紙。ふちがギザギザで、爪切りばさみで切ったようだ。「すぐに現金฿20,000と交換できます。有効期限なし。ただし利息が増える日はあります」"]];
const LOAN_COACH=["早まるな。先に仕事の依頼と、お祭りの試合を見ろ","チャイもこの名刺をもらったことがある。まったく同じやつだ","どうしても必要なら借りろ。だがすぐ返せ。利息はカティより早く育つぞ","見せるために取っておいただけだ。電話しろとは言っとらん","星印の小さい字も読め"];
function mailWeekly(G){G.mail=G.mail||[];if(typeof thiefMail==="function"){thiefMail(G);tuyMail(G);}if(typeof regionWeek==="function")regionWeek(G);G.gang=G.gang||{st:0,next:0};G.mailSeen=G.mailSeen||{};const rng=mulberry32(G.seed+G.week*4441);
  if(typeof lottoWeekly==="function")lottoWeekly(G);
  for(const m of G.mail)if(m.expAbs!=null&&gameWeek(G)>m.expAbs&&!m.done)m.expired=true;
  dmMail(G);if(typeof leagueMail==="function")leagueMail(G);
  // v1.88: every time cash dips low, the helmet gang slips a gold card into the mailbox
  if(typeof loanOk==="function"){const low=loanOk(G);
    if(low&&!G.loanMailArm){G.loanMailArm=1;const n=G.loanMailN=(G.loanMailN||0)+1,L=LOAN_MAIL[(n-1)%LOAN_MAIL.length],C=LOAN_COACH[(n-1)%LOAN_COACH.length];
      addMail(G,{kind:"loan",from:L[0],title:L[1],body:`${L[2]}（封筒の裏にクルー・デーンの字：「${C}")`});}
    else if(!low&&(G.loan>0||G.cash>=LOAN_LOW+4000))G.loanMailArm=0;}
  for(const M of STORY_MAIL)if(!G.mailSeen[M.id]&&M.when(G)){G.mailSeen[M.id]=1;addMail(G,{kind:"letter",from:M.from,title:M.title,body:M.body});}
  for(const M of SPONSOR_MAIL)if(!G.mailSeen[M.id]&&M.when(G)){G.mailSeen[M.id]=1;addMail(G,{kind:"take",from:M.from,title:M.title,body:M.body,amt:M.amt});}
  // v1.89.24: win against the gang often enough and they call you out to their own warehouse
  if((G.gang.beat||0)-(G.gang.hqAt||0)>=3&&G.week<=48&&!G.mail.some(m=>m.q==="gang"&&!m.done&&!m.expired)){const i=G.gang.hqN||0,k=["gang4","gang6","gang3"][i%3],year=G.season||1;G.gang.hqN=i+1;G.gang.hqAt=G.gang.beat;
    addMail(G,{kind:"quest",q:"gang",qk:k,hq:1,from:"ヘルメット団（ドアの下から差し込み）",title:"挑戦状：倉庫で待つ",
      body:`赤い紙に走り書き：「シリチャイジムは何度も俺の子分を倒してくれたな。度胸があるなら朝市の裏の倉庫へ来い。${QK[k].name}が待ってる。勝てば手間賃を払う。負けたら二度と市場に来るな」`,exp:G.week+3,pay:4000+year*1000});}
  // gang: after the first market fight, the next tier writes in every few weeks
  if(G.gang.st>=1&&G.gang.st<5&&gameWeek(G)>=(G.gang.nextAbs||0)&&!G.mail.some(m=>m.q==="gang"&&!m.done&&!m.expired)&&G.week<=48){const early=G.gang.st===3&&G.loan>0,k=early?"gang5":"gang"+(G.gang.st+1);
    if(early){addMail(G,{kind:"quest",q:"gang",qk:k,early:1,from:"朝市の売り子（名前なし）",title:"金ヘルメットの親分が、みずから来た！",body:`子分がシリチャイジムに三回続けて負けて、金ヘルメットの親分は面目まるつぶれ。それで自分で市場を仕切りに来たの。ジムが借金してることも知ってるよ。親分を倒せば、市場じゅうの借金が消えるって噂だよ`,exp:G.week+3});G.gang.nextAbs=gameWeek(G)+5;}
    else addMail(G,{kind:"quest",q:"gang",qk:k,from:"朝市の売り子（名前なし）",title:G.gang.st>=4?"金ヘルメットの親分が来た！":"ヘルメット団がまた来た",
      body:[`また利息の取り立てに来たの。今回は「${QK[k].name}」が仕切ってる。二割の利息を払わない人は屋台を壊されるの。もう一度助けてくれない？`,`やつの名は${QK[k].name}メーウばあちゃんのつみれの屋台を取り上げるっておどしてるの。シリチャイジムが止めてくれなかったら、もう誰にも止められない`,`市場じゅうがしんとしてる。「${QK[k].name}」が朝の五時から居座って見張ってるせいで。どうかお願い`,`大ボスの「${QK[k].name}」が自分で取り立てに来るんだって。市場のみんながあいつに借金してるの。あいつさえ倒せば、団はおしまいだよ`][G.gang.st-1],exp:G.week+3});G.gang.nextAbs=gameWeek(G)+5;}
  // The helmet gang keeps returning; escaped-animal challenges are sent by mail below.
  if(G.week>=7&&G.week<=50){const year=G.season||1;
    if(G.gang.st>=5&&gameWeek(G)>=(G.gang.loopNextAbs||0)&&!G.mail.some(m=>m.q==="gang"&&!m.done&&!m.expired)){
      const i=G.gang.loopN||0,k=["gang2","gang3","gang4","gang6","gang5"][i%5];G.gang.loopN=i+1;G.gang.loopNextAbs=gameWeek(G)+Math.max(3,10-year);
      addMail(G,{kind:"quest",q:"gang",qk:k,repeat:1,from:"朝市のシーおばさん",title:"ヘルメット団がまた来たよ",body:`${QK[k].name}がまた市場で騒ぎを起こしてるの。今回は前より鍛えてきたみたい。何とかしてくれない？`,exp:G.week+3,pay:3000+year*500});}}
  // Stadium titles: Tha Phae saves keep their original G.belt slots.
  for(const [venue,V] of Object.entries(STADIUMS))if((G.season||1)>=V.minYear&&V.weeks.includes(G.week))
    for(const div of [...new Set(roster(G).map(f=>f.div))]){const h=beltHolder(G,div,venue);if(!h)continue;
      const ours=h.camp==="player",op=ours?beltChallenger(G,div,h.id):h;if(!op)continue;const B=beltStore(G,venue)[div];
      addMail(G,{kind:"quest",q:"belt",venue,bg:V.bg,npc:op.id,div,defend:ours?h.id:null,from:`プロモーター${V.name}`,title:ours?`ベルト防衛戦${V.name} クラス ${div}`:`ベルト挑戦${V.name} クラス ${div}`,
        body:ours?`${op.name}が予選を勝ち抜き、ベルトに挑戦します。王者は${h.name}、会場は${V.name}。防衛戦は1試合5ラウンド。2週以内に受けてください。勝てば${fmt(V.defend)}`:`${V.name}がトーナメントを開催。階級は${div}、王者をふくめ${op.name}。負けたら敗退、1試合5ラウンド。優勝者には${fmt(V.win)}とベルトを授与。ベルトを失ったら、また新しい大会から挑戦し直しです`,exp:G.week+2,pay:ours?V.defend:V.win});}
  // v1.69: Auntie Taew writes in for help at her som tam stall every few weeks (a minigame that does not use the camp activity)
  if(G.week>=4&&G.week<=49&&gameWeek(G)>=(G.tamNextAbs||4)&&!G.mail.some(m=>m.kind==="job"&&!m.done&&!m.expired)){G.tamNextAbs=gameWeek(G)+3+Math.floor(rng()*2);
    const T=TAM_MAIL[(G.mailN_tam=(G.mailN_tam||0)+1)%TAM_MAIL.length];addMail(G,{kind:"job",job:"somtam",exp:G.week+1,from:"お寺の前のソムタム屋、テーウおばさん",title:T[0],body:T[1]});}
  // v1.91.195 (Man): a runner from Golden Tiger turns up to challenge the camp to a 100 m race now and then — stakes are pride, morale and a little fame
  if(G.week>=10&&G.week<=48&&!rgTripSoon(G)&&gameWeek(G)>=(G.runDuelNextAbs||10+Math.floor(rng()*4))&&roster(G).length&&!(G.dare&&G.dare.done)&&!G.mail.some(m=>m.job==="run"&&!m.done&&!m.expired)){G.runDuelNextAbs=gameWeek(G)+7+Math.floor(rng()*4);
    const L=runDareLetter();addMail(G,{kind:"job",job:"run",exp:G.week+2,from:"黄金虎ジムの黒虎",title:L.t,body:L.b,final:L.final||0});}
  // First escaped-animal letters; later escapes use the same mailbox route.
  if(!G.mailSeen.cow&&gameWeek(G)>=(G.runawayAny||0)&&G.week>=9&&rng()<.6){G.mailSeen.cow=1;G.runawayAny=gameWeek(G)+4;G.runawayLast="cow";addMail(G,{kind:"quest",q:"cow",qk:"bull1",from:"チャルームおじさんの酪農場",title:"助けて！牛が逃げた！！",body:"うちの牧場でいちばん気の荒い牛、「乳牛ママ」が柵から逃げた。毎晩テレビでムエタイを見てたせいで、ガードまで構えるんだ！今は市場の前の道をふさいで、近づく人をみんな蹴り飛ばしてる。選手をよこしてくれ。お礼に手間賃と、しぼりたての牛乳を一缶出すよ",exp:G.week+2,pay:1500});}
  if(!G.mailSeen.rooster&&gameWeek(G)>=(G.runawayAny||0)&&G.week>=5&&rng()<.6){G.mailSeen.rooster=1;G.runawayAny=gameWeek(G)+4;G.runawayLast="rooster";addMail(G,{kind:"quest",q:"rooster",qk:"rooster1",from:"軍鶏場のトンの旦那",title:"うちの軍鶏がそちらのジムに",body:"うちの短気なチャボが、朝から塀を飛び越えてそちらのサンドバッグをつついています。近づくとムエタイの構えをします。どうかつかまえてください。手間賃と卵を二パック差し上げます",exp:G.week+2,pay:1000});}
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
    addMail(G,{kind:"quest",q,qk:k,repeat:1,from:cow?"チャルームおじさんの酪農場":"軍鶏場のトンの旦那",title:cow?"また牛が逃げた！":"また軍鶏が逃げた！",body:cow?`柵はしっかり閉めたはずなのに、また${QK[k].name}が扉を蹴やぶって、市場への道をふさいじまった。選手をよこして止めてくれ`:`またしても、うちの${QK[k].name}が軍鶏場から逃げて、ジムのサンドバッグをつついています。今回はガードを固めて、つかまえる手をよけるのもうまくなりました。助けてください`,exp:G.week+2,pay:(cow?1500:1000)+Math.min(1000,(year-1)*200)});}
  // rivals we keep ignoring write in to taunt us
  /* v1.91.237 (Man): only someone we really keep turning down — five lapsed offers since we last took one, and never in a trip week */
  const sn=rgTripSoon(G)?null:Object.entries(G.snub||{}).filter(([id,n])=>n>=5&&G.F[id]&&!G.F[id].injury&&!G.F[id].canon&&(G.F[id].camp==="npc"||G.F[id].camp==="rival")&&!G.mailSeen["ch_"+(G.season||1)+"_"+id]&&!isBooked(G,id)).sort((a,b)=>b[1]-a[1])[0];
  if(sn&&rng()<.5&&G.week<=46){const op=G.F[sn[0]];G.mailSeen["ch_"+(G.season||1)+"_"+op.id]=1;
    addMail(G,{kind:"quest",q:"challenge",npc:op.id,from:op.name,title:"なぜ私との試合を受けない？",body:[`もう何度も申し込んだ。全部で${sn[1]}回だ。シリチャイジムは一度も受けない。怖いのか？本気なら市場の裏に来い。レフェリーもポイントもなし、あるのは意地だけだ`,`そちらのジムは相手選びがうまいそうだな。勝てる相手ばかり選ぶって。だからここで挑戦する。お寺の前でエキシビション、観客は満員。来なければ、逃げたと地区じゅうに言いふらす`,`そちらの申し込みリストに載ってもう${sn[1]}週間。誰も頼まないメニューみたいな気分だ。だから今日は私から注文する：エキシビション、相手はそちらのジムの誰でもいい`][sn[1]%3],exp:G.week+3,pay:1500});}
  // v1.33: temple-fair purses arrive by mail the week after
  for(const p of (G.fairPay||[]))addMail(G,{kind:"take",from:"お祭りの実行委員",title:p.res==="W"?"お祭り試合の出演料（勝利）":"お祭り試合の出演料",body:p.res==="W"?`お祭りの出演料の封筒です。勝った相手は${p.op}。お客さんが大喜びでしたので、少し上乗せしました`:`お祭りの出演料の封筒です。負けた相手は${p.op}。それでもお客さんは拍手を送っていました`,amt:p.amt});
  G.fairPay=[];
  // quiz from the community radio
  // v1.26: mid-season income — sponsors reward a win, paid appearances every few weeks
  const won=(G.cal||[]).some(c=>c.absWeek!=null&&c.absWeek>=gameWeek(G)-1&&c.res==="W"&&G.F[c.a]&&G.F[c.a].camp==="player"&&!(TIER[c.tier]&&TIER[c.tier].off));
  if(won&&G.week>=6&&G.week<=42&&rng()<.2){const B=WIN_BONUS[(G.week+G.seed)%WIN_BONUS.length];addMail(G,{kind:"take",from:B[0],title:B[1],body:B[2],amt:Math.round((300+G.week*10)/50)*50});}
  const gi=GIG_WEEKS.indexOf(G.week);if(gi>=0&&G.campUsed===["promo","kids","fightnight","clip","tourist","class"][gi]){const g=GIGS[gi%GIGS.length];addMail(G,{kind:"take",from:g[0],title:g[1],body:g[2],amt:Math.round((500+G.week*15)/50)*50});}
  if(G.week%3===1&&G.week>=4&&G.week<=49){const q=typeof qbWeekly==="function"?qbWeekly(G):QUIZ[(Math.floor(G.week/3)+G.seed)%QUIZ.length];addMail(G,{kind:"quiz",qid:q[3],from:"地域ラジオ「われらのムエタイ」",title:"今週のクイズ",body:"正解すると番組スポンサーから賞金（回答は1回だけ）",q:q[0],opts:q[1],ans:q[2],amt:Math.round((800+Math.min(2200,G.week*45))/10)*10,exp:G.week+2});}
  // odd bills
  if(G.week>=5&&rng()<.22){const L=BILLS.filter(b=>!b[3]||b[3](G));const b=L[Math.floor(rng()*L.length)];addMail(G,{kind:"pay",from:b[0],title:"請求書",body:typeof b[1]==="function"?b[1](G):b[1],amt:Math.round(b[2]*(1+G.week/60)/10)*10,exp:G.week+2});}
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
  const ev=K.grp==="rooster"?["バーンポーンのお寺祭り","人間対軍鶏の決戦"]:["郡の年に一度の祭り","牛倒し決戦（ムエタイ版）"];
  addMail(G,{kind:"letter",from:ev[0],title:`ご招待：「${ev[1]}"`,body:`ご招待します。選手は${f.name}、特別リングの相手は「${K.name}」、開催は第${wk}週。出演料は普通の試合より高めです（戦績とランキングには影響しません）。申し込みは試合画面にあります。今週中に受けてください`});}

// ---------- quest fights ----------
function questFighters(){return roster(G).filter(f=>!f.injury);}
function startQuest(spec,fid,done){const f=G.F[fid];if(!f){done&&done();return;}
  const opp=spec.npc||makeQ(G,spec.qk,fid,spec.tag||("w"+G.week));const tier="quest";
  const b={id:"q"+G.week+"_"+fid+"_"+Math.floor(Math.random()*1e4),a:fid,b:opp,week:G.week,tier,rounds:spec.rounds||3,win:spec.purse||0,lose:0,quest:spec};
  b.title=spec.q==="belt"?STADIUMS[spec.venue||"tha"].name+" · "+spec.div:spec.q==="gang"?"市場の屋台の戦い":spec.q==="rooster"||spec.q==="cow"||spec.q==="bull"?"奇妙な試合":null;
  b.bg=spec.bg||(spec.rematch||spec.hq?"bg_gang_hideout.webp":spec.q==="belt"?STADIUMS[spec.venue||"tha"].bg:spec.npc?"bg_food.webp":QGRP_BG[QK[spec.qk].grp]);
  if(typeof questPlan==="function"){questPlan(b,()=>openFight(b,()=>questAfter(b,done)));return;}
  openFight(b,()=>questAfter(b,done));}
const GANG_HQ_TAUNT={gang3:"市場では強くても、ここは俺たちの縄張りだ！",gang4:"本当に来やがった！ここには応援してくれる売り子はいねえぞ。銀ヘルメット様が礼儀を教えてやる",gang6:"親分の命令だ。お前をこの倉庫から簡単に帰すなってな"};
function questAfter(b,done){const S=b.quest,res=(G.cal||[]).slice(-1)[0];const win=res&&res.b===b.b&&res.res==="W";const me=G.F[b.a],op=G.F[b.b]||{name:"対戦相手"};
  const fin=()=>{save();render();done&&done();};
  if(S.q==="gang"){G.gang=G.gang||{st:0,next:0};if(win)G.gang.beat=(G.gang.beat||0)+1;
    if(S.hq){if(win){G.rep+=.4;addMail(G,{kind:"take",from:"ヘルメット団",title:"倉庫の手間賃",body:"窓から投げ込まれた、くしゃくしゃの赤い封筒：「俺は約束は守る …負けたって親分に言うなよ」",amt:S.pay||5000});}
      playScene(win?[{n:"npc",who:op.name,t:"…持ってけ、手間賃だ！俺は約束は守る。でも負けたって親分に言うなよ"},{n:b.a,f:"happy",l:"fight",t:"ありがとうございます！次も負けません"}]:[{n:"npc",who:op.name,t:"ハッ！俺の縄張りは俺のもんだ！"},{n:b.a,f:"sad",l:"fight",t:"次はまた挑戦しに来ます"}],fin,{bg:"gang_hideout",look:"fight"});return;}
    if(S.rematch){if(win){G.goldHelmetWins=(G.goldHelmetWins||0)+1;G.rep+=.2;}playScene([{n:"npc",who:"金ヘルメットのボス",t:win?"また負けた！次こそまた来るからな":"今回は私の勝ちだ！でも、そっちのジムはずいぶん強くなったな"},{n:b.a,f:win?"happy":"sad",l:"fight",t:win?"シリチャイジムはいつでも準備できています":"次は必ず勝ちます"}],fin,{bg:"gang_hideout",look:"fight"});return;}if(win){if(S.qk==="gang5")G.goldHelmetWins=(G.goldHelmetWins||0)+1;G.gang.st=Math.max(G.gang.st,+S.qk.slice(4));G.gang.nextAbs=gameWeek(G)+(G.loan>0?2:4);if(S.qk==="gang5"&&G.loan>0){G.loan=0;G.flags.loanWiped=1;}G.rep+=S.qk==="gang5"?2:.5;
      const amt=S.qk==="gang5"?12000:S.qk==="gang6"?8000:S.qk==="gang4"?5000:S.qk==="gang3"?2000:200+Math.floor(srand(G,7)*7)*50;
      addMail(G,{kind:"take",from:"（差出人の名前なし）",title:S.qk==="gang5"?"朝市からシリチャイジムへ、ありがとう":"名前のない茶封筒",body:S.qk==="gang5"?"ヘルメット団は解散しました。市場じゅうの闇金の借金は帳消しです。全部の屋台でお金を出し合って、ジムに贈ります。見て見ぬふりをしないでくれて、ありがとう":"中にはお金と、震える字のメモ：「市場を助けてくれてありがとう。今日は屋台の品が全部売れました」",amt});
      playScene([{n:"npc",who:"シーおばさん・八百屋",t:S.qk==="gang5"?(G.flags.loanWiped===1?(G.flags.loanWiped=2,"金ヘルメットの親分が倒れた！！市場じゅうが自由だよ！借金の帳面は全部燃やされて、ジムが借りたお金も帳消しだって！"):"金ヘルメットの親分が倒れた！！市場じゅうが自由だよ！"):"行った！バイクで逃げて行ったよ！ありがとうね"},{n:b.a,f:"happy",l:"fight",t:S.qk==="gang5"?"この市場には、もう守る人がいます。シリチャイジムです！":"この市場をいじめるなら、まずシリチャイジムを通してください！"},{n:"nar",t:"夕方、ジムの郵便受けに差出人のない茶封筒がはさまっていた"}],fin,{bg:"market_morning",look:"fight"});return;}
    playScene([{n:"npc",who:op.name,t:"ハッ！ムエタイジムなんてこの程度か！売り子どもに利息を用意しとけと言っとけ！"},{n:b.a,f:"sad",l:"fight",t:"…ごめんなさい、おばさん。次は負けません"},{n:"nar",t:"売り子たちは「気にしないで」と言ってくれた。やつらはまた来る。ジムにもまたチャンスがある"}],()=>{G.gang.nextAbs=gameWeek(G)+3;fin();},{bg:"market_morning",look:"fight"});return;}
  if(win&&S.pay){addMail(G,{kind:"take",from:S.from||"依頼主",title:"約束の手間賃",body:S.q==="cow"?"手間賃と牛乳一缶です（牛乳は、ジムの選手が十分で飲み干した）":S.q==="rooster"?"手間賃と卵二パックです。チャボは家に帰ってしょんぼり寝ています。飼い主いわく、負けたのは生まれて初めてだとか":"観客が出し合ったリングサイドの賭け金です。地区じゅうがこの試合の話でもちきりです",amt:S.pay});G.rep+=.6;}
  if(S.q==="challenge")op&&(win?G.rep+=1:0);
  if(S.q==="belt"){const venue=S.venue||"tha",V=STADIUMS[venue],slot=beltStore(G,venue),B=slot[S.div];
    if(win&&!S.defend){slot[S.div]={id:me.id,def:0,since:G.week};G.rep+=3;me.belts=(me.belts||0)+1;
      recordHonor(G,"belt",me.id,S.div,G.week,venue==="tha"?null:venue,op?op.name:null,op?op.id:null);playHonorQueue(fin);return;}
    if(win&&S.defend){B.def++;G.rep+=1.5;recordHonor(G,"defense",me.id,S.div,G.week,venue==="tha"?null:venue,op?op.name:null,op?op.id:null);playHonorQueue(fin);return;}
    if(!win&&S.defend){slot[S.div]={id:op.id,def:0,since:G.week};playScene([{n:"nar",t:`ベルト${V.name}の持ち主が変わった。新しい持ち主は${op.name}`},{n:me.id,f:"sad",l:"fight",t:"…ごめんなさい。必ず取り返してきます"}],fin,{bg:V.scene,look:"fight"});return;}
    if(!win&&!S.defend&&B)B.def++;}
  fin();}

// first time — the market scene, then straight into the ring
function gangEventSteps(){const R=questFighters();const steps=[{n:"nar",t:"土曜の朝、お寺の前の市場。野菜の屋台のほうから怒鳴り声が聞こえる"},
  {n:"npc",who:"シーおばさん・八百屋",t:"本当にないんだよ、お兄さん。今月は野菜が半分くさっちゃって。もう一週間だけ待っておくれ…"},
  {n:"npc",who:"赤ヘルの子分",t:"利息は月二割だぞ、おばさん！今日払わねえなら、この屋台は明日まるごと消えるからな！"},
  {n:"coach",t:"ヘルメット団…月二割の闇金で、何年も市場の人たちの血を吸ってきた連中だ"},
  {n:"kati",f:"angry",l:"train",t:"マネージャー！ムエタイは、戦えない人を守るためにあるんです。黙って見てるなんてできません！"},
  {choice:[...R.slice(0,3).map(f=>({t:`派遣：${f.name}止めに行く（すぐ試合 · 疲労 ${Math.round(f.fatigue)})`,fx:()=>{UI.qpend={q:"gang",qk:"gang1",fid:f.id};},then:[{n:"npc",who:"赤ヘルの子分",t:`はぁ？女の選手だと？${f.name}だと？来いよ。このヘルメットが飾りじゃねえって教えてやる！`}]})),
    {t:"警察に通報する（試合なし）",fx:()=>{UI.qpend=null;G.gang={st:0,nextAbs:gameWeek(G)+6,skip:1};},then:[{n:"nar",t:"警察は十五分遅れて着いた。ヘルメット団はもう消えていた。シーおばさんは長いため息をついた"},{n:"kati",f:"sad",l:"train",t:"…次に会ったら、わたし、もう引き下がりません"}]}]}];return steps;}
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
const mdelPop=(t,sub,btn)=>`<div class="skpop-ov"><div class="px skpop mdelp" role="alertdialog" aria-modal="true" aria-label="${t}"><h3>${t}</h3><p>元に戻せません${sub?` · ${sub}`:""}</p><div class="mdelb"><button class="btn" data-act="mdelno">やめる</button>${btn}</div></div></div>`;
function mailListHTML(){evMailSweep(G);dmMail(G);const L=(G.mail||[]).filter(m=>!mailHid(m));
  /* v1.91.517 (Man: "too full, make it a small popup like the gift box") — what still needs an answer comes first, two short lines a letter, the list scrolls inside the box, delete sits at the foot */
  const nd=mailDelN();const bulk=nd?`<div class="mdelbar"><button class="btn sm ghost" data-act="mdelall">🗑 既読を削除 (${nd})</button></div>${UI.mdelAll?mdelPop(`手紙${nd}通を削除しますか？`,"イベントと未返信の手紙は残ります",`<button class="btn primary" data-act="mdelallok">削除 ${nd}通</button>`):""}`:"";
  /* v1.91.587 (Man, 29 Dec): the four-region invitation stays on top of bills and runaway roosters until it is read and the first road trip is planned */const rg1=m=>m.rgi&&G.region&&(!m.read||!G.region.trip&&!Object.values(G.region.belts||{}).some(b=>b&&Object.keys(b).length));
  const rank=m=>m.done||m.expired?3:rg1(m)?-1:!m.read?0:mailOpen(m)?1:2,S=[-1,0,1,2,3].flatMap(r=>L.filter(m=>rank(m)===r));
  return `<h2 class="mailh">${MAILBOX_PX}郵便受け</h2>${S.length?`<div class="mlist2">${S.map(m=>`<button class="mrow2 ${m.read?"":"unread"} ${mailOpen(m)?"act":""} ${m.done||m.expired?"old":""} ${loyMailHot(m)?"loyev"+((m.ev==="loy"&&(loyOf(G)||{}).runs)||m.read?" calm":""):""} ${(t=>t?"t"+t+(t==="black"&&!m.done?" hot":""):"")(mailTone(m))}" data-act="mopen" data-v="${m.id}"><span class="mt"><b>${esc(m.title)}</b><small><i class="mk ${m.kind}">${m.ev==="inv"?"友だち招待":m.ev==="dc"?"コミュニティ":m.ev==="fav"||m.ev==="want"?"投票":{letter:"手紙",take:"収入",pay:"請求書",quiz:"クイズ",quest:"助けを求める手紙",job:"仕事の依頼",event:"イベント",loan:"融資",lotto:"宝くじ",dm:"特別戦",lg:"特別戦",spb:"スポンサー"}[m.kind]||"手紙"}</i>${!m.done&&!m.expired&&m.expAbs!=null?`<em>期限 第${((m.expAbs-1)%52)+1}週</em>`:m.kind==="event"&&EV_SHOWN.includes(m.ev)?`<em>期限 第${((m.wk||1)%52)+1}週</em>`:""}<span>${m.expired?"期限切れ · ":m.done?"対応済み · ":""}${esc(m.from)}</span></small></span>${!m.read&&!m.expired?'<i class="dot"></i>':""}</button>`).join("")}</div>`:`<p class="lead">まだ手紙はありません</p>`}${bulk}`;}
function letterHTML(m){m.read=true;let act="";
  if(m.kind==="take")act=m.done?`<p class="meta center">受け取り済み ${fmt(m.amt)}</p>`:`<button class="btn primary" data-act="mtake" data-v="${m.id}">受け取る ${fmt(m.amt)}</button>`;
  if(m.kind==="pay")act=m.done?`<p class="meta center">${m.paid?"支払い済み":"払わない（名声 −0.3）"}</p>`:m.expired?"":`<button class="btn" data-act="mskip" data-v="${m.id}">払わない（名声 −0.3）</button><button class="btn primary" data-act="mpay" data-v="${m.id}" ${G.cash<m.amt?"disabled":""}>支払う ${fmt(m.amt)}</button>`;
  if(m.kind==="quiz")act=m.done?`<p class="meta center">${m.ok?`正解！獲得 ${fmt(m.amt)}`:`残念！答えは「${esc(m.opts[m.ans])}"`}</p>`:m.expired?"":`<p class="qz"><b>${esc(m.q)}</b></p><div class="qopts">${m.opts.map((o,i)=>`<button class="btn" data-act="mquiz" data-v="${m.id}" data-k="${i}">${esc(o)}</button>`).join("")}</div>`;
  if(m.kind==="job"&&m.job==="run")act=m.done?`<p class="meta center">${m.declined?"挑戦を断った":m.won?"お寺の広場で黒虎に勝った！":"お寺の広場で負けた"}</p>`:m.expired?`<p class="meta center">期限切れです</p>`:`<span class="mgtag">${JOY_PX}MINIGAME</span><button class="btn" data-act="mrdecl" data-v="${m.id}">断る</button><button class="btn primary" data-act="mrplay" data-v="${m.id}">${JOY_PX}挑戦を受ける</button>`;
  else if(m.kind==="job")act=m.done?`<p class="meta center">${m.declined?"手伝いに行かなかった":m.grade?`手伝い済み · 評価 ${m.grade}`:"人を送って手伝った。฿550獲得"}</p>`:m.expired?`<p class="meta center">期限切れです</p>`:`<span class="mgtag">${JOY_PX}MINIGAME</span><button class="btn" data-act="mjdecl" data-v="${m.id}">手が空いてない</button><button class="btn" data-act="mjskip" data-v="${m.id}">人を送る（฿550）</button><button class="btn primary" data-act="mjplay" data-v="${m.id}">${JOY_PX}自分で手伝う</button>`;
  if(m.kind==="dm"){if(!UI.dmSel)UI.dmSel=roster(G).filter(dmCanEnter).slice(0,1).map(f=>f.id);act=dmLetterAct(m);}
  if(m.kind==="lg")act=leagueOn(G)?`<button class="btn primary" data-act="ladopen" data-v="month">ステージを見る ▸</button>`:`<p class="meta center">期限切れです</p>`;
  if(m.kind==="event")act=evMailAct(m);
  if(m.kind==="pduel")act=pdMailAct(m);
  if(m.kind==="camp")act=campMailAct(m);
  if((m.bk||m.lg)&&typeof REGION!=="undefined"&&REGION.letterAct)act=REGION.letterAct(m); /* v1.91.72: Krerk's black card is the way into the warehouse */
  if(m.rgi&&!act&&G.region)act=`<button class="btn primary" data-act="rgfromletter">${"四地方王座戦のページへ ▸"}</button>`; /* v1.91.578: the invitation only said where to go; now it opens the page */
  if(m.kind==="loan")act=m.done?`<p class="meta center">${m.took?"借り入れ済み":"名刺をゴミ箱に捨てた"}</p>`:!loanOk(G)?`<p class="meta center">${loanTier(G)>=LOAN_TIERS?"3段階まで借りています。返済するまで新しく借りられません":"資金の危機は脱しました。この名刺に頼る必要はありません"}</p>`:`<button class="btn" data-act="mloanno" data-v="${m.id}">名刺を捨てる</button><button class="btn red" data-act="mloan" data-v="${m.id}">融資を見る ${fmt(loanAmt(G))}</button>`;
  if(m.kind==="lotto")act=lottoLetterAct(m);
  if(m.kind==="quest")act=m.done?`<p class="meta center">${m.declined?"断った":"選手を送った"}</p>`:m.expired?`<p class="meta center">期限切れです</p>`:`<button class="btn" data-act="mdecl" data-v="${m.id}">行かない</button><button class="btn primary" data-act="macc" data-v="${m.id}">引き受ける · 選手を選ぶ</button>`;
  const opp=m.qk?QK[m.qk]:m.npc?G.F[m.npc]:null;
  return `<div class="letter px ${(t=>t?"tl-"+t:"")(mailTone(m))}"><div class="lhead"><small>差出人</small><b>${esc(m.from)}</b><small>第${m.wk}週</small></div><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p>${m.kind==="dm"?dmLetterPick(m):m.kind==="pduel"?pdPickHTML(m):""}
   ${m.kind==="take"||m.kind==="pay"?`<p class="lamt ${m.kind}">${m.kind==="take"?"+":"−"}${fmt(m.amt)}</p>`:""}
   ${opp&&m.kind==="quest"?`<div class="qopp">${m.qk?`<canvas width="96" height="96" data-qsprite="${QK[m.qk].sprite}"></canvas>`:faceImg(opp)}<span><b>${esc(opp.name)}</b><small>${m.q==="belt"?`5ラウンド · 相手の強さ ${ovr(opp.a).toFixed(1)}`:m.q==="challenge"?"エキシビション、戦績に数えません":"すぐに試合 · 戦績とランキングに数えません · 選手の疲労が増えます"}${m.pay?` · 手間賃 ${fmt(m.pay)}`:m.q==="gang"?" · お礼は郵便受けに届きます":""}</small></span></div>`:""}</div>
   <div class="mfoot lact">${act}</div><div class="mdelrow">${mailDelRow(m)}</div>`;}
/* v1.91.126 (player report): a belt defense always lists its holder, even one whose division no longer matches the belt (old saves let a fighter take another division's belt); fighters who cannot go now are greyed with the reason instead of tapping to nothing */
const qpickOK=(m,f)=>!m||m.q!=="belt"||(m.defend?m.defend===f.id:f.div===m.div);
function qpickWhy(f){return f.injury?`ケガ ${f.injury}週`:isBooked(G,f.id,G.week)?"今週は試合あり":"";}
function qpickHTML(mid){const m=(G.mail||[]).find(x=>x.id===mid);const R=roster(G).filter(f=>qpickOK(m,f));
  return `<h2>誰を送る？</h2><p class="meta">${m?esc(m.title):""} · 今週すぐ試合。疲労が増え、戦績には数えません</p><div class="qpick">${R.length?R.map(f=>{const why=qpickWhy(f);return `<button class="qpf px" data-act="qsend" data-id="${f.id}" data-v="${mid}" ${why?"disabled":""}>${faceImg(f,"sm")}<span><b>${esc(f.name)} Lv.${f.lvl}</b><small>${why||`疲労が ${Math.round(f.fatigue)} · 準備度 ${condition(f)}`}</small></span></button>`;}).join(""):`<p class="meta">${m&&m.defend?"ベルトの持ち主はもうジムにいません。手紙で「行かない」を押してください":m&&m.q==="belt"?`ジムにまだ選手がいない階級：${esc(m.div)}`:"送れる選手がまだいません"}</p>`}</div>`;}
// cash flow & fame graphs
function lineSVG(pts,key,col,fmtY){if(pts.length<2)return `<p class="meta">まだデータが足りません。もう一週間ほど遊んでください</p>`;const W=320,H=130,P=26;const ys=pts.map(p=>p[key]);let mn=Math.min(0,...ys),mx=Math.max(...ys);if(mx===mn)mx=mn+1;
  const x=i=>P+(W-P-6)*i/(pts.length-1),y=v=>H-16-(H-28)*(v-mn)/(mx-mn);const d=pts.map((p,i)=>`${i?"L":"M"}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join("");
  const z=mn<0?`<line x1="${P}" x2="${W-6}" y1="${y(0)}" y2="${y(0)}" class="g0"/>`:"";
  return `<svg class="lsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="グラフ"><line x1="${P}" x2="${W-6}" y1="${H-16}" y2="${H-16}" class="gax"/>${z}<path d="${d}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round"/>
   ${pts.map((p,i)=>`<rect x="${x(i)-2}" y="${y(p[key])-2}" width="4" height="4" fill="${col}"><title>第${p.w}週: ${fmtY(p[key])}</title></rect>`).join("")}
   <text x="${P-4}" y="${y(mx)+4}" text-anchor="end" class="gt">${fmtY(mx)}</text><text x="${P-4}" y="${y(mn)+4}" text-anchor="end" class="gt">${fmtY(mn)}</text>
   <text x="${x(0)}" y="${H-3}" class="gt">第${pts[0].w}週</text><text x="${x(pts.length-1)}" y="${H-3}" text-anchor="end" class="gt">第${pts[pts.length-1].w}週</text></svg>`;}
const kfmt=v=>Math.abs(v)>=1000?(v<0?"-":"")+"฿"+(Math.abs(v)/1000).toFixed(Math.abs(v)>=10000?0:1)+"k":fmt(v);
function cashflowHTML(){const H=(G.history||[]);const inc=classIncome(G),up=upkeep(G),wg=wages(G),sp=G.sponsorWk||0,debt=G.debt>0&&(G.week%4===0)?Math.min(5000,G.debt):0,net=inc+sp-up-wg;
  const tip=net<0?(G.cash/-net<6?`固定費が収入を上回っています。お金がもつのは、およそあと ${Math.max(1,Math.floor(G.cash/-net))}週。試合を受けるか、郵便受けで収入を探しましょう`:`固定費が収入を上回っています。ファイトマネーに頼るか、生徒を増やすか、給料を減らしましょう`):`固定収入で足りています。毎週の残り ${fmt(net)}。ジムの強化のために貯められます`;
  const full=studentDemand(G)>studentCap(G),dis=G.disaster&&G.disaster.untilAbs!=null&&gameWeek(G)<G.disaster.untilAbs;
  const why=dis?`月謝収入の減少：${esc(G.disaster.name)}`:full?`入会希望 ${studentDemand(G)}人、ジムの定員 ${studentCap(G)}人 · ${capWayText(G)?capWayText(G)+"すれば生徒が増えます":"ジムの生徒は満員"}`:`月謝は一人 ${fmt(studentFee(G))}/週`;
  const row=(l,v)=>v?`<div class="kv-row"><span>${l}</span><b class="num ${v<0?"neg":"pos"}">${v<0?"−":"+"}${fmt(Math.abs(Math.round(v)))}</b></div>`:"";
  const R=H.slice(-5).map((h,i,a)=>i?{...h,d:h.cash-a[i-1].cash}:null).filter(Boolean).reverse();
  return `<h2>お金</h2><div class="bigcash"><small>今の所持金</small><b class="num">${fmt(G.cash)}</b><span class="num ${net<0?"negt":"post"}">${net<0?"−":"+"}${fmt(Math.abs(net))} / 週</span></div>
   <div class="ctip"><img src="${ASSET}coach.webp" alt=""><span>${tip}</span></div>
   <h3>毎週の固定収支</h3>${row(`生徒 ${students(G)}人の月謝`,inc)}${row("スポンサー",sp)}${row("ジムの維持費",-up)}${row("選手とトレーナーの給料",-wg)}${debt?row("チャイじいちゃんの借金返済（4週ごと）",-debt):""}
   <p class="meta">${why} · 維持費は強化の数に応じて増えます · ファイトマネーと活動は、その都度計算します</p>
   ${G.merch?merchMonthHTML(G):""}
   <h3>直近4週間のふり返り</h3>${R.length?R.map(h=>`<details class="cfw"><summary><span>第${h.w}週${h.fight?" · ファイトマネーあり":""}</span><b class="num ${h.d<0?"negt":"post"}">${h.d<0?"−":"+"}${fmt(Math.abs(Math.round(h.d)))}</b></summary>
     ${row("月謝",h.inc)}${row("スポンサー",h.sponsor||0)}${row("ファイトマネー",h.fight||0)}${row("ジムの維持費",-(h.up||0))}${row("給料",-(h.wg||0))}${row("借金の返済",-(h.debt||0))}${row("ジムグッズの売り上げ",h.mr||0)}${h.frn?row("外国人生徒（純額）",h.frn):""}${row("ジムグッズの製作費",-(h.mc||0))}${row("活動・強化・その他",(h.oth||0)-(h.mr||0)+(h.mc||0))}</details>`).join(""):`<p class="meta">まだ記録がありません。最初の週を終えると表示されます</p>`}`;}
/* what fame does right now, one tile per system it reaches */
function repLinks(G){const L=[["ファイトマネー",`+${Math.round((repPurse(G)-1)*100)}%`],["入門希望者",`+${Math.round(repStu(G))}`]];
  if(G.fac&&G.fac.shop)L.push(["売店の売れ行き",`+${Math.round(((.8+Math.min(.4,(G.rep||0)/150))/.8*(1+repMore(G,"shop"))-1)*100)}%`]);
  if(G.sponsorWk)L.push(["スポンサー/週",fmt(G.sponsorWk)]);
  if(!G.casual&&G.branch&&Object.keys(G.branch).length&&typeof brMainRep==="function")L.push(["支部の入門希望",`+${Math.round(brMainRep(G)*.12)}`]);
  if(repMore(G,"road"))L.push(["地方遠征の費用",`−${Math.round(repMore(G,"road")*100)}%`]);
  return L;}
function repgraphHTML(){const r=G.rep||0,S=repSteps(),N=repNext(G),ix=repIx(G),st=S.find(([n])=>r<n),nx=N&&(!st||st[0]>=N.T.min)?[N.T.min,N.T.n]:st,pv=[...S].reverse().find(([n])=>r>=n),lo=Math.max(pv?pv[0]:0,REP_TIERS[ix].min),hi=nx?nx[0]:Math.max(lo+1,r),hold=N&&N.hold;
  const TT=G.casual?REP_TIERS.slice(0,5):REP_TIERS,row=(T,k)=>{const cur=k===ix,got=k<=(G.repT||0)||k<ix,lk=!got&&!cur&&!repOpen(G,k);return `<div class="rl ${cur?"cur":""} ${got?"got":""} ${k>ix+1?"far":""}"><b class="num">${T.min}</b><span><i>${T.n}${cur?`<em>今</em>`:lk?`<em class="lk">${T.lk.t}</em>`:""}</i>${T.p&&!cur?`<small>${T.p}</small>`:""}</span></div>`;}; /* the step we are on: its effects are the tiles above */
  /* v1.91.617 (Man, 31 Dec 2026, 01:34: "is this confusing, or is it right?"): when the story is what holds the step back, say so and lead there; a full bar that cannot move is not drawn */
  const LK=repLinks(G),rgo=hold&&N.k>=5&&G.region&&REGION_LIVE;
  return `<h2>ジムの名声 <small class="meta">· ${repTier(G).n}</small></h2><div class="repg"><div class="repg-h"><b class="num">${r.toFixed(1)}</b><span>${hold?"この段階は満点です":nx?`あと${(nx[0]-r).toFixed(1)} 解放：${nx[1]}`:"すべてのランクを解放しました"}</span></div>
    ${hold?`<button class="replock" data-act="${rgo?"arcgo":"arcmap"}" ${rgo?`data-v="region"`:""}><i>🔒</i><span><small>あと一つだけ</small><b>${N.T.lk.t}</b>${G.repBank>=.1?`<small>解放後にさらに +${G.repBank.toFixed(1)}</small>`:""}</span><em>${rgo?"地方戦へ":"ストーリーマップ"} ▸</em></button>`
    :`<div class="gauge" role="img" aria-label="名声 ${r.toFixed(1)}"><i style="width:${Math.round(100*clamp((r-lo)/(hi-lo),0,1))}%"></i></div><div class="repg-f"><small class="num">${lo}</small><small class="num">${nx?hi:""}</small></div>`}</div>
   <div class="replk n${LK.length}">${LK.map(([l,v])=>`<span><b class="num">${v}</b><small>${l}</small></span>`).join("")}</div>
   <h3>ジムのランク</h3><div class="replad">${TT.map((T,k)=>k<ix?"":row(T,k)).join("")}</div>
   <p class="meta">試合の勝利、ジムの活動、興行、飾りの一式で上がる · 勝てない期間が続くと少しずつ下がる · 下限 ${repFloor(G)}</p>
   ${(()=>{const R=([n,t])=>`<div class="${r>=n?"on":""}"><b>${r>=n?"✓":n}</b><span>${t}</span></div>`,dn=S.filter(([n])=>r>=n&&n!==60&&n!==80),up=S.filter(([n])=>r<n&&n!==60&&n!==80);/* what is still ahead stays open, what is done folds away; 60 and 80 are steps of the ladder above */
     return `${up.length?`<div class="replist">${up.map(R).join("")}</div>`:""}${dn.length?`<details class="repdone"><summary>解放済み <b class="num">${dn.length}</b></summary><div class="replad">${TT.slice(0,ix).map(row).join("")}</div><div class="replist">${dn.map(R).join("")}</div></details>`:""}`;})()}`;}
// fight calendar under the rankings
/* v1.87: the calendar also shows birthdays, festivals and the camp beauty contest */
function calEvents(w){const E=[],S=G.season||1;
  for(const id of (typeof BDAY_DM!=="undefined"?Object.keys(BDAY_DM):["kati","mali","rin","ploy","fah"])){const f=G.F[id];if(f&&(f.camp==="player"||f.met)&&typeof bdayWeek==="function"&&bdayWeek(id)===w)E.push({ic:"🎂",t:`誕生日${f.name}`});}
  const FE={26:["🏮","ロイクラトン"],32:["🎆","新年"],37:["🙏","年に一度のワイクルー"],47:["💦","ソンクラーン"]};if(FE[w])E.push({ic:FE[w][0],t:FE[w][1]});if(typeof LOTTO_WK!=="undefined"&&LOTTO_WK.some(x=>x+2===w))E.push({ic:"🎟️",t:"宝くじの発表"});
  /* v1.88 yearly theme marks */const yk=typeof ytKey==="function"&&ytKey(G);if(yk){const T=YEAR_THEMES[yk];if(T.from!=null&&w>=T.from&&w<=T.to)E.push({ic:T.ic,t:T.name});
    if(yk==="sponsor"&&G.yt.acc&&w===40)E.push({ic:"💼",t:"スポンサーの8勝締め切り"});}
  if(typeof CONTEST_WEEK!=="undefined"&&w===CONTEST_WEEK){const c=G.contests&&G.contests[S];E.push({ic:"🌸",t:c&&c.rank?`美しいジムコンテスト · 順位 ${c.rank}`:"美しいジムコンテスト、郡長の視察"});}
  return E;}
function calendarHTML(){const past={},next={};for(const c of G.cal||[])if(c.season===(G.season||1)||c.absWeek>=gameWeek(G)-G.week+1)(past[c.wk]=past[c.wk]||[]).push(c);for(const b of G.bookings)if(G.F[b.a]&&G.F[b.a].camp==="player")(next[b.week]=next[b.week]||[]).push(b);
  const mark={20:"地区大会の締め切り",40:"郡大会の締め切り",44:"準決勝",49:"王座決定戦"};
  return `<section class="px card cal"><div class="card-h"><h3>カレンダー・年目：${G.season||1}</h3><span class="legend"><i class="cw"></i>勝ち <i class="cl"></i>負け <i class="cn"></i>次の試合</span></div>
   <div class="calg">${Array.from({length:52},(_,i)=>i+1).map(w=>{const p=past[w],n=next[w];const r=p?(p.some(c=>c.res==="W")?(p.every(c=>c.res==="W")?"w":"m"):p.some(c=>c.res==="D")?"d":"l"):"";
     const ev=calEvents(w);return `<button class="cday ${w<G.week?"gone":""} ${w===G.week?"now":""} ${p?"has "+r:""} ${n?"nx":""} ${mark[w]?"mk":""} ${ev.length?"ev":""}" data-act="calday" data-v="${w}" ${p||n||ev.length?"":"tabindex=\"-1\""} title="${[mark[w]||""].concat(ev.map(e=>e.t)).filter(Boolean).join(" · ")}" aria-label="第${w}週${p?"・試合結果あり":n?"・試合予定あり":""}${ev.map(e=>" "+e.t).join("")}">${ev.length?`<u>${ev.slice(0,2).map(e=>e.ic).join("")}</u>`:""}<b>${w}</b>${p||n?`<i>${p?p.length:""}${n?"●":""}</i>`:""}${mark[w]?`<s></s>`:""}</button>`;}).join("")}</div>
   <p class="meta">マスをタップすると試合結果と活動が見られます · 🎂 誕生日 · 🏮🎆💦 祭り · 🌸 美しいジムコンテスト · 金色の線＝締め切りの週（20、40）と準決勝・決勝（44、49）</p></section>`;}
function caldayHTML(w){const p=(G.cal||[]).filter(c=>c.wk===w&&(c.season===(G.season||1)||c.absWeek>=gameWeek(G)-G.week+1)),n=G.bookings.filter(b=>b.week===w&&G.F[b.a]&&G.F[b.a].camp==="player");
  const ev=calEvents(w);return `<h2>第${w}週${typeof weekDateLabel==="function"?` <small class="meta">· ${weekDateLabel(w)}</small>`:""}</h2>${ev.map(e=>`<div class="calres px ev"><b>${e.ic} ${esc(e.t)}</b></div>`).join("")}${p.map(c=>{const me=G.F[c.a];return `<div class="calres px ${c.res==="W"?"w":c.res==="L"?"l":"d"}"><b>${esc(me?me.name:c.a)} ${c.res==="W"?"勝ち":c.res==="L"?"負け":"引き分け"} ${esc(c.bn)}</b><span class="meta">${TIER[c.tier]?(c.tierName||TIER[c.tier].name):""} · ${esc(c.type||"")} · 獲得 ${fmt(c.pay||0)}</span><span class="cards">${(c.cards||[]).map((k,i)=>`<i>R${i+1} ${k[0]}–${k[1]}</i>`).join("")}</span></div>`;}).join("")}
   ${n.map(b=>`<div class="calres px nx"><b>${esc(G.F[b.a].name)} vs ${esc(G.F[b.b].name)}</b><span class="meta">試合予定 · ${(b.tierName||TIER[b.tier].name)} · ${b.rounds}ラウンド</span></div>`).join("")}${!p.length&&!n.length?`<p class="meta">この週はジムの試合がありません</p>`:""}`;}
const RANK_HELP=`<ul class="fp-list"><li><b>勝てば3ポイント</b>（格上を倒すと+1）· 引き分け1 · 負け0 — 「地区・郡レベル」の試合だけ数えます</li><li><b>1〜20週 地区大会：</b>階級の上位4名が郡大会へ</li><li><b>21〜40週 郡大会：</b>ポイントは一から。上位4名が県準決勝へ</li><li><b>44週 準決勝 · 49週 県王座決定戦</b> 高額賞金と最高の名声</li><li>お祭り、特別試合、番外試合は<b>ポイントなし</b>。お金・EXP・名声は入ります</li></ul>`;
const XMODAL={
  mail:()=>({body:mailListHTML(),foot:false}),
  letter:m=>{const x=(G.mail||[]).find(y=>y.id===m.id);return x?{body:letterHTML(x),foot:false}:{body:mailListHTML(),foot:true};},
  qpick:m=>({body:qpickHTML(m.id),foot:true}),
  cashflow:()=>({body:cashflowHTML(),foot:true}),
  repgraph:()=>({body:repgraphHTML(),foot:true}),
  calday:m=>({body:caldayHTML(m.w),foot:true}),
  rankhelp:()=>({body:`<h2>ランキングで何が変わる？</h2><div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span>${G.casual?`<b>${coachNm()}：</b>今年の目標は${esc(casName(G,casPick(G)))}を階級の<b>上位4名</b>に入れること。二つの予選を突破して、県王座をねらおう`:`<b>クルー・デーン：</b>今シーズンの目標はカティ${G.F.mali.camp==="player"?"とマリ":""}を階級の<b>上位4名</b>に入れることだ。二つの関門を突破して、決勝で黄金虎と当たるぞ`}</span></div>${RANK_HELP}`,foot:true}),
  declo:m=>{const o=G.offers.find(x=>x.id===m.id);if(!o)return {body:"",foot:true};return {body:`<h2>この申し込みを断る？</h2><p>${esc(G.F[o.a].name)} vs ${esc(G.F[o.b].name)} · 第${o.week}週 · ${(o.tierName||TIER[o.tier].name)}</p><p class="meta">申し込みはリストから消えます（同じ相手を何度も断ると、挑戦状が届くかも）</p><div class="mfoot"><button class="btn ghost" data-act="closeModal">やめる</button><button class="btn primary" data-act="declyes" data-v="${o.id}">断る</button></div>`,foot:false};}};
Object.assign(ACT,{
  mail:()=>{UI.mdelAsk=null;UI.mdelAll=0;UI.modal={type:"mail"};render();},
  mopen:d=>{UI.dmSel=null;UI.mdelAsk=null;UI.mdelAll=0;UI.modal={type:"letter",id:d.v,box:1};render();save();},
  mdel:d=>{UI.mdelAsk=d.v;render();},
  mdelno:()=>{UI.mdelAsk=null;UI.mdelAll=0;render();},
  mdelok:d=>{UI.mdelAsk=null;const m=(G.mail||[]).find(x=>x.id===d.v);if(mailDel([d.v],1)){evDelNote(m);toast("手紙を削除しました");}UI.modal={type:"mail"};render();save();},
  mdelall:()=>{UI.mdelAll=1;render();},
  mdelallok:()=>{UI.mdelAll=0;const n=mailDel((G.mail||[]).filter(m=>m.read).map(m=>m.id));toast(`手紙を削除しました：${n}通`);render();save();},
  mtake:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;G.cash+=m.amt;m.done=true;AU.sfx("gift");toast(`獲得 ${fmt(m.amt)}`);save();render();},
  mpay:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done||G.cash<m.amt)return;G.cash-=m.amt;m.done=true;m.paid=true;AU.sfx("ui");save();render();},
  mskip:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;G.rep=Math.max(0,G.rep-.3);m.done=true;save();render();},
  mquiz:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;m.ok=+d.k===m.ans;if(m.ok){G.cash+=m.amt;AU.sfx("level");}else AU.sfx("miss");save();render();},
  mjdecl:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;m.declined=true;save();render();},
  mjskip:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;G.cash+=550;G.dust=(G.dust||0)+1;roster(G).forEach(f=>f.morale=clamp(f.morale+3,0,100));AU.sfx("ui");toast("テーウおばさんからお礼、฿550 · ✦ +1");save();render();},
  mrdecl:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;m.declined=true;save();render();},
  mrplay:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done||m.expired)return;UI.modal=null;render();const o=runDareRival(m.final);
    BAG.st={phase:"run",mode:"run",practice:true};BAG.mount();
    RUN.pick({race:{canBack:true,label:"お寺の広場で100メートル走",intro:m.final?"黒虎：「これが最後だ、出し惜しみなし！」":"黒虎：「来たか。さあ、始めよう！」",say:won=>({n:"黒虎",t:m.final?(won?"…まいった。その足は本物だ。今年の運動会、私は黄組だ。トラックで会おう":"だろうな！黒虎がムエタイ選手に三回続けて負けるわけがない"):(won?"まぐれだ！次はこう簡単にはいかないぞ":"言っただろう。私には誰でも負けるんだ")}),note:`${m.final?"最後の挑戦状 · ":""}${o.name}、黄金虎ジムから100メートル走の挑戦 · 勝ち＝名声 +1、ジム全員の士気アップ · 負け＝走った人の士気が少しダウン`,dist:100,
      lanes:me=>[runLane(o,{c:"#e8b62c",eff:m.final?.94:.92,react:m.final?.24:.3}),runLane(me,{me:true,c:"#e2443c"})],
      cb:res=>{m.done=true;m.won=res.win;const D=G.dare=G.dare||{w:0,l:0,n:0};D.n++;if(res.win)D.w++;else D.l++;D.last=res.win?"W":"L";if(m.final&&res.win)D.done=true;const f=RUN.runner(),out=[];if(res.win){G.rep=(G.rep||0)+1;roster(G).forEach(x=>x.morale=clamp((x.morale||0)+4,0,100));G.dust=(G.dust||0)+3;out.push("名声 +1 · ジム全員の士気 +4 · ✦ +3");G.flags.runDareW=(G.flags.runDareW||0)+1;}
        else if(f&&G.F[f.id]){f.morale=clamp((f.morale||0)-3,0,100);out.push(`士気${f.name} -3`);}
        if(f&&G.F[f.id])f.fatigue=Math.min(100,(f.fatigue||0)+5);RUN.st.res.rw=`<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;save();},
      next:()=>BAG.close()}});},
  mjplay:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done||m.expired)return;UI.modal=null;render();BAG.openMode("somtam",null,m.id);},
  mloan:d=>{ACT.loan();},
  mloanno:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m||m.done)return;m.done=true;save();render();toast("クルー・デーンが静かにうなずいた");},
  mdecl:d=>{const m=G.mail.find(x=>x.id===d.v);if(!m)return;m.done=true;m.declined=true;if(m.q==="gang"&&G.gang)G.gang.nextAbs=gameWeek(G)+(G.loan>0?2:4);save();render();},
  macc:d=>{UI.modal={type:"qpick",id:d.v};render();},
  qsend:d=>{const m=G.mail.find(x=>x.id===d.v),f=G.F[d.id];if(!m||m.done||m.expired||!f||f.camp!=="player")return;{const why=qpickWhy(f);if(why){toast(`${f.name} ${why}`);return;}}if(!qpickOK(m,f))return;if(m.q==="belt"&&!m.defend){const D=beltTournament(G,m,d.id);if(!D)return;G.dm=D;m.done=true;UI.modal={type:"dm"};dmAdvance();save();render();return;}if(m.q==="belt"&&m.defend&&beltHolder(G,m.div,m.venue||"tha")?.id!==d.id)return;if(m.q==="belt"&&m.defend&&(!G.F[m.npc]||G.F[m.npc].div!==m.div||G.F[m.npc].injury||isBooked(G,m.npc,G.week))){const nc=beltChallenger(G,m.div,m.defend);if(!nc){toast("挑戦者は今週試合ができません。来週もう一度どうぞ");return;}m.npc=nc.id;}m.done=true;UI.modal=null;
    const spec=m.q==="belt"?{q:"belt",npc:m.npc,pay:m.pay,from:m.from,div:m.div,defend:m.defend,venue:m.venue||"tha",bg:STADIUMS[m.venue||"tha"].bg,rounds:5}:m.q==="challenge"?{q:"challenge",npc:m.npc,pay:m.pay,from:m.from}:{q:m.q,qk:m.qk,hq:m.hq,pay:m.pay,from:m.from,rounds:m.qk==="gang5"?4:3};
    const intro=m.q==="gang"&&m.hq?[{n:"nar",t:"朝市の裏の倉庫。薄暗い明かりの下、赤ヘルの子分たちが地図を囲んで座っている。シリチャイジムが入ってくると、全員が飛び上がった"},{n:"npc",who:QK[m.qk].name,t:GANG_HQ_TAUNT[m.qk]||"本当に来やがった！ここには応援してくれる売り子はいねえぞ"},{n:d.id,f:"angry",l:"fight",t:"約束どおり来ました！"}]
      :m.q==="gang"?[{n:"nar",t:"朝市…野菜の屋台の前に、十数台のバイクがずらりと並んでいる"},{n:"npc",who:QK[m.qk].name,t:m.early?"子分が何度も何度もてめえに負けて、俺様の面目は丸つぶれだ！おまけにそっちのジムは俺様に借金まである。今日は俺様がじきじきに片づける！":m.qk==="gang5"?"俺様の商売をジャマするムエタイジムがあるらしいな。今日は大ボスのお出ましだ！":m.qk==="gang4"?"うちの赤ヘルどもが、ムエタイジムの小娘に追い払われただと？この銀ヘルメット様が礼儀を教えてやる":m.qk==="gang6"?"親分が出るまでもありません。右腕の俺が片づけます":"子分を追い払ったのはどいつだ、出てこい！"},{n:d.id,f:"angry",l:"fight",t:"わたしです！"}]
      :m.q==="belt"?[{n:"nar",t:`${STADIUMS[m.venue||"tha"].name}　スポットライトがリングの中央を照らす。アナウンサーが両コーナーの名前を呼び上げた`},{n:"npc",who:G.F[m.npc].name,t:m.defend?"あのベルトは私のものになるはずだった。今日、取り返しに来た":"ベルトがほしい？だったら、わたしを倒してからにして"},{n:d.id,f:"angry",l:"fight",t:m.defend?"取れるものなら取ってみて！":"そのために来たんです！"}]
      :m.q==="challenge"?[{n:"nar",t:"市場の裏の広場。両側は人だかりでいっぱいだ。赤いソーダを賭ける台まで出ている"},{n:"npc",who:G.F[m.npc].name,t:"やっと来たか。シーズン中ずっと逃げ回るのかと思った"},{n:d.id,f:"angry",l:"fight",t:"逃げてません。忙しかっただけ。今はひまです！"}]
      :(m.q==="cow"||m.q==="rooster")?runawayIntro(G,m,d.id)
      :[{n:"nar",t:"小さなチャボがサンドバッグの上に立ち、胸を張って首の羽を逆立てている"},{n:"npc",who:"トンの旦那",t:"甘く見ないでくださいよ。路地じゅうの大型犬を追い払ったこともあるんです"},{n:d.id,f:"happy",l:"fight",t:"かかってきなさい、ニワトリさん！わたしは犬じゃないよ！"}];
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
const NEWS_REAL=["2月6日は「ムエタイの日」。スア王（プラチャオ・スア）が即位した日です",
 "ラジャダムナン・スタジアムの初興行は1945年12月23日",
 "ルンピニー・スタジアムの正式オープンは1956年12月8日",
 "ラジャダムナンで女子の試合が初めて行われたのは2022年8月5日",
 "国際オリンピック委員会は2021年にムエタイを正式承認しました",
 "ムエタイは2017年、ポーランド大会でワールドゲームズに初登場",
 "ユネスコ無形文化遺産に、仮面舞踊コーンは2018年、タイ古式マッサージは2019年に登録",
 "タイ南部の舞踊劇ノーラーは2021年にユネスコ無形文化遺産に登録",
 "ソンクラーンは2023年、トムヤムクンは2024年にユネスコ無形文化遺産に登録",
 "ムエタイは「八肢の芸術」。拳・足・ヒザ・ヒジが二つずつ",
 "試合の楽団はピー・チャワー、クローン・ケーク、チン。終盤ほどテンポが上がります",
 "ムエ・カートチュアックは手に縄を巻いて戦う、グローブ以前のスタイル"];
const NEWS_THAI=["今夜の縁日はムエタイ、モーラム、観覧車。テーオおばさんは午後3時から最前列を確保",
 "ワイクルー中に雨。観客が一斉に傘を開く中、選手は最後まで舞い切った",
 "縁日の司会がサンダルの持ち主を捜索中。片方ばかり三つ見つかり、どれも揃わず",
 "村のソムタム大会。優勝者には石臼、敗者には石臼洗いを進呈",
 "朝6時の村内放送、シリチャイジムの応援のあとに肥料のお知らせ",
 "今回の宝くじ、村人は選手の順位で番号を選び、一軒目は昼前に完売",
 "ムーピンが1本1バーツ値上げ。選手たちは元を取るため練習を増やしたいとのこと",
 "ルアンポーより伝言「モンコンは組みの代わりにならん。練習しなさい」",
 "ソンテウが女子選手のステッカーだらけに。運転手いわく、乗り過ごす客が増えた",
 "土曜の朝市、野菜売りがワイクルーで体をほぐすと、お客が習いたいと行列に"];
const NEWS_FUN=["軍鶏が朝4時に鳴き、ジム全員がランニングへ。クルー・デーンのお礼はお米",
 "古いサンドバッグが引退。同僚いわく「たくさん打たれてきた人だった」",
 "ジムの体重計、三台目も故障。選手たちは「全部おかしかった」と主張",
 "レフェリーがエイトで考え込み、会場全員で「ナイン」",
 "茶トラ猫が赤コーナーを占拠。試合は20分遅れ",
 "勝利の秘訣を聞かれ「夜10時前に寝ること」。会見場が静まり返る",
 "小学生の作文「大きくなったら赤コーナーになりたい」。先生は満点をつけた",
 "ジム前の洗濯屋がバンテージまとめ洗いを開始。洗濯ばさみ100個つき"];
const NEWS_LAB={radio:"ムエタイ放送",camp:"ムエタイ速報",real:"本当の話",thai:"村のうわさ",fun:"おもしろ記事"},NEWS_GAP=14000;
var NEWS={el:null,q:[],i:0,wk:0,at:0};
function newsResults(){return (G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&c.wk<G.week&&c.wk>=G.week-2&&G.F[c.a]&&G.F[c.a].camp==="player"&&G.F[c.b]&&(c.res==="W"||c.res==="L")).slice(-3).map(c=>c.res==="W"?`試合結果：${G.F[c.a].name}勝ち${G.F[c.b].name}`:`試合結果：${G.F[c.a].name}負け${G.F[c.b].name}`);}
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
  el.innerHTML=`<b class="nlab">${NEWS_LAB[k]}</b><div class="ntrack"><span class="ncr">${esc(t)}</span></div><button class="nclose" aria-label="ニュースを閉じる">×</button>`;document.body.appendChild(el);NEWS.el=el;document.body.classList.add("hasnews");
  el.querySelector(".nclose").onclick=e=>{e.stopPropagation();UI.newsWeek=G.week;newsDrop();};
  const sp=el.querySelector(".ncr"),reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,dur=reduce?6:Math.min(16,Math.max(8,t.length/6));sp.style.animation=reduce?"none":`ncr ${dur}s linear 1 forwards`;
  NEWS.tm=setTimeout(()=>{NEWS.i++;NEWS.at=Date.now()+(box?NEWS_GAP:600);newsDrop();newsSync();},dur*1000);}

// ---------- rivals answer a loss: one scene each, then the surge shows up in their growth ----------
EVENTS.push(
 {id:"ploy_surge",look:"fight",bg:"night",when:G=>G.flags&&G.flags.beat_ploy>=1&&G.F.ploy.camp==="rival",steps:[
  {n:"nar",t:"夜の十一時。黄金虎ジムの明かりはもう消えている。残るのは練習場一つだけ"},
  {n:"nar",t:"サンドバッグの音は、三時間ずっと同じリズム。少しも遅くならない"},
  {n:"ploy",f:"sad",t:"…負けるって、こんなに痛かったんだ。久しぶりすぎて忘れていた"},
  {n:"ploy",f:"angry",t:"ありがとう、カティ。今夜から私はもう天才じゃない。県でいちばん練習する人になる"},
  {n:"coach",t:"（業界の噂）プロイは親方に頼んでジムに泊まり込み、一日三回練習しているらしい…決勝は簡単にはいかなそうだ"},
  {fx:G=>{G.F.ploy.morale=Math.min(100,G.F.ploy.morale+20);}}]},
 {id:"fah_surge",look:"fight",bg:"night",when:G=>G.flags&&G.flags.beat_fah>=1&&G.F.fah.camp==="rival",steps:[
  {n:"nar",t:"朝の五時、黄金虎ジムの裏の山道。誰かの影が、もう十往復目を走っている"},
  {n:"fah",f:"angry",t:"はぁ…もう一本！誰が止まれって言ったのよ！ファーは弱いから負けたんじゃない、サボってたから負けたの！"},
  {n:"fah",f:"sad",t:"…今度会ったら、一発だって触らせないんだから。見てなさいよ"},
  {n:"coach",t:"ファーがまるで別人になったという噂だ。黄金虎ジムの誰よりも早く起きている。気をつけよう"}]},
 {id:"ploy_surge2",look:"fight",bg:"final",when:G=>G.flags&&G.flags.beat_ploy>=2&&G.F.ploy.camp==="rival",steps:[
  {n:"ploy",f:"angry",t:"これで二回目ですね…三回目は決勝です。そのとき、私はもう悔いを一つも残しません"},
  {n:"kati",f:"angry",t:"わたしも同じです！次は、プロイ先輩がいちばん強い日に勝ってみせます！"}]});

// =====================================================================================
// v1.36 DEATH MATCH — a special 8-fighter knockout offer every ~10 weeks, all divisions mixed,
// fought back to back the same week. The player runs every one of the camp's fights.
// =====================================================================================
const DM_WEEKS=[6,10,14,18,22,26,30,34,38,42,46,50];
const DM_PRIZE=[0,3000,8000,18000,40000];   // by how far our best fighter got: out in QF / SF / final / champion
const DM_STAGE=["準々決勝","準決勝","決勝"];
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
    return `<div class="dmc ${dmMine(id)?"mine":""} ${won?"won":""} ${lost?"lost":""}">${G.F[id].canon?`<img src="${faceSrc(id,"happy")}" alt="">`:""}<b>${nm(id)}</b><small>${G.F[id].div==="A"?"A級":"B級"}</small></div>`;};
  const col=(L,r,title)=>`<div class="dmcol"><h4>${title}</h4>${Array.from({length:L.length/2},(_,i)=>`<div class="dmm">${cell(L[i*2],r)}${cell(L[i*2+1],r)}</div>`).join("")}</div>`;
  const pad=(L,n)=>[...L.slice(0,n),...Array(Math.max(0,n-L.length)).fill(null)];
  const nx=dmNextMatch();let foot="";
  if(D.done){const lab=["","準々決勝敗退","準決勝敗退","準優勝","チャンピオン！"][D.best];
    foot=`<div class="dmend ${D.best===4?"champ":""}"><b>${D.best===4?`🏆 ${nm(D.champ)}、Death Match優勝！`:`優勝者は ${nm(D.champ)} · うちのジム${lab}`}</b><span>賞金 ${fmt(D.prize||0)}${D.best===4?" · 名声 +4 · ジム全員の士気 +10":D.best===3?" · 名声 +1.5":""}</span></div><button class="btn primary big" data-act="dmclose">ジムへ戻る</button>`;}
  else if(nx){const [a,b]=nx;const both=dmMine(a)&&dmMine(b);
    foot=both?`<p class="meta center">うちの選手同士の対決です！どちらにつくか選んでください。もう一人はクルー・デーンが見ます</p><div class="row2"><button class="btn gold" data-act="dmgo" data-id="${a}" data-v="${b}">担当する：${nm(a)}</button><button class="btn gold" data-act="dmgo" data-id="${b}" data-v="${a}">担当する：${nm(b)}</button></div>`
      :`<button class="btn primary big" data-act="dmgo" data-id="${dmMine(a)?a:b}" data-v="${dmMine(a)?b:a}">リングへ！ ${nm(dmMine(a)?a:b)} vs ${nm(dmMine(a)?b:a)} ▸</button><p class="meta center">${DM_STAGE[D.r]} · 失ったスタミナは次の回戦に持ち越します</p>`;}
  return `<h2>Death Match</h2><p class="meta">8人、階級混合、負けたら敗退 · ランキング対象外 · 今週のうちに一気に決着</p>
   <div class="dmb">${col(D.slots,0,"8人")}${col(pad(D.w[0],4),1,"準決勝")}${col(pad(D.w[1],2),2,"決勝")}<div class="dmcol"><h4>優勝</h4><div class="dmm">${D.w[2][0]?cell(D.w[2][0],3):'<div class="dmc tbd">?</div>'}</div></div></div>${foot}`;}
/* v1.91.517 (Man: "ให้กดรับ และเลือกสู้ผ่านทางจดหมาย"): the offer arrives as a letter, the fighters are picked inside it */
const dmLetter=G=>(G.mail||[]).find(m=>m.kind==="dm"&&m.wk===G.week&&m.season===(G.season||1));
function dmMail(G){if(!G||G.casual||!dmOfferOn(G))return null;const m=dmLetter(G);if(m)return m;
  return addMail(G,{kind:"dm",from:"デスマッチのプロモーター",title:"デスマッチへの招待",body:"今夜、全階級から強い選手を8人集めます。負ければ終わり、優勝者が決まるまで一気に戦います。ランキングには影響しません。ぜひ御ジムからも出てください",exp:G.week});}
function dmLetterAct(m){if(m.done)return G.dm&&!G.dm.done&&G.dm.wk===G.week&&!G.dm.belt?`<button class="btn primary" data-act="dmopen">続ける ▸</button>`:`<p class="meta center">${m.declined?"出場なし":"出場済み"}</p>`;if(m.expired||!dmOfferOn(G))return `<p class="meta center">期限切れです</p>`;
  const sel=UI.dmSel||[];return `<button class="btn" data-act="dmno">参加しない</button><button class="btn primary" data-act="dmstart" ${sel.length?"":"disabled"}>${sel.length?`出場 ${sel.length}人 ▸`:"先に選手を選ぶ"}</button>`;}
const dmRows=(R,sel)=>R.map(f=>`<button class="dmpick ${sel.includes(f.id)?"on":""}" data-act="dmsel" data-id="${f.id}" ${dmCanEnter(f)?"":"disabled"}>${faceImg(f,"sm")}<span><b>${esc(f.name)} Lv.${f.lvl}</b><small>${f.injury?"ケガ":isBooked(G,f.id,G.week)?"今週は試合あり":`疲労が ${Math.round(f.fatigue)} · 士気 ${Math.round(f.morale)}`}</small></span><i>${sel.includes(f.id)?"✓":""}</i></button>`).join("");
function dmLetterPick(m){return m.done||m.expired||!dmOfferOn(G)?"":dmPickHTML(true);}
function dmPickHTML(inLetter){const R=roster(G);const sel=UI.dmSel||[];
  if(inLetter)return `<div class="dmprize"><span>1回戦敗退 ${fmt(DM_PRIZE[1])}</span><span>準決勝敗退 ${fmt(DM_PRIZE[2])}</span><span>準優勝 ${fmt(DM_PRIZE[3])}</span><b>優勝 ${fmt(DM_PRIZE[4])}</b></div><p class="dmask">誰を出す？ <small>最大3人</small></p><div class="list">${dmRows(R,sel)}</div>`;
  return `<h2>Death Match</h2><p class="meta">全階級の強豪8人をプロモーターが集め、一日で決着をつける勝ち抜き戦です。出場ジム：${"シリチャイ"}。誰を出しますか？（最大3人）</p>
   <div class="dmprize"><span>初戦敗退 ${fmt(DM_PRIZE[1])}</span><span>準決勝敗退 ${fmt(DM_PRIZE[2])}</span><span>準優勝 ${fmt(DM_PRIZE[3])}</span><b>優勝 ${fmt(DM_PRIZE[4])}</b></div>
   <div class="list">${dmRows(R,sel)}</div>
   <div class="row2"><button class="btn" data-act="dmno">出ない</button><button class="btn primary" data-act="dmstart" ${sel.length?"":"disabled"}>出場する ${sel.length}人 ▸</button></div>`;}
function dmCardHTML(){if(G.dm&&!G.dm.done&&G.dm.belt)return `<section class="px card dmcard"><b>${STADIUMS[G.dm.belt.venue].name} · ${G.dm.belt.div}</b><button class="btn primary" data-act="dmopen">▸</button></section>`;if(G.dm&&!G.dm.done&&G.dm.wk===G.week)return `<section class="px card dmcard"><div><b>Death Match開催中</b><span class="meta">${DM_STAGE[Math.min(2,G.dm.r)]}</span></div><button class="btn primary" data-act="dmopen">つづける ▸</button></section>`;
  if(!G.casual||!dmOfferOn(G))return "";/* v1.91.517: outside Quick Mode the offer is a letter */return `<section class="px card dmcard"><span class="ribbon">特別オファー</span><div><b>Death Match 8人・階級混合</b><span class="meta">今週のうちに一気に決着 · ランキング対象外 · 優勝 ${fmt(DM_PRIZE[4])}</span></div><button class="btn gold" data-act="dmpick">くわしく見る</button></section>`;}
Object.assign(ACT,{
  dmpick:()=>{UI.dmSel=roster(G).filter(dmCanEnter).slice(0,1).map(f=>f.id);UI.modal={type:"dmpick"};render();},
  dmsel:d=>{const s=UI.dmSel||[];UI.dmSel=s.includes(d.id)?s.filter(x=>x!==d.id):s.length<3?[...s,d.id]:s;render();},
  dmno:()=>{if(G.dmSeenSeason!==(G.season||1)){G.dmSeen={};G.dmSeenSeason=G.season||1;}G.dmSeen[G.week]=1;const m=dmLetter(G);if(m){m.done=true;m.declined=true;}UI.modal=UI.modal&&UI.modal.type==="letter"?{type:"mail"}:null;save();render();},
  dmletter:()=>{const m=dmMail(G);if(!m)return;UI.dmSel=null;ACT.mopen({v:m.id});},
  dmstart:()=>{const sel=(UI.dmSel||[]).filter(id=>dmMine(id)&&dmCanEnter(G.F[id]));if(!sel.length)return;if(G.dmSeenSeason!==(G.season||1)){G.dmSeen={};G.dmSeenSeason=G.season||1;}G.dmSeen[G.week]=1;{const m=dmLetter(G);if(m)m.done=true;}
    G.dm=dmBuild(G,sel);UI.modal=null;save();
    const dmOld=((G.vary||{}).dm1||0)>0; /* v1.91.535: after the first Death Match only the announcer speaks */
    playScene([{n:"npc",who:"リングアナウンサー",img:"caster_shout",t:vary("dm1",["お客さま！今夜に明日はありません！全階級から八人の戦士、最後の一人になるまで戦います！Death Match！！","帰ってきました！「休み」という言葉のない戦い！入るのは八人、出るのは一人！Death Match！！","疲れた方はお帰りください！今夜は王者が決まるまでノンストップ！Death Match！！","テントが壊れそうなほどの超満員！全階級の女子ムエタイ、最強の八人！Death Matchの始まりです！！"])},
      ...(dmOld?[]:[{n:"coach",t:G=>`${ME(G)}、いいか。勝ったらすぐ次の試合だ。使ったスタミナはすぐには戻らん。最初のラウンドは力をむだ使いするな`},
      {n:sel[0],f:"angry",l:"fight",t:"みんな強い…でも、わたしたちは勝ちに来たんです！"}])],()=>{dmAdvance();UI.modal={type:"dm"};render();},{bg:"dm",look:"fight"});},
  dmopen:()=>{dmAdvance();UI.modal={type:"dm"};render();},
  dmgo:d=>dmFight(d.id,d.v),
  dmclose:()=>{UI.modal=null;playHonorQueue(()=>render());},
});

// ===== v1.64: MINIGAME — kick the heavy bag to the khong khaek drum (rhythm, taiko-style) =====
// self-contained overlay: its own DOM + animation loop, so the main render() never touches it mid-song
const BAG_DIFF={easy:{name:"やさしい",bpm:92,bars:8,dens:0,mul:1},normal:{name:"ふつう",bpm:108,bars:10,dens:1,mul:1.25},hard:{name:"むずかしい",bpm:124,bars:12,dens:2,mul:1.6}};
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
 {id:"ping",dk:"easy",n:"ピン川のそよ風",sub:"朝の川辺のゆったりした曲",bpm:88,bars:8,bg:"bg_river_dawn.webp",bgT:"bg_somtam_stall.webp",root:62,prog:[0,4,5,3],seed:11,lead:"triangle",col:"#7fd4ff"},
 {id:"talat",dk:"easy",n:"仏日の朝市",sub:"歌いながらおつりを渡す売り子さん",bpm:96,bars:8,bg:"bg_temple.webp",bgT:"bg_market_morning.webp",root:60,prog:[0,5,3,4],seed:23,lead:"square",col:"#ffd36a"},
 {id:"waikru",dk:"easy",n:"昼前のワイクルー",sub:"ジャワ笛が先導し、ケーク太鼓が続く",bpm:92,bars:8,bg:"bg_camp_day.webp",bgT:"bg_market.webp",root:57,prog:[0,3,0,4],seed:37,lead:"square",col:"#ffb3c8"},
 {id:"ngarnwat",dk:"normal",n:"お寺祭りのケーク太鼓",sub:"満月の夜、お祭りの真ん中のリング",bpm:108,bars:10,bg:"bg_fair.webp",bgT:"bg_fair.webp",root:62,prog:[0,4,5,4],seed:41,lead:"square",col:"#ff8a5a"},
 {id:"samlor",dk:"normal",n:"暴走トゥクトゥク・歩行者天国",sub:"明かり、屋台、冬の風",bpm:114,bars:10,bg:"bg_gym_night.webp",bgT:"bg_night_north.webp",root:59,prog:[0,5,3,4],seed:53,lead:"square",col:"#c89bff"},
 {id:"fontok",dk:"normal",n:"雨の日のジム",sub:"トタン屋根の下の練習",subT:"幌を打つ雨の音を聞きながら搗く",bpm:110,bars:10,bg:"bg_camp_rain.webp",bgT:"bg_food.webp",root:57,prog:[0,3,4,0],seed:67,lead:"triangle",col:"#7ab4ff"},
 {id:"songkran",dk:"hard",n:"ソンクラーンかけ放題",sub:"水鉄砲、ベース音、白い粉",bpm:126,bars:12,bg:"bg_songkran.webp",bgT:"bg_sea_day.webp",root:62,prog:[0,4,5,3],seed:71,lead:"square",col:"#5ad8ff"},
 {id:"loy",dk:"hard",n:"ロイクラトン乱れ太鼓",sub:"空いっぱいのコムローイ、鳴りやまない太鼓",bpm:132,bars:12,bg:"bg_camp_night.webp",bgT:"bg_night_isan.webp",root:60,prog:[0,5,3,4],seed:83,lead:"square",col:"#ffcf5a"},
 {id:"final",dk:"hard",n:"王座決定戦の夜",sub:"会場じゅうの大歓声 · 最終ラウンド",subT:"試合帰りのお客さん、みんな腹ペコ",bpm:140,bars:12,bg:"bg_backstage.webp",bgT:"bg_night_central.webp",root:57,prog:[0,4,3,4],seed:97,lead:"sawtooth",col:"#ff5a6a"}];
const BAG_SCALE=[0,2,4,7,9];
const songBg=(x,mode)=>mode==="somtam"&&x.bgT||x.bg,songSub=(x,mode)=>mode==="somtam"&&x.subT||x.sub;
function songsOf(dk){return BAG_SONGS.filter(x=>x.dk===dk);}
function songBest(G,mode,id){return ((G.mini||{}).song||{})[mode+":"+id]||null;}
/* the song of the week: rotates through each difficulty so there is always a "new" one to try */
function songPickDefault(G,dk){const L=songsOf(dk);return L[((G.week||1)+(G.season||1)*3)%L.length];}
const MG_MODES={
 bag:{icon:"🥁",title:"ケーク太鼓でサンドバッグ",L:"ドン",R:"チン",Ls:"キック",Rs:"パンチ",note:"キック・パンチのリズム練習 · 能力値、士気、星のかけらを獲得",open:G=>G.week>=2},
 somtam:{icon:"🥗",title:"テーウおばさんのソムタム作り",L:"つく",R:"まぜる",Ls:"杵",Rs:"スプーン",note:"混雑中のテーウおばさんの店をお手伝い · 手間賃と名声を少し獲得",open:G=>G.week>=4}};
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
  calls(t){const S=this.st;if(S.duel)return;const tam=S.mode==="somtam",P=tam?"テーウおばさん：":"クルー・デーン：",F=S.cf=S.cf||{},once=(k,x)=>{if(!F[k]){F[k]=1;this.say(P+x);}};
    const pass=S.notes.filter(n=>n.t<t).length,tot=S.notes.length;
    if(tam){S.rival=pass*72;const me=Math.floor(S.score/220),op=Math.floor(S.rival/220),a=document.getElementById("tamme"),b=document.getElementById("tamop"),u=document.querySelector("#tambar u");
      if(a)a.textContent=me;if(b)b.textContent=op;if(u)u.style.width=Math.round(100*(S.score+200)/(S.score+S.rival+400))+"%";
      const lead=S.score>=S.rival?1:-1;if(pass>6&&S.lead&&lead!==S.lead&&t-(S.leadT||0)>2.5){S.leadT=t;this.say(P+(lead>0?"お客さんがこっちに来たよ！プラー姐さん、青ざめてる":"プラー姐さんの店に列を取られちゃった！急いで！"));}S.lead=lead;}
    if(S.combo>=10)once("c10",tam?"ノッてきた！臼の音が市場じゅうに響いてるよ":"いいぞ！リズムに乗った、外すな");
    if(S.combo>=20)once("c20",tam?"二十杯ノーミス！お客さんが長蛇の列だよ":"二十連続！これがムエタイ選手の足だ");
    S.mstreak=S.lastMiss!==S.c.miss?(S.mstreak||0)+(S.c.miss-(S.lastMiss||0)):S.mstreak;S.lastMiss=S.c.miss;
    if(S.c.miss>0&&S.combo===0&&S.mstreak>=3&&t-(S.missT||0)>3){S.missT=t;S.mstreak=0;this.say(P+(tam?"やさしくね、パパイヤが臼の外に飛んでるよ":"外れたぞ！チンの音を聞け、一から数え直しだ"));}
    if(S.combo>0)S.mstreak=0;
    if(pass>=tot/2)once("half",tam?"半分きたよ。お客さんはまだまだ来るからね":"半分だ。足をゆるめるな");
    if(tot-pass<=8&&pass>8)once("last",tam?"最後のお皿！思いっきりついて！":"ラストだ！全部出しきれ！");},
  stopMusic(){const S=this.st;if(S&&S.bus){try{const g=S.bus;g.gain.setTargetAtTime(0,AU.ctx.currentTime,.05);setTimeout(()=>{try{g.disconnect()}catch(_){}},400);}catch(e){}S.bus=null;}},
  open(){const F=bagFighters(G);if(!F.length){toast("練習できる選手がいません");return;}
    const pick=(G.mini&&G.mini.bagLast&&F.find(f=>f.id===G.mini.bagLast))||F.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
    this.st={phase:"hub",mode:"bag",id:pick.id,dk:(G.mini&&G.mini.bagDk)||"normal",practice:false};this.mount();this.draw();},
  openMode(m,act,mail){const F=bagFighters(G);if(!F.length){toast("練習できる選手がいません");return;}try{AU.startMusic("mini");}catch(e){}const pick=(G.mini&&G.mini.bagLast&&F.find(f=>f.id===G.mini.bagLast))||F.slice().sort((a,b)=>(b.bond||0)-(a.bond||0))[0];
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
    if(S.phase==="hub"){el.innerHTML=`<div class="mbox px"><h2>${JOY_PX}ミニゲーム</h2><p class="meta center">ごほうびはゲームごとに週1回 · 練習モードなら何度でも遊べます</p>
       <div class="mghub">${Object.entries(MG_MODES).map(([k,X])=>{const op=X.open(G),pl=mgPlayed(G,k);return `<button class="mgitem ${pl?"done":""}" data-mb="mode" data-v="${k}" ${op?"":"disabled"}><span class="mi">${X.icon}</span><span><b>${X.title}</b><small>${op?(pl?"今週のごほうび受け取り済み ✓":X.note):"まだ開いていません"}</small></span><span class="chev">▸</span></button>`;}).join("")}</div>
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">ジムへ戻る</button></div></div>`;return;}
    if(S.phase==="pick"){const best=((G.mini&&G.mini.best)||{})[S.mode]||{};
      el.innerHTML=`<div class="mbox px mbpk"><h2>${M.icon} ${M.title}</h2>
       <p class="meta">流れてくる音符が円に重なったらタップ · <b class="mbL">${M.L}</b> = ${M.Ls}（左ボタン / F）· <b class="mbR">${M.R}</b> = ${M.Rs}（右ボタン / J）</p>
       <div class="mbpick">${F.map(x=>`<button class="mbf ${x.id===S.id?"on":""}" data-mb="pick" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small></button>`).join("")}</div>
       <div class="sgtabs">${Object.entries(BAG_DIFF).map(([k,d])=>`<button class="${k===S.dk?"on":""}" data-mb="dk" data-v="${k}">${d.name}</button>`).join("")}</div>
       <div class="songs">${songsOf(S.dk).map(x=>{const b=songBest(G,S.mode,x.id),on=(S.song||songPickDefault(G,S.dk).id)===x.id,rec=songPickDefault(G,S.dk).id===x.id;
         return `<button class="songc ${on?"on":""}" data-mb="song" data-v="${x.id}" style="--bg:url(a/${songBg(x,S.mode)});--sc:${x.col}"><span class="sgt"><b>${esc(x.n)}</b><small>${esc(songSub(x,S.mode))}</small><em>${x.bpm} BPM${rec?` · <i>今週の曲</i>`:""}</em></span>
           <span class="sgb">${b?`<b class="g${b.g}">${b.g}</b><small>${b.s.toLocaleString()}</small>${b.fc?`<i>FC</i>`:""}`:`<small>まだ遊んでいません</small>`}</span></button>`;}).join("")}</div>
       <p class="meta center">${S.card?(S.practice?"カードのミニゲーム · 練習は何度でもできます":"カードのミニゲーム · 初めてクリアすると、評価に応じて星のかけら ✦ を獲得"):S.practice?"今週はもう遊びました · 今回は練習モードなので、ごほうびはありません":S.mode==="bag"?"週1回のごほうび：キック・パンチの能力値 · 士気 · 星のかけら ✦ · 評価Sでカード解放":"週1回のごほうび：テーウおばさんからの手間賃 · 名声 · 星のかけら ✦ · 評価Sでカード解放"}</p>
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">あとで</button><button class="btn primary" data-mb="go">スタート！ ▸</button></div></div>`;return;}
    if(S.phase==="play"){el.innerHTML=`<div class="mplay mbx"><div class="mhud"><b>${esc(f.name)}</b><span>コンボ <b id="mbc">0</b></span><span>スコア <b id="mbs">0</b></span><button class="xbtn" data-mb="close" aria-label="やめる">✕</button></div>
       ${S.songObj?`<div class="mbsong" style="--sc:${S.songObj.col}"><b>${esc(S.songObj.n)}</b><small>${BAG_DIFF[S.songObj.dk].name} · ${S.songObj.bpm} BPM</small></div>`:""}
       ${S.mode==="somtam"&&!S.duel?`<div class="tamvs"><span class="me">テーウおばさん <b id="tamme">0</b> 皿</span><i id="tambar"><u style="width:50%"></u></i><span class="op"><b id="tamop">0</b> 皿 プラー姐さん</span></div>`:""}
       <canvas id="mbcv" width="360" height="300"></canvas>
       ${S.duel?"":`<div class="rncom" id="mbcom"><img src="${S.mode==="somtam"?"a/npc_vendor_red.webp":faceSrc("coach")}" alt="" class="${S.mode==="somtam"?"tall":""}"><span id="mbcomt">${S.mode==="somtam"?"テーウおばさん：お客さんが来たよ！遅れないようについてね":"クルー・デーン：太鼓をよく聞いて、合わせて蹴れ"}</span></div>`}
       <div class="mbtns"><button class="mbtn L ${S.mode}" id="mbL"><b>${M.L}</b><small>${M.Ls} · F</small></button><button class="mbtn R ${S.mode}" id="mbR"><b>${M.R}</b><small>${M.Rs} · J</small></button></div></div>`;
      const pd=k=>e=>{e.preventDefault();this.hit(k);};document.getElementById("mbL").addEventListener("pointerdown",pd("L"));document.getElementById("mbR").addEventListener("pointerdown",pd("R"));return;}
    if(S.phase==="abort"){el.innerHTML=`<div class="mbox px"><h2>途中で止まりました</h2><p class="meta center">プレイ中にアプリを切り替えたか、画面を消したため、曲が止まりました · 今週のごほうびの権利は残っています</p><div class="mfoot roadbtns"><button class="btn" data-mb="close">閉じる</button><button class="btn primary" data-mb="again">もう一度</button></div></div>`;return;}
    if(S.phase==="result"){const R=S.res,sb=R.song?songBest(G,S.mode,R.song.id):null;
      el.innerHTML=`<div class="mbox px mres">${R.song?`<div class="mbsong big" style="--sc:${R.song.col};--bg:url(a/${songBg(R.song,S.mode)})"><b>${esc(R.song.n)}</b><small>${BAG_DIFF[R.song.dk].name} · ${R.song.bpm} BPM</small></div>`:`<h2>練習の結果</h2>`}
       ${S.mode==="somtam"&&R.rival!=null?`<p class="center tamres">${R.score>=R.rival?`<b class="goldt">プラー姐さんの店に勝った！</b>&nbsp; 売り上げ ${Math.floor(R.score/220)}皿 対 ${Math.floor(R.rival/220)}`:`プラー姐さんの店のほうが多く売れた · ${Math.floor(R.score/220)} 対 ${Math.floor(R.rival/220)}皿`}</p>`:""}
       ${R.songBest&&R.prev&&R.prev.s?`<p class="center"><b class="newrec">この曲の新記録！</b> 前回 ${R.prev.s.toLocaleString()}</p>`:R.song&&sb&&!R.songBest?`<p class="center meta">この曲の記録 ${sb.s.toLocaleString()} · 評価 ${sb.g||"-"}</p>`:""}<div class="mgrade g${R.grade}">${R.grade}</div>
       ${R.c.miss===0&&R.maxc>0?`<div class="fullcombo">FULL COMBO!</div>`:""}<p class="center"><b>${R.score}</b> 点 · 最大コンボ ${R.maxc} · 精度 ${Math.round(R.acc*100)}%</p>
       <p class="center meta">パーフェクト ${R.c.perfect} · グッド ${R.c.great} · OK ${R.c.ok} · ミス ${R.c.miss}${R.best?" · <b class=\"goldt\">新記録！</b>":""}</p>
       ${S.practice?`<p class="center meta">練習モード · ごほうびなし</p>`:`<p class="center">${R.rw}</p>`}
       <div class="mfoot roadbtns">${shpKey("song")}<button class="btn" data-mb="again">もう一度（練習）</button><button class="btn primary" data-mb="close">ジムに戻る</button></div></div>`;}},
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
    if(t<4*bt){const n=4-Math.floor(Math.max(0,t)/bt),e=t<0?0:(t%bt)/bt,sc=calm?1:1.5-.5*Math.min(1,e*4);x.save();x.translate(W/2,SH*.45);x.scale(sc,sc);x.textBaseline="middle";MGA.txt(x,t<0?"準備":String(n),0,0,t<0?40:56,"#fff","#000",7);x.restore();}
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
  reward(grade,acc){const S=this.st;if(S.card)return this.rewardCard(grade);if(S.mail){const ml=(G.mail||[]).find(x=>x.id===S.mail);if(ml){ml.done=true;ml.grade=grade;}}else{G.campUsed=S.act||MG_ACT[S.mode];G.campNote=`${CAMP_ACTIONS[G.campUsed].name} · 評価 ${grade}`;}return S.mode==="somtam"?this.rewardTam(grade,acc):this.rewardBag(grade,acc);},
  rewardTam(grade,acc){const S=this.st,f=G.F[S.id],D=BAG_DIFF[S.dk],out=[];
    const pay=Math.round({S:1200,A:850,B:550,C:250}[grade]*D.mul/50)*50;G.cash+=pay;out.push(`<b class="goldt">฿${pay.toLocaleString()}</b>`);
    if(grade==="S"||grade==="A"){G.rep=Math.round(((G.rep||0)+(grade==="S"?.3:.15))*100)/100;out.push(`名声 +${grade==="S"?.3:.15}`);}
    f.fatigue=Math.min(100,(f.fatigue||0)+2);f.morale=Math.min(100,(f.morale||0)+3);out.push("士気 +3");
    const du=Math.max(1,Math.round({S:3,A:2,B:1,C:1}[grade]*D.mul));G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
    out.push(esc(TAM_LINE[grade]));
    if(grade==="S"){G.flags.tamS=(G.flags.tamS||0)+1;}
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 新しいカード ×${got.length}`);}}
    return `<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;},
  rewardBag(grade,acc){const S=this.st,f=G.F[S.id],D=BAG_DIFF[S.dk],out=[];
    const g=Math.round(acc*.3*D.mul*100)/100;const up=k=>{const cap=Math.min(stCap(f),(f.potential||14)+1.5);const before=f.a[k];f.a[k]=Math.min(cap,Math.round((f.a[k]+g/2)*100)/100);return f.a[k]>before;};
    if(g>0){const a=up("kick"),b=up("punch");if(a||b)out.push(`キック/パンチ +${(g/2).toFixed(2)}`);else out.push("キック/パンチは潜在力の上限です");}
    const mo={S:8,A:5,B:3,C:1}[grade];f.morale=Math.min(100,(f.morale||0)+mo);out.push(`士気 +${mo}`);
    f.fatigue=Math.min(100,(f.fatigue||0)+4);out.push("疲労 +4");
    const du=Math.max(1,Math.round({S:6,A:4,B:2,C:1}[grade]*D.mul));G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
    if(grade==="S"||grade==="A"){add(G,f.id,"bond",2);out.push(`${esc(f.name)}仲が深まった`);}
    if(grade==="S"){G.flags.bagS=(G.flags.bagS||0)+1;if(S.dk==="hard")G.flags.bagSH=(G.flags.bagSH||0)+1;}
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 新しいカード ×${got.length}`);}}
    return `<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;},
  claim(){this.close();}};
Object.assign(ACT,{minibag:()=>BAG.open()});
const TAM_LINE={S:"テーウおばさん：「力強いのに正確！毎週手伝いに来ておくれ」",A:"テーウおばさん：「いいね、いいね。パパイヤがつぶれてないって、お客さんがほめてたよ」",B:"テーウおばさん：「臼が無事だから、合格ってことで」",C:"テーウおばさん：「パパイヤが半分飛んでったよ …いいの、ゆっくり練習しな」"};
Object.assign(CARDS,{
 m_bag:{c:"kati",r:"R",t:"じいちゃんと同じリズム",hint:"ミニゲーム「ケーク太鼓でサンドバッグ」で評価Sを取る",bg:"camp",need:G=>(G.flags.bagS||0)>=1,steps:[
  {n:"nar",t:"古いスピーカーから、ケーク太鼓の音がジムじゅうに響く。カティは一つの音も外さず、最後までサンドバッグを蹴りきった"},
  {n:"coach",t:"この曲は、チャイが毎朝の練習で流してたやつだ。ワシが若いころは、一度も最後までついていけなかった"},
  {n:"kati",f:"happy",l:"fight",t:"まだちゃんと歩けないころから、ずっと聞いてた曲なんです。ドン、チン、ドン、ドン、チン …体が勝手に覚えてて"},
  {n:"kati",f:"flustered",l:"fight",t:"マネージャー、見てましたか？全部ぴったりでした！…じいちゃんがいたら、きっと自分で太鼓をたたいてくれたのに"}]},
 m_tam:{c:"mali",r:"R",t:"百杯目のソムタム",hint:"ミニゲーム「テーウおばさんのソムタム作り」で評価Sを取る",bg:"market",need:G=>(G.flags.tamS||0)>=1,steps:[
  {n:"nar",t:"金曜の夕方、テーウおばさんの店の列はお寺の前まで続いている。今日の臼は、もう百杯近くついた"},
  {n:"mali",f:"happy",l:"casual",t:"このつき方、お母さんと同じです。三回ついて、一回まぜて。三回ついて、一回まぜて …マリ、この音を聞いて育ったんです"},
  {n:"nar",t:"テーウおばさんが特別な一皿を差し出した。ワタリガニが山盛り。メニューには載っていない"},
  {n:"mali",f:"flustered",l:"casual",t:"マネージャー、お先にどうぞ～。これはマリが自分でついたんです …辛いですか？唐辛子は七本しか入れてないですよ～"}]},
 m_baghard:{c:"rin",r:"SR",t:"すき間のない記録",hint:"難易度「むずかしい」で評価Sを取る",bg:"camp",need:G=>(G.flags.bagSH||0)>=1,steps:[
  {n:"nar",t:"リンはクリップボードを持って、最初から最後までサンドバッグの横に立っていた。三色ペンは一度も動かなかった"},
  {n:"rin",f:"surprised",l:"casual",t:"…テンポ124、すべての音符。間違いを書き込むところが、一つもありません"},
  {n:"rin",f:"flustered",l:"casual",t:"いつもは、埋まった表が好きなんです。でも今日の表は真っ白で…それなのに、こっちのほうが好きです"},
  {n:"rin",f:"flustered",l:"casual",t:"そんなふうに笑わないでください、マネージャー …このページは部屋の壁に貼っておきます。誇らしいわけじゃありません。ただ…少しだけ、誇らしいだけです"}]}});

// ===== v1.67: MINIGAME — camp merch live stream (answer comments in time) =====
const LIVE_ITEMS=[
 {k:"shirt",name:"シリチャイジムTシャツ",price:290,margin:120,open:G=>true},
 {k:"wrap",name:"ジム柄バンテージ",price:150,margin:60,open:G=>true},
 {k:"oil",name:"チャイじいちゃん特製ムエタイオイル",price:120,margin:55,open:G=>G.week>=12||(G.season||1)>=2},
 {k:"key",name:"ジムのペットキーホルダー",price:89,margin:40,open:G=>(G.pets||[]).length>0},
 {k:"shorts",name:"ジム柄ムエタイパンツ",price:450,margin:180,open:G=>(typeof campLevel==="function"&&campLevel(G)>=3)||(G.season||1)>=2}];
const LIVE_HOST={kati:"常連さんはカティにやさしい · 正解すると視聴者が増える",mali:"やさしい話し方で売り上手 · 売り上げ +20%",rin:"返事が早い · 回答時間 +1.5秒",fah:"TikTokのスター · 視聴者が40%多い",ploy:"荒らしに動じない · 荒らしコメントで視聴者が減らない"};
const LIVE_NAMES=["バイクタクシーの兄さん","キアオおじさん","カティのファン#1","テーウおばさん","ジムの生徒","会社員のお姉さん","筋肉ジムの兄さん","小学校の先生","市場の売り子さん","工業高校の子"]/* the regulars (ลุงหมวกทอง · บัญชีปลอม123 · น้องแพรว) only show up as themselves */;
/* each comment: kind, text, answers [label, score] — score 1 = right, 0 = meh, -1 = wrong. "sale" adds orders when answered well */
const LIVE_POOL=[
 {k:"price",t:"ITEMはいくらですか？",a:[["値段をはっきり言って、送料無料！",1],["チャットで聞いてください",0],["高いけど、その価値あり",-1]],sale:1},
 {k:"size",t:"サイズは何がありますか？大きめでも着られます？",a:[["S〜XXLあり。測って見せる",1],["ワンサイズで誰でもOK",-1],["わかりません",0]],sale:1},
 {k:"ship",t:"プーケットですけど、地方にも送れます？",a:[["全国発送、2〜3日で届く",1],["ジムまで取りに来て",-1],["先生に聞いてからで",0]],sale:1},
 {k:"order",t:"2点買います！！",a:[["ありがとう！チャットで確認してね",1],["ちょっと待ってください",0],["書き忘れた",-1]],sale:2},
 {k:"order",t:"三つください。甥っ子の分も",a:[["注文OK、ステッカーをおまけ",1],["三つは多くない？",-1],["できます…たぶん",0]],sale:3},
 {k:"bargain",t:"まけてくれます？二つ買うから",a:[["代わりにキーホルダーをつける",1],["半額にしちゃう！",-1],["値引きなし",0]],sale:2},
 {k:"hype",t:"着たらキックが強くなる？笑",a:[["サンドバッグを蹴って見せる！",1],["なりません",0],["運しだい",-1]]},
 {k:"waikru",t:"ワイクルーを見せて！",a:[["少しだけ舞ってみせる",1],["また今度ね",0],["恥ずかしいから、いや",-1]]},
 {k:"fan",t:"HOST大好き！！お祭りの試合から来ました",a:[["ありがとう、ハートを送る",1],["（無視して販売を続ける）",-1],["照れる… 答えない",0]]},
 {k:"fan",t:"この前の試合、最高だった！",a:[["試合の話をしながら商品をすすめる",1],["まぐれです",0],["どちらさま？",-1]]},
 {k:"troll",t:"小さいジムが何を売るっていうの",a:[["見に来てくれてありがとう 🙏",1],["長々と言い返す",-1],["配信を切って逃げる",-1]],troll:1},
 {k:"troll",t:"この色のシャツ、誰が着るの笑",a:[["着て歩いて見せる",1],["へこんで黙りこむ",-1],["あなたですよ",0]],troll:1},
 {k:"poach",t:"大手ジムに引き抜かれるって聞いたけど？？",a:[["笑って：どこにも行かない、ここが家",1],["黙りこむ",0],["そのジムの悪口を言う",-1]],troll:1},
 {k:"loss",t:"昨日なんで負けたの？がっかり",a:[["応援ありがとう、また戻ってきます",1],["審判がずるい",-1],["話したくない",0]],troll:1},
 {k:"pet",t:"ジムのワンちゃん見せて！",a:[["抱っこしてカメラの前へ",1],["だめです",-1],["ちょっと待って",0]],need:G=>(G.pets||[]).some(p=>p.k==="dog")},
 {k:"pet",t:"茶トラ猫はどこ！！",a:[["呼んできて見せる",1],["寝てます",0],["何の猫？",-1]],need:G=>(G.pets||[]).some(p=>p.k==="cat")},
 {k:"coach",t:"クルー・デーンも出てきて",a:[["先生を引っぱってきて手を振らせる",1],["先生は忙しいです",0],["先生は恥ずかしがり屋",0]]},
 {k:"q",t:"ITEMは洗濯機で洗える？",a:[["はい、水で、裏返して",1],["わからない",-1],["手洗いの方がいいです",0]],sale:1}];
/* v1.91.217 (Man): every host talks in her own voice — lines are "mood|text" (h happy · s shy · d sad · a angry · u startled); r = reaction by comment kind (g good · b bad), meh for a so-so answer */
const LIVE_VOICE={"kati":{"greet":["h|こんにちは！シリチャイジムのカティです。今日はいいものを持ってきました","h|配信始まりました～ 昨日のお祭りから来た人、手を挙げて！","s|えっ…もうカメラ回ってるんですか、マネージャー？あ、みなさんこんにちは！"],"idle":["h|今入ってきた人、カティに声をかけてくださいね！","h|この{I}、おじいちゃんのお気に入りだったんです。生きてたら絶対着て見せてますよ","s|マネージャーがカメラの後ろでハラハラしてます。ちゃんと売れますから、心配しないで！","h|ハートをたくさん押してください！カティのパンチの力になります！"],"meh":["d|えっと…はい、あとでちゃんとお答えしますね","s|わっ、答えるのが下手で、ごめんなさい","d|はい…（マネージャーの方を見る）"],"og":["h|みなさん、本当にありがとうございます！おじいちゃんもきっと笑ってます","h|次の配信でまた会いましょう。もっと上手に話せるように練習しておきます！"],"ob":["d|今日はあまり売れませんでした…でも、カティはあきらめません","d|すみません、マネージャー。次はもっと頑張ります"],"r":{"price":{"g":["h|{I}、この値段で送料も無料です！いいものは値段を正直に言えって、おじいちゃんに教わりました","h|毎月片方なくす靴の代金より安いですよ！"],"b":["u|あっ…言い間違えました。ちょっと待ってください、うう"]},"size":{"g":["h|SからXXLまであります。カティはMです、ほら、測ってみせますね！","h|一番大きいのはクルー・デーンも着られて、一番小さいのはジムの猫も着られます！"],"b":["u|ワンサイズ…あれ、違います、間違えました！"]},"ship":{"g":["h|タイ全国に送れます。プーケットでも二、三日で届きますよ！","h|愛情をこめて包みます。固く包みすぎて開けにくいです。先に謝っておきます"],"b":["d|ジムに取りに来て…遠すぎますか、プーケットだと。うっ…"]},"order":{"g":["h|ありがとうございます！メモしました。確認のメッセージをくださいね","h|やった！注文が来ました！マネージャー、見ました！？","h|この注文には、手書きのお礼カードをつけます…字はきれいじゃないですけど"],"b":["u|あれ、誰が注文したんだっけ…メモをなくしました！"]},"bargain":{"g":["h|値引きはできませんが、キーホルダーをおまけします。値切るのは、おじいちゃんの方が上手でした","s|三十分値切ったら値引きしていいって、おじいちゃんが…三十分、値切りますか？"],"b":["u|半額です！…あれ、マネージャーが首を振ってます"]},"hype":{"g":["h|見ててください！（サンドバッグをバシッと蹴る）これを着れば強く蹴れます！","h|（サンドバッグを蹴り、隣の服の箱が倒れる）…みなさん、威力、わかりました！？"],"b":["d|運によります…わたしにもわかりません"]},"fan":{"g":["s|応援ありがとうございます。照れちゃいます。ハートを送りますね","h|あの試合は本当にきつかったです。でも応援の声が聞こえたら、また戦えました！","s|みんなの名前を最初のグローブに書きます！…だめだ、もういっぱいでした"],"b":["d|えっと…どなたですか"]},"troll":{"g":["h|小さなジムですが、心は大きいです。見に来てくれてありがとうございます！","h|ありがとうございます！文句を言う人はまだ見てくれてる人だって、おじいちゃんが言ってました"],"b":["a|なんてこと言うんですか！おじいちゃんのジムは、ちっぽけなんかじゃありません！"]},"poach":{"g":["h|カティはどこにも行きません。ここがわたしの家です","h|大きなジムはお金をたくさんくれます。でも、デーンおばさんのカオソーイはありません。以上！"],"b":["a|誰がそんなこと言ったんですか！おじいちゃんのジムを捨てたりしません！"]},"loss":{"g":["d|応援ありがとうございます。次は勝って戻ってきます！","d|負けた夜はグローブを抱いて泣いて、朝五時には起きて走りました"],"b":["a|審判が不公平でした！…あっ、言っちゃいけませんでした"]},"waikru":{"g":["h|はい！（短くワイクルーを舞う）おじいちゃんが最初に教えてくれた型です","h|（ワイクルーを終え、カメラにおじぎ）見てくれているみなさんにも捧げます"],"b":["s|恥ずかしいです…本番のリングで見てくださいね"]},"mgr":{"g":["s|マネージャーですか…（カメラをそらす）それより商品を見ましょう！","s|マネージャーはかっこいいか…答えません。でも、首は振ってませんよ"],"b":["s|か、かっこいいに決まってます！…あれ、今わたし何て言いました？"]},"pet":{"g":["h|来ました！（カメラの前に抱き上げる）みなさんにごあいさつして","h|今ご飯を食べ終わったところで、顔にご飯粒がついてます。かわいいでしょう？"],"b":["d|今日は無理です。逃げちゃいました"]},"coach":{"g":["h|クルー・デーン！手を振ってください！（クルーが親指を立てる）","h|クルー・デーンは六十八歳だけど、膝は五十歳だそうです。力こぶも見せてくれました！"],"b":["d|クルーは忙しいです…寝てます"]},"q":{"g":["h|洗濯機で洗えます。水で、先に裏返して。おじいちゃん直伝です","h|洗えます。でもマリには洗わせないでください。わたしの服、もう二枚縮みました"],"b":["u|どうやって洗うんだっけ…いつもデーンおばさんに洗ってもらってます"]},"love":{"g":["s|恋人ですか…（カメラの後ろをちらり）それより{I}を見ましょう！","s|カティの恋人は…サンドバッグです！（耳が赤い）"],"b":["s|マネージャー？ど、どこにですか？そんなこと言ってません！"]},"rival":{"g":["h|あちらのジムも強いです。でもシリチャイの品は、ひとつひとつ心をこめて作ってます","h|あちらで買うと割引、こちらで買うとカティのハートがつきます"],"b":["a|あのジムですか！リングで会えばわかります！"]},"food":{"g":["h|ジムの前の、デーンおばさんのカオソーイです！食べると必ずいい試合になります","h|デーンおばさんのカノムクロックを三つ、水を一本、それからおじいちゃんの応援です"],"b":["u|何を食べたか…カノムクロックを三皿。あっ"]},"foreign":{"g":["h|Hello! Ship to Japan… yes! えっと、イエスです！","h|Thank you! ありがとう！謝謝！…これしか知りません"],"b":["u|は…ハロー？マネージャー、助けてください！"]},"dare":{"g":["s|猫のポーズですか…にゃあ（顔を隠す）もうおしまいです！","s|にゃあ…（猫の手をして、ついパンチ）…選手の猫です"],"b":["a|いやです！カティは選手ですから"]},"gift":{"g":["h|わあ、お花をありがとうございます！おじいちゃんに供えますね","h|きれいなお花！おじいちゃんに供えて、写真を送りますね"],"b":["d|あっ…見逃しました、ごめんなさい"]},"night":{"g":["h|配信が終わったらすぐ寝ます。明日は朝五時から走るので！","s|クルー・デーンが早く寝ろって叫んでます。最後の五分です！"],"b":["d|まだ眠くないです…（あくび）"]},"kid":{"g":["h|お子さんを土曜のキッズクラスに連れてきてください。カティが教えます！","h|土曜日に連れてきてください。先にワイクルー、それからキックを教えますね"],"b":["u|ムエタイ選手ですか…痛いですよ。よく考えてくださいね"]},"quality":{"g":["h|生地は厚いけど通気性がいいです。カティも一か月、練習で着てました","h|引っぱりますね（全力で引く）…破れません！でも手が痛いです"],"b":["d|薄いかな…気にしたことがありませんでした"]},"spam":{"g":["h|よその商品の宣伝はだめですよ～ でも{I}なら買えます！","a|ここではシリチャイジムのものしか売りません。守らないと蹴りますよ！"],"b":["a|メッセージ送りました…あれ、違います！"]},"complain":{"g":["d|本当にすみません。今すぐ荷物の番号を確認します","d|配送センターまで行ってきます。明日届かなかったら、走って届けます！"],"b":["a|そんなはずありません。ちゃんと送りました！"]},"color":{"g":["h|ジムの赤と黒があります。ピンクはマネージャーに止められました"]},"ev_pet":{"g":["h|捕まえた！（商品ごと抱き上げる）本日の特典、一枚買うと歯形つきです！"]},"ev_coach":{"g":["h|クルー、これ着てください！…みなさん、六十八歳の筋肉でも着られます！"]},"ev_power":{"g":["u|（あごの下に懐中電灯）昨夜、午前三時にサンドバッグを打つ音が…眠れないクルー・デーンでした。商品、買えますよ"]},"ev_lag":{"g":["s|スクショしていいですよ！…でもマネージャーには送らないで！"]},"ev_bug":{"g":["a|（払う！）…行きました。これがおじいちゃんに習ったパンチです"]},"ev_rack":{"g":["h|（服の山から顔を出す）見てください、こんなにあります。みんなで買ってもらわないと！"]},"ev_auntie":{"g":["h|おばさん、今行きます！…みなさん、買ったあとデーンおばさんの店で控えを見せると、カオソーイが安くなりますよ"]},"ev_leak":{"g":["h|（たらいを置く。ぽた…ぽた…）今日の売り上げは全部、屋根の修理に使います！"]}}},"mali":{"greet":["h|みなさんこんにちは～ マリが来ましたよ。今日はいいものがうれしい値段です～","h|シリチャイジムから生配信！南部の人いますか？「チャイヤー」って書いてください～","s|母も見てるかな…マリ、全部売っちゃいます～"],"idle":["h|この{I}、マリは毎日着てます。着るとお肌もきれいに～ 冗談です～","h|配信をシェアしてくれた人のお名前、マリが覚えて応援しますね～","s|マネージャー、笑ってください～ みんな見てますよ","h|コメントが静かですね～ 歌って待ちましょうか～"],"meh":["d|うーん～ マリもわからないので、あとで聞いておきますね～","s|えっと、これは飛ばしてもいいですか～","d|はい～（笑ってごまかす）"],"og":["h|完売です～ 今夜、母にお金を送れます。ありがとうございます～","h|みんな大好きです～ 次の配信で会いましょうね～"],"ob":["d|今日はちょっと静かでしたね～ 大丈夫、マリは笑っておきます～","d|ごめんなさい、マネージャー～ 次はもっとかわいく売りますね～"],"r":{"price":{"g":["h|この値段で送料無料ですよ～ カノムクロック十皿よりお得です～","h|この値段です～ 買ってもらえると母に仕送りできます。母からもありがとうって～"],"b":["u|高いですか～ あの、マリも高いなって…あっ！"]},"size":{"g":["h|SからXXLまでありますよ～ マリが測ってみせますね。大きめはゆったりです～","h|大きいサイズは寝間着にもなります～ マリ、クルー・デーンのシャツで寝たことあります～"],"b":["u|ワンサイズでみんな着られます～ …たぶん"]},"ship":{"g":["h|タイ全国に送れますよ～ 南のマリの実家にも届きます～","h|宛名は全部マリが書きます。ハートもつけますね～"],"b":["d|ジムに取りに来て…遠いですか～ あっ"]},"order":{"g":["h|ありがとうございます～ ステッカーもおまけします～","h|ご注文確定です。気が変わるのはなしですよ～","h|注文確定～ 逃げちゃだめですよ、アイコン覚えましたから～"],"b":["u|あれ、誰のお名前を書いたんだっけ～ 助けて～"]},"bargain":{"g":["h|値引きはできませんが、マリの笑顔とキーホルダーをつけます～","h|値引きはできません～ でもチャイヤーの歌を歌えたら、おまけ二つです～"],"b":["u|半額です～…マネージャーの顔が真っ青です"]},"hype":{"g":["h|チャイヤーの型を見てください～（カメラの前で三角歩法）きれいですか～","h|（蹴って回ると、髪が顔に巻きつく）…これがチャイヤーの型です。髪の演出つき～"],"b":["d|強く蹴れるか～ どうでしょう～"]},"fan":{"g":["s|きゃあ～ ありがとうございます、照れちゃいます～","h|あの試合のあと、控え室でこっそり泣いたんです～ 応援ありがとうございます～","s|このコメント、疲れたときに読めるように取っておきますね～"],"b":["d|読むのが間に合いませんでした～ ごめんなさい"]},"troll":{"g":["h|来てくれてありがとうございます～ 落ち着いて、お菓子でもどうですか～","h|意地悪ですね～ でもハートを送ります～ ひとつ～ いえ、ふたつ～"],"b":["a|小さなジムだから何ですか～ マリの前で言わないでください！"]},"poach":{"g":["h|どこにも行きませんよ～ ここにはマリの大好きな人がいますから～","h|大きなジムには、力こぶを見せるクルー・デーンがいません～ マリはここにいます～"],"b":["a|誰がそんなうわさを流したんですか～ マリ、覚えておきますからね！"]},"loss":{"g":["d|応援を続けてくれてありがとうございます～ マリは戻ってきます、約束です～","d|負けたあと、カノムクロックを二十個食べて…それから練習に戻りました～"],"b":["a|審判のインチキです～ …あっ、冗談ですよ"]},"waikru":{"g":["h|はい～（チャイヤー式のワイクルーを舞う）父が教えてくれたんです～","h|（ワイクルーの途中で、ついカメラに笑う）…ごめんなさい、先生～"],"b":["s|恥ずかしいです～ リングで見てくださいね"]},"mgr":{"g":["s|マネージャーですか～ かっこいいです…あっ、商品を見ましょうね～","s|かっこいいですよ～ でも仕事に夢中でご飯を忘れるので、マリがお菓子を届けてます～"],"b":["s|（カメラをマネージャーに向ける）この人です～ …なんでみなさん騒いでるんですか"]},"pet":{"g":["h|来ましたよ～（カメラの前に抱き上げる）マリみたいにかわいいですね～","h|マリの手をなめてます～ マリのこと、お菓子だと思ってるのかな～"],"b":["d|今はいませんよ～ 市場へお出かけ中です"]},"coach":{"g":["h|クルー・デーン～ 手を振ってください（照れて逃げるクルー）","h|カメラに照れてるけど、ドアの陰で手を振ってますよ～ 見えますか～"],"b":["d|クルーは来ません～ カメラが恥ずかしいそうです"]},"q":{"g":["h|洗濯機で洗えますよ、水で、裏返してくださいね～","s|洗濯機で洗えます～ マリには洗わせないでくださいね。カティ先輩の服を二枚縮めました～"],"b":["u|どうやって洗うんでしょう…マリはいつも手洗いです～"]},"love":{"g":["s|恋人はいるか～ 秘密です～ 先に{I}を買ってくれたら教えます～","s|マリの恋人は…カノムクロックです～ いい匂いで甘くて、裏切りません～"],"b":["s|マネージャーですか～ あ、あの、そんなこと言ってませんよ！"]},"rival":{"g":["h|どこのジムもいいですよ～ でもマリの方は笑顔つきです～","h|あちらの方が安いですけど、マリの笑顔はつきませんよ～"],"b":["a|あのジムですか～ マリに負けたことがありますよ！"]},"food":{"g":["h|チャイヤーの塩卵です～ 母が送ってくれました。いい匂いですよ～","h|母がチャイヤーの塩魚も送ってくれました～ 食べるとパンチが三パーセント強くなります～ リン先輩情報です～"],"b":["u|試合前…カノムクロックを二十個食べちゃいました～"]},"foreign":{"g":["h|Hello~ ship to Japan yes yes~ ありがとう～","h|Welcome~ どの国にも送れますよ～ ちょっと時間がかかるかもしれません～"],"b":["u|ハロー～ えっと…ユー…グッドモーニング～？"]},"dare":{"g":["s|猫のポーズですか～ にゃあ～（猫の手）おしまいです～","s|にゃあ～（両手で猫、それからウインク）…恥ずかしいです～"],"b":["a|いやです～ 恥ずかしいんですから！"]},"gift":{"g":["h|お花をありがとうございます～ 母に花輪を編みますね～","h|こんなにたくさん！花輪が三つ編めちゃいます～"],"b":["d|あっ、見逃しちゃいました～ ごめんなさい"]},"night":{"g":["h|もう寝ますよ～ 配信が終わったらすぐ寝ます。いい夢を～","s|ジムの帳簿をつけるので、夜ふかしです～ マネージャーもまだ起きてますよ～"],"b":["d|まだ寝ませんよ…帳簿が終わってないので～"]},"kid":{"g":["h|来てください～ チャイヤーの型を教えます。かわいいですよ～","h|連れてきてくださいね～ 型を教えて、レッスンのあとはカノムクロックもつけます～"],"b":["u|ムエタイ選手ですか～ 大変ですよ…よく考えてくださいね～"]},"quality":{"g":["h|いい生地です。日なたで練習しても暑くないですよ～","h|柔らかいですよ～ マリ、一度お布団にして寝ました～"],"b":["d|暑いですか～ うーん…ちょっとだけかな～"]},"spam":{"g":["h|ここでクリームは売れませんよ～ 代わりにマリの{I}をどうぞ～","h|クリームはいりません～ マリの肌がきれいなのは、よく笑うからです～ 冗談です～"],"b":["a|メッセージ送りました～ …あれ、これ迷惑業者でした！"]},"complain":{"g":["d|本当にごめんなさい～ 今すぐ確認して、おまけもつけますね～","d|本当にごめんなさい～ 送り直します。お菓子もつけますね～"],"b":["a|そんなはずないです～ ちゃんと送りましたよ！"]},"color":{"g":["h|今は赤と黒です～ ピンクもお願いしたけど、マネージャーのお返事がまだです～"]},"ev_pet":{"g":["h|{P}～ 返して～ …みなさん、これが本物の動物による耐久テスト済みの商品です～"]},"ev_coach":{"g":["h|クルー・デーン～ ポーズお願いします～（真剣に力こぶ）コメントが急増してます～"]},"ev_power":{"g":["u|（あごの下に懐中電灯）チャイヤーには、停電すると買い物をするおばけがいて～ …なりたい人～？"]},"ev_lag":{"g":["h|きれいでしょう～ アイコンにしてもいいですよ～"]},"ev_bug":{"g":["a|（払う！）…怖くありませんよ～ うちの方のはもっと大きいです～"]},"ev_rack":{"g":["h|（顔を出す）服の山のマリです～ 今着てる一枚を買ったら、そのまま持って帰れますよ～"]},"ev_auntie":{"g":["h|デーンおばさんのカオソーイはチェンマイ一です～ 一緒に食べに来てください～"]},"ev_leak":{"g":["h|（ぽた…）無料の効果音つき配信です～ 買い物で屋根の修理を手伝ってくださいね～"]}}},"rin":{"greet":["h|配信を始めます。リンです。本日の商品は一点、情報はそろっています","h|こんにちは。前回の配信の平均視聴者は三十二人でした。今日の目標は二割増です","s|…カメラは動いています。手を振らなくていいです、マネージャー"],"idle":["h|統計では、開始三十分後が一番売れます。このままご覧ください","h|{I}は十二回の洗濯テストに合格しました。色落ちなし。記録済みです","s|マネージャー、カメラに笑いかけないでください。集中できません","h|一分あたりのコメント数が減っています…質問があればどうぞ"],"meh":["d|その質問は、まだデータが足りません","d|…いったん飛ばします","s|あとで答えます。メモしました"],"og":["h|売り上げは目標以上でした。ありがとうございます。…少しうれしいです","s|この配信は事例研究として記録します…誇らしいわけではありません。少しだけです"],"ob":["d|目標未達です。原因を分析します","d|今日のデータはきれいではありません。でも、データはうそをつきません"],"r":{"price":{"g":["h|{I}、送料込みでこの価格です。市場平均より十五パーセント安いです","h|着用一日あたりに換算すると、一バーツ未満です。計算済みです"],"b":["u|価格は…数字を間違えました。こんなことは一度もなかったのに"]},"size":{"g":["h|SからXXLです。採寸表は画面にあります。胸囲百七センチならXLをおすすめします","h|サイズに迷ったら、胸囲を送ってください。計算します。誤差は二・五センチ以内です"],"b":["u|ワンサイズ…いえ、データが違います。失礼しました"]},"ship":{"g":["h|タイ全国に発送します。プーケットは平均二・三日です","h|この配送会社の定時到着率は九十四パーセント。六か月分のデータです"],"b":["d|直接受け取り…距離は九百キロ。まったく合理的ではありません"]},"order":{"g":["h|注文を記録しました。十分以内に確認のメッセージをお願いします","h|累計が伸びました。ありがとうございます","h|この配信で十三件目の注文です。不吉な数字ではありません。データの裏づけがないので"],"b":["u|メモを忘れました…ありえません"]},"bargain":{"g":["h|値引きはできませんが、キーホルダーがつきます。五パーセント引きよりお得です","h|値引きするとジムの利益が減ります。利益がないと、私のめがねも新しくできません…キーホルダーで十分です"],"b":["u|五十パーセント引き…私、本当に言いましたか"]},"hype":{"g":["h|キックが強くなるというデータはありません。でも自信は確実に増えます（一発蹴る）","h|（一回蹴る）衝撃力は同じですが、視聴者が五人増えました。効果ありです"],"b":["d|運によります…この言葉は使うべきではありませんでした"]},"fan":{"g":["s|…ありがとうございます。応援者リストにお名前を記録しました","h|あの試合は三通りの計画を立てました。使ったのは二番目です","s|…黒いノートの、対戦相手ではないページに、あなたのお名前を書いておきます"],"b":["d|どなたですか。データがありません"]},"troll":{"g":["h|ご覧いただきありがとうございます。視聴者が一人増えました","h|七分もご覧いただきありがとうございます。一般視聴者の平均より長いです"],"b":["a|その発言には裏づけがありません。それに、私は好きではありません"]},"poach":{"g":["h|大きなジムは一度辞めました。戻りません。ここはデータを聞いてくれます","h|大きなジムにはデータがあっても、耳を貸しません。ここは聞きます。私はここにいます"],"b":["a|そのうわさには出典がありません。誰が流したのですか"]},"loss":{"g":["h|三ラウンドでガードが二回落ちました。修正済みです。次の試合をご覧ください","d|あの試合の映像は四十回見ました…四十一回目で、やっと悔しさが消えました"],"b":["a|審判は三ラウンド分、採点を間違えています。映像も…今言うべきではありませんね"]},"waikru":{"g":["h|ワイクルー、六十秒です。どの型にも意味があります（ゆっくり舞う）","h|（一拍も狂わず、ゆっくり舞う）…ちょうど六十秒です"],"b":["d|時間がありません。配信の残りは一分未満です"]},"mgr":{"g":["s|…評価するにはデータ不足です。次へ","s|マネージャーは…一日十四時間以上働いています。外見の評価より、そちらが心配です"],"b":["s|外見は水準が…答えません！"]},"pet":{"g":["h|来ました（抱き上げる）先月より二百グラム増えています","h|眠っています。呼吸数は正常。統計的に有意なかわいさです"],"b":["d|画面内にはいません"]},"coach":{"g":["h|クルー・デーン、十秒だけ（手を振るクルー）ありがとうございます","h|クルー・デーン、短く一言（クルー：「たくさん買え」）ありがとうございます。とても短いです"],"b":["d|クルーは手が離せません"]},"q":{"g":["h|洗濯機可、三十度以下、裏返してください","h|洗濯機で洗えます。ただしマリに任せるのはおすすめしません。縮む確率は六割です"],"b":["u|…その項目は試験していません"]},"love":{"g":["s|その質問は商品と関係ありません。…飛ばします","s|状態：非公開です。{I}に戻ります","s|恋愛は、私に測れる変数ではありません。…次の質問"],"b":["s|マ、マネージャー？データはありません！ありません！"]},"rival":{"g":["h|あちらの方が八パーセント安いですが、生地の質は二十パーセント低いです","h|十二項目の比較表があります。うちの勝ちは十一項目です"],"b":["a|以前そこで働いていました。話したくありません"]},"food":{"g":["h|玄米、鶏むね肉、卵二個。炭水化物は試合の三時間前です","h|玄米、鶏むね肉、マリのカノムクロックひとつ。…最後の項目は記録しないでください"],"b":["u|…マリのカノムクロックを、十二個。誰にも言わないでください"]},"foreign":{"g":["h|Yes, we ship to Japan. About five to seven days.","h|Shipping to Japan takes five to seven days. I tracked it."],"b":["d|えっと…Sorry, out of stock. …違います。慌てました"]},"dare":{"g":["s|猫のポーズ…一回だけ（にゃあ）…画面の録画は禁止です","s|にゃあ、です。…人生で最初で最後です"],"b":["a|統計的に無意味なので、やりません"]},"gift":{"g":["s|ありがとうございます。今月十一個目の贈り物として記録しました","s|…この花は取っておきます。感動したわけではありません。データがそうすべきだと言っているだけです"],"b":["d|見逃しました。すみません"]},"night":{"g":["h|十時半に寝ます。睡眠不足はパンチの精度を十二パーセント下げます","h|あと十二分で寝ます。アラームも設定済みです"],"b":["d|まだ寝ません…対戦相手の映像を見ています"]},"kid":{"g":["h|基礎クラスから始めて、初日から自分の記録をつけてください。私もそうしました","h|ノートを一冊買ってあげて、見た試合を全部書かせてください。私は八歳でそう始めました"],"b":["u|ムエタイ選手ですか…けがの確率は高いですよ"]},"quality":{"g":["h|百八十グラムの綿です。通気性は平均以上です","h|二百回伸ばしましたが、縫い目は切れませんでした。結果は表計算に入っています"],"b":["d|暑いかどうか…データがまだそろっていません"]},"spam":{"g":["h|このアカウントは九十パーセントの確率で迷惑業者です。飛ばします","a|通報しました。所要時間は四秒です"],"b":["a|…うっかり開いてしまいました。不覚です"]},"complain":{"g":["d|申し訳ありません。注文番号をください。今日中に確認します","d|荷物の番号を送ってください。私が電話して、全工程の時刻を記録します"],"b":["a|システムには発送済みとあります。問題はそちらにあります"]},"color":{"g":["h|投票では四十パーセントの方が紺を希望しています。マネージャーに提案済みです"]},"ev_pet":{"g":["h|走る速さは時速約十二キロ。そして{I}は無傷です。本当に丈夫ですね"]},"ev_coach":{"g":["h|クルー、三十秒です。着て、回ってください。…視聴者が四十人増えました。明確なデータです"]},"ev_power":{"g":["u|（あごの下に懐中電灯）統計によると、停電すると売り上げが伸びます…今作りました。でも試しに買ってみてください"]},"ev_lag":{"g":["s|その画像は、人生で一番消したいデータになります…でも、スクショはどうぞ"]},"ev_bug":{"g":["a|（一度払う）反応時間は〇・三秒。続けます"]},"ev_rack":{"g":["h|（めがねを曲げて顔を出す）ラックの耐荷重が計算を下回りました…緊急の在庫処分です"]},"ev_auntie":{"g":["h|デーンおばさんの店は一日平均九十杯。正午前に来ると卵がつきます"]},"ev_leak":{"g":["h|三秒に一滴落ちています。一枚売れるごとに、屋根を〇・二平方メートル修理できます"]}}},"ploy":{"greet":["h|こんにちは、プロイだよ。今日はジムのものを売るから、ちゃんと聞いてね","h|始まったよ。みんな、まず座って。急がなくていい","s|…配信は得意じゃない。でもやってみる"],"idle":["h|今入ってきた子、ご飯は食べた？","h|この{I}、朝五時の山走りで着てる。丈夫だよ","s|マネージャー、そんなにハラハラして立ってなくていい。姉さんに任せて","h|みんなが買わなくてもいい。一緒に見ててくれるだけで十分"],"meh":["d|うん…あとで聞いておくね","d|それは姉さんもよくわからない。ごめんね","s|…（ゆっくりうなずく）"],"og":["h|みんな、ありがとう。ジムの屋根を直すお金ができた","s|…思ったより楽しかった。次の配信も来るよ"],"ob":["d|今日はまだまだだった。ごめん、マネージャー","d|大丈夫。転んだら立つ。ずっとそうしてきたから"],"r":{"price":{"g":["h|{I}、この値段で送料無料。一バーツも上乗せしてない","h|この値段は、姉さんが工場と直接交渉した。向こうが怖がるまで"],"b":["d|高いけど、その価値が…この言い方はよくないね"]},"size":{"g":["h|SからXXLまである。大きいのはゆったり。背の高い姉さんでも着られる","h|一番大きいのは姉さんでも少しゆるい。本当に大きいってこと"],"b":["u|ワンサイズ…違う、間違えた"]},"ship":{"g":["h|タイ全国に送れる。プーケットは二、三日","h|家がジムの近くなら、朝五時に姉さんが走って届けるよ"],"b":["d|ジムに取りに来て…確かに遠すぎるね"]},"order":{"g":["h|ありがとう。メモした。確認のメッセージもちょうだい","h|着たら写真を撮って、姉さんにも見せてね","h|ありがとう。人生で一番きれいに畳んで送る"],"b":["u|待って…違う人の名前を書いた"]},"bargain":{"g":["h|値引きはできない。でもキーホルダーをつける","h|値引きはできない。でも姉さんと五キロ走りきれたら、まける"],"b":["u|半額…マネージャー、どうしてそんな顔するの"]},"hype":{"g":["h|見てて（サンドバッグに轟音の膝）服で強くはならない。でも破れない","h|（膝でロープが揺れる）…着ても強くはならない。でも強そうには見える"],"b":["d|キックが強くなるか…ならないと思う"]},"fan":{"g":["s|ありがとう…あまり言われないから、うれしい","h|あの試合で膝がもったのは、応援してくれる人がいたから","s|そう言ってくれる人、あまりいなくて…本当にありがとう"],"b":["d|誰だっけ…覚えてない"]},"troll":{"g":["h|小さいジムだけど、中の人はみんな大きいよ。来てくれてありがとう","h|平気。十歳の頃から、もっとひどいことを言われてきた"],"b":["a|もう一回言ってみて。聞いてるから"]},"poach":{"g":["h|もう一度ジムを移ったから、二度は移らない。ここは姉さんが選んだ場所","h|大きいジムにいたことがある。こっちの方がご飯がおいしいし、けがしてるのに試合しろなんて誰も言わない"],"b":["a|前のジムの話は、聞かないで"]},"loss":{"g":["d|負けは負け。もっと練習する。応援を続けてくれてありがとう","d|負けたあと、足が震えるまで山を走った。明日からまた始める"],"b":["a|審判は…いい。言わないでおく"]},"waikru":{"g":["h|いいよ（ゆっくりワイクルーを舞う）ワイクルーは感謝だって、父さんが言ってた","h|（コラート式のワイクルー）母さんはこの型が一番好き"],"b":["s|膝がまだ座る型に耐えられない。今度ね"]},"mgr":{"g":["s|マネージャーはいい人…それだけ。商品を見よう","s|マネージャーは働きすぎ…時間どおりにご飯を食べてほしいだけ"],"b":["s|（カメラを向ける）…そっぽ向いちゃった。みんな、からかわないの"]},"pet":{"g":["h|おいで（カメラの前に抱き上げる）みんなにごあいさつして","h|この子は姉さんの膝で寝るのが好き。ジムで一番じっとしてるから"],"b":["d|寝てる。起こさないよ"]},"coach":{"g":["h|クルー・デーン、ちょっと出てきてください（クルーがほほえむ）","h|クルー・デーンは出ないけど、伝言。「ガードを高く」だって"],"b":["d|クルーは忙しい。休ませてあげて"]},"q":{"g":["h|洗濯機で洗える。水で、先に裏返してね","h|洗濯機でも手洗いでもいい。姉さんは静かなのが好きだから手洗い"],"b":["u|どう洗うんだろう…いつも母さんが洗ってくれる"]},"love":{"g":["s|恋人…まだ答えないでおく。先に{I}を見よう","s|…答えないでおくね。もう頬が熱い"],"b":["s|マネージャー…違う。みんな、からかわないで"]},"rival":{"g":["h|どのジムにもいいものはある。でもここは、姉さんが自分で選んだ","h|あっちは安い。でもこっちは、生地が薄くないか姉さんが見張ってる"],"b":["a|あのジムのことはよく知ってる…比べないで"]},"food":{"g":["h|母さんがいれてくれたウーロン茶と、おかゆだよ","h|母さんの三段弁当。一番下はいつもお菓子"],"b":["u|試合前は何も食べない…よくないね。まねしないで"]},"foreign":{"g":["h|Yes, ship to Japan. Thank you","h|Thank you. Ship… yes.（マネージャーを見る）合ってる？"],"b":["u|Sorry… no English.（マネージャーを見る）"]},"dare":{"g":["s|猫のポーズ…（手を上げる）にゃあ。おしまい。恥ずかしい","s|…にゃあ。ジムの子たちには内緒ね"],"b":["a|やらない"]},"gift":{"g":["s|ありがとう。こんなにしてくれなくてもいいのに","s|ありがとう…チャイじいさんのグローブの横に、花瓶で飾るね"],"b":["d|見逃した。ごめんね"]},"night":{"g":["h|みんな、もう寝なさい。明日は五時に起こして走らせるよ","h|みんな、寝なさい。三つ数えるよ"],"b":["d|まだ寝てない。ジムの書類が残ってる"]},"kid":{"g":["h|まず走るのと縄跳びから。パンチより心が先","h|まず朝五時に起きて、家の周りを走らせて。三日続いたらジムに連れてきて"],"b":["u|ムエタイ選手か…たくさん痛い思いをするよ"]},"quality":{"g":["h|ちょうどいい厚さ。三か月練習で着ても、まだ破れてない","h|三か月、山走りで着たけどまだきれい。でも姉さんは汗っかきだから、こまめに洗ってね"],"b":["d|薄いかな…少し薄いかも"]},"spam":{"g":["h|ここで別のものは売れないよ。自分の配信でやってね","h|これは消しておくね。わかってくれてありがとう"],"b":["a|…うっかりメッセージを送っちゃった"]},"complain":{"g":["d|ごめんね。注文番号を送って。姉さんが確認する","d|ごめんね。番号を送って。明日の朝、自分で郵便局に行く"],"b":["a|もう送った。うそはついてない"]},"color":{"g":["h|今は二色。紫が欲しい人がいたら、マネージャーに頼んでみる"]},"ev_pet":{"g":["h|（片手でつかむ）よし。商品も無事、この子も無事"]},"ev_coach":{"g":["h|クルー、服を着てください。…これです。ありがとうございます"]},"ev_power":{"g":["u|（あごの下に懐中電灯）おばけが怖い子は、姉さんのところにおいで。…あと、買い物もしてね"]},"ev_lag":{"g":["s|そんな顔してた…？ いいよ、無料で配ったことにする"]},"ev_bug":{"g":["a|（見もせずに払う）…続けるよ"]},"ev_rack":{"g":["h|（片手でラックを起こす）…見た？ 人もラックも丈夫だよ"]},"ev_auntie":{"g":["h|おばさん、二杯取っておいてください。…ジムに来た人には、姉さんがカオソーイをおごる"]},"ev_leak":{"g":["h|（黙ってたらいを置く）…続けよう。商品はぬれてない"]}}},"fah":{"greet":["h|…もう始まってる？ファーよ。買いたきゃ買って、買わないなら見てなさいよ！","h|ファーの配信へようこそ。途中で抜けるの禁止！","s|緊張なんてしてないから！…カメラどこ"],"idle":["h|抜けた人、ファーには見えてるから！","h|この{I}、柄はファーが選んだの。かっこいいでしょ","s|あんた、カメラの後ろからそんなふうに見ないでよ！","h|静かね…虎でも描いて待ってるわ"],"meh":["d|何よ、難しいこと聞くわね","d|知らないってば！","s|えっと…次！"],"og":["h|完売よ！…うれしくなんかないから。ほんのちょっとだけ","s|みんな、ありがと…次の配信も忘れずに来なさいよ！"],"ob":["d|売れなかった…別に。気にしてないし","d|…あんた、今は何も言わないで"],"r":{"price":{"g":["h|{I}、この値段で送料無料。これより安いのなんてないわよ！","h|サイクロークイサーン二十本より安いのよ、考えてみなさい！"],"b":["a|高いけど、その価値はあるの！ 嫌なら買わなきゃいいでしょ！"]},"size":{"g":["h|SからXXLまで。大きい人も着られるわ。測ってあげてもいいけど","h|サイズがわからないなら二つ買えばいいじゃない！ 簡単でしょ"],"b":["a|ワンサイズよ、押し込みなさい！"]},"ship":{"g":["h|タイ全国に送るわ。プーケットにも届くから、心配いらないわよ","h|全国に送るわ。遅かったら、おばあちゃんのバイクでファーが届ける！"],"b":["a|自分で取りに来なさいよ！…遠い？ まあ、いいわ"]},"order":{"g":["h|メモしたわ。確認のメッセージもよこしなさい、忘れないで！","s|ずいぶん買ってくれたのね…ありがと。感動なんてしてないから","s|…箱に小さい虎を描いて入れてあげる。別にあんたのためじゃない、手が空いてるだけ"],"b":["u|あれ、書くの忘れた！"]},"bargain":{"g":["h|値引きなんてしないわよ！…キーホルダーならつけてあげる","a|値切る気！？…わかったわよ、五バーツだけ。誰にも言わないで！"],"b":["u|半額よ！…なんであんた、そんな顔してるの"]},"hype":{"g":["h|見てなさい！（目いっぱい高く蹴る）着れば絶対かっこよくなるわ","h|（ハイキックで揺れたサンドバッグがカメラに直撃）…わざとよ！ 特別なアングルなの"],"b":["d|運しだい…もういいわ"]},"fan":{"g":["s|フ、ファーが好き…？ その…ありがと","h|あの試合でしょ。ファーもかっこよかったと思う！","s|泣いてないから！…目にゴミが入ったの"],"b":["a|誰よ、知らない！"]},"troll":{"g":["h|見に来てくれてありがと。買わなくても別にいいわ！","h|悪口はいいけど、商品は買いなさい。それで公平よ"],"b":["a|何言ってるのよ！ 出ていきなさい！"]},"poach":{"g":["s|どこにも行かないわよ…ここには、ファーを見捨てない人がいるの","s|…行かないってば。ここには、その…もういい！ とにかく行かないの！"],"b":["a|デマよ！ 誰が流したの！"]},"loss":{"g":["d|…負けは負けよ。次の試合で取り返してみせる！","a|負けたから何！ 次は審判がよけるくらい蹴ってやるわ！"],"b":["a|負けてなんかない！ 審判の目が節穴なの！"]},"waikru":{"g":["h|いいわよ！（早送りのワイクルー）かっこいいでしょ","h|（ワイクルーを虎のポーズで締める）…これ、ファーが考えたの。かっこいい？"],"b":["s|照れるわよ！…照れてないってば！"]},"mgr":{"g":["s|あ、あんた？ どこがかっこいいのよ！…まあ、ちょっとだけ","s|かっこよくない！…でもブサイクでもないし、ただ…もういい！"],"b":["a|全然かっこよくない！ かっこよくないってば！"]},"pet":{"g":["h|ほら！（抱き上げる）あんたたちよりかわいいわ","h|見て、ファーにしか抱っこさせないの。ほかの人はみんな引っかかれるわ"],"b":["d|見せてあげない！"]},"coach":{"g":["h|クルー・デーン、早く出てきて！（クルーが手を振る）ほらね","h|クルー・デーン！ 出てきて！…手を振ったわ。ほら、ファーが怖いのよ"],"b":["d|クルーは忙しいの。自分で聞きなさいよ"]},"q":{"g":["h|洗濯機で、水で、裏返して。超簡単よ","h|洗濯機でいいわ。おばあちゃんが洗って干しても色あせなかった"],"b":["u|洗い方…いつもおばあちゃんが洗ってくれるの"]},"love":{"g":["s|こ、恋人って何よ！ さっさと{I}を買いなさい！","s|恋人なんていない！ 欲しくもない！…さっさと{I}を買いなさいよ"],"b":["s|違う！ ファーとあんたは別に…別に何でもないから！"]},"rival":{"g":["h|あのジム？ うちの方がずっとかっこいいわ","h|あっちには安い商品、こっちにはファー。選びなさい"],"b":["a|あのジムなんか、リングでかかってきなさいよ！"]},"food":{"g":["h|サイクロークイサーン！ 取らないでよ","h|サイクロークイサーン三本ともち米、試合の二時間前。まねしないで！"],"b":["u|試合前…ソーセージ十本。あっ"]},"foreign":{"g":["h|Yes! Ship to Japan. …あんた、合ってる？","h|Ship to Japan! …ファーの英語、うまいでしょ"],"b":["u|は、はあ？ 英語？ 聞こえない！"]},"dare":{"g":["s|猫のポーズ…しょうがないわね、にゃあ！ スクショ禁止！","s|にゃあ！…撮った人、家まで行くから！"],"b":["a|やらないわよ！"]},"gift":{"g":["s|ファーにお花…？ その…ありがと","s|…この花はおばあちゃんにあげるの。自分で取っておくんじゃないから"],"b":["d|何もないじゃない"]},"night":{"g":["h|もう寝なさい！ ファーの心配なんかいらないから","h|あんたたちは先に寝なさい。ファーはもう一匹虎を描いてから寝るわ"],"b":["d|まだよ…外が雨で、眠れないの"]},"kid":{"g":["h|連れてきなさい、ファーがキックを教えてあげる。泣くのは禁止よ","h|よこしなさい！ ハイキックを教えるわ。転んでも泣かないこと"],"b":["u|ムエタイ選手…痛いわよ。怖くないの？"]},"quality":{"g":["h|いい生地よ。おばあちゃんのバイクで一日走っても暑くなかったわ","h|バイクで雨に打たれても破れなかった。この配信の視聴者より丈夫よ"],"b":["d|暑いか…知らないわよ"]},"spam":{"g":["h|クリームならよそで売りなさい！ ここは{I}の店よ","a|あっち行って！ もうブロックしたから！"],"b":["a|送っちゃった…もう最悪！"]},"complain":{"g":["d|…ごめん。注文番号をちょうだい、ファーが調べる","d|…番号をちょうだい。おばあちゃんのバイクで、郵便局まで聞きに行くから"],"b":["a|もう送ったわよ！ 信じなくても結構！"]},"color":{"g":["h|黒の虎柄をお願いしたのに、マネージャーが高すぎるって。不公平よ！"]},"ev_pet":{"g":["h|戻ってきなさい！…ほら、{P}まで欲しがってるのに、あんたたちは買わないの？"]},"ev_coach":{"g":["h|クルー・デーン！ 着て！…よし、今日からクルーはファーの配信の専属モデルよ"]},"ev_power":{"g":["u|（あごの下に懐中電灯）暗いのなんて怖くない！…今買った人、名前を覚えておくわ"]},"ev_lag":{"g":["a|ネタ画像にするの禁止！…するなら、ファーのタグもつけなさいよ"]},"ev_bug":{"g":["a|（払う！）怖くなんてない！…あっちがファーを怖がってるの"]},"ev_rack":{"g":["h|（顔を出す）わざとよ！ ラック転倒セール、恥ずかしさの分だけ値引き！"]},"ev_auntie":{"g":["h|おばさん！ 卵二つ！…みんな、ジムに来たら食べていきなさい。本当においしいの"]},"ev_leak":{"g":["h|これくらいの雨、平気よ！…たくさん買って。屋根が直せるから"]}}},"alicia":{"greet":["h|Hello everyone! アリシアよ。今日はシリチャイジムのexclusiveなグッズを売るわ","h|Welcome~ Sportygalのファンはどこから来てるの？ 書いてみて！","s|販売の配信…台本なしなんて初めて。but okay!"],"idle":["h|この{I}はvery premiumよ。着ればfeel like a champion","s|マネージャー、stop laughing! 聞こえてるわよ","h|アリシアのサインが欲しい人は二つ買ってね…just kidding~"],"meh":["d|Hmm… next question please","s|わからないわ…let me check"],"og":["h|Sold out! コンサートより最高。thank you so much!"],"ob":["d|Not my best day… でも、strongerになって戻ってくるわ"],"r":{"price":{"g":["h|この値段で送料無料。とてもreasonableよ"]},"order":{"g":["h|Thank you darling~ 確認のメッセージをちょうだいね"]},"hype":{"g":["h|Watch this!（ハイキック）Princess style~"]},"fan":{"g":["s|Oh my… ありがとう。heartを送るわ"]},"troll":{"g":["h|Thank you for watching~ アンチは私を強くしてくれるの"],"b":["a|Excuse me?! もう一回言ってみて！"]},"love":{"g":["s|Boyfriend? That's classified~ {I}を見ましょう"],"b":["s|マネージャー？ N-no! そういうのじゃないわ！"]},"foreign":{"g":["h|Yes, we ship worldwide! Japan five to seven days~"]},"dare":{"g":["s|Cat pose? …meow. SNSに上げちゃだめよ！"]},"gift":{"g":["h|Roses! Thank you~ とっても好き"]}}},"baibua":{"greet":["s|こんにちは…バイブアです。今日はジムのものを売りに来ました","h|配信が始まりました。チェンマイの方、よかったら声をかけてくださいね"],"idle":["h|この{I}は、母のスパを手伝うときにも着られますよ","s|…たくさんの人が見てますね。手が震えます"],"meh":["s|わ…わからないです","d|ごめんなさい、先に飛ばしますね"],"og":["h|本当にありがとうございます。とってもうれしいです"],"ob":["d|あまり売れませんでした…また頑張りますね"],"r":{"price":{"g":["h|この値段で送料無料です。上乗せはしていませんよ"]},"order":{"g":["s|ありがとうございます。書いておきました"]},"hype":{"g":["h|（軽く膝を入れたのに、すごい音）こんな感じです"]},"fan":{"g":["s|ありがとうございます…恥ずかしいです"]},"troll":{"g":["h|見に来てくれてありがとうございます。落ち着いてくださいね"],"b":["a|そんな言い方、よくないですよ"]},"love":{"g":["s|恋人…いません…聞かないでもらえますか"]},"food":{"g":["h|ゲーンハンレーともち米です"]},"dare":{"g":["s|猫のポーズ…にゃあ、です（顔を隠す）"]}}},"tabtim":{"greet":["h|こんにちはー！ タプティムが来たよ、楽しくやろう！","h|始まったよ、みんな！ コラートの人、書き込んで！"],"idle":["h|この{I}、ソムタムをつくときもいいし、蹴るときもいいよ！","h|なんで静かなの！ 書き込んでよ、あたし寂しいよ！"],"meh":["d|あちゃー、あたしも知らないよ","s|先に飛ばすね、ハハハ"],"og":["h|完売だよ！ 弟妹の学費ができた、ほんとにありがとう！"],"ob":["d|今日は売れなかった…いいよ、次また頑張る！"],"r":{"price":{"g":["h|この値段で送料無料だよ、すごくお得！"]},"order":{"g":["h|ほんとにありがとうね！ メッセージちょうだい"]},"hype":{"g":["h|見ててよ！（バシッと蹴る）脚が長いから強いよ！"]},"fan":{"g":["s|わあ、ありがとう。照れちゃうよ"]},"troll":{"g":["h|いいよいいよ、まずは一緒にソムタム食べよう！"],"b":["a|なんだって！ リングに来なよ！"]},"love":{"g":["s|恋人はいないよ…弟妹を学校に行かせるので忙しいの"]},"food":{"g":["h|カニと発酵魚のソムタム！ あたしがついたやつだよ"]},"dare":{"g":["h|猫のポーズ？ あたし、もともとオレンジ猫って呼ばれてるよ、にゃあ！"]}}},"chaba":{"greet":["h|…チャバー。配信。売る。始め","s|こんにちは…人が多い。私、話すの下手"],"idle":["h|{I}。漁に着られる。強い風でも飛ばない","s|…マネージャー、台本書いて"],"meh":["d|知らない","d|…次"],"og":["h|全部売れた。よし。うまい"],"ob":["d|売れなかった…また海に出る"],"r":{"price":{"g":["h|この値段。送料なし。以上"]},"order":{"g":["h|書いた。ありがとう"]},"hype":{"g":["h|（ミットに十連打）こう"]},"fan":{"g":["s|…ありがとう（耳が赤い）"]},"troll":{"g":["h|見てくれて、ありがとう"],"b":["a|港に来い。話がある"]},"pet":{"g":["s|かわいい…すごくかわいい（ぎゅっと抱く）"]},"food":{"g":["h|ゲーンタイプラー。うまい"]},"dare":{"g":["s|…にゃあ"]}}},"_":{"greet":["h|こんにちは、シリチャイジムからの配信です。商品を見ていきましょう"],"idle":["h|今来た方、気軽に声をかけてくださいね","h|この{I}、本当にいいものですよ"],"meh":["d|うーん…あとで答えますね","s|先に飛ばしますね"],"og":["h|みなさん、本当にありがとうございます！"],"ob":["d|今日はいまひとつでした。また次回に"],"r":{"price":{"g":["h|{I}、この値段で送料無料です"],"b":["u|あっ、値段を間違えました"]},"size":{"g":["h|SからXXLまであります"],"b":["u|ワンサイズ…じゃなかった"]},"ship":{"g":["h|タイ全国に送れます"],"b":["d|取りに来てください…遠いですか"]},"order":{"g":["h|ありがとうございます。確認のメッセージをくださいね"],"b":["u|あれ、書き忘れました"]},"bargain":{"g":["h|値引きはできませんが、キーホルダーをつけますね"],"b":["u|半額…あれ"]},"hype":{"g":["h|見ててください！（サンドバッグを蹴る）"],"b":["d|運によります"]},"fan":{"g":["s|応援ありがとうございます"],"b":["d|どなたでしょう"]},"troll":{"g":["h|見に来てくれてありがとうございます"],"b":["a|そんな言い方はないでしょう！"]},"poach":{"g":["h|どこにも行きません。ここが家です"],"b":["a|誰が流したうわさですか！"]},"pet":{"g":["h|来ました！（カメラの前に抱き上げる）"],"b":["d|今はいません"]},"coach":{"g":["h|クルー・デーンが手を振ってくれました"],"b":["d|クルーは手が離せません"]},"q":{"g":["h|洗濯機で洗えます。水で、裏返してください"],"b":["u|わたしにもわかりません"]},"love":{"g":["s|秘密です。{I}を見ましょう"],"b":["s|そういうのじゃありません！"]},"rival":{"g":["h|うちのジムの品は、心をこめて作ってます"],"b":["a|リングで会いましょう！"]},"loss":{"g":["d|応援ありがとうございます。次はまた戻ってきます"],"b":["a|審判のインチキです！"]},"waikru":{"g":["h|（短くワイクルーを舞う）こんな感じです"],"b":["s|恥ずかしいです。また今度"]},"mgr":{"g":["s|マネージャーですか…商品を見ましょう"],"b":["s|答えません！"]},"color":{"g":["h|今は三色です。もうすぐ新色の予約を始めます"],"b":["u|全色あります…あれ、違います"]},"food":{"g":["h|ジムの前のカオソーイです"],"b":["u|ちょっと食べすぎました"]},"foreign":{"g":["h|Yes, ship to Japan!"],"b":["u|は…ハロー？"]},"dare":{"g":["s|にゃあ…おしまいです"],"b":["a|やりません！"]},"gift":{"g":["h|贈り物をありがとうございます"],"b":["d|見逃しました"]},"night":{"g":["h|配信が終わったら、すぐ寝ます"],"b":["d|まだ眠くないです"]},"kid":{"g":["h|ジムのキッズクラスにぜひ来てください"],"b":["u|痛いですよ。よく考えてくださいね"]},"quality":{"g":["h|いい生地で、通気性もいいです"],"b":["d|ちょっと暑いかも"]},"spam":{"g":["h|ここで別の商品は売れません"],"b":["a|うっかりメッセージを送りました"]},"complain":{"g":["d|すみません。注文番号を教えてください"],"b":["a|もう送りましたよ！"]},"ev_pet":{"g":["h|捕まえました！ ジムのペットによるテスト済みの商品です！"],"b":["a|{P}！！ 今すぐ置いて！"]},"ev_coach":{"g":["h|クルー、着て見せてください！（力こぶを作るクルー）"],"b":["u|クルー！！ 先に服を着てください！！"]},"ev_power":{"g":["u|（あごの下に懐中電灯）暗闇で配信を続けます…今買う人は勇者です"],"b":["d|いったん切りますね…（画面が真っ暗）"]},"ev_lag":{"g":["s|スクショどうぞ。おまけです"],"b":["u|消してください、お願いです！"]},"ev_bug":{"g":["a|（払う！）片づきました"],"b":["u|きゃあああ！！（五秒間、画面に誰もいない）"]},"ev_rack":{"g":["h|（服の山から顔を出す）特別セールです。ラックが倒れたので値下げ！"],"b":["a|誰がここにラックを置いたんですか！"]},"ev_auntie":{"g":["h|ジムの前の、デーンおばさんのカオソーイです。来たらぜひ食べてみて！"],"b":["d|（空っぽの椅子…遠くでカオソーイをすする音）"]},"ev_leak":{"g":["h|（たらいを置く）続けます。売り上げは屋根の修理に使います！"],"b":["a|この屋根、もう三年も雨漏りしてるんですよ！ 誰が直すんですか！"]}}}};
/* host-only comments (k:"mine", r = her reaction per score) and more shared comment kinds */
LIVE_POOL.push(...[{"k":"mine","host":"kati","t":"チャイじいさんも、カティちゃんを誇りに思ってるよ","a":[["笑顔でお礼を言い、おじいさんの話を少しする",1],["長く黙りこむ",0],["ぶっきらぼうに話を変える",-1]],"r":{"1":"s|…ありがとうございます。いいパンチは正しい場所で使えって、おじいちゃんの口ぐせでした。今日は服を売るのに使ってます","0":"d|……（目を赤くしたまま笑う）","-1":"d|あ…次の商品を見ましょう"}},{"k":"mine","host":"kati","t":"カティ先生は土曜のキッズクラスを教えてますか？ 子どもが習いたがってて","a":[["レッスンに誘い、時間を伝える",1],["満員だと言う",-1],["クルー・デーンに聞いてもらう",0]],"r":{"1":"h|教えてます！ 土曜の九時です。ぜひ連れてきてください。先にワイクルーを教えますね","0":"d|クルー・デーンに聞いてください…時間を間違えそうで","-1":"d|もう満員です…（本当はまだ空いている）"}},{"k":"mine","host":"kati","t":"おじいさんが買ってくれた最初のグローブ、まだありますか？","a":[["カメラの前に持ってきて見せる",1],["私物だと言う",0],["捨てたと言う",-1]],"r":{"1":"s|あります。毎晩、枕の下にあります（持ち上げて見せる）おじいちゃん、三十分も値切ったんですよ","0":"s|あれは、わたしだけの宝物にさせてください","-1":"u|捨てた…？ 違う違う違う、言い間違いです！ 絶対に捨てません！"}},{"k":"mine","host":"mali","t":"マリ～ お母さん、見てるよ","a":[["お母さんに手を振り、元気だと伝える",1],["気づかないふりをする",-1],["ただほほえむ",0]],"r":{"1":"s|お母さん～！ マリは元気だよ、ご飯も食べたよ、心配しないで～（少し声が震える）","0":"s|（満面の笑み、赤い目）","-1":"d|……次の商品を見ましょう～"}},{"k":"mine","host":"mali","t":"カノムクロックも売ってますか？ 食べたいです","a":[["カノムクロックの店の夢を話す",1],["売っていないと言う",0],["カノムクロックはおいしくないと言う",-1]],"r":{"1":"h|まだです～ でもいつか、母の家の隣にお店を開きます。食べに来てくださいね～","0":"d|売ってません～ でもキーホルダーならあります～","-1":"u|おいしくない…？ マリ、何を言っちゃったんですか！"}},{"k":"mine","host":"mali","t":"チャイヤーの塩卵は売ってますか？","a":[["故郷の店を紹介する",1],["売り切れだと言う",0],["カメラの前で一人で食べてみせる",-1]],"r":{"1":"h|ないですけど、チャイヤーのおばさんのお店なら送れますよ。マリから伝えておきます～","0":"d|売り切れです。マリが全部食べました～","-1":"h|（食べてみせる）すっごくおいしいです～ …あれ、みなさん帰っちゃった？"}},{"k":"mine","host":"rin","t":"リンはなぜ配信ではめがねなのに、試合では外すの？","a":[["母が買ってくれためがねの話をする",1],["個人的なことだと答える",0],["めがねを外してしまう",-1]],"r":{"1":"s|合格したとき、母が買ってくれました。替えるのはレンズだけで、フレームはずっと同じです。…試合で壊したくないので","0":"d|個人的なことです","-1":"u|（めがねを外す）…コメントが見えなくなりました"}},{"k":"mine","host":"rin","t":"リンの最新の試合の統計を教えて！","a":[["数字で答えて商品もすすめる",1],["十ページの長いファイルを送る",0],["断る",-1]],"r":{"1":"h|手数六十三、命中四十一、六十五パーセントです。この{I}を着て戦いました","0":"d|ファイルを送りました。十ページです…視聴者が三人減りました","-1":"d|非公開です"}},{"k":"mine","host":"rin","t":"リン、笑ってくれない？ 一回だけ","a":[["照れながら一度だけ笑う",1],["もう笑っていると言う",0],["無表情で返す",-1]],"r":{"1":"s|…（笑う）以上です。今のが一回です","0":"d|笑っています。〇・五ミリです","-1":"a|……"}},{"k":"mine","host":"ploy","t":"背の高いお姉さん！！ 覚えてますか？ 前に教わってました","a":[["温かくあいさつし、練習のことを聞く",1],["覚えていないと言う",-1],["ただほほえむ",0]],"r":{"1":"s|覚えてるよ…まだ練習してる？ ガードを高くね","0":"s|（やわらかくほほえむ）","-1":"d|ごめん…本当に思い出せない"}},{"k":"mine","host":"ploy","t":"プロイさん、膝はもう治りましたか？","a":[["正直に答え、心配してくれたお礼を言う",1],["けがをしたことはないと言う",-1],["話を変える",0]],"r":{"1":"h|よくなったよ。毎朝リハビリしてる。心配してくれてありがとう","0":"d|商品を見よう","-1":"a|けがなんてしてない…（こぶしを握りしめる）"}},{"k":"mine","host":"ploy","t":"プロイさんが毎日飲んでるお茶は何ですか？","a":[["母がいれてくれるお茶の話をする",1],["普通のお茶だと言う",0],["コーヒーだと言う",-1]],"r":{"1":"s|母さんがいれたウーロン茶。いつも水筒を持たせてくれるから、切らしたことがない","0":"d|普通のお茶だよ","-1":"u|コーヒー…姉さん、コーヒーは飲まないのに"}},{"k":"mine","host":"fah","t":"ファーの腕の虎のタトゥーは本物ですか？","a":[["虎を見せながら短く話す",1],["シールだと言う",0],["腕を隠して怒る",-1]],"r":{"1":"s|本物よ。十五のとき、おばあちゃんが連れていってくれたの。虎は凶暴なんじゃなくて、守るって意味なんだって","0":"h|シールよ！…冗談","-1":"a|あんたには関係ないでしょ！"}},{"k":"mine","host":"fah","t":"雷が鳴ってる。ファー、怖い？","a":[["深呼吸して配信を続ける",1],["全然怖くないと言う",0],["配信を切って逃げる",-1]],"r":{"1":"s|（びくっ）…平気。こんなに見てる人がいるんだもの、一人じゃないわ","0":"u|こ、怖くなんかない！（ドーン）きゃあ！","-1":"u|（三秒間、画面が真っ暗）"}},{"k":"mine","host":"fah","t":"虎を描いて見せてくれる？","a":[["カメラの前で描いてみせる",1],["忙しいと言う",0],["代わりに猫を描く",-1]],"r":{"1":"h|もう五十七匹目よ（紙を上げる）かっこいいでしょ","0":"d|また今度ね","-1":"u|あれ…猫になっちゃった"}},{"k":"mine","host":"alicia","t":"Sportygalのカムバックはいつですか！！","a":[["もうすぐだと笑ってほのめかす",1],["知らないと言う",0],["解散したと言う",-1]],"r":{"1":"h|Soon~ メイベルとミニーもよろしくって","0":"d|事務所に聞かないと…sorry","-1":"u|W-wait、違うの！ 冗談！ Sportygalはずっと一緒よ！"}},{"k":"mine","host":"baibua","t":"バイブアの家のスパは一般の人も入れますか？","a":[["マッサージに誘い、蓮池を紹介する",1],["知らないと言う",0],["閉まっていると言う",-1]],"r":{"1":"h|入れますよ！ マッサージにぜひ。朝の蓮池は、とってもきれいです","0":"s|母に聞かないと…","-1":"u|閉店…じゃないです！ 絶対に閉まりません！"}},{"k":"mine","host":"tabtim","t":"オレンジ猫！！ ソムタムをついて見せて！","a":[["カメラの前でついてみせる",1],["臼がないと言う",0],["力いっぱいついて臼を割る",-1]],"r":{"1":"h|いいよ！（トントン）コラート式だよ、辛くておいしいよ！","0":"d|臼はお母さんの家だよ","-1":"u|（バキッ）…臼が割れた。ハハハ、ごめんね"}},{"k":"mine","host":"chaba","t":"チャバー、船に乗るところを見せてくれる？","a":[["家族と海に出た話をする",1],["海の近くにいないと言う",0],["船が沈んだと言う",-1]],"r":{"1":"h|五歳から父と海。南の風、チャバーは読める","0":"d|今はチェンマイ…海がない","-1":"d|…笑えない"}},{"k":"love","t":"HOSTは恋人いますか？","a":[["笑って商品の話に戻す",1],["正直に長々と答える",0],["マネージャーをからかってカメラに出す",-1]]},{"k":"mgr","t":"カメラの後ろの人がマネージャー？ かっこいい？","a":[["笑って商品をすすめる",1],["カメラをマネージャーに向ける",0],["真っ赤になって何も言えない",-1]]},{"k":"rival","t":"黄金の虎ジムの方が安いよ","a":[["うちのジムのいいところを伝える",1],["知らないと言う",0],["あちらのジムをけなす",-1]],"sale":1,"troll":1},{"k":"food","t":"HOSTは試合前に何を食べますか？","a":[["本当のメニューを話す",1],["秘密だと言う",0],["お菓子のメニューを延々と話す",-1]]},{"k":"foreign","t":"Hello! Do you ship to Japan?","a":[["送れますと英語で答える",1],["マネージャーに答えてもらう",0],["タイ語でまくしたてる",-1]],"sale":2},{"k":"dare","t":"カメラの前で猫のポーズして！","a":[["照れながら猫のポーズをする",1],["また今度と言う",0],["きっぱり断る",-1]]},{"k":"gift","t":"バラを送ります 🌹x10","a":[["送ってくれた人の名前を呼んでお礼を言う",1],["うなずくだけ",0],["見逃す",-1]],"sale":1},{"k":"night","t":"こんな夜中にまだ起きてる！","a":[["配信が終わったら寝ると、かわいく答える",1],["カメラに向かってあくびする",0],["毎日三時に寝ると言う",-1]]},{"k":"kid","t":"うちの子がHOSTみたいなムエタイ選手になりたいって","a":[["キッズクラスに誘う",1],["短く励ます",0],["痛いからやめた方がいいと言う",-1]],"sale":1},{"k":"quality","t":"ITEMの生地は薄い？ 暑くない？","a":[["生地を引っぱって見せ、素材を説明する",1],["知らないと言う",-1],["人によると言う",0]],"sale":1},{"k":"spam","t":"美白クリーム売ってます、メッセージください💋","a":[["笑って流す",1],["声に出して読む",0],["メッセージを送って値段を聞く",-1]],"troll":1},{"k":"complain","t":"先週注文したのに、まだ届かない！！","a":[["謝ってすぐに対応する",1],["もう少し待ってもらう",0],["もう送ったと言い返す",-1]],"troll":1},{"k":"order","t":"1つ買います。恋人の誕生日プレゼントです","a":[["お礼を言い、誕生日を祝う",1],["普通に注文を受ける",0],["恋人の名前を聞く",-1]],"sale":1},{"k":"order","t":"五着まとめ買い、学校の選手に配ります！","a":[["注文を受け、チームにおまけをつける",1],["受けるけれど、もたつく",0],["在庫が足りないと言う",-1]],"sale":5},{"k":"hype","t":"サンドバッグを蹴るところを見せて！","a":[["本気で蹴ってみせる",1],["軽く蹴る",0],["蹴って転ぶ",-1]]},{"k":"fan","t":"この前の試合、見て涙が出ました。応援してます！","a":[["心からお礼を言う",1],["普通にお礼を言う",0],["見逃す",-1]]},{"k":"poach","t":"ジムが閉まるって聞いたけど？？","a":[["ジムはなくならないと言いきる",1],["知らないと言う",-1],["黙る",0]],"troll":1},{"k":"color","t":"ITEMはほかの色もある？","a":[["ある色を伝え、予約をすすめる",1],["一色だけだと言う",0],["全色あると言う",-1]],"sale":1}]);
/* v1.91.218 (Man): something goes wrong mid-stream ({P} a camp pet) · a camp-mate walks into frame · regular viewers whose story carries on from live to live */
const LIVE_EV=[{"k":"ev_pet","ev":1,"t":"⚡ {P}が{I}をくわえてカメラの前を走り抜けた！","a":[["追いかけて捕まえるところを見せる",1],["気づかないふりをする",0],["大声で叱る",-1]],"need":"pet","sale":1},{"k":"ev_coach","ev":1,"t":"⚡ 上半身裸のクルー・デーンがカメラの後ろを通った","a":[["クルーに商品を見せてもらう",1],["手でカメラを隠す",0],["悲鳴を上げる",-1]],"sale":2},{"k":"ev_power","ev":1,"t":"⚡ 停電！ 残ったのはスマホのライトだけ","a":[["あごの下から照らして怪談をし、販売を続ける",1],["電気がつくのを待つ",0],["配信を終える",-1]],"sale":1},{"k":"ev_lag","ev":1,"t":"⚡ 通信が止まった…変な顔のまま画面が固まる","a":[["自分を笑い、スクショをすすめる",1],["黙って読み込み直す",0],["写真を消してと頼む",-1]]},{"k":"ev_bug","ev":1,"t":"⚡ ゴキブリが飛んできてカメラに止まった！","a":[["一撃で払う",1],["そっと追い払う",0],["画面の外へ逃げる",-1]]},{"k":"ev_rack","ev":1,"t":"⚡ ハンガーラックが倒れて下敷きに！","a":[["顔を出してポーズを決め、販売を続ける",1],["片づける時間をもらう",0],["文句を言っているうちに売るのを忘れる",-1]],"sale":2},{"k":"ev_auntie","ev":1,"t":"⚡ デーンおばさんが店から叫ぶ：カオソーイできたよー！","a":[["おばさんのカオソーイを食べに来てと誘う",1],["すぐ行くと叫び返す",0],["配信を放って食べに行く",-1]]},{"k":"ev_leak","ev":1,"t":"⚡ 大雨で屋根が雨漏り、頭にぽたぽた","a":[["たらいを置いて販売を続ける",1],["別の場所に移る",0],["屋根の文句を長々と言う",-1]],"sale":1}];
const LIVE_CAMEO={in:{"kati":["h|カティがお邪魔します！ {H}、売れてますか？","s|（画面に顔を出す）マネージャーに手伝ってって言われて…"],"mali":["h|マリがちょっとカメラをいただきますね～ {H}、よけてください～","h|みなさん～ {H}から買うと、マリの笑顔がつきます～"],"rin":["h|{H}、売り上げが目標より七パーセント低いです。手伝います","s|…通りかかっただけです。映るつもりはありませんでした"],"ploy":["h|{H}、夕方の練習まであと十分だよ。…あれ、配信中？","h|みんな、{H}の商品を買ってあげてね。お願い"],"fah":["h|{H}は売るのが下手ね、ファーが手本を見せるわ！","s|手伝いに来たんじゃないから！ 通りかかっただけ！"]},pair:{"mali>kati":"h|カティ先輩～ マネージャーのことを聞かれるたびに、顔が赤くなりますね～","kati>mali":"h|マリ！ 焼いてたカノムクロック、焦げてます！","fah>rin":"a|リン、少しは笑いなさいよ。みんな寝ちゃうでしょ！","rin>fah":"h|ファー、視聴者に怒鳴る回数は平均で一分に三回です","kati>ploy":"h|プロイ先輩！ 笑ってください、みんな喜びますよ！","ploy>fah":"h|ファー、見てくれてる人には優しく話しなさい","mali>rin":"h|リン先輩～ マリみたいに「買ってください～」って言ってみて～","fah>kati":"a|カティ、カメラの後ろばっかり見ないの。マネージャーは消えたりしないわよ！","rin>mali":"h|マリ、この配信で「～」を四十二回伸ばしました","ploy>kati":"h|カティ、配信が終わったら姉さんと走りに行こう"},a:[["一緒に売ろうと誘う",1],["カメラを明け渡す",0],["画面から追い出す",-1]],host:{"kati":{"g":"h|{G}が助けに来てくれました！ 売り上げ急増です！","b":"a|{G}、出ていってください！ これはわたしの配信です！"},"mali":{"g":"h|{G}～ マリの隣に来てください、視聴者が倍になりますよ～","b":"a|{G}、マリより目立っちゃだめです～"},"rin":{"g":"s|…{G}、手伝ってもいいです。入ってきてから視聴者が三割増えました","b":"a|{G}は計画に入っていません。出てください"},"ploy":{"g":"h|{G}、おいで。姉さんを手伝って","b":"d|{G}、先に練習してて。あとで行くから"},"fah":{"g":"s|{G}…しょうがないわね、手伝ってもいいわ。頼んだわけじゃないから！","b":"a|{G}、出てって！ これはファーの配信よ！"},"_":{"g":"h|{G}が助けに来てくれました！","b":"a|{G}、いったん出てください"}},meh:"u|（{G}にカメラを奪われる）…それ、うちの配信なんですけど"};
const LIVE_REG=[{"who":"金帽子のおじさん","st":[{"t":"まけてくれるかい？ おじさん、毎回来てるんだよ","a":[["おじさんを褒めてキーホルダーをつける",1],["五バーツまける",0],["まけません、絶対に",-1]],"r":{"1":"h|金帽子のおじさん、また来てくれました！ 今日も帽子がピカピカですね。キーホルダーをつけます","0":"d|五バーツですよ、おじさん…（「五バーツでもうれしい」と書きこむおじさん）","-1":"a|まけません、おじさん！（😢を十回送るおじさん）"},"sale":1},{"t":"前回はキーホルダーをもらった。今日はもう少し値切らせて…","a":[["定価で買ってくれたら歌うと持ちかける",1],["キーホルダーをもう一つつける",0],["けちだと言う",-1]],"r":{"1":"h|定価で買ってくれたら、一節歌います。どうですか！","0":"d|もう一つですね、おじさん…家がキーホルダーだらけでしょう","-1":"a|おじさんのけち！（アイコンを泣き顔に変えるおじさん）"}},{"t":"定価で買ったぞ！ 歌ってくれ！","a":[["本当におじさんに歌う",1],["普通にお礼を言う",0],["約束を忘れたふりをする",-1]],"r":{"1":"s|（ルークトゥンを一節、少し音を外して歌う）…おしまいです、おじさん！ 恥ずかしい！","0":"h|ありがとうございます、おじさん！","-1":"u|何の歌でしたっけ…（「メモしてあるからね」と書きこむおじさん）"},"sale":2},{"t":"友だちを五人連れてきたぞ！ まけなくていい！","a":[["お礼を言う。金帽子のおじさんは永遠です",1],["お友だちは誰か聞く",0],["いつものように値切ってほしいと頼む",-1]],"r":{"1":"h|金帽子のおじさんは永遠です！ みなさんもおじさんにお礼を！","0":"h|お友だちも、みんな金の帽子なんですか？","-1":"u|あれ、値切ってくださいよ、おじさん。調子が狂います…（戸惑うおじさん）"},"sale":5}]},{"who":"偽アカウント123","st":[{"t":"高いしゴミ商品だし www","a":[["毎回見に来てくれてありがとうと言う",1],["気にしない",0],["言い返す",-1]],"r":{"1":"h|偽アカウント123さん、毎回来てくれますね。皆勤賞、ありがとうございます！","0":"d|……","-1":"a|どこがゴミなんですか！ 先に着てみてください！"}},{"t":"…まあ、そこまでゴミでもないけど","a":[["一着試してみてとすすめる",1],["気が変わったのかと笑ってからかう",0],["謝罪を求める",-1]],"r":{"1":"h|一着試してみませんか？ 気に入らなければ返品できますよ","0":"h|あれ～ 心が動いちゃいました～？","-1":"a|先に謝ってください！"}},{"t":"買った…朝の走りで着てる。本当にいいわ","a":[["心からお礼を言う",1],["だから言ったのにと言う",0],["前にけなしていたことをからかう",-1]],"r":{"1":"s|本当にありがとうございます。…すごくうれしいです","0":"h|だから言ったでしょう～","-1":"a|前はゴミって言ってましたよね！"},"sale":1},{"t":"名前を「ファンクラブ123」に変えたよ","a":[["仲間に迎える",1],["前の名前の方がいいと言う",0],["信じない",-1]],"r":{"1":"h|ファンクラブ123さん、仲間入りおめでとうございます！","0":"h|偽アカウント123の方が、かっこよかったのに","-1":"d|本当ですか…信じられません"},"sale":1}]},{"who":"ジムの隣のおばさん","st":[{"t":"ねえみんな、おばさんのサンダル、片方見なかった？","a":[["カメラの前で一緒に探す",1],["見ていないと言う",0],["これは販売の配信だとおばさんに言う",-1]],"r":{"1":"h|（机の下を探す）…ありません、おばさん！ みなさんも画面の向こうで探してください！","0":"d|見てません、おばさん","-1":"d|おばさん、これは商品を売る配信です…（「じゃあサンダルは？」と書きこむおばさん）"}},{"t":"サンダル見つけた！ ジムの犬がトイレの前に置いてたよ","a":[["犬の代わりに謝る",1],["笑う",0],["ジムの犬じゃないと言う",-1]],"r":{"1":"s|代わりに謝ります、おばさん。新しいのを買いますね","0":"h|ハハハ、きっとおばさんの匂いが好きなんですよ","-1":"u|どこの犬でしょう…（もう片方をくわえたジムの犬がカメラの前を通る）"}},{"t":"おばさん、ゲーンハンレーを作ったよ。誰か取りにおいで","a":[["お礼を言い、視聴者をうらやましがらせる",1],["あとで取りに行くと言う",0],["減量中だと言う",-1]],"r":{"1":"h|ありがとうございます、おばさん！ みなさん、うらやましいでしょう？ お隣特製のゲーンハンレーです！","0":"h|あとで取りに行きます、おばさん","-1":"d|減量中なんです、おばさん…（「じゃあクルー・デーンにあげるよ」と書きこむおばさん）"}},{"t":"路地じゅうの孫の分、シャツを注文するよ！","a":[["お礼を言う。おばさんはヒーローです",1],["お孫さんは何人か聞く",0],["売り切れだと言う",-1]],"r":{"1":"h|おばさんはジムのヒーローです！","0":"h|お孫さんは何人ですか…（「数えきれない」と書きこむおばさん）","-1":"u|売り切れ…あれ、違います、まだあります！"},"sale":4}]},{"who":"プレーウちゃん","st":[{"t":"ムエタイ習い始めたの！ でもまだキックがサンドバッグに届かない","a":[["カメラの前で簡単な動きを教える",1],["そのうち届くと言う",0],["脚が短いと言う",-1]],"r":{"1":"h|見ててね、まずヒザを上げて、それからキック。こう！ やってみて！","0":"h|そのうち届くよ。がんばれ！","-1":"u|あ、脚が短い…じゃなくて、まだまだ伸びるってこと！"}},{"t":"キックがサンドバッグに届いたよーー！！","a":[["カメラの前で一緒に喜ぶ",1],["すごいねと言う",0],["小さいサンドバッグかと聞く",-1]],"r":{"1":"h|やったー！！ みなさん、プレーウちゃんに拍手を！","0":"h|すごいね！","-1":"d|小さいサンドバッグかな…（「😭」と書きこむプレーウ）"}},{"t":"学校の大会でも勝ったよ！！ お母さんがジムのシャツ買っていいって","a":[["ジムに遊びに来てと誘う",1],["短くお祝いする",0],["対戦相手は何歳か聞く",-1]],"r":{"1":"h|おめでとう！ 土曜日にジムへおいで。キッズクラスに案内するね！","0":"h|おめでとう！","-1":"d|相手は何歳だったの…ごめん、悪気はないの"},"sale":1},{"t":"大きくなったら、このジムの選手になるね！","a":[["約束を交わす",1],["待ってると言う",0],["練習はきつくて痛いよと言う",-1]],"r":{"1":"s|約束だよ（小指を立てる）…このジムはプレーウちゃんを待ってるね","0":"h|待ってるね","-1":"d|すごく痛いよ…でも、その価値はあるよ"},"sale":1}]}];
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
      const it=this.item(),st=merchOf(G).st[it.k]||0,M=merchOf(G),w=gameWeek(G),ch=[];if(!S.practice){if(M.hype&&w<=M.hype.until)ch.push(`🔥 勝利のあとで絶好調 視聴者 ×${M.hype.m}`);if(M.promo&&M.promo.live)ch.push("📣 広告を見た人が来た 視聴者 +30%");}
      el.innerHTML=`<div class="mbox px mfull lvpick"><div class="lvhero"><img class="lvhs" src="${this.src("h")}" alt=""><div class="lvhero-t"><span class="lvlive">● LIVE</span><b>${esc(G.F[S.host].name)}</b><small>${esc(LIVE_HOST[S.host]||"")}</small>${ch.map(x=>`<span class="lvchip">${x}</span>`).join("")}</div></div>
       <div class="lvsec"><b>配信する人</b><div class="mbpick">${F.map(x=>`<button class="mbf ${x.id===S.host?"on":""}" data-lv="host" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small></button>`).join("")}</div></div>
       <div class="lvsec"><b>衣装</b><div class="seg lvseg">${[["casual","👕 普段着"],["fight","🥊 試合着"]].map(([k,n])=>`<button data-lv="look" data-v="${k}" aria-pressed="${k===S.look}">${n}</button>`).join("")}</div></div>
       <div class="lvsec"><b>売るもの <button class="linkbtn" data-lv="stock">📦 在庫・発注</button></b>${merchGridHTML(G,S.item,k=>`data-lv="item" data-v="${k}"`)}
        <p class="lvitline">${merchImg(it.k)}<span><b>${it.name}</b> ฿${it.price}<small class="${st?"":"negt"}">${st?`在庫 ${st} 個`:"在庫切れ · 予約販売のみ"}</small></span></p></div>
       <p class="meta center">${S.practice?"今週はもう配信済み · 今回は練習モード。収入なし、在庫も減らない":"配信は週に1回 · コメントは1つずつ届く。間に合うように答えよう（1/2/3キーでもOK）"}${best?` · 戦績 ${best} 個`:""}</p>
       <div class="mfoot roadbtns"><button class="btn" data-mb="close">また今度</button><button class="btn primary big" data-lv="go">● 配信スタート！</button></div></div>`;return;}
    if(S.phase==="stock"){const sel=merchItem(S.msel||S.item).open(G)?(S.msel||S.item):"shirt";el.innerHTML=`<div class="mbox px mfull"><h2>📦 ジムの在庫 <small class="meta">所持金 ฿${Math.round(G.cash).toLocaleString()}</small></h2>${merchPageHTML(G,sel,k=>`data-lv="msel" data-v="${k}"`,`data-lv="mbuyq" data-v="${sel}"`)}<div class="mfoot roadbtns"><button class="btn primary" data-lv="pick">◂ 商品選びに戻る</button></div></div>`;return;}
    if(S.phase==="play"){const h=G.F[S.host];
      el.innerHTML=`<div class="mplay lv"><div class="lvphone"><img class="lvstand" id="lvst" src="${this.src("h")}" alt=""><img class="lvguest" id="lvg" alt=""><div class="lvsay" id="lvsay"></div>
        <div class="lvtop"><span class="lvlive">● LIVE</span><span>👁 <b id="lvv">0</b></span><span>🛒 <b id="lvs">0</b></span><span id="lvt">40</span></div>
        <div class="lvname">${esc(h.name)} · ${esc(this.item().name)}</div><div class="lvhearts" id="lvh"></div>
        <div class="lvfeed" id="lvfeed"></div></div>
        <div class="lvq" id="lvq"></div></div>`;this.showQ();return;}
    if(S.phase==="result"){const R=S.res;
      /* v1.91.222 (Man): results — host + closing line, number tiles, and a chart of viewers with sales per 5 seconds */
      const oL=this.split(R.out||"h|"),m=S.money||{},T=(ic,l,v,c="")=>`<div class="lvt ${c}"><small>${ic} ${l}</small><b class="num">${v}</b></div>`;
      el.innerHTML=`<div class="mbox px mfull lvres"><div class="lvres-h"><h2>配信終了</h2><div class="mgrade g${R.grade}">${R.grade}</div></div>
       <div class="lvend"><img src="${this.src(oL.m)}" alt=""><p>${esc(oL.t)}</p></div>
       <div class="lvtiles">${T("🛒","販売数",`${S.sold} 個`)}${S.practice?"":T("💰","売り上げ",`฿${(m.rev||0).toLocaleString()}`,"gold")}${S.practice?"":T("📈","利益 約",`฿${(m.profit||0).toLocaleString()}`,"gold")}${T("👀","最大視聴者数",S.peak)}${T("✅","いい返事",`${S.good}/${S.asked}`)}</div>
       ${this.chart()}${R.best?`<p class="center"><b class="goldt">🏆 新記録！</b></p>`:""}
       ${S.practice?`<p class="center meta">練習モード · 収入なし、在庫も減らない</p>`:`<div class="center">${R.rw}</div>`}
       <div class="mfoot roadbtns"><button class="btn" data-lv="again">もう一度配信（練習）</button><button class="btn primary" data-mb="close">ジムに戻る</button></div></div>`;}},
  chart(){const S=this.st,V=S.vh||[],D=S.dur||45000;if(V.length<2)return "";const W=320,H=120,P=24,mx=Math.max(10,...V.map(v=>v[1])),sbm=Math.max(1,...(S.sb||[0]).map(x=>x||0)),x=t=>P+(W-P-6)*t/D,y=v=>8+(H-38)*(1-v/mx);
    const line=V.map(([t,v],i)=>`${i?"L":"M"}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join(""),bins=Math.ceil(D/5000);
    const bars=Array.from({length:bins},(_,i)=>{const n=(S.sb||[])[i]||0;if(!n)return "";const h=22*n/sbm;return `<rect x="${(x(i*5000)+2).toFixed(1)}" y="${(H-6-h).toFixed(1)}" width="${(x(5000)-P-4).toFixed(1)}" height="${h.toFixed(1)}" class="lvcb"><title>${n}</title></rect><text x="${(x(i*5000+2500)).toFixed(1)}" y="${(H-8-h).toFixed(1)}" class="lvcn">${n}</text>`;}).join("");
    const mk=(S.mk||[]).map(([t,ic])=>`<text x="${x(t).toFixed(1)}" y="12" class="lvcm">${ic}</text><line x1="${x(t).toFixed(1)}" x2="${x(t).toFixed(1)}" y1="15" y2="${H-6}" class="lvcl"/>`).join("");
    return `<div class="lvchart"><div class="lvchart-h"><span><i class="k1"></i>視聴者</span><span><i class="k2"></i>5秒ごとの販売数</span></div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="配信中の視聴者数と販売数のグラフ">
      <text x="${P-4}" y="${y(mx)+4}" class="lvca" text-anchor="end">${mx}</text><text x="${P-4}" y="${H-28}" class="lvca" text-anchor="end">0</text>${mk}
      <path d="${line}L${x(V[V.length-1][0]).toFixed(1)},${y(0)}L${x(V[0][0]).toFixed(1)},${y(0)}Z" class="lvcf"/><path d="${line}" class="lvcv"/>${bars}
      <text x="${P}" y="${H}" class="lvca">0 秒</text><text x="${W-6}" y="${H}" class="lvca" text-anchor="end">${Math.round(D/1000)} 秒</text></svg></div>`;},
  item(){return LIVE_ITEMS.find(i=>i.k===this.st.item)||LIVE_ITEMS[0];},
  /* v1.91.217 (Man): the host on camera — half-body portrait whose face follows what she says */
  src(m){const S=this.st,id=S.host,look=S.look==="fight"?"fight":"casual";
    const mood=look==="casual"?{h:"normal",s:"flustered",u:"flustered",d:"pout",a:"pout"}[m]||"normal":{h:"happy",s:"happy",u:"surprised",d:"sad",a:"angry"}[m]||"happy";
    try{return castId(id)?stand(id,look,mood):faceSrc(id,"happy");}catch(e){return faceSrc(id,"happy");}},
  split(l){const i=String(l||"").indexOf("|");return i===1?{m:l[0],t:l.slice(2)}:{m:"h",t:String(l||"")};},
  fill(t){const S=this.st;return t.replace(/\{I\}/g,this.item().name).replace(/\{P\}/g,S.pet||"ジムの犬").replace(/\{H\}/g,G.F[S.host].name);},
  /* a camp-mate walks into frame: her half-body slides in from the right and she says her line */
  cameo(g){const S=this.st,el=document.getElementById("lvg"),pair=LIVE_CAMEO.pair[g+">"+S.host],l=this.split(pair||this.fresh(LIVE_CAMEO.in[g]));
    if(el){const look=S.look==="fight"?"fight":"casual",mood=look==="casual"?{h:"normal",s:"flustered",u:"flustered",d:"pout",a:"pout"}[l.m]:{h:"happy",s:"happy",u:"surprised",d:"sad",a:"angry"}[l.m];el.src=stand(g,look,mood||"normal");el.classList.add("in");}
    const b=document.getElementById("lvsay");if(b){b.innerHTML=`<b>${esc(G.F[g].name)}</b> ${esc(this.fill(l.t))}`;b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop");}},
  voice(){return LIVE_VOICE[this.st.host]||LIVE_VOICE._;},
  /* a line nobody has heard yet this live, if there is one */
  fresh(arr){const S=this.st;if(!arr||!arr.length)return null;const left=arr.filter(x=>!S.said.has(x)),l=(left.length?left:arr)[Math.floor(Math.random()*(left.length||arr.length))];S.said.add(l);return l;},
  pickLine(kind,mood){const v=this.voice(),l=this.fresh(v[kind])||this.fresh(LIVE_VOICE._[kind])||"h|";return mood?mood+"|"+this.split(l).t:l;},
  react(c,sc){if(c.r&&c.r[sc])return c.r[sc];
    if(c.ev&&sc===0)return "u|……（三秒間固まってから、配信を続ける）";
    if(c.k==="cameo"){const h=LIVE_CAMEO.host[this.st.host]||LIVE_CAMEO.host._,l=sc>0?h.g:sc<0?h.b:LIVE_CAMEO.meh;return l.replace(/\{G\}/g,G.F[c.guest].name);}const v=this.voice(),k=sc>0?"g":"b";
    if(sc===0)return this.pickLine("meh");
    return this.fresh(((v.r||{})[c.k]||{})[k])||this.fresh(((LIVE_VOICE._.r||{})[c.k]||{})[k])||this.pickLine(sc>0?"idle":"meh",sc>0?"h":"d");},
  /* orders past what is in stock become pre-orders (said once, in the feed) */
  sale(n){const S=this.st;S.sold+=n;S.sb=S.sb||[];const bi=Math.floor((performance.now()-S.t0)/5000);S.sb[bi]=(S.sb[bi]||0)+n;this.pushFeed(`🛒 +${n} 個`,"sale");if(!S.preSaid&&S.sold>S.stock0){S.preSaid=1;this.pushFeed("📝 在庫がなくなった！ ここからは予約で受付","bad");}},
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
    if(!S.duel&&!S.practice&&merchOf(G).angry>0){merchOf(G).angry--;const cp=LIVE_POOL.find(c=>c.k==="complain");if(cp)at(1,{c:cp,ord:[0,1,2].sort((x,y)=>R(1001+x)-R(1001+y)),who:"予約のお客さん"});}
    regs.forEach((ri,j)=>{const r=LIVE_REG[ri],st=r.st[Math.min(r.st.length-1,G.mini.lvReg[ri]||0)];at(2+j*5,{c:Object.assign({k:"reg",reg:ri},st),ord:[0,1,2].sort((x,y)=>R(990+j*3+x)-R(990+j*3+y)),who:r.who});});
    S.i=0;S.view=Math.round(25+(G.rep||5)*3)*(S.host==="fah"?1.4:1);
    if(!S.duel&&!S.practice){const M=merchOf(G),w=gameWeek(G);if(M.hype&&w<=M.hype.until){S.view=Math.round(S.view*M.hype.m);S.boost=(S.boost||[]).concat(`🔥 勝利のあとで絶好調 視聴者 ×${M.hype.m}`);}if(M.promo&&M.promo.live){M.promo.live=0;S.view=Math.round(S.view*1.3);S.boost=(S.boost||[]).concat("📣 広告を見た人が来た +30%");}}
    S.stock0=S.duel||S.practice?1e9:(merchOf(G).st[S.item]||0);S.peak=S.view;S.sold=0;S.good=0;S.asked=0;S.feed=[];S.cur=null;S.phase="play";S.t0=performance.now();S.dur=S.duel?30000:40000;S.next=S.t0+900;
    this.draw();this.say(this.pickLine("greet"));for(const b of S.boost||[])this.pushFeed(b,"sale");AU.lsfx&&AU.lsfx("live");if(!S.duel){try{AU.setHeat(0);AU.startMusic("live");}catch(e){}}const loop=()=>{if(!this.st||this.st.phase!=="play")return;this.tick();this.raf=requestAnimationFrame(loop);};this.raf=requestAnimationFrame(loop);},
  qTime(){return (this.st.host==="rin"?6000:4500);},
  showQ(){const S=this.st;const q=document.getElementById("lvq");if(!q)return;if(!S.cur){q.innerHTML=`<p class="meta center">次のコメントを待っています…</p>`;return;}
    const d=S.cur,c=d.c,txt=this.fill(c.t.replace("ITEM",this.item().name).replace("HOST",G.F[S.host].name));
    q.innerHTML=`<div class="lvc${c.ev?" ev":c.k==="cameo"?" cam":c.k==="reg"?" reg":""}"><b>${esc(c.ev?"⚡ ハプニング発生！":c.k==="cameo"?"🎬 誰かが画面に入ってきた！":d.who)}</b><span>${esc(txt)}</span><div class="lvbar"><i id="lvbar"></i></div></div>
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
    else if(sc<0){AU.lsfx&&AU.lsfx("bad");if(!(c.troll&&S.host==="ploy"))S.view=Math.max(5,Math.round(S.view*.85));this.pushFeed("💨 視聴者が少し離れた","bad");}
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
      if(left<=0){AU.lsfx&&AU.lsfx("late");S.asked++;S.view=Math.max(5,Math.round(S.view*.93));this.pushFeed("⌛ 時間切れ","bad");this.say(this.pickLine("meh","u"));S.cur=null;S.next=now+450;this.showQ();}}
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
  reward(grade){const S=this.st,it=this.item(),f=G.F[S.host],out=[];G.campUsed=S.act||"live";G.campNote=`${CAMP_ACTIONS.live.name} · 評価 ${grade}`;
    /* v1.91.220: sold pieces leave the stockroom; anything past it is a pre-order due in two weeks */
    const M=merchOf(G),have=M.st[it.k]||0,fromSt=Math.min(S.sold,have),pre=S.sold-fromSt,rev=S.sold*it.price,cogs=fromSt*MERCH_COST[it.k]+pre*merchUnit(it.k,50);
    M.st[it.k]=have-fromSt;merchNote(G,{[it.k]:S.sold});if(pre>0)M.pre.push({k:it.k,n:pre,due:gameWeek(G)+2});G.cash+=rev;M.wk.rev+=rev;
    S.money={rev,profit:Math.max(0,rev-cogs),pre};if(pre>0)out.push(`<span class="negt">📝 予約 ${pre} 個 · 2週間以内に発送</span>`);
    if(M.tut===0&&(pre>0||M.st[it.k]<=15)){M.tut=1;M.tutK=it.k;}
    const rp={S:.4,A:.25,B:.1,C:0}[grade];if(rp){G.rep=Math.round(((G.rep||0)+rp)*100)/100;out.push(`名声 +${rp}`);}
    const du={S:5,A:3,B:2,C:1}[grade];G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
    if(grade==="S"||grade==="A"){add(G,f.id,"bond",2);out.push(`${esc(f.name)}仲が深まった`);}
    f.morale=Math.min(100,(f.morale||0)+3);out.push("士気 +3");
    G.flags.liveN=(G.flags.liveN||0)+1;if(grade==="S")G.flags.liveS=(G.flags.liveS||0)+1;
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 新しいカード ×${got.length}`);}}
    return `<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;}};
MG_MODES.live={icon:"📱",title:"ジムのライブ販売",note:"コメントに間に合うように答えよう · 販売の利益と名声が手に入る",open:G=>G.week>=8||(G.season||1)>=2,custom:true};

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
const RUN_LINE={S:"クルー・デーンはストップウォッチを押し、二秒黙りこんだ。「…追い風だったんじゃねえか、これ」",A:"クルー・デーンがうなずく。「今日は脚がいい。サンドバッグを蹴ってこい」",B:"「走れてるが、中盤で落とすな」とクルー・デーンが笑う",C:"「脚を止めるな！ ゴールまで出しきれ！」コースの脇からクルー・デーンが叫ぶ"};
const RUN_MODES={solo:{n:"100m タイム計測",d:"自己ベストの影と競いながら、一人で走る",dist:100},
  duel:{n:"1対1の勝負",d:"100mの一騎打ち · ジムの仲間に挑むか、郡の5人に順番に挑戦",dist:100},
  m400:{n:"400m 4人",d:"トラック1周 · 最後までゲージを満タンに。ラスト120mまでは自分でペースを守る",dist:400}};
const RACE_TEAMS={me:{c:"#e2443c",n:"赤",hue:0},tiger:{c:"#e8b62c",n:"黄色",hue:46},teach:{c:"#3a8ee0",n:"青組",hue:214},obt:{c:"#3aa65a",n:"緑",hue:128}};
/* people of the district who turn up to run: the morning running club, the school, the sub-district office */
const RUN_LOCALS=[["loc_ton","トンさん 朝ラン会",13,15],["loc_praew","プレーウちゃん",11,10],["loc_wang","バイクタクシーのワンおじさん",9,13],["loc_fai","ファーイちゃん 学校の選手",14,11]];
/* v1.91.198 each colour keeps its anchor every year (they get quicker), the rest of the team changes year to year */
const SP_SQUADS={teach:[["sp_t1","ヌイ先生 体育教師"],["sp_t2","ソムチャイ先生"],["sp_t3","エーン先生"],["sp_t4","プラユーン校長"],["sp_t5","ビア先生 新任教師"],["sp_t6","ジュム先生 タイ語"],["sp_t7","オート先生 コンピューター"],["sp_t8","チュートおじさん 用務員"]],
  obt:[["sp_o1","助役のトンさん"],["sp_o2","ソムバット曹長"],["sp_o3","ファーンちゃん 役場職員"],["sp_o4","チャルーム村長"],["sp_o5","ソムサック町長"],["sp_o6","エムさん 救助隊"],["sp_o7","ブンミーおばさん 保健ボランティア"],["sp_o8","ジョイおじさん ごみ収集車"]]};
/* v1.91.198 (Man: more people to race) — the district ladder: five runners from the slow to the fast, each with a way of running and something to say.
   fast = flies off the line and fades after 60 m · steady = the same all the way · kick = starts slow and finishes like a train */
const RUN_LADDER=[
 {id:"loc_wang",n:"バイクタクシーのワンおじさん",sp:8,st:8,style:"fast",react:.1,hue:30,tag:"スタートは速いが終盤に失速",pre:"一日中バイクタクシーに乗ってるが、脚はまだ速いぞ。スタートに気をつけな",win:"ハハハ、スタートが一番大事！ 覚えておきな",lose:"疲れた…おじさんは乗り場で休んでくるよ"},
 {id:"loc_praew",n:"プレーウちゃん",sp:11,st:10,style:"steady",hue:280,tag:"安定した走り",pre:"手加減はなしですよ。プレーウ、ヌイ先生と一学期ずっと練習したんですから",win:"選手のお姉さんに勝った！ 明日クラスのみんなに自慢する！",lose:"来年はもっと背が伸びてます！ そしたら、また挑戦します"},
 {id:"loc_ton",n:"トンさん 朝ラン会",sp:13,st:15,style:"steady",hue:190,tag:"持久力があり、失速しない",pre:"うちの会は毎朝五時半にお堀を一周する。起きられない人はお断り",win:"呼吸のリズムがすべてさ。一緒に走ろうよ",lose:"わかった、わかった。選手の脚は本物だ、認めるよ"},
 {id:"loc_fai",n:"ファーイちゃん 学校の選手",sp:15,st:13,style:"kick",react:.24,hue:330,tag:"スタートは遅いが終盤に伸びる",pre:"ファーイは郡の100m代表です。終盤では誰にも負けたことがありません",win:"最後の直線はファーイのものです",lose:"…クルー・デーンの番号を教えてもらえますか？ ファーイもジムで練習したいです"},
 {id:"dare_suea",n:"黄金虎の黒虎",sp:16,st:13,style:"fast",react:.11,hue:46,tag:"序盤も終盤も速い",suea:true,pre:"私のところまで来るとは、なかなかやるね。でもここまで",win:"言っただろう。私には誰でも負けるんだ",lose:"…悪くない。また来るよ"}];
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
    if(S.md==="solo"){const g=((G.mini||{}).runGhost||{})[S.id];const L=[runLane(me,{me:true,c:"#e2443c"})];if(g)L.unshift(runLane(me,{name:"記録の影",ghost:g,c:"#9fd8ff"}));return L;}
    if(S.md==="duel"&&S.dsub==="town"){const i=Math.min(S.rung||0,RUN_LADDER.length-1),L=RUN_LADDER[i];return [runLane(ladderNpc(i),{c:"#ffd34a",style:L.style,react:(L.react??.17)+.12,eff:.92}),runLane(me,{me:true,c:"#e2443c"})];}
    if(S.md==="duel"){const o=G.F[S.opp]||runLocal(0);return [runLane(o,{c:"#ffd34a"}),runLane(me,{me:true,c:"#e2443c"})];}
    /* 400 m: camp mates first, then whoever from the morning club turns up */
    const O=F.slice().sort((a,b)=>runVmax(b)-runVmax(a)).slice(0,3);let i=0;while(O.length<3){const q=runLocal(i++),a=me.a||{};q.a.speed=Math.min(q.a.speed,(a.speed||10)+.5);q.a.stamina=Math.min(q.a.stamina,(a.stamina||10)+1);O.push(q);} /* the morning club sends runners near our level */
    return [...O.map((f,k)=>runLane(f,{c:["#ffd34a","#5ab0ff","#7be08a"][k]})),runLane(me,{me:true,c:"#e2443c"})];},
  dist(){const S=this.st;return S.race?S.race.dist:S.duel?100:RUN_MODES[S.md].dist;},
  /* stars for the pick screen: how this runner compares with ours over this distance */
  vsTag(f){const me=this.runner();if(!me||!f)return "";const d=this.dist(),a=runPar(me,d),b=runPar(f,d),r=b/a;
    return r<.985?`<em class="rk hard">格上</em>`:r<1.015?`<em class="rk even">互角</em>`:`<em class="rk easy">格下</em>`;},
  ladderHTML(){const S=this.st,got=(G.mini||{}).ladder||0;
    return `<b class="meta">郡の挑戦リスト · 勝利数 ${got}/${RUN_LADDER.length}</b><div class="rladder">${RUN_LADDER.map((L,i)=>{const open=i<=got,f=open?ladderNpc(i):null;
      return `<button class="rrung ${i===S.rung?"on":""} ${i<got?"beat":""}" data-rn="rung" data-v="${i}" ${open?"":"disabled"} style="--hc:hsl(${L.hue} 70% 55%)"><i>${i+1}</i><span><b>${open?esc(L.n):"???"}</b><small>${open?esc(L.tag):`先に ${esc(RUN_LADDER[i-1].n)} に勝つ`}</small></span>${open?this.vsTag(f):""}${i<got?`<em class="rk beat">勝利済み</em>`:""}</button>`;}).join("")}</div>
      ${RUN_LADDER[S.rung]?`<div class="rsay"><b>${esc(RUN_LADDER[S.rung].n)}:</b> "${esc(RUN_LADDER[S.rung].pre)}"</div>`:""}`;},
  /* relay: whole squads against each other, leg by leg */
  vsTeam(L,M){if(!M||!M.legs)return "";const sum=X=>X.legs.reduce((t,g)=>t+runPar(g.f,100),0),r=sum(L)/sum(M);
    return r<.985?`<em class="rk hard">格上</em>`:r<1.015?`<em class="rk even">互角</em>`:`<em class="rk easy">格下</em>`;},
  statBar(f){const v=runVmax(f),c=runCap(f),sv=Math.max(1,Math.min(5,Math.round((v-7.6)/.38))),sc=Math.max(1,Math.min(5,Math.round((c-11)/2.2)));
    const pip=(n)=>[0,1,2,3,4].map(i=>`<b class="${i<n?"on":""}"></b>`).join("");return `<span class="rstat"><i>速さ</i>${pip(sv)}</span><span class="rstat"><i>体力</i>${pip(sc)}</span>`;},
  draw(){const S=this.st,el=this.el();if(!S||!el)return;const F=bagFighters(G),me=this.runner();
    if(S.phase==="pick"){const B=(G.mini&&G.mini.best)||{},M=RUN_MODES[S.md],ext=S.duel||S.race;
      const card=(x,on,act)=>`<button class="mbf rcard ${on?"on":""}" data-rn="${act}" data-v="${x.id}"><img src="${faceSrc(x.id,"happy")}" alt=""><small>${esc(x.name)}</small>${this.statBar(x)}${act==="opp"?this.vsTag(x):""}</button>`;
      const lanes=me?this.field():[];
      el.innerHTML=`<div class="mbox px rnpick"><h2>🏃 ${ext?esc((S.duel||S.race).label||"かけっこ"):"シリチャイジムのトラック"}</h2>
       ${ext?"":`<div class="sgtabs">${Object.entries(RUN_MODES).map(([k,m])=>`<button class="${k===S.md?"on":""}" data-rn="md" data-v="${k}" >${m.n}</button>`).join("")}</div>
       <p class="meta">${M.d}${S.md==="solo"?` · 100m 記録 ${B.run?`<b class="goldt">${B.run.toFixed(2)} 秒</b>`:"未所持"}`:S.md==="m400"?` · 400m 記録 ${B.run400?`<b class="goldt">${B.run400.toFixed(2)} 秒</b>`:"未所持"}`:""}</p>`}
       ${ext&&(S.duel||S.race).note?`<p class="meta center">${esc((S.duel||S.race).note)}</p>`:""}
       ${S.race&&S.race.fixedMe?"":`<b class="meta">走る人</b><div class="mbpick">${F.map(x=>card(x,x.id===S.id,"me")).join("")}</div>`}
       ${!ext&&S.md==="duel"?`<div class="sgtabs sub"><button class="${S.dsub!=="town"?"on":""}" data-rn="dsub" data-v="camp" ${F.length<2?"disabled":""}>ジムの仲間</button><button class="${S.dsub==="town"?"on":""}" data-rn="dsub" data-v="town">郡の人</button></div>`:""}
       ${!ext&&S.md==="duel"&&S.dsub!=="town"?`<b class="meta">挑戦する相手</b><div class="mbpick">${F.filter(x=>x.id!==S.id).map(x=>card(x,x.id===S.opp,"opp")).join("")}</div>`:""}
       ${!ext&&S.md==="duel"&&S.dsub==="town"?this.ladderHTML():""}
       ${me&&(ext||S.md!=="duel")&&!(S.md==="duel"&&S.dsub==="town")?`<div class="rfield">${lanes.filter(l=>!l.me).map(l=>`<span style="--tc:${l.c}"><b>${esc(l.ghost?"記録の影":l.legs?l.teamName:l.name)}</b>${l.ghost?`<small>${l.ghost.t.toFixed(2)} 秒</small>`:l.legs?this.vsTeam(l,lanes.find(q=>q.me)):this.vsTag(l.f)}</span>`).join("")||`<span><b>一人で走る</b><small>記録の影はまだない</small></span>`}</div>`:""}
       <p class="meta center">${ext?"":S.practice?"今週はもう遊びました · 今回は練習モードなので、ごほうびはありません":"報酬は週に1回：スピード/スタミナ · 士気 · 星のかけら"}</p>
       <div class="mfoot roadbtns">${ext&&!(S.race&&S.race.canBack)?"":`<button class="btn" data-mb="close">また今度</button>`}<button class="btn primary" data-rn="go" ${me?"":"disabled"}>スタートラインへ ▸</button></div></div>`;return;}
    if(S.phase==="set"||S.phase==="race"){const L=this.meLane(),cur=L?this.legF(L):me;
      el.innerHTML=`<div class="mplay rn"><div class="mhud"><b>${esc((cur||me||{}).name||"")}</b><span id="rnmsg">${S.phase==="set"&&!S.armed?"押してスタートラインへ":""}</span><span><b id="rnt">0.00</b> 秒</span><button class="xbtn" data-mb="close" aria-label="閉じる">✕</button></div>
       <canvas id="rncv" width="360" height="${S.lanes.length>2?300:236}"></canvas>
       <div class="rncom" id="rncom"><img src="a/npc_caster.webp" alt=""><span id="rncomt">${S.com||"実況席も準備完了です！"}</span></div>
       <div class="mbtns ${S.relay&&!(S.phase==="set"&&!S.armed)?"two":"one"}">${S.phase==="set"&&!S.armed?`${S.lockT&&S.fs&&performance.now()<S.lockT?`<button class="mbtn ready foul" id="rnready" disabled><img src="${faceSrc((cur||me).id,"flustered")}" alt=""><b>フライング！</b><small>${S.fs>=2?"今回は失格":"やり直し · 青信号になってから押そう"}</small></button>`:`<button class="mbtn ready" id="rnready"><img src="${faceSrc((cur||me).id,"happy")}" alt=""><b>位置につく</b><small>準備ができたらタップ</small></button>`}`:S.relay?`<button class="mbtn L run" id="rnL"><b>走れ！</b><small>ゲージを満タンに · Space</small><i class="rng"><em id="rnG"></em></i></button><button class="mbtn pass" id="rnP"><b>バトン！</b><small>輪が重なったら · Enter</small></button>`:`<button class="mbtn L run" id="rnL"><b>走れ！</b><small>ゲージを満タンに · Space</small><i class="rng"><em id="rnG"></em></i></button>`}</div></div>`;
      const rb=document.getElementById("rnready");if(rb)rb.addEventListener("pointerdown",e=>{e.preventDefault();this.arm();});
      const bl=document.getElementById("rnL");if(bl)bl.addEventListener("pointerdown",e=>{e.preventDefault();this.tap("L");});
      const bp=document.getElementById("rnP");if(bp)bp.addEventListener("pointerdown",e=>{e.preventDefault();this.pass();});
      const cv=document.getElementById("rncv");if(cv&&S.relay)cv.addEventListener("pointerdown",e=>{e.preventDefault();this.pass();});
      this.paint();return;}
    if(S.phase==="result"){const R=S.res,ext=S.duel||S.race;
      el.innerHTML=`<div class="mbox px rnres"><h2>${R.dq?"フライング！":R.place===1?(S.lanes.length>1?"1着でゴール！":"ゴール！"):`着順 ${R.place}`}</h2>${R.grade?`<div class="mgrade g${R.grade}">${R.grade}</div>`:""}
       <div class="rtable">${R.order.map((l,i)=>`<div class="${l.me?"me":""}" style="--tc:${l.c}"><b>${i+1}</b><span>${esc(l.team?RACE_TEAMS[l.team].n+" · ":"")}${esc(l.ghost?"記録の影":l.legs?(l.teamName||l.name):l.name)}</span><em>${l.me&&R.dq?"フライング":l.t.toFixed(2)+" 秒"}</em></div>`).join("")}</div>
       ${R.best?`<p class="center"><b class="newrec">新記録！</b>${R.prev?` 前回 ${R.prev.toFixed(2)} 秒`:""}</p>`:""}
       ${R.say?`<div class="rsay"><b>${esc(R.say.n)}:</b> "${esc(R.say.t)}"</div>`:""}
       ${R.ladUp?`<p class="center"><b class="newrec">${(G.mini.ladder||0)>=RUN_LADDER.length?"郡の挑戦リスト、5人全員に勝利！":`次の相手が解放： ${esc(RUN_LADDER[G.mini.ladder].n)}`}</b> · ✦ +2</p>`:""}
       ${R.why&&R.why.length?`<div class="rwhy"><b>${R.place>1?"負けた理由":"もっと速く走れる"}</b>${R.why.map(x=>`<p>${esc(x[1])}<small>${esc(x[2])}</small></p>`).join("")}</div>`:R.p4&&!R.dq&&R.empty!=null?`<p class="center">スタミナ切れ <b class="redt">${Math.round(R.empty)} m</b></p>`:""}
       <p class="center meta">スタート ${R.react.toFixed(2)} 秒${R.passes?` · バトン ${R.passes}`:""}${R.fs?` · フライング ${R.fs}回`:""}${R.par?` · 目標タイム：${esc(me?me.name:"")} ${R.par.toFixed(2)} 秒`:""}</p>
       ${ext?(R.rw?`<p class="center">${R.rw}</p>`:""):S.practice?`<p class="center meta">練習モード · ごほうびなし</p>`:`<p class="center">${R.rw}</p>`}
       <div class="mfoot roadbtns">${ext?`<button class="btn primary" data-rn="next">次へ ▸</button>`:`<button class="btn" data-rn="again">もう一度走る（練習）</button><button class="btn primary" data-mb="close">ジムに戻る</button>`}</div></div>`;}},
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
  arm(){const S=this.st;if(!S||S.phase!=="set"||S.armed)return;S.armed=true;S.lights=0;S.green=0;S.com="選手が位置につきました！";AU.sfx&&AU.sfx("ui");this.draw();
    const m=document.getElementById("rnmsg");if(m)m.textContent="位置について…";
    const on=i=>{if(!this.st||this.st.phase!=="set"||!S.armed)return;S.lights=i;S.lightT=performance.now();if(i===1)this.say("位置について…用意…");AU.tone&&AU.init&&AU.init()&&AU.tone(AU.ctx.currentTime+.01,{f:440,type:"square",dur:.12,peak:.14});
      if(i<3)this.to=setTimeout(()=>on(i+1),520);
      else this.to=setTimeout(()=>{if(!this.st||this.st.phase!=="set"||!S.armed)return;S.phase="race";S.gun=performance.now();S.green=S.gun;S.started=true;RMK.punch(this,1.3,"#7dff8f");
        const m3=document.getElementById("rnmsg");if(m3)m3.textContent="スタート！";this.musStart();AU.init&&AU.init()&&AU.tone(AU.ctx.currentTime+.01,{f:880,type:"square",dur:.35,peak:.18});AU.sfx&&AU.sfx("bell");try{navigator.vibrate&&navigator.vibrate(40)}catch(_){} },380+Math.random()*700);};
    this.to=setTimeout(()=>on(1),340);},
  tap(k){const S=this.st;if(!S)return;const b=document.getElementById("rnL");if(b){b.classList.remove("hit");void b.offsetWidth;b.classList.add("hit");}
    /* v1.91.261 (Man: a foul threw you straight out, confusing) — a tap right after arming is ignored, a foul pauses with a clear message
       and re-arms by itself after a second, and only the second foul of the race ends it (after the message has been read) */
    if(S.phase==="set"){const nowT=performance.now();if(S.lockT&&nowT<S.lockT)return;if(!S.armed){this.arm();S.lockT=nowT+450;return;}
      S.fs++;clearTimeout(this.to);AU.sfx&&AU.sfx("ui");try{navigator.vibrate&&navigator.vibrate([60,60,60])}catch(_){}
      S.armed=false;S.lights=0;S.lockT=nowT+1400;
      if(S.fs>=2){S.com="2回目のフライング · 今回は失格";this.draw();const m2=document.getElementById("rnmsg");if(m2)m2.textContent="2回目のフライング · 失格";setTimeout(()=>{if(this.st===S&&S.phase==="set")this.finish(true);},1400);return;}
      S.com="フライングです！ 青信号の前に出ました · 青になってから押そう";this.draw();const mm=document.getElementById("rnmsg");if(mm)mm.textContent="フライング！ やり直し · もう一度やると失格";
      setTimeout(()=>{if(this.st===S&&S.phase==="set"&&!S.armed&&S.fs<2){this.arm();}},1400);return;}
    const L=this.meLane();if(S.phase!=="race"||!L||L.done)return;const now=performance.now();
    if(!S.react){S.react=(now-S.gun)/1000;S.rate=RUN_FULL*.7;} /* the first tap is the push off the blocks */
    const dt=S.lastT?(now-S.lastT)/1000:.25;S.lastT=now;S.rate=Math.min(12,S.rate*.6+(1/Math.max(.07,dt))*.4);
    if(S.lastTap&&now-S.lastTap>550)S.chain=0;S.lastTap=now;S.chain=(S.chain||0)+1;S.maxChain=Math.max(S.maxChain||0,S.chain);S.chainT=now;
    const pz0=this.pace(S,L);if(pz0&&pz0!=="kick"){const ph=this.beatPh(now),off=Math.min(ph,1-ph)*60/152;S.hit={t:now,good:off<.09};}if(S.chain%25===0&&(!pz0||pz0==="kick")){S.mile={n:S.chain,t:now};S.shk=now;try{navigator.vibrate&&navigator.vibrate(25)}catch(_){}AU.init&&AU.init()&&AU.tone(AU.ctx.currentTime+.01,{f:1320,type:"square",dur:.12,peak:.1});}
    S.dust=(S.dust||[]).concat([{t:now}]).slice(-6);},
  /* relay: tap the track when the incoming runner is in the box — late in the box is a flying start, early drops the baton */
  pass(){const S=this.st;if(!S||S.phase!=="race"||!S.relay)return;const L=this.meLane();if(!L||L.done||L.leg>=L.legs.length-1||L.wait>0)return;
    const z=L.legX;if(z<78){this.passMsg("まだバトンゾーンじゃない！",false);return;}
    const q=z>=92?"perfect":z>=86?"good":"early";this.handover(L,q);},
  passMsg(t,good){const S=this.st;S.passMsg={t,good,at:performance.now()};this.say(t);},
  handover(L,q){const S=this.st,nx=L.legs[L.leg+1],carry=L.legX-100;L.leg++;L.legX=Math.max(0,carry);L.vmax=nx.vmax;L.cap=nx.cap;L.sta=1;
    L.v=L.v*({perfect:.92,good:.72,early:.4,late:.15,ai:.8}[q]);if(q==="early")L.wait=.45;if(q==="late")L.wait=.5;
    if(L.me){S.passes.push(q);this.passMsg({perfect:"完璧なバトンパス！",good:"バトンパス成功！",early:"早すぎ！ 落とすところだった",late:"バトンを忘れた！ 走り出し直し"}[q],q==="perfect"||q==="good");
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
    if(S.react&&!F.go)once("go",()=>S.react<.2?`スタートしました！ ${me} 弾丸のような飛び出し！`:S.react>.4?`スタートしました！ ${me} 一拍遅れました！`:`スタートしました！ 全員が一斉に飛び出した！`);
    if(!S.react&&el>.6&&!F.slow)once("slow",()=>`青信号です！ ${me} まだ動かない！`);
    const mk=lead?lead.x:L.x,q=D/4;
    if(!others.length){if(L.x>=D/2)once("q2",()=>L.ghost?"半分を過ぎた、記録の影にぴったりついていく！":`半分を過ぎて ${me} まだ落ちません！`);}
    else{if(mk>=q)once("q1",()=>Math.abs(gap)<1.5?`${D/4} m！ 肩と肩が並んでいます、みなさん！`:`${D/4} m ${nm(lead)} がリード！`);
      if(mk>=D/2)once("q2",()=>Math.abs(gap)<1.5?`半分を過ぎました！ まだ勝負は読めません！`:gap>8?`半分で ${me} が大きく引き離す！`:gap>0?`半分で ${me} がリード！`:`半分で ${nm(lead)} リード、 ${me} が追い上げる！`);
      if(mk>=D*.75)once("q3",()=>Math.abs(gap)<2?`最後の直線！ 横一線です！`:gap<0?`最後の直線 ${me} 追い上げが必要です！`:`最後の直線 ${me} がまだリード！`);
      if(mk>=D-10&&Math.abs(gap)<1.2)once("photo",()=>`大接戦！ 写真判定かもしれません！`);}
    if(D>=400&&!S.relay&&!L.done){if((S.hotT||0)>1.2&&L.x<D-150&&(F.hotN||0)<2&&(!F.hotAt||now-F.hotAt>6000)){F.hotN=(F.hotN||0)+1;F.hotAt=now;this.say(`${me} 飛ばしすぎです、最後のカーブの前にバテないように！`);}
      if(L.x>=D-120)once("kick",()=>`ラスト120m！ 全力を出しきれ ${me}!`);}
    if(D>=400&&L.sta<.15&&!L.done)once("empty",()=>`${me} スタミナ切れです！ 脚が重い！`);
    if(S.relay&&L.legX>=78&&L.leg<L.legs.length-1&&!F["z"+L.leg]){F["z"+L.leg]=1;this.say(`バトンゾーンに入った！ タップして次の走者へ：${L.legs[L.leg+1].f.name}!`);}
    if(S.lastT&&now-S.lastT>700&&!L.done&&(!S.fadeT||now-S.fadeT>2500)&&el>1){S.fadeT=now;this.say(`${me} 失速しています！ あと少し、がんばれ！`);}},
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
       const bt=b.querySelector("b"),sm=b.querySelector("small");if(bt)bt.textContent=pz==="ok"?"リズムを保って":pz==="hot"?"落として！":pz==="kick"?"加速！！":"走れ！";
       if(sm)sm.textContent=pz?"輪が走者まで縮んだら押す · Space":"ゲージを満タンに · Space";if(!pz||pz==="kick")b.style.removeProperty("--bp");}}}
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
    if(D>=400&&!S.relay){const kx=px(D-120);if(kx>-30&&kx<W+10){x.fillStyle="#ffd34a";x.fillRect(kx-1,top,3,H-top);x.font='900 13px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.textAlign="left";x.lineWidth=4;x.strokeStyle="#140a1e";x.strokeText("加速！ 120m",kx+5,top+26);x.fillStyle="#ffd34a";x.fillText("加速！ 120m",kx+5,top+26);}}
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
      const h=S.hit,ha=h?(now-h.t)/450:2;if(ha<1){x.font='900 16px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.textAlign="center";x.lineWidth=4;x.strokeStyle="#140a1e";const tx=h.good?"いいぞ！":"…";
        x.globalAlpha=1-ha;x.strokeText(tx,cx,cy-r0-8-ha*14);x.fillStyle=h.good?"#7dff8f":"#ffffff";x.fillText(tx,cx,cy-r0-8-ha*14);x.globalAlpha=1;}
      x.restore();}}
    {const bp=document.getElementById("rnP"),zone=S.relay&&me&&!me.done&&me.leg<me.legs.length-1&&me.legX>=72&&me.wait<=0;
     if(bp){bp.classList.toggle("live",!!zone);bp.classList.toggle("now",!!zone&&me.legX>=92);}
     if(zone){const fy=ly(n-1),cx=px((me.leg+1)*100),cy=fy-sh*.45,r0=22,k=Math.max(0,(95-me.legX)/23),r=r0+k*70,ok=me.legX>=92,mid=me.legX>=86;
      const zx=px(me.leg*100+78),zx2=px(me.leg*100+100);x.save();x.fillStyle="rgba(255,211,74,.22)";x.fillRect(zx,top,zx2-zx,H-top);
      x.lineWidth=4;x.strokeStyle="#140a1e";x.beginPath();x.arc(cx,cy,r0,0,7);x.stroke();x.lineWidth=3;x.strokeStyle="#ffffff";x.beginPath();x.arc(cx,cy,r0,0,7);x.stroke();
      x.lineWidth=6;x.strokeStyle=ok?"#5dff7a":mid?"#ffd34a":"#ff8a3a";x.globalAlpha=.9;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();x.globalAlpha=1;
      x.font='900 18px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.textAlign="center";x.lineWidth=5;x.strokeStyle="#140a1e";const tx=ok?"タップ！":"バトンを…";
      x.strokeText(tx,cx,cy-r0-12);x.fillStyle=ok?"#5dff7a":"#ffd34a";x.fillText(tx,cx,cy-r0-12);x.restore();}}
    if(S.passMsg&&now-S.passMsg.at<900){const e=(now-S.passMsg.at)/900;x.save();x.globalAlpha=1-e;x.textAlign="center";x.font='900 24px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=6;x.strokeStyle="#140a1e";x.strokeText(S.passMsg.t,W/2,sky-10-e*14);x.fillStyle=S.passMsg.good?"#7dff8f":"#ff8a6a";x.fillText(S.passMsg.t,W/2,sky-10-e*14);x.restore();}
    /* start lights */
    if(S.phase==="set"&&S.armed||S.phase==="race"&&now-S.gun<900){const g=S.phase==="race",cx=W/2,cy=H*.24;x.save();x.fillStyle="#141018";x.fillRect(cx-74,cy-24,148,48);x.strokeStyle="#000";x.lineWidth=3;x.strokeRect(cx-74,cy-24,148,48);
      for(let i=0;i<3;i++){const lit=g||S.lights>i,col=g?"#3dff6a":"#ff2a2a";const lx=cx-46+i*46;x.fillStyle=lit?col:"#3a2a30";x.beginPath();x.arc(lx,cy,16,0,7);x.fill();if(lit){x.globalAlpha=.35;x.beginPath();x.arc(lx,cy,24,0,7);x.fill();x.globalAlpha=1;}}
      if(!g&&S.lights>0){const e=(now-S.lightT)/300,sc=1+.6*Math.max(0,1-e);x.font=`900 ${Math.round(54*sc)}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;x.textAlign="center";x.textBaseline="middle";x.lineWidth=8;x.strokeStyle="#000";x.strokeText(String(4-S.lights),cx,cy+66);x.fillStyle="#fff";x.fillText(String(4-S.lights),cx,cy+66);}
      if(g){const e=(now-S.gun)/900,sc=1.8-.8*Math.min(1,e*3);x.globalAlpha=Math.max(0,1-Math.max(0,e-.6)/.4);x.font=`900 ${Math.round(64*sc)}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;x.textAlign="center";x.textBaseline="middle";x.lineWidth=10;x.strokeStyle="#0a3a14";x.strokeText("スタート！",cx,cy+70);x.fillStyle="#7dff8f";x.fillText("スタート！",cx,cy+70);
        for(let i=0;i<14;i++){const a=i/14*6.283,r=40+e*160;x.fillStyle="#ffe066";x.fillRect(cx+Math.cos(a)*r-3,cy+70+Math.sin(a)*r*.6-3,6,6);}}
      x.restore();}
    /* tap chain counter */
    const pz=this.pace(S,me);
    if(pz&&pz!=="kick"){const col=pz==="ok"?"#7dff8f":pz==="hot"?"#ff9a2a":"#ffffff",big=pz==="ok"?(S.bandT||0).toFixed(1)+" 秒":pz==="hot"?"落として！":"もう少し加速",sub=pz==="ok"?"リズムを守れ！":pz==="hot"?"スタミナが切れそう":"まだ緑のゾーンじゃない";
      x.save();x.translate(W-12,72);x.rotate(-.06);x.textAlign="right";x.textBaseline="alphabetic";x.font='italic 900 34px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=7;x.strokeStyle="#140a1e";x.strokeText(big,0,0);x.fillStyle=col;x.fillText(big,0,0);
      x.font='900 14px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=4;x.strokeText(sub,0,18);x.fillStyle="#fff";x.fillText(sub,0,18);x.restore();}
    else if(S.phase==="race"&&S.chain>=3){const age=now-S.chainT,alive=age<550||(me&&me.done),fade=alive?1:Math.max(0,1-(age-550)/500);
      if(fade>0){const k=S.chain,bump=RM?1:1+.35*Math.max(0,1-age/120),col=k>=75?"#ff4a4a":k>=50?"#ff9a2a":k>=25?"#ffd34a":"#ffffff",jx=!RM&&k>=50&&alive?(Math.random()-.5)*2:0;
        x.save();x.globalAlpha=fade;x.translate(W-12+jx,72);x.rotate(-.08);x.scale(bump,bump);x.textAlign="right";x.textBaseline="alphabetic";
        x.font='italic 900 40px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=7;x.strokeStyle="#140a1e";x.strokeText(String(k),0,0);x.fillStyle=col;x.fillText(String(k),0,0);
        x.font='900 14px "Chakra Petch","IBM Plex Sans Thai",sans-serif';x.lineWidth=4;x.strokeText("連続！",0,18);x.fillStyle="#fff";x.fillText("連続！",0,18);x.restore();}}
    if(S.mile&&now-S.mile.t<900){const e=(now-S.mile.t)/900,cx=W/2,cy=sky*.62;x.save();x.globalAlpha=1-e;x.textAlign="center";x.textBaseline="middle";
      x.font=`900 ${Math.round(30*(1+.4*Math.max(0,1-e*4)))}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;x.lineWidth=7;x.strokeStyle="#3a1400";const tx=S.mile.n>=75?"燃えてる！":S.mile.n>=50?"脚が止まらない！":"エンジン全開！";x.strokeText(tx,cx,cy-e*16);x.fillStyle="#ffd34a";x.fillText(tx,cx,cy-e*16);
      if(!RM)for(let i=0;i<12;i++){const a=i/12*6.283,r=20+e*120;x.fillStyle=i%2?"#ffd34a":"#ff7a3a";x.fillRect(cx+Math.cos(a)*r-3,cy+Math.sin(a)*r*.55-3,6,6);}x.restore();}
    if(S.phase==="race"&&me&&!me.done&&lead>=D-25&&!RM){const p=.5+.5*Math.sin(now/((S.mBeat||.39)*1000)*Math.PI*2);const g2=x.createLinearGradient(0,0,26,0);g2.addColorStop(0,`rgba(255,60,60,${.25+.2*p})`);g2.addColorStop(1,"rgba(255,60,60,0)");x.fillStyle=g2;x.fillRect(0,0,26,H);x.save();x.translate(W,0);x.scale(-1,1);x.fillStyle=g2;x.fillRect(0,0,26,H);x.restore();}
    x.restore();RMK.over(S,x,W,H,now,0);x.save();
    /* top strip: everyone's position on a mini track, then our tank (400 m and relay) with the cruise band */
    x.fillStyle="rgba(10,6,20,.72)";x.fillRect(0,0,W,me&&(D>=400||S.relay)?36:20);x.fillStyle="#3a3158";x.fillRect(8,8,W-16,4);
    if(S.relay)for(let k=1;k<4;k++){x.fillStyle="#ffd34a";x.fillRect(8+(W-16)*k/4-1,6,2,8);}
    for(const L of S.lanes){const X=8+(W-16)*Math.min(1,L.x/D);x.fillStyle=L.c;x.globalAlpha=L.ghost?.55:1;x.fillRect(X-3,L.me?4:6,6,L.me?12:8);x.globalAlpha=1;if(L.me){x.strokeStyle="#fff";x.lineWidth=1;x.strokeRect(X-3.5,3.5,7,13);}}
    if(me&&(D>=400||S.relay)){const bw=120,bx=8,by=22,q=me.v/Math.max(1,me.vmax);x.fillStyle="#fff";x.font="bold 9px sans-serif";x.textAlign="left";x.fillText("スタミナ",bx,by+8);
      x.fillStyle="#241c38";x.fillRect(bx+22,by,bw,9);x.fillStyle=me.sta>.45?"#5be06a":me.sta>.18?"#ffd34a":"#ff5a4a";x.fillRect(bx+22,by,bw*me.sta,9);x.strokeStyle="#000";x.strokeRect(bx+22.5,by+.5,bw,9);
      if(D>=400){const ex=bx+bw+32;x.fillStyle="#fff";x.fillText("足取り",ex,by+8);const mx=ex+30,mw=W-mx-10;x.fillStyle="#241c38";x.fillRect(mx,by,mw,9);{const cq=me.x<D-120?runCruise(me,D):1,b0=Math.max(.72,cq-.05);x.fillStyle="rgba(91,224,106,.6)";x.fillRect(mx+mw*b0,by,mw*(cq-b0),9);}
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
    const passTxt=S.passes&&S.passes.length?S.passes.map(q=>({perfect:"完璧",good:"グッド",early:"早い",late:"遅い"}[q])).join(" · "):"";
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
    if(slow>.12)L.push([slow,`タップが遅い。ゲージは平均 ${pct}%`,"ゴールまでゲージ満タンをキープ。それ以上の連打は不要"]);
    if(late>.08)L.push([late,`スタートが遅い：${S.react.toFixed(2)} 秒`,"青信号になったらすぐタップ"]);
    const st=win?gap-slow-late:0,far=D>=400;
    if(win&&(st>.05||!L.length))L.push([Math.max(st,.01),far?`${f.name}のスタミナでは届かない相手：${win.name}`:`${f.name}の足では届かない相手：${win.name}`,(f.fatigue||0)>=50?`${f.name}が疲れている。休んでから挑戦しよう`:far?`練習メニュー「${PRESETS.cond.name}」でスタミナを上げる`:`練習メニュー「${PRESETS.cond.name}」でスピードを上げる`]);
    return L.sort((a,b)=>b[0]-a[0]).slice(0,2);},
  reward(grade,win){const S=this.st,f=this.runner(),out=[];G.campUsed=S.act||"run";G.campNote=`${CAMP_ACTIONS.run.name} · 評価 ${grade}`;
    const g={S:.16,A:.12,B:.08,C:.04}[grade],cap=Math.min(stCap(f),(f.potential||14)+1.5),key=S.md==="m400"?["stamina","speed"]:["speed","stamina"];
    const up=k=>{const b=f.a[k];f.a[k]=Math.min(cap,Math.round((f.a[k]+g)*100)/100);return f.a[k]>b;};
    if(up(key[0])|up(key[1]))out.push(`スピード/スタミナ +${g}`);else out.push("スピード/スタミナはもう上限");
    const mo=win?6:3;f.morale=Math.min(100,(f.morale||0)+mo);out.push(`士気 +${mo}`);f.fatigue=Math.min(100,(f.fatigue||0)+(S.md==="m400"?7:5));out.push(`疲労 +${S.md==="m400"?7:5}`);
    const o=S.md==="duel"&&S.dsub!=="town"&&G.F[S.opp];if(o){o.fatigue=Math.min(100,(o.fatigue||0)+3);const R=S.res;if(Math.abs(R.t-R.ot)<.3){add(G,o.id,"bond",1);add(G,f.id,"bond",1);out.push("接戦すぎて、二人とも笑いだした");}
      if(win&&runPar(o,100)<runPar(f,100)){G.dust=(G.dust||0)+2;out.push("格上に勝った！ ✦ +2");}}
    const du={S:5,A:3,B:2,C:1}[grade];G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);out.push(esc(RUN_LINE[grade]));
    G.flags.runN=(G.flags.runN||0)+1;if(grade==="S")G.flags.runS=(G.flags.runS||0)+1;
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 新しいカード ×${got.length}`);}}
    return `<span class="rwl">${out.map(x=>`<span class="rwi">${x}</span>`).join("")}</span>`;}};
MG_MODES.run={icon:"🏃",title:"ジムのトラック",note:"100m計測 · 1対1の勝負 · 400m 4人 · スピード/スタミナと星のかけらが手に入る",open:G=>(G.week>=6||(G.season||1)>=2)&&bagFighters(G).length>=1,custom:true};
MG_ACT.run="run";
/* v1.90: district sports day — once a year from week 24: 100 m sprint, tug of war and a 3-leg relay against the other colours; points per event */
const SPORTS_WK=24;
const SP_TEAMS=[{k:"me",n:"赤組 · シリチャイジム",c:"#d9473b"},{k:"tiger",n:"黄組 · 黄金虎ジム",c:"#e2b23a"},{k:"teach",n:"青組 · 郡の教師チーム",c:"#3a86d9"},{k:"obt",n:"緑組 · 役場チーム",c:"#3aa65a"}];
const SP_EV=[{k:"run",n:"100m走",ic:"🏃",d:"走者を1人選び、ほかの3色の代表と4レーンで競走"},{k:"run400",n:"400m走",ic:"🏃",d:"1周4レーン · 最後までゲージを満タンに。ラスト120mまでは自分でペースを守る"},{k:"tug",n:"綱引き",ic:"🪢",d:"ジム全員で引く · 連打で引き、針が緑に来たら「よいしょ！」"},{k:"relay",n:"4×100mリレー",ic:"🏅",d:"ジム最速の4人が100mずつ · ゲージを満タンに、バトンゾーンでタイミングよくトラックをタップ"}];
function sportsDue(G){return !G.ended&&G.week>=SPORTS_WK&&G.week<=SPORTS_WK+4&&!(G.sports||{})[G.season||1]&&roster(G).length>=1;}
function sportsDayYear(done){if(G&&G.casual){done();return;} /* v1.91.373 not in Quick Mode */if(!sportsDue(G)){done();return;}SPORTS.open(done);}
/* v1.91.195 the four colours each send real runners: Golden Tiger's fighters (the fastest of them), the district school's teachers, the sub-district office;
   the teachers and the office get a little quicker every year, Golden Tiger is as quick as its fighters are */
function spSquad(k){const y=G.season||1,T=RACE_TEAMS[k];
  if(k==="me"){const R=roster(G).filter(f=>!f.injury).sort((a,b)=>runVmax(b)-runVmax(a));let i=0;while(R.length<4)R.push(runNpc("sp_stu"+i,["トンクラーくん ジムの生徒","カオパンちゃん ジムの生徒","ミンちゃん ジムの生徒","ボールくん ジムの生徒"][i++],10,10,0));return R;}
  if(k==="tiger"){const R=SPORTS.rivals().slice(0,4);if(G.dare&&G.dare.done)R.unshift(runDareRival(false));R.splice(4);let i=0;while(R.length<4)R.push(runNpc("sp_y"+i,["スア・レック 黄金虎","スア・ノーイ 黄金虎","スア・クローン 黄金虎","スア・ルアン 黄金虎"][i++],Math.min(17,12.5+y*.7),Math.min(17,12.5+y*.6),T.hue));return R;} /* v1.91.491: town runners top out below a trained boxer (17 vs 20) */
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
    const intro=`黄色のレーンは ${sq.tiger[0].name} · 青組は ${sq.teach[0].name} · 緑組は ${sq.obt[0].name} · 各組のエースがそろいました！`;
    if(E.k==="relay"){const mk=k=>{const L=lane(k,sq[k][0],k==="me");L.legs=sq[k].slice(0,4).map(f=>({f}));L.teamName=RACE_TEAMS[k].n;return L;};
      return {label:"運動会 · 4×100mリレー",note:`第1〜4走者： ${sq.me.slice(0,4).map(f=>f.name).join(" → ")} · ゲージを満タンに、黄色ゾーンでトラックをタップしてバトン（Enterも可）· ゾーンの終わり際＝きれいなパス`,
        dist:400,fixedMe:true,intro,me:sq.me[0],lanes:()=>[...keys.map(mk),mk("me")],cb,next:back};}
    const d=E.k==="run400"?400:100,pickF=k=>k==="tiger"?sq.tiger[d===400?1:0]||sq.tiger[0]:sq[k].guest?(d===400?sq[k][0]:sq[k].guest):sq[k][d===400?1:0];
    return {label:`運動会 · ${d} m走`,note:`4色4レーン · 1位3点、2位2点、3位1点 · 相手： ${keys.map(k=>`${RACE_TEAMS[k].n} ${pickF(k).name}`).join(" · ")}`,dist:d,intro:(()=>{const gk=["teach","obt"].find(k=>sq[k].guest&&pickF(k)===sq[k].guest);return gk?`スペシャルゲストです！ ${sq[gk].guest.name} が走るのは、なんと${RACE_TEAMS[gk].n}${gk==="obt"?"役場チーム":"教師チーム"}！ 誰が呼んだんですか！`:`黄色のレーンは ${pickF("tiger").name} · 青組は ${pickF("teach").name} · 緑組は ${pickF("obt").name} · 準備完了です！`;})(),
      lanes:me=>[...keys.map(k=>lane(k,pickF(k),false)),lane("me",me,true)],cb,next:back};},
  startEv(){const S=this.st,E=SP_EV[S.ev];
    if(E.k==="tug"){S.ph="tug";TUG.start(res=>{if(!this.st)return;this.rank(res.win);S.res=res;S.ph="res";this.draw();});return;}
    const R=this.race(E);RUN.pick(R.fixedMe?{race:R,id:R.me.id}:{race:R});},
  table(){const S=this.st;return `<div class="sp-tab">${SP_TEAMS.slice().sort((a,b)=>S.pts[b.k]-S.pts[a.k]).map(T=>`<div class="sp-row${T.k==="me"?" me":""}" style="--tc:${T.c}"><i></i><span>${esc(T.n)}</span><b>${S.pts[T.k]}</b></div>`).join("")}</div>`;},
  finish(){const S=this.st,order=SP_TEAMS.map(t=>t.k).sort((a,b)=>S.pts[b]-S.pts[a]||(a==="me"?-1:b==="me"?1:0)),place=order.indexOf("me")+1,y=G.season||1;
    const mo=place===1?6:place===2?4:2,du=place===1?6:place===2?4:2,out=[];
    for(const f of roster(G))f.morale=Math.min(100,(f.morale||0)+mo);out.push(`全員の士気 +${mo}`);G.dust=(G.dust||0)+du;out.push(`<b class="goldt">✦ +${du}</b>`);
    if(place===1){G.rep=(G.rep||0)+1;out.push("名声 +1");G.flags.sportsWin=(G.flags.sportsWin||0)+1;}
    G.sports=G.sports||{};G.sports[y]={place,pts:{...S.pts}};
    if(typeof cardCheck==="function"){const got=cardCheck(G);if(got.length){G.cardPend=(G.cardPend||[]).concat(got);out.push(`🃏 新しいカード ×${got.length}`);}}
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
    if(S.ph==="intro"){el.innerHTML=`<div class="mbox px sp"><h2>🎌 郡の大運動会 開催年： ${G.season||1}</h2>
       <div class="ctip"><img src="${faceSrc("coach")}" alt=""><span>今年も郡から運動会に誘われたぞ。うちは赤組、黄金虎ジムは黄組、教師チームは青組、役場は緑組…黄金虎にだけは負けるな！</span></div>
       ${(()=>{const g=spGuest();return g?`<div class="rsay"><b>場外のうわさ：</b>今年は${g.team==="obt"?"役場チーム":"教師チーム"}に本物の選手がゲスト参加するらしい… ${esc(g.f.name)}!</div>`:"";})()}
       ${this.table()}<p class="meta">${SP_EV.length} 種目： ${SP_EV.map(e=>e.ic+" "+e.n).join(" · ")} · 1位3点、2位2点、3位1点 · 総合優勝で名声 +1 · 全員の士気 · 星のかけら</p>
       <div class="mfoot roadbtns"><button class="btn" data-sp="end">今年は行かない</button><button class="btn primary" data-sp="go">競技場へ ▸</button></div></div>`;return;}
    if(S.ph==="ev"){el.innerHTML=`<div class="mbox px sp"><h2>${E.ic} 種目 ${S.ev+1}/${SP_EV.length}: ${E.n}</h2><p class="meta">${E.d}</p>${this.table()}
       <div class="mfoot roadbtns"><button class="btn primary" data-sp="start">開始 ▸</button></div></div>`;return;}
    if(S.ph==="tug"){TUG.draw();return;}
    if(S.ph==="res"){const R=S.res||{},L=S.log[S.log.length-1]||{},pl=L.place||0,run=E.k!=="tug";
      const line=R.none?"この種目には出場できない。今年はほかの組に譲ろう":pl===1?(E.k==="relay"?"アンカーが一番にゴール！ ジムのみんなが走りこんで、トラックの真ん中で抱き合った":E.k==="tug"?"綱がまるごと赤組へ！ 黄組は競技場の真ん中で折り重なって倒れた":"赤組が一番にゴール！ シリチャイの応援団の太鼓が競技場に響く")
        :E.k==="tug"?"綱はまるごと黄組へ…来年はもっと飯を食え、とクルー・デーン":`赤組の着順 ${pl} · ${RACE_TEAMS[L.order[0]].n}が1位を獲得`;
      el.innerHTML=`<div class="mbox px sp"><h2>${E.ic} ${E.n} · ${R.none?"出場なし":pl===1?"赤組が1位！":`赤組の順位 ${pl}`}</h2><p class="center">${line}</p>
       ${run&&R.order?`<div class="rtable">${R.order.map((o,i)=>`<div class="${o.team==="me"?"me":""}" style="--tc:${RACE_TEAMS[o.team].c}"><b>${i+1}</b><span>${RACE_TEAMS[o.team].n}</span><em>${o.t.toFixed(2)} 秒</em></div>`).join("")}</div>`:""}${this.table()}
       <div class="mfoot roadbtns"><button class="btn primary" data-sp="next">${S.ev+1<SP_EV.length?"次の種目 ▸":"総合結果を見る ▸"}</button></div></div>`;return;}
    if(S.ph==="final"){const P=S.place,y=G.season||1,ord=SP_TEAMS.map(t=>t.k).sort((a,b)=>S.pts[b]-S.pts[a]||(a==="me"?-1:b==="me"?1:0)),now=S.skip?" now":"",D=[900,2300,3700,5400];
      const team=k=>SP_TEAMS.find(t=>t.k===k),pod=[1,0,2].map(i=>{const k=ord[i],t=team(k);return `<div class="pd p${i+1}${k==="me"?" me":""}${now}" style="--tc:${t.c};--d:${D[3-i]}ms"><b>${i+1}</b><small>${esc(RACE_TEAMS[k].n)}</small></div>`;}).join("");
      el.innerHTML=`<div class="mbox px sp spcer${P===1?" win":""}" data-sp="skip"><h2>郡の運動会 結果発表 開催年： ${y}</h2>
       <div class="sppod${now}"><img class="spmc" src="a/npc_caster.webp" alt="">${pod}${P===1?`<div class="spconf${now}"></div>`:""}</div>
       <div class="ctscore">${[3,2,1,0].map((i,j)=>{const k=ord[i],t=team(k);return `<div class="ctrow rk${i+1}${k==="me"?" me":""}${now}" style="--d:${D[j]}ms"><span>${i<3?["🥇","🥈","🥉"][i]:"　"} 位 ${i+1} · ${esc(t.n)}</span><i></i><b>${S.pts[k]} 点</b></div>`;}).join("")}
        <div class="ctrow tot${now}" style="--d:6200ms"><span>${P===1?"🏆 赤組シリチャイジムが運動会で優勝！":`赤組シリチャイジムの順位 ${P}`}<small>${S.out.map(x=>x.replace(/<[^>]+>/g,"")).join(" · ")}</small></span><i></i><b></b></div></div>
       <div class="ctip ctrow${now}" style="--d:6800ms"><img src="${faceSrc("coach")}" alt=""><span>${P===1?"この優勝カップ、チャイじいさんが取ったのは一度きり。ジムにまだ十五人いた頃だ…今日、またやったな":"運動会は負けてもいい、リングで負けるのは許さん！ 戻って練習だ"}</span></div>
       <p class="meta center">タップでスキップ</p><div class="mfoot roadbtns"><button class="btn primary" data-sp="end">ジムに戻る</button></div></div>`;}}};
/* tug of war — v1.91.491 (Man: couldn't work out how to play at all) — one big button only. Tap it fast to pull;
   a tap while the swinging marker is in the green band is a team heave (×3). A how-to card and a 3-2-1 come first,
   and the camp's strength (power + stamina) makes each pull stronger, so a strong camp wins more easily. */
const TUG={st:null,
  start(cb){const R=roster(G),pw=R.length?R.reduce((s,f)=>s+(f.a.power||10)+(f.a.stamina||10),0)/R.length/20:1;
    this.st={p:0,t0:0,prev:0,cb,vis:0,pw:Math.max(.85,Math.min(1.6,pw)),mk:0,dir:1,done:false,ready:false,opp:Math.min(.05,.034+.003*(G.season||1)),heaves:0};this.draw();},
  stop(){cancelAnimationFrame(this.raf);clearTimeout(this.to);clearInterval(this.cd);this.st=null;},
  go(){const S=this.st;if(!S||S.ready)return;S.ready=true;RMU.H=0;RMK.music(S,"rm_tug");this.draw();let n=3;const c=document.getElementById("tgcd");
    this.cd=setInterval(()=>{n--;const c2=document.getElementById("tgcd");if(n>0){if(c2)c2.textContent=n;AU.sfx&&AU.sfx("ui");return;}
      clearInterval(this.cd);if(c2)c2.remove();if(!this.st)return;S.t0=performance.now();this.say("引けー！！");AU.sfx&&AU.sfx("hit");RMK.punch(this,1.2);this.loop();},430);if(c)c.textContent=n;},
  /* v1.91.538 (Man: rapid tapping hurts the hands; the games must be relaxed): one well-timed tap a swing is now enough to win. The first tap in the green band is the
     whole team's heave; tapping outside it still pulls a little, and more taps inside the same swing add no second heave */
  tap(){const S=this.st;if(!S||S.done||!S.t0)return;const inn=S.mk>.36&&S.mk<.64,ok=inn&&!S.used;S.p+=(ok?.095:.011)*S.pw;
    if(ok){S.used=1;S.heaves++;RMK.punch(this,.9);S.hv=performance.now();this.say("それっ！！ 一緒に引け");AU.sfx&&AU.sfx("rgheave");AU.sfx&&AU.sfx("whrise"+Math.min(8,S.heaves));}else AU.sfx&&AU.sfx("tick");this.bump("tgL",ok);},
  heave(){this.tap();},
  bump(id,ok){const b=document.getElementById(id);if(b){b.classList.remove("hit","big");void b.offsetWidth;b.classList.add("hit");if(ok)b.classList.add("big");}},
  say(t){const m=document.getElementById("tgmsg");if(m)m.textContent=t;},
  loop(){const step=()=>{const S=this.st;if(!S||S.done)return;const now=performance.now(),dt=Math.min(.05,S.prev?(now-S.prev)/1000:.016),el=(now-S.t0)/1000;S.prev=now;
      S.mk+=S.dir*dt*1.15;if(S.mk>1){S.mk=1;S.dir=-1;}if(S.mk<0){S.mk=0;S.dir=1;}if(S.mk<.34||S.mk>.66)S.used=0;MGA.tug(S,now);
      if(el>.45)S.p-=S.opp*1.28*dt*(1+.3*Math.sin(el*2.2));if(el>11.6||Math.abs(S.p)>.7)RMU.last();RMU.H=S.p>.35?1:0;
      const f=document.getElementById("tgflag"),k=document.getElementById("tgmk"),t=document.getElementById("tgt"),z=document.querySelector(".tug-meter");if(f)f.style.left=(50-Math.max(-1,Math.min(1,S.p))*42)+"%";if(k)k.style.left=(S.mk*100)+"%";if(t)t.textContent=Math.max(0,15.6-el).toFixed(1);
      if(z)z.classList.toggle("on",S.mk>.36&&S.mk<.64&&!S.used);
      if(S.p>=1||S.p<=-1||el>=15.6){this.end(S.p>0);return;}this.raf=requestAnimationFrame(step);};this.raf=requestAnimationFrame(step);},
  end(win){const S=this.st;S.done=true;this.say(win?"赤組の勝ち！":"黄組の勝ち…");AU.sfx&&AU.sfx(win?"level":"ui");if(win)AU.sfx&&AU.sfx("rgcrowd");RMK.back(S);const cb=S.cb,p=S.p;const cel=()=>{if(this.st!==S)return;MGA.tug(S,performance.now());this.raf=requestAnimationFrame(cel);};this.raf=requestAnimationFrame(cel);this.to=setTimeout(()=>{cancelAnimationFrame(this.raf);this.st=null;cb({win,p});},1700);},
  draw(){const el=document.getElementById("minibag");const S=this.st;if(!el||!S)return;
    if(!S.ready){el.innerHTML=`<div class="mbox px tughow"><h2>🪢 綱引き · 遊び方</h2>
      <ol><li>黄色い目印が左右に揺れます。<b>緑の枠に入ったら「引け！」を押す</b> と、全員で一気に引きます</li><li>枠の外でも引けますが、力はずっと弱め。<b>連打はいりません</b></li><li>黄色より先に、旗を<b class="redt">赤</b>の線まで引けば勝ち · 15秒たったら、旗がある側の勝ち</li></ol>
      <p class="meta center">ジム全員の力（パワー＋スタミナ）が高いほど強く引けます</p>
      <div class="mfoot roadbtns"><button class="btn primary" id="tggo">準備OK、始める ▸</button></div></div>`;
      document.getElementById("tggo").addEventListener("click",()=>this.go());return;}
    el.innerHTML=`<div class="mplay tug"><div class="mhud"><b>🪢 綱引き</b><span id="tgmsg">目印が緑の枠に入ったら押す</span><span class="mhr"><b id="tgt">15.6</b> 秒</span></div>
     <canvas id="tgcv" aria-hidden="true"></canvas>
     <div class="tug-field"><span class="tug-team r">◀ 赤</span><div class="tug-rope"><i class="tug-mid"></i><b id="tgflag" class="tug-flag"></b></div><span class="tug-team y">黄色</span></div>
     <div class="tug-meter"><i class="tug-zone"></i><b id="tgmk"></b></div>
     <div class="mbtns one"><button class="mbtn L tugbig" id="tgL"><b>引け！</b><small>緑の枠で · Space / F / J</small></button></div><b id="tgcd" class="tugcd">3</b></div>`;
    MGA.tug(S,performance.now());const pd=f=>e=>{e.preventDefault();f();};document.getElementById("tgL").addEventListener("pointerdown",pd(()=>this.tap()));}};
Object.assign(CARDS,{
 sp_team_r:{c:"kati",r:"R",t:"二つ目の優勝カップ",hint:"郡の運動会で優勝",bg:"sportsday",need:G=>(G.flags.sportsWin||0)>0,steps:[
  {n:"nar",t:"夕方近い郡の学校の校庭。赤組の応援団の太鼓は鳴りやまない。校長が金色のプラスチックのカップをシリチャイジムに手渡す"},
  {n:"coach",t:"最初のカップは、ジムにまだ十五人いた頃にチャイじいさんが取った。これが二つ目だ…隣に並べて置こう"},
  {n:"kati",f:"happy",l:"casual",t:"みんなで写真を撮りましょう！ クルー・デーンは真ん中です。逃げないでくださいね"},
  {n:"nar",t:"誰もじっとしていないので、写真は全部ぶれていた。それでも額に入れられ、今も事務室に飾られている"}]}});

Object.assign(CARDS,{
 m_live:{c:"kati",r:"R",t:"ジムの初配信",hint:"ジムで初めての販売配信",bg:"live_corner",need:G=>(G.flags.liveN||0)>=1,steps:[
  {n:"nar",t:"砂袋の山に立てたスマホ。カティと、一番きれいにアイロンをかけたジムのシャツ。カメラはオン、視聴者は3人"},
  {n:"kati",f:"flustered",l:"casual",t:"こ…こんにちは。シリチャイジムです。今日はシャツを売ります…視聴者は三人、うち一人はクルー・デーンです"},
  {n:"coach",t:"（「デーン・シリチャイ」のコメント）1枚買う"},
  {n:"kati",f:"happy",l:"casual",t:"クルー！ わたしの後ろに立ってるじゃないですか！…でも、ありがとうございます。ジムで初めての注文です"}]},
 m_livehot:{c:"fah",r:"SR",t:"配信が大当たり",hint:"ライブ販売でSランク",bg:"live_corner",need:G=>(G.flags.liveS||0)>=1,steps:[
  {n:"nar",t:"視聴者は千人を超え、注文でスマホが震えっぱなし。ジムのみんなでリンのノートに書きとめる"},
  {n:"fah",f:"happy",l:"casual",t:"ほらね！ 配信にはファーが必要だって言ったでしょ！ シャツを一枚見せただけで、注文が十枚よ！"},
  {n:"rin",f:"pout",l:"casual",t:"注文はすべて記録済み。重複も漏れもありません。…倉庫のシャツは残り二枚です。三十一人目のお客さんには誰が伝えますか"},
  {n:"coach",t:"チャイじいさんの頃、ジムのシャツは年に十枚しか売れなかった…それが今日は五分だ。世の中、本当に変わったな"}]}});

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
const LOY_TIERS=[["gold","金",1200],["silver","お金",800],["bronze","銅",400]]; /* v1.89.31: easier so most players see more than one ending */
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
    G.kru=G.kru||[];if(G.kru.includes(v)){toast("このセーブではすでに使用済みのコードです");return true;}
    G.kru.push(v);if(G.kru.length>40)G.kru.shift();const n=KRU_DUST[tier];G.dust=(G.dust||0)+n;save();AU.sfx("gift");
    toast(tier==="W"?`クルー・デーンからイベント優勝のごほうび。星のかけら ✦ ${n}`:`イベントに参加してくれてありがとう。星のかけら ✦ ${n}`);return true;}
  if(/^KRU[PW][0-9A-Z]{5}$/.test(v)){toast("このクルー・デーンのコードは期限切れ。来週のイベントを待ってね");return true;}return false;}
const loyInvite=G=>addMail(G,{kind:"event",ev:"loy",from:"お寺の前のソムタム屋、テーウおばさん",title:"今夜は水上マーケットのロイクラトン祭り！",body:"マネージャーさん、今夜は水上マーケットのお祭りで灯籠のお店を出すよ。ジムの子たちを連れて遊びにおいで。食べ物もいっぱい、ソムタムはおばさんのおごり！ でも、ヘルメット団が荒らしに来るって話もあってね…来てくれたら、おばさんも安心だよ"});
function redeemCode(raw){const v=(raw||"").toUpperCase().replace(/\s+/g,"");if(!v){toast("先にコードを入力してから「使う」を押してください");return;}let key="";try{key=btoa(v);}catch(e){}const R=REDEEM[key];
  if(!R&&kruRedeem(v))return;
  if(!R){AU.sfx("miss");toast("コードが見つかりません。つづりをもう一度確認してね");return;}
  if((R.k==="xmas"||R.k==="loy")&&G){G.flags=G.flags||{};G.flags.evAsk=1;}
  if(R.k==="xmas"){if(typeof xmasRedeem==="function")xmasRedeem();return;}
  if(R.k==="gate"){G.unlocked=true;try{localStorage.setItem(GATE.key,"1");}catch(e){}save();AU.sfx("level");toast("2年目が解放された！");return;}
  if(R.k==="loy"){const t=todayStr();if(!evTest()){if(t<R.from){toast("このコードは11月18日から使えます。ページとDiscordのお知らせを見てね");return;}/* v1.89.19: the Loy Krathong code stays redeemable after the festival (only the gacha machine is seasonal) */}
    if(loyOf(G)){toast("このセーブではすでに使用済みのコードです。郵便箱の招待状を見てね");return;}
    G.ev=G.ev||{};G.ev.loy={got:G.week,season:G.season||1,best:0,tiers:{},runs:0,yr:loyYr()};
    loyInvite(G);
    G.chatIn=G.chatIn||{};for(const id of CANON_IDS){const f=G.F[id];if(f&&f.met&&(f.bond||0)>=8&&!G.chatIn[id])G.chatIn[id]=G.week;}
    save();AU.sfx("level");toast("ロイクラトンイベントの招待状が届いた！ 郵便箱を見てみよう");}}
/* v1.89.26: fetch the event's art up front (sprites, specials, ring art, portraits) so the first scene and bout don't pop in */
function loyPreload(){if(loyPreload.done)return;loyPreload.done=1;try{
  for(const id of ["kati","mali","rin","ploy","fah"]){img(id+"_loykrathong_sheet.webp");img(id+"_loykrathong_special.webp");for(const m of ["happy","flustered","angry","sad"])warm(stand(id,"thai",m));}
  img("mali_loykrathong_dodge.webp");for(const s of ["gang1","gang2","gang3","gangsilver","gang4","gang5","thief","thief2"])img(s+"_sheet.webp");
  for(const b of ["bg_loy_ring.webp","bg_loy_night.webp","bg_river.webp","bg_river_dawn.webp"])img(b);
  for(const n of ["gang_group","gang_silver","gang_goldblack","gang_boss","gang_boss_face","thief","thief2","vendor_red"])warm(`${ASSET}npc_${n}.webp`);}catch(e){}}
/* v1.91.266 rival-camp letters: a price-cut course, a coach being poached, a small camp asking for help */
function campMailAct(m){if(m.done)return `<p class="meta center">${esc(m.res||"")}</p>`;if(m.expired)return "";
  if(m.ev==="br")return `<div class="qopts">${(m.opts||[]).map(([k,t,c])=>`<button class="btn" data-act="campans" data-id="${m.id}" data-v="${k}" ${c&&G.cash<c?"disabled":""}>${t}</button>`).join("")}</div>`; /* v1.92: branch camps (branch.js) */
  const s=STAFF[m.sk],O=m.ev==="cut"?[["match","15%値下げして対抗、相手のコースが終わるまで"],["promo",`無料体験クラスのキャンペーンをする ${fmt(m.cost)}`],["none","気にしない（しばらく新しい生徒が減る）"]]
   :m.ev==="inj"?(G.F[m.fid]&&G.F[m.fid].injury?[["physio",`民間のリハビリクリニック ${fmt(m.cost)} · 回復が早まる ${Math.round(injPct(G.F[m.fid],"physio")*100)}%`],["massage",`タイ伝統マッサージ師${injMassageCost(G)?" "+fmt(injMassageCost(G)):" （ジャンおばさんが無料でマッサージ）"} · 回復が早まる 20%`],["rest","ジムで休む（無料）"]]:[["rest","了解"]])
   :m.ev==="frn"?[["yes","やってみる。コースを開く"],["no","まだ準備ができていない"]]
   :m.ev==="host"?[...Object.entries(HOST).map(([k,H])=>[k,`${H.n} ${fmt(H.c)} · 名声 +${H.rep} · 入門希望 +${H.dem}`]),["no","今年は見送る"]]
   :m.ev==="vcut"?[["ads",`観光サイトに広告を出す ${fmt(m.cost)}`],["none","あきらめる"]]
   :m.ev==="poach"?[["keep",`給料を上げて引きとめる +30%（${fmt(s?Math.round(staffWage(G,m.sk)*.3/100)*100:0)}/週）`],["let",`送り出して移籍金を受け取る ${fmt(m.amt)}`]]
   :[["help","手伝いに行く（選手の疲労 +4 · 名声 +1 · 友好ジムができる）"],["no","断る"]];
  if(m.ev==="goal")return `<div class="sgoal"><div class="sglist">${Object.entries(SGOAL).map(([k,S])=>`<button class="btn sgbtn" data-act="campans" data-id="${m.id}" data-v="${k}"><b>${S.n}</b><small>${S.d}</small><small class="goldt">報酬：${S.r}</small></button>`).join("")}<button class="btn" data-act="campans" data-id="${m.id}" data-v="no">今年は目標を立てない</button></div></div>`;
  return `<div class="qopts">${O.map(([k,t])=>`<button class="btn" data-act="campans" data-id="${m.id}" data-v="${k}" ${((k==="promo"||k==="physio"||k==="ads")&&G.cash<m.cost)||(m.ev==="host"&&HOST[k]&&G.cash<HOST[k].c)?"disabled":""}>${t}</button>`).join("")}</div>`;}
function evMailAct(m){if(m.ev==="xmas"||m.ev==="xtum"||m.ev==="xrem")return typeof xmasMailAct==="function"?xmasMailAct(m):"";loyPreload();if(m.ev==="dress"){const f=G.F[m.fid],L=loyOf(G);if(!f||!L)return "";const has=L.dress&&L.dress[f.id];
    return has?(f.camp==="player"?`<p class="meta center">衣装は受け取り済み</p><button class="btn" data-act="loydresswear" data-v="${f.id}">${f.outfit==="loy"?"着用中":`この衣装を着せる${esc(f.name)}`}</button>`:`<p class="meta center">衣装は受け取り済み · 着られるのは${esc(f.name)}がジムに入ってから</p>`)
      :`<button class="btn primary" data-act="loydress1" data-v="${m.id}">タイ衣装を受け取る：${esc(f.name)}</button>`;}
  if(m.ev==="tuy"){const L=loyOf(G);return m.done||!L||!tuyReady(G)?`<p class="meta center">トゥイはもう捕まえた</p>`:m.expired?"":`<button class="btn primary" data-act="tuy">トゥイを捕まえに行く</button>`;}
  if(m.ev==="thief"){const L=loyOf(G);return m.done||!L||!thiefReady(G)?`<p class="meta center">トゥムはもう捕まえた</p>`:m.expired?"":`<button class="btn primary" data-act="thief">トゥムを捕まえに行く</button>`;}
  if(m.ev==="kongka"){const B=KONGKA[m.wish];return B?(m.done?`<p class="meta center">祝福は受け取り済み · ${B.n}</p>`:`<button class="btn primary" data-act="kongka" data-v="${m.id}">祝福を受ける · ${B.d}</button>`):"";}
  const L=loyOf(G);if(!L)return "";const tr=loyTier(L.best,L.boss);const T=L.tiers||{};
  const ends=["bronze","silver","gold"].filter(k=>T[k]).map(k=>`<button class="btn sm" data-act="loyend" data-v="${k}">エンディング：${LOY_TIERS.find(x=>x[0]===k)[1]} · ${LOY_END[k].t}</button>`).join("");
  return `${L.runs?`<p class="meta center">最高得点 <b class="goldt num">${L.best}</b>${tr?` · 獲得した賞<b>${tr.n}</b>`:""}</p>`:""}<button class="btn primary" data-act="evloy">${L.runs?"水辺の決戦にもう一度挑む":"ロイクラトン祭りに行く"}</button>
  ${tuyOn(G)?`<button class="btn gold" data-act="tuy" ${!tuyReady(G)?"disabled":""}>${!tuyReady(G)?"トゥイはもう捕まえた（明日また来る）":"赤い覆面のトゥイを捕まえる"}</button>`:""}
  ${thiefOn(G)?`<button class="btn" data-act="thief" ${!thiefReady(G)?"disabled":""}>${!thiefReady(G)?`トゥムはもう捕まえた（${thiefAgain(G)})`:"灯籠泥棒のトゥムを捕まえる"}</button>`:`<p class="meta center">トゥムはゲーム内のロイクラトンの時期に戻ってくる（週 ${THIEF_WK[0]}–${THIEF_WK[1]} 毎年）。テーウおばさんが手紙で知らせてくれる</p>`}
  ${L.intro?`<div class="evrep"><button class="btn sm" data-act="loyintro">オープニングをもう一度見る</button>${ends}${loyCanFloat(L)?`<button class="btn sm gold" data-act="loywishopen">🪷 みんなで灯籠流しに行く</button>`:""}</div>`:""}
  ${L.wish?`<p class="meta center">マネージャーの願いごと：「${esc((LOY_WISH.find(w=>w.k===L.wish)||{}).t||"")}"</p>`:""}
`;} /* v1.91.97: the "Thai dress off the ring" toggle is gone with the feature */
function loyIntro(G){const S=[
  {n:"nar",bg:"loy_night",t:"陰暦十二月の満月の夜。ピン川の水上マーケットは例年以上のにぎわいだ。灯籠売りの舟が岸に並び、ろうそくの灯りが水面にきらめく"},
  {n:"npc",who:"テーウおばさん",t:"来たね、マネージャーさん！ 娘のタイ衣装を持ってきたから、みんなに着せておやり。さあ、早く着替えて！"},
  {n:"nar",t:"十分後"},
  {n:"kati",f:"flustered",l:"thai",t:"マネージャー…この服、腰がきついです。変じゃないですか？ …そんなにじっと見ないでください！"}];
  if(inCamp(G,"mali"))S.push({n:"mali",f:"happy",l:"thai",t:"カティ先輩、すっごくきれい！ サバイはマリが留めてあげました～ マリの方は…きれいですか、マネージャー"});
  if(inCamp(G,"rin"))S.push({n:"rin",f:"flustered",l:"thai",t:"巻きスカートだと歩幅は約四十センチに制限されます。戦闘には不向きです…でも、悪くはありません"});
  if(G.F.ploy){if(inCamp(G,"ploy"))S.push({n:"ploy",f:"flustered",l:"thai",t:"…テーウおばさんが、姉さんには紫が似合うって。よくわからないけど、もう脱がない"});
    else S.push({n:"nar",t:"人混みの中、紫のタイ衣装の女性がバナナの葉の灯籠の店の前に立っている。ライバルジムのプロイだ"},{n:"ploy",f:"flustered",l:"thai",t:"…偶然だよ。スポンサーの撮影から抜け出して歩いてた。断る前に、テーウおばさんに着せられた"});}
  if(G.F.fah){if(inCamp(G,"fah"))S.push({n:"fah",f:"happy",l:"thai",t:"見なさいよ！ タイ衣装でもヒジはなめらかに出るわ！ 誰かファーの写真撮って！"});
    else S.push({n:"fah",f:"happy",l:"thai",t:"あら、シリチャイジム！ ちょうど遊びに来てたのよ。ファーもテーウおばさんに着せられちゃった、ハハハ。きれいでしょ！"});}
  S.push({n:"npc",who:"テーウおばさん",t:"みんなきれいだねえ！ …でも、あれを見て。ヘルメットの連中がまた来たよ"},
  {n:"npc",who:"金ヘルメットのボス",t:"この水上マーケットは俺たちに場所代を払うんだよ！ 払わねえなら店をたたんで帰りな、ソムタムばばあ！"},
  {n:"coach",t:"まあ待て、祭りの真ん中でもめるな…ここには子どもと年寄りが大勢いるんだ"},
  {n:"npc",who:"金ヘルメットのボス",t:"もめたくねえなら、あの船着き場のリングに上がれ！ 三人出しな。こっちは八人と俺様だ。休みなしの連戦よ！ そっちが勝てば、うちの団は二度とここへ来ねえ！"},
  {n:"kati",f:"happy",l:"thai",t:"受けて立ちます！ このスカートは伸びるから、戦っても破れないっておばさんが言ってました！ マネージャー、選手を選んでください"});
  const gs=loyGuests(G);
  if(gs.some(f=>f.id==="ploy"))S.push({n:"ploy",f:"angry",l:"thai",t:"姉さんはあなたのジムの人間じゃない…でも、この市場には毎年買い物に来てる。人が足りないなら出るよ"});
  if(gs.some(f=>f.id==="fah"))S.push({n:"fah",f:"happy",l:"thai",t:"ファーも！ ヘルメット団ならただで殴ってあげる、ギャラなし！ …カノムクロック一皿でいいわ"});
  if(gs.length)S.push({n:"nar",t:`${gs.map(f=>f.name).join("と")}ゲストとして助っ人に来てくれた。水辺の決戦に出場できる。本編のジムには影響しない`});
  return S;}
/* v1.89.25: the rules as a popup (first time, and from the gauntlet header) */
function loyRulesHTML(){const T=LOY_TIERS,E=LOY_END;return `<h2>水辺の決戦 · ルール</h2>
  <ul class="glist lrules"><li>3人を送り出し、1人3試合ずつ連戦。試合の間に体力は全回復しない。負けたら次の選手に交代</li><li>9試合目は金ヘルメットの親分（3ラウンド）</li>
  <li><b>得点で変わる3つのエンディング</b><div class="lrtier"><span class="pill">銅 ${T[2][2]}</span>${E.bronze.t}</div><div class="lrtier"><span class="pill">銀 ${fmtN(T[1][2])}</span>${E.silver.t}</div><div class="lrtier"><span class="pill gold">金 ${fmtN(T[0][2])} + 親分を倒す</span>${E.gold.t}</div></li>
  <li>タイ衣装のSRカード：銅 1枚 · 銀 2枚 · 金 3枚</li><li>負けてもOK。何度でも挑戦でき、見たエンディングは招待状からまた見られる</li><li>銅以上で決戦を終えると、みんなと灯籠流しに1回行ける · 金なら何度でも行ける</li><li>この決戦ではけがをせず、本編の戦績にも入らない</li></ul>
  <div class="center endbtns"><button class="btn primary" data-act="loyrulesok">わかった</button></div>`;}
const fmtN=n=>Number(n).toLocaleString("en-US");
const LOY_END={
 bronze:{t:"ヘルメット団、撤退",steps:[{n:"nar",bg:"loy_night",t:"ヘルメット団の手下は向こう岸に下がって固まっている。まだ降参はしていないが、もうテーウおばさんの店には近づけない"},
  {n:"npc",who:"テーウおばさん",t:"よくやったね、みんな！ 灯籠もずいぶん売れたよ。今夜のカノムクロックはおばさんのおごりだ"}]},
 silver:{t:"市場じゅうが応援",steps:[{n:"nar",bg:"loy_night",t:"水上マーケットの人たちが仮設リングを取り囲む。歓声が花火の音をかき消した"},
  {n:"coach",t:"なかなかやるじゃねえか…だが、親分まではまだだな。今年はまだ時間があるぞ"},
  {n:"npc",who:"テーウおばさん",t:"あのタイ衣装はみんなにあげるよ。どこへでも着ておいき。いいことのために着てもらえて、おばさんもうれしいよ"}]},
 gold:{t:"水に浮かぶ金ヘルメット",steps:[{n:"nar",bg:"loy_night",t:"金ヘルメットの親分が船着き場に倒れ、金のヘルメットは川に落ちて、百の灯籠と一緒に流れていく"},
  {n:"nar",t:"ヘルメットの下にいたのは、金髪をなで上げ、サングラスに葉巻の男。市場の誰もが、親分の素顔を初めて見た"},
  {n:"npc",who:"金ヘルメットのボス",img:"gang_boss_face",t:"俺様のヘルメット！！ …顔を見るな！ わかったわかった、この市場にはもう来ねえ。今年はな！ 今年はだ！"},
  {n:"npc",who:"テーウおばさん",t:"みんなのタイ衣装をもう一着ずつ仕立てたよ。お出かけでもデートでも、どこへでも着ておいき！"}],
  tail:[{n:"nar",t:"シリチャイジムの名は一晩じゅう水上マーケットで語られた。それからの夜も、ずっと"}]}};
/* v1.89.24: the ending follows the three who fought — the first heroine sent is the lead, the others chip in */
const LOY_REACT={
 bronze:{kati:"来年もあの人たち、絶対来ます。もっと練習します！",mali:"スカートがちょっと破れちゃいました…テーウおばさん、怒らないでくださいね",rin:"銅は三段階の一番下です。記録しました。来年は違います",ploy:"まだボスまで届いてない…次は届かせる",fah:"まだすっきりしないわ！ あの金ヘルメット、一発も殴ってないのよ！"},
 silver:{kati:"市場じゅうがわたしの名前を…おじいちゃん、聞こえてますか",mali:"こんなに応援してもらえるなら、マリ、もう一度踊りたいです！",rin:"歓声は約九十デシベル…私は笑っていません",ploy:"…こういう歓声には慣れてない。でも、悪くない",fah:"聞いた！？ ファーの名前を呼んでるわ！ 誰か動画撮った！？"},
 gold:{kati:"やりました！ テーウおばさん、もう場所代は払わなくていいんです！",mali:"金ヘルメットも灯籠と流れていきます～ 悪い運も一緒に流れますように",rin:"九試合、休憩なし。結果は計算どおりです…ほぼ",ploy:"ボスを倒した…誇らしい。でも二度は言わない",fah:"ほら、ファーが言ったとおりでしょ！ 来年また来たら、もう一回殴ってやるわ！"}};
const LOY_LEAD={
 bronze:{kati:[["nar","船着き場の下からキュッキュッと鳴き声がする。小さなカワウソが灯籠のひもに絡まっていた。カティはスカートの裾がぬれるのもかまわず、かがんでほどいてやる"],["flustered","ついてきちゃいました、マネージャー…離れてくれないんです。ジムで飼ってもいいですか？ いいですよね？"]],
  mali:[["nar","船着き場の下からキュッキュッと鳴き声がする。小さなカワウソが灯籠のひもに絡まっていた。マリは笑いながら、指をかまれながら、ほどいてやる"],["happy","マリのこと、気に入ったみたいです！ マネージャー、ジムで飼いましょう。マリがお世話します～"]],
  rin:[["nar","船着き場の下からキュッキュッと鳴き声がする。小さなカワウソが灯籠のひもに絡まっていた。リンはひざをつき、結び目ひとつにつき三秒、落ち着いてほどいていく"],["flustered","飼い主が見つかるまで、私が世話をします。ジムには十分な大きさの水槽がありますから…情が移ったわけではありません"]],
  ploy:[["nar","船着き場の下からキュッキュッと鳴き声がする。小さなカワウソが灯籠のひもに絡まっていた。プロイが無言でほどいてやると、カワウソはすぐ腕によじ登った"],["flustered","…下りてくれない。ジムにこの子の居場所、あるよね"],["flustered","…下りてくれない。姉さんのジムは動物禁止なの。預かってくれる？ ときどき会いに行くから"]],
  fah:[["nar","船着き場の下からキュッキュッと鳴き声がする。小さなカワウソが灯籠のひもに絡まっていた。ファーはタイ衣装のまま川に飛びこんでほどいてやる"],["happy","助けたわ！ びしょぬれだけど、来たかいがあった！ ジムで飼うわよ、ごはんはファーがあげる！"],["happy","助けたわ！ あんたのジムで飼いなさい。ファーは毎週会いに行くから。カワウソに会うって口実でね！"]]},
 silver:{kati:[["flustered","マネージャー…テーウおばさんが灯籠をひとつくれました。一緒に流しませんか…ひとつだけです。ひとつしかもらえなくて"]],
  mali:[["happy","マネージャー、テーウおばさんが灯籠をひとつくれました。一緒に流しましょう。お願いごとはもう決めました、でも内緒です～"]],
  rin:[["flustered","テーウおばさんが灯籠をひとつくれました。人は二人、灯籠はひとつ…数学的に、一緒に流すしかありません"]],
  ploy:[["flustered","おばさんに灯籠をもらった…誰かと流したことはないんだ。一緒にやってみる？"]],
  fah:[["happy","灯籠はひとつ！ 二人で流しに行くわよ。取った人はファーのヒジ打ちだからね！"]]},
 gold:{kati:[["flustered","…マネージャー、この服でデートに行ってもいいですか…デートじゃないです！ お出かけ！ お出かけです！"]],
  mali:[["flustered","この服でデートに行ってもいいですか…マリ、本気で聞いてるんですよ。からかってません～"]],
  rin:[["flustered","この服であなたと外出した場合、データによると悪くはなさそうです…誘っているわけではありません"]],
  ploy:[["flustered","この服、おばさんがくれた…暇なら、もう一度市場に連れてきてくれる？ 誰も戦ってないときに"]],
  fah:[["happy","この服ならデートに行けるわ！ そうよ！ 今デートって言ったの！ 取り消さないから！"]]}};
function loyCastOf(cast){const ids=[...new Set(cast||[])].filter(id=>LOY_REACT.gold[id]&&G.F[id]);return ids.length?ids:["kati"];}
function loyLeadOf(cast){return loyCastOf(cast)[0];}
/* v1.89.31: beat the boss but missed the gold score — the bronze/silver ending says so instead of "not even close to the boss" */
const LOY_BOSS_DOWN={bronze:[{n:"nar",bg:"loy_night",t:"金ヘルメットの親分はリングの真ん中に倒れた。だが、まだ倒されていない手下が船着き場にあふれている。親分はほこりを払って立ち、手下と向こう岸へ下がった。まだ降参していない"},
  {n:"npc",who:"テーウおばさん",t:"よくやったね、みんな！ 親分まで倒すなんて！ 灯籠もずいぶん売れたよ。今夜のカノムクロックはおばさんのおごりだ"}],
 silver:{coach:"親分まで倒すとはな！ …だが、団ごと降参させるには点が足りん。次はもっとはっきり勝て"}};
function loyEndSteps(k,cast,boss){const E=LOY_END[k],ids=loyCastOf(cast),lead=ids[0];let S=[...E.steps];
  if(boss&&k==="bronze")S=[...LOY_BOSS_DOWN.bronze];if(boss&&k==="silver")S=S.map(x=>x.n==="coach"?{n:"coach",t:LOY_BOSS_DOWN.silver.coach}:x);
  for(const id of ids.slice(1,3))S.push({n:id,f:"happy",l:"thai",t:LOY_REACT[k][id]});
  if(ids.length===1)S.push({n:lead,f:"happy",l:"thai",t:LOY_REACT[k][lead]});
  const L=LOY_LEAD[k][lead]||LOY_LEAD[k].kati,guest=isLoyGuest(G.F[lead]);
  L.forEach((x,i)=>{if(x[0]==="nar"){S.push({n:"nar",t:x[1]});return;}
    if(L.length===3&&i===(guest?1:2))return;S.push({n:lead,f:x[0],l:"thai",t:x[1]});});
  return S.concat(E.tail||[]);}
const LOY_THIEF={name:"灯籠泥棒のトゥム",
 line:{kati:"今すぐ返してください！ その灯籠、うちの隣のおばあちゃんのなんです！",mali:"その灯籠、マリもおばさんと一緒に折ったんです！ 返してください！",rin:"数えていました。あなたが取ったのは十七個です。全部返してください",ploy:"おばさんにもらった服だから、ぬらせない…でも、潜って取るしかないなら、姉さんは迷わないよ",fah:"去年から見てたわよ！ 今度は逃がさないから！"},
 pre:[{n:"nar",bg:"loy_night",t:"ザブン！ 誰かが川に飛びこんだ。みんなの灯籠から小銭をさらい、ビニール袋いっぱいに詰めている"},
  {n:"npc",who:"テーウおばさん",t:"またトゥムだよ！ 毎年、人の灯籠から小銭をさらって。今年は灯籠ごと持っていく気だ！"},
  {n:"npc",who:"灯籠泥棒のトゥム",t:"灯籠が勝手に流れてきたから拾っただけだ！ 返してほしけりゃ船着き場に上がってこい！"}],
 win:[{n:"nar",bg:"loy_night",t:"トゥムは派手な音を立てて川に落ちた。ぷかぷか浮かぶ小銭の袋は、みんなで拾ってお寺に返した"},
  {n:"npc",who:"テーウおばさん",t:"よくやったね！ みんなにカノムクロックを焼いたよ。おなかいっぱい食べてお帰り"}],
 lose:[{n:"nar",bg:"loy_night",t:"トゥムは笑いながら小銭の袋を抱えて川へ逃げた…が、途中で袋が破れ、小銭は全部沈んだ"},
  {n:"npc",who:"灯籠泥棒のトゥム",t:"おい！ 俺の金！！ …また来年な！"},{n:"npc",who:"テーウおばさん",t:"いいんだよ。少なくとも、あいつは何も持っていけなかったんだから"}]};
const LOY_TUY={name:"赤い覆面のトゥイ",
 pre:[{n:"nar",bg:"loy_night",t:"真夜中。赤い毛糸の帽子で顔を隠した影が、灯籠の入った袋を担ぎ、岸に沿って走っていく"},
  {n:"npc",who:"テーウおばさん",t:"あれはトゥイ、トゥムの弟だよ！ 兄貴がよく捕まるから弟をよこしたんだ。今度は袋ごと持っていったよ！"},
  {n:"npc",who:"赤い覆面のトゥイ",t:"トゥム兄は弱いからな。俺は兄貴とは違うぜ。腕に自信があるやつは、船着き場まで取り返しに来な！"}],
 win:[{n:"nar",bg:"loy_night",t:"トゥイは船着き場の真ん中であおむけに倒れ、毛糸の帽子がずれて目をふさいだ。灯籠の袋が丸ごと転がって戻ってくる"},
  {n:"npc",who:"赤い覆面のトゥイ",t:"…トゥム兄には、俺が負けたって言うなよ！"},
  {n:"npc",who:"テーウおばさん",t:"本当によく似た兄弟だねえ。よくやったよ、カノムクロックは大皿だ！"},{n:"npc",who:"テーウおばさん",t:"近所の人たちが、ジムにお茶代を預けてくれたよ。受け取っておくれ"}],
 lose:[{n:"nar",bg:"loy_night",t:"トゥイは小銭を空へはじいてきれいに受け止め、袋と一緒に闇へ消えた"},
  {n:"npc",who:"赤い覆面のトゥイ",t:"明日また来るぜ！ 練習し直してきな！"},{n:"npc",who:"テーウおばさん",t:"いいんだよ、明日もきっと来る。おばさんが見張っておくよ"}]};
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
  const row=LOY_CARDS.map(k=>{const C=CARDS[k],has=!!own[k];return `<div class="ccard pxc lk ${has?"":"lock"}" style="--rc:${CARD_R.SR.c}" title="${has?esc(C.t):"まだ持っていない"}">${cardArtHTML(C,true)}<small>${has?esc(G.F[C.c].name):"?"}</small></div>`;}).join("");
  const msg=!left?`<b class="goldt">タイ衣装のSRカード 全 ${LOY_CARDS.length} 枚コンプリート！</b> エンディングは招待状からまた見られる · 銅以上で決戦を終えると、またみんなと灯籠流しに行ける`
    :after?`<b>あと ${left} 枚</b> · この決戦は何度でも挑戦できる。「もう一度挑む」で全部集めよう · カードを持っていない子を先に出すと、その子のカードがもらえる`
    :`<b>タイ衣装のSRカード ${got}/${LOY_CARDS.length}</b> · 決戦の報酬は銅 1枚、銀 2枚、金 3枚 · 先に出場した子のカードから順にもらえる · 全部そろうまで何度でも遊べる`;
  return `<div class="lkrow"><div class="lkcards">${row}</div><p class="meta">🎴 ${msg}</p></div>`;}
function gauntHTML(){const L=loyOf(G);if(!L){UI.modal=null;return "";}const R=L.run;
  const head=`<h2>ロイクラトンの夜 水辺の決戦</h2><p class="meta">3人が3試合ずつ連戦。試合の間に体力は全回復せず、負けたら次の選手に交代 · 最後の相手は金ヘルメットの親分 · 得点で変わる3つのエンディング、挑戦は何度でも <button class="btn sm ghost" data-act="loyrules">ルール</button></p>${!R?loyCardRow():""}`;
  const ladder=(cur)=>`<div class="gl">${LOY_LADDER.map((k,i)=>{const lg=R&&R.log[i];const st=lg?(lg.res==="W"?"ok":lg.res==="D"?"dr":"ng"):R&&i===cur?"now":"";
    return `<div class="glr ${st}"><canvas width="40" height="40" data-qsprite="${QK[k].sprite}"></canvas><span><b>${i+1}. ${esc(QK[k].name)}</b><small>${lg?lg.txt:R&&(R.done||i<cur)?"飛ばす（前の選手が敗退）":i===8?"ボス · 3ラウンド":"2ラウンド"}</small></span><i>${lg?(lg.res==="W"?"+"+lg.pts:lg.res==="D"?"+"+lg.pts:"✕"):""}</i></div>`;}).join("")}</div>`;
  if(!R){const pool=gauntPool(),P=L.pick||[];const need=Math.min(3,pool.length);
    return head+`<p><b>選手の順番を選ぶ</b> <small class="meta">（${P.length}/${need}）出場する順にタップ</small></p><div class="gpick">${pool.map(f=>{const i=P.indexOf(f.id);
      return `<button class="gpk ${i>=0?"on":""}" data-act="gpick" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>${isLoyGuest(f)?"ゲスト · ":""}Lv.${f.lvl}</small></span>${i>=0?`<i>${i+1}</i>`:""}</button>`;}).join("")}</div>
      ${pool.length<3?`<p class="meta">ジムの選手が3人未満のため、同じ選手が再び出場する（出場し直すたびに体力は満タン）</p>`:""}
      <div class="center endbtns"><button class="btn primary" data-act="gstart" ${P.length<need?"disabled":""}>決戦開始</button><button class="btn" data-act="closeModal">また今度</button></div>${ladder(-1)}`;}
  if(R.done){const tr=loyTier(R.score,R.boss);return head+`<div class="gres2"><p class="meta">合計得点</p><p class="gsc num">${R.score}</p>${tr?`<span class="pill gold">獲得した賞：${tr.n}</span>`:`<span class="pill">まだ賞に届いていない（銅 ${LOY_TIERS[2][2]})</span>`}
    ${(R.got||[]).length?`<ul class="glist">${R.got.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}${loyCardRow(1)}<p class="meta">最高 ${L.best} · 金 ${LOY_TIERS[0][2]}+（金ヘルメットの親分を倒すことも必要）</p></div>
    <div class="center endbtns">${R.newEnd?`<button class="btn gold" data-act="loyend" data-v="${R.newEnd}">エンディングを見る（新着！）</button>`:loyCanFloat(L)&&L.wish?`<button class="btn gold" data-act="loyfloat">🪷 灯籠流しに行く</button>`:""}<button class="btn primary" data-act="gretry">もう一度挑む</button><button class="btn" data-act="closeModal">ジムに戻る</button></div>${ladder(-1)}`;}
  const f=G.F[R.order[R.slot]];
  return head+`<div class="gnow"><p class="meta">得点 <b class="goldt num">${R.score}</b> · 選手 ${R.slot+1}/3 · 試合 ${R.k+1}/9</p>
    <div class="gcur">${faceImg(f)}<span><b>${esc(f.name)}</b><small>体力 ${Math.round(R.hp)} · スタミナ ${Math.round(R.sta)}</small><div class="meter"><i style="--v:${clamp(R.hp,0,100)}%;--bc:${R.hp>50?"var(--green)":R.hp>25?"var(--warn)":"var(--red)"}"></i></div></span></div></div>
    <div class="center endbtns"><button class="btn primary" data-act="gfight">次の試合へ：第${R.k+1}試合</button><button class="btn" data-act="gquit">決戦を終える（得点は残る）</button></div>${ladder(R.k)}`;}
/* v1.89.24: short lines between bouts — each helmet's first taunt, the hand-over when the next girl steps in, and the boss's own entrance */
const LOY_TAUNT={gang1:"女がスカートで殴り合いか？ ハハハ、勝手に滑って転ぶだろうよ！",gang2:"このジャケットはな、ばばあの店ごと買うより高えんだ。血をつけるなよ",
 gang3:"最初の二人はただの下っ端だ。俺は副団長。赤と黒のヘルメットは誰にも引かねえ",gang4:"この銀ヘルメットは毎朝磨いてる。拳の跡なんざ一度もついたことがねえ。今夜もだ",
 gang6:"親分に会いたきゃ、右腕の俺を倒してからだ。倒したやつはまだいねえがな"};
const LOY_BOSS_IN=[{n:"nar",t:"手下が道を開ける。金ヘルメットの親分が舟を降り、毛皮のコートを手下に放った。金の指輪はどの指にも光っている"},
 {n:"npc",who:"金ヘルメットのボス",t:"手下が何人負けたかなんざ数えてねえ！ 今夜は俺様がこの手で場所代をいただく！"}];
const LOY_BOSS_REPLY={kati:["angry","ムエタイは戦えない人を守るためにあるって、おじいちゃんが言ってました。今夜はわたしが、この市場を守ります！"],mali:["happy","あんなにたくさんの指輪、当たったら痛そう…でも、マリには当てさせません～"],
 rin:["angry","パンチ力は高いですが、足はどの手下よりも遅いです。計算済みです"],ploy:["angry","…おしゃべりだね。嫌いだよ。上がって"],fah:["happy","やっとね！ 一晩じゅう、その金ヘルメットを殴るのを待ってたのよ！"]};
const LOY_OUT={kati:["ごめんなさい…もう無理です。あとはお願いします！","三試合、終わりました！ あとはお願いします！"],mali:["痛い…マリの続き、お願いします。負けないでね～","マリの分はおしまい～ 次はあなたの番ですよ！"],
 rin:["結果は予想以下です。数字を直しておいてください","三試合、計画どおり。引き継げます"],ploy:["…ミスした。あとをお願い","終わり。残りは任せた"],fah:["もう！ まだ気が済んでないのに…ファーの代わりに殴ってきて！","三試合、楽勝よ！ 次の人、手を出して！"]};
const LOY_IN={kati:"バトン、受け取りました！ ここからはわたしです！",mali:"タッチ～ マリが来ましたよ",rin:"了解。残りの数字から始めます",ploy:"休んでて。姉さんが続ける",fah:"ファーの番よ！ どいてどいて！"};
const LOY_IN_GUEST={ploy:"姉さんはこのジムの人間じゃない…でも、今夜は代わりに戦う",fah:"ゲスト、リングに上がるわよ！ 今夜のファーは無料よ！"};
function loyBanter(R,f){const S=[],kind=LOY_LADDER[R.k];R.seenK=R.seenK||{};
  if(R.slot>0&&R.j===0){const pid=R.order[R.slot-1],p=G.F[pid];if(p&&pid!==f.id){const prev=R.log[R.k-1],lost=!prev||prev.res==="L";
    S.push(LOY_OUT[pid]?{n:pid,f:lost?"sad":"happy",l:"thai",t:LOY_OUT[pid][lost?0:1]}:{n:"nar",t:`${p.name}リングを下り、手を合わせて交代する`});
    const gin=isLoyGuest(f)&&LOY_IN_GUEST[f.id];S.push(LOY_IN[f.id]?{n:f.id,f:"angry",l:"thai",t:gin||LOY_IN[f.id]}:{n:"nar",t:`${f.name}代わりにリングへ上がる`});}}
  if(!R.seenK[kind]){R.seenK[kind]=1;
    if(kind==="gang5"){S.push(...LOY_BOSS_IN);const r=LOY_BOSS_REPLY[f.id];S.push(r?{n:f.id,f:r[0],l:"thai",t:r[1]}:{n:"nar",t:`${f.name}答えず、ただガードを上げる`});}
    else if(LOY_TAUNT[kind])S.push({n:"npc",who:QK[kind].name,t:LOY_TAUNT[kind]});}
  return S;}
/* v1.89.24: the event's closing night — float krathongs with the five girls and make a wish (flavour only; nothing changes in the main game) */
const LOY_WISH=[
 {k:"safe",t:"みんなが一年、けがなく無事でありますように",lines:[["kati","happy","わたしも同じことをお願いしました…出かけた人がみんな、毎回ちゃんと家に帰れますようにって"],["ploy","happy","…いいね。選手には一番の願いだ"]]},
 {k:"champ",t:"シリチャイジムが優勝しますように",lines:[["fah","happy","そのお願いなら、もっと練習しなきゃね！ ファーも乗ったわ！"],["rin","flustered","確率はまだ十分ではありません…でも、数字は私が上げます"]]},
 {k:"together",t:"来年も、みんなそろって灯籠を流せますように",lines:[["mali","happy","約束ですよ～ 来年もまた、五人そろって"],["ploy","flustered","…来るよ"]]},
 {k:"heart",t:"恋のお願い（心の中でこっそり）",heart:1}];
const LOY_WISH_HEART={kati:"…マネージャー、何をお願いしたんですか？ 顔が赤いですよ…言わなくてもいいですけど",mali:"何をお願いしたのかな～ マリにはわかりますけど、言いません～",
 rin:"お願いごとに統計的な効果はありません…でも、私と同じ内容なら、かまいません",ploy:"…姉さんも同じことを願った。何かは聞かないで",fah:"ちょっと！ なんでそんなふうに笑うのよ！ ファーのことをお願いしたんでしょ！"};
/* v1.89.24: the wish is answered — a letter from Phra Mae Khongkha with one real blessing, once per year */
const KONGKA={safe:{n:"涼しい流れの祝福",d:"ジムの選手全員の疲労 −20",fx:(G,m)=>roster(G).forEach(f=>f.fatigue=clamp((f.fatigue||0)-20,0,100))},
 champ:{n:"勝利の祝福",d:"ジムの選手全員の士気 +10",fx:(G,m)=>roster(G).forEach(f=>f.morale=clamp((f.morale||0)+10,0,100))},
 together:{n:"豊かさの祝福",d:"ジムの資金 ฿10,000",fx:(G,m)=>{G.cash+=10000;}},
 heart:{n:"心の祝福",d:"振り向いた相手との親密度 +3",fx:(G,m)=>{if(m.hid&&G.F[m.hid])add(G,m.hid,"bond",10); /* add() scales by BOND_MUL (.3) → about +3 */}}};
const kongkaReady=G=>{const L=loyOf(G);return !!L&&L.kongkaS!==(G.season||1);};
const loyWishIds=()=>["kati","mali","rin","ploy","fah"].filter(id=>G.F[id]);
function loyWishOpen(done){const L=loyOf(G);if(!L){done&&done();return;}UI.lwDone=done||null;UI.lwSkip=false;UI.lwT0=performance.now();UI.modal={type:"loywish"};AU.startMusic&&AU.startMusic("date");render();}
function loyWishHTML(){const ids=loyWishIds(),T=LW_TL(ids.length),now=UI.lwSkip?" now":"",L=loyOf(G),prev=L&&L.wish&&LOY_WISH.find(w=>w.k===L.wish);
  if(UI.modal.ph==="float")return `<h2>水辺の灯籠流し</h2><div class="cfxwrap ctwrap" data-act="lwfloatdone" role="button" aria-label="次へ"><canvas class="campcv" width="640" height="360" data-loywish="${ids.join(",")}"></canvas></div><p class="meta center">マネージャーの灯籠がゆっくりと川の真ん中へ流れていく。ちょうどそのとき、大きな花火が夜空に上がった</p>`;
  return `<h2>水辺の灯籠流し</h2><div class="cfxwrap ctwrap" data-act="lwskip" role="button" aria-label="場面を飛ばす"><canvas class="campcv" width="640" height="360" data-loywish="${ids.join(",")}"></canvas></div>
   <p class="meta center lwq wkgo${now}" style="${"--d:"+T.end+"ms"}">五つの灯籠が川の真ん中へ流れていった。次はマネージャーが願う番だ${prev?` · 前回の願いごとは「${esc(prev.t)}"`:""}</p>
   <div class="lwopts">${LOY_WISH.map(w=>`<button class="btn wkgo${now}" style="${"--d:"+T.end+"ms"}" data-act="loywish" data-v="${w.k}">${esc(w.t)}</button>`).join("")}</div>

   <div class="mfoot"><button class="btn wkgo${now}" style="${"--d:"+T.end+"ms"}" data-act="lwclose">また今度</button></div>`;}
function loyWishPick(k){const W=LOY_WISH.find(w=>w.k===k),L=loyOf(G);if(!W||!L)return;L.wish=k;L.wishN=(L.wishN||0)+1;L.floatTok=0;const bless=kongkaReady(G);
  UI.modal={type:"loywish",ph:"float"};UI.lwSkip=true;UI.lwF0=performance.now();AU.sfx&&AU.sfx("level");render();
  UI.lwGo=()=>{UI.lwGo=null;UI.lwF0=0;UI.modal=null;loyWishScene(W,L,bless,k);};setTimeout(()=>{if(UI.lwGo)UI.lwGo();},3800);}
function loyWishScene(W,L,bless,k){
  const S=[{n:"nar",bg:"loy_night",t:`目を閉じ、手を合わせて願った。「${W.t}"`}];let hid=null;
  if(W.heart){const ids=loyWishIds();const top=(G.romance&&ids.includes(G.romance)?G.romance:null)||ids.slice().sort((a,b)=>((G.F[b].bond||0)+(G.F[b].bondX||0))-((G.F[a].bond||0)+(G.F[a].bondX||0)))[0];
    hid=top;S[0].t="目を閉じ、手を合わせて、心の中で静かに願った。五人が同時に振り向いた";S.push({n:top,f:"flustered",l:"thai",t:LOY_WISH_HEART[top]});}
  else for(const [id,f,t] of W.lines)if(G.F[id])S.push({n:id,f,l:"thai",t});
  S.push({n:"nar",t:"もう一度、花火の音が響く。五つの灯籠は寄り添って流れ、川の曲がり角に消えていった"});
  if(bless){const B=KONGKA[k];L.kongkaS=G.season||1;addMail(G,{kind:"event",ev:"kongka",wish:k,hid,from:"川の女神コンカー",title:"川を流れてきた手紙",
      body:`きれいに折られた葉の手紙が、夜明け前からジムの船着き場に流れ着いていた。かすかなジャスミンの香り ·「そなたの灯籠は私のもとに届いた。願いは『${W.t}』。清き心には祝福が授けられる。受け取るがよい」· ${B.n}: ${B.d}${k==="heart"&&hid&&G.F[hid]?` (${G.F[hid].name})`:""}`});}
  save();const done=UI.lwDone;UI.lwDone=null;playScene(S,()=>{AU.startMusic("hub");if(done)done();else render();},{bg:"river",look:"thai"});}
function gauntNextSlot(R){R.slot++;R.j=0;R.k=R.slot*3;R.hp=100;R.sta=100;if(R.slot>=3||R.k>=9)gauntFinish(R);}
function gauntFinish(R){const L=loyOf(G);R.done=true;L.runs=(L.runs||0)+1;L.best=Math.max(L.best||0,R.score);if(R.boss)L.boss=1;R.got=[];
  const tr=loyTier(R.score,R.boss);const order=["bronze","silver","gold"];
  if(tr)L.floatTok=1; /* v1.90.3: each run that reaches bronze+ earns one krathong float — no free replay button */
  if(tr){for(const k of order.slice(0,order.indexOf(tr.k)+1))if(!L.tiers[k]){L.tiers[k]=1;R.newEnd=k;L.endCast=L.endCast||{};L.endCast[k]=[...R.order];L.endBoss=L.endBoss||{};L.endBoss[k]=R.boss?1:0;R.got.push(...loyReward(k,R.order));}const nC={bronze:1,silver:2,gold:3}[tr.k]||1;for(let i=0;i<nC;i++){const c=loyCardDrop(G,R.order);if(c)R.got.push(c);else break;}}
  for(let i=0;i<9;i++)delete G.F["q_evloy_"+i];save();}
function loyReward(k,R0){const out=[];
  if(k==="bronze"){out.push("テーウおばさんが全員にカノムクロックを用意（イベント内の報酬）");if(typeof PETS!=="undefined"&&PETS.otter&&typeof adoptPet==="function"&&!hasPet(G,"otter")){adoptPet(G,"otter",null,(o=>G.F[o]&&G.F[o].camp==="player"?o:"kati")(loyLeadOf(R0)));{const L=loyOf(G);if(L)L.petPend=G.pets.length-1;}out.push("小さなカワウソがジムまでついてきた！（エンディングのあとで名前をつけられる）");}}
  if(k==="silver"){out.push("キャラクターのプロフィールでタイ衣装が解放");}
  if(k==="gold"){out.push("イベントページに「水上マーケットのチャンピオン」の称号");if(typeof loyGold==="function"){const c=loyGold(G);if(c)out.push(c);}}
  return out;}
/* v1.89.27: the first bout a girl wins on the river ring, Auntie Taew sends her Thai dress by letter — a wearable pixel outfit for the main game (looks only) */
const LOY_DRESS_NOTE={kati:"カティの赤い衣装。スカートの縫い目は二重に縫い直しておいたよ。今度はどんなに戦っても破れないからね",mali:"マリの空色の衣装。インターバルにこっそり自分で裾を繕ってたね。だから裏地をもう一枚つけておいたよ",
 rin:"リンの緑の衣装。書いてくれたとおり、ぴったりに直したよ。歩幅が十二センチ広くなってるからね",ploy:"プロイの紫の衣装。去年から仕立てていて、やっと渡せたよ。写真を撮られなくていいときに着るんだよ",
 fah:"ファーの黒と金の衣装。金の糸を増やしておいたよ。ヒジを出したとき、お客さんに騒いでほしいって言ってたからね"};
function loyDressMail(G,f){const L=loyOf(G);if(!L||!f||!LOY_DRESS_NOTE[f.id])return;L.dress=L.dress||{};L.dressMail=L.dressMail||{};if(L.dress[f.id]||L.dressMail[f.id])return;L.dressMail[f.id]=1;
  addMail(G,{kind:"event",ev:"dress",fid:f.id,from:"お寺の前のソムタム屋、テーウおばさん",title:`タイ衣装：${f.name}`,body:`${LOY_DRESS_NOTE[f.id]} · ジム、練習、リングでドット絵の衣装として着られる。衣装だんすで選べる：${f.name}`});}
function gauntAfter(){const L=loyOf(G),R=L&&L.run,F=LASTF;if(!R||!F){UI.modal={type:"gaunt"};render();return;}
  const r=F.result,res=r.win==="D"?"D":r.win==="A"?"W":"L",rds=R.k===8?3:2;let pts=0,txt="";
  if(res==="W"){pts=100+(/KO|น็อก/.test(r.type||"")?60:0)+Math.max(0,rds-F.round)*30+Math.round(Math.max(0,F.A.hp)*.6);txt=/KO|น็อก/.test(r.type||"")?`KO勝ち ラウンド ${F.round}`:"判定勝ち";if(R.k===8)R.boss=1;}
  else if(res==="D"){pts=30;txt="引き分け";}else txt=/KO|น็อก/.test(r.type||"")?`KO負け ラウンド ${F.round}`:"判定負け";
  R.log[R.k]={res,pts,txt};R.score+=pts;if(res==="W")loyDressMail(G,G.F[R.order[R.slot]]);
  if(res==="L")gauntNextSlot(R);
  else{R.hp=Math.min(100,Math.max(0,F.A.hp)+20); /* v1.90.4: +20 between bouts (was +15) now that HP comes back slower between rounds */R.sta=Math.min(100,Math.max(0,F.A.sta)+20);R.j++;R.k++;if(R.j>=3)gauntNextSlot(R);else if(R.k>=9)gauntFinish(R);}
  save();UI.modal={type:"gaunt"};render();}
Object.assign(ACT,{
  goldrematch:()=>{if(!goldRematchReady(G))return;const f=roster(G).find(f=>!f.injury);if(!f){toast("選手が全員けがをしている");return;}G.gangRematchAt=campWeekIndex(G)+4;save();
    playScene([{n:"nar",bg:"gang_hq",t:"朝市の裏の倉庫。薄暗い明かりの下、赤ヘルの子分たちが地図を囲んで座っている。シリチャイジムが入ってくると、全員が飛び上がった"},{n:"npc",who:"金ヘルメットのボス",t:"俺様の縄張りまで来るとはいい度胸だ！ 倉庫の奥を片づけろ、今日は俺様が借りを返す！"}],()=>startQuest({q:"gang",qk:"gang5",rematch:true},f.id,()=>{}),{bg:"gang_hq",look:"fight"});},
  redeem:()=>{const el=document.getElementById("redeemcode");redeemCode(el&&el.value);if(el)el.value="";render();},
  evloy:()=>evStartLoy(),
  gpick:d=>{const L=loyOf(G);if(!L)return;L.pick=L.pick||[];const i=L.pick.indexOf(d.v);if(i>=0)L.pick.splice(i,1);else if(L.pick.length<Math.min(3,gauntPool().length))L.pick.push(d.v);render();},
  gstart:()=>{const L=loyOf(G);if(!L)return;const P=L.pick||[];if(!P.length)return;const order=[0,1,2].map(i=>P[i%P.length]);
    L.run={order,slot:0,j:0,k:0,hp:100,sta:100,score:0,log:[],boss:0};save();render();},
  gfight:()=>{const L=loyOf(G),R=L&&L.run;if(!R||R.done)return;const f=G.F[R.order[R.slot]];const qid=evGang(G,R.k,loyBoost(f,1));
    const bk={id:"bev"+R.k,a:f.id,b:qid,week:G.week,tier:"evloy",rounds:R.k===8?3:2,ev:1,carry:{hp:R.hp,sta:R.sta},bg:"bg_loy_ring.webp"};
    UI.modal=null;const go=()=>openFight2(bk,gauntAfter),S=loyBanter(R,f);save();if(S.length)playScene(S,go,{bg:"loy_night",look:"thai"});else go();},
  gquit:()=>{const L=loyOf(G),R=L&&L.run;if(!R||R.done)return;gauntFinish(R);render();},
  loydress1:d=>{const m=(G.mail||[]).find(x=>x.id===d.v),L=loyOf(G);if(!m||!L)return;L.dress=L.dress||{};L.dress[m.fid]=1;m.done=true;AU.sfx&&AU.sfx("level");toast(`ロイクラトンの夜のタイ衣装を獲得：${G.F[m.fid].name}`);save();render();},
  loydresswear:d=>{const f=G.F[d.v];if(!f||f.camp!=="player")return;f.outfit="loy";AU.sfx&&AU.sfx("ui");save();render();},
  loyrulesok:()=>{const L=loyOf(G);if(L)L.rulesSeen=1;save();UI.modal={type:"gaunt"};render();},
  loyrules:()=>{UI.modal={type:"loyrules"};render();},
  gretry:()=>{const L=loyOf(G);if(!L)return;L.run=null;L.pick=[];render();},
});

/* ===== v1.81: Loy Krathong round 2 — Thai-dress scenes, SR cards, the krathong thief, the otter, Thai dress off-stage ===== */
const LOY_CARDS=["lk_kati","lk_mali","lk_rin","lk_ploy","lk_fah"];
(()=>{
const LOY_HINT="ロイクラトンイベント · 川辺の決戦で入手",LG_HINT="ロイクラトンガチャ · 毎年お祭りの期間だけ開催";
const T=(n,f,t)=>({n,f,l:"thai",t}),N=t=>({n:"nar",t}),P=(who,t)=>({n:"npc",who,t});
Object.assign(CARDS,{
 lk_kati:{c:"kati",r:"SR",ev:1,t:"ロイクラトン祭りの迷子",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("花火の音と、ラムウォンの舞台から流れるルークトゥンが入り混じる。肉団子の屋台の横で、小さな男の子が泣いていた。手には半分つぶれたパンの灯籠"),
  T("kati","sad","マネージャー、あの子、もう十分もあそこに立ってます。誰も声をかけてないんです"),
  N("返事をする前に、カティは人混みを抜けて男の子の前にしゃがんでいた。スカートの裾が地面に広がっている"),
  T("kati","happy","泣かないで。わたしはカティ、あの人はマネージャーさん。とってもやさしいんだよ。一緒にお母さんを探そうね"),
  P("男の子","お母さんがここで待っててって…でも、灯籠を踏まれちゃった。お母さん、きっと怒る"),
  {choice:[{t:"「新しい灯籠を買ってあげる」",fx:G=>{G.cash-=40;add(G,"kati","bond",2);},then:[N("隣の屋台で葉の灯籠を買ってあげると、男の子はスイッチを押したように泣きやんだ"),T("kati","flustered","…マネージャー、知ってますか。おじいちゃんも、こうやって灯籠を買ってくれたんです。わたしがお祭りで迷子になったとき")]},
   {t:"「カティに肩車してもらおう。お母さんが見えるよ」",fx:G=>add(G,"kati","bond",3),then:[N("カティは迷わず男の子を肩に乗せた。スカートを少したくし上げることになったが、本人はまるで気にしていない"),T("kati","happy","高いでしょう！ お母さんを探してね。わたしより目がいいところ、見せて！")]}]},
  P("男の子","待って…お姉ちゃん、水辺のリングでヘルメットの人たちと戦ってた人でしょ！ すっごくかっこよかった！ …あっ、お母さん！ カノムクロックの舟のところにいる！"),
  N("母親は駆け寄って何度もお礼を言い、カティの手にカノムクロックを二袋押しつけた"),
  P("男の子","カティお姉ちゃん…あの人、お姉ちゃんの恋人？"),
  T("kati","flustered","えっ！？ 違うよ！ マネージャーさんだよ！ …まだ、じゃなくて…違います！ ほら、お母さんのところに行って！"),
  N("男の子は手を振って去り、祭りの真ん中には真っ赤な顔のカティが残された。あなたの隣で、手の中のカノムクロックはまだ温かい"),
  T("kati","flustered","…一袋ずつ分けましょう。それと…さっきわたしが言ったこと、気にしないでくださいね。一言、言い間違えただけですから")]},
 lk_mali:{c:"mali",r:"SR",ev:1,t:"急ごしらえのノッパマート",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("ノッパマート・コンテストの出場者を呼ぶ放送が三度目になった。七番が急病で来られないらしい"),
  N("審査員席のテーウおばさんが、金色のタイ衣装のマリに目を留めた。そして、市場の誰もが逃げられないと知っている笑みを浮かべた"),
  P("テーウおばさん","マリ！ あんただよ。衣装も着てる、髪も結ってある、さあ舞台へ！"),
  T("mali","flustered","えっ！？ おばさん、マリは縫い物しかできません。ああいう歩き方は無理です！ マネージャー、助けて！"),
  {choice:[{t:"「行っておいで。もう会場で一番きれいな衣装だ」",fx:G=>add(G,"mali","bond",3),then:[T("mali","flustered","…そんなこと言われたら、断れないじゃないですか。わかりました、出ます！")]},
   {t:"「嫌なら、おばさんに断ってくるよ」",fx:G=>add(G,"mali","bond",2),then:[T("mali","happy","…大丈夫です。そう言ってもらえただけで、勇気が出ました。行ってきます～")]}]},
  N("舞台の上のマリは、長太鼓のリズムからずっと半拍ずれていた。それでも満面の笑みに、客席もつられて笑った"),
  N("そのとき、三番の出場者のたすきが舞台の真ん中で切れた。本人は青ざめて立ちつくす"),
  T("mali","happy","動かないでくださいね、すぐですから～"),
  N("マリは髪に挿していた針を抜き、三十秒でたすきを縫い合わせた。拍手は結果発表のときより大きかった"),
  P("司会者","今年の審査員特別賞は…七番、シリチャイジムのマリさんです！"),
  N("舞台裏。マリは花束をぎゅっと抱え、船着き場の階段であなたの隣に座った"),
  T("mali","flustered","…マネージャー。舞台の上で、審査員さんは一人も見てなかったんです。ずっと、一人だけ見てました"),
  T("mali","flustered","誰かは聞いちゃだめです！ …来年なら聞いてもいいですよ。マリがまた舞台に上がれたら")]},
 lk_rin:{c:"rin",r:"SR",ev:1,t:"船着き場の相性占い",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("船着き場の占い師がリンを手招きした。看板には「手相、鳥肌が立つほど当たる 三十バーツ」"),
  T("rin","happy","三十バーツで精度を検証します。マネージャーは記録をお願いします。当たっていたら丸をつけてください"),
  P("船着き場の占い師","あんたは考えすぎる。夜ふかしで、数字が好き。どう感じてるか、あまり人に言わないね"),
  T("rin","flustered","…四項目のうち三つ。しぐさを読んだのかもしれません。数えません"),
  P("船着き場の占い師","それから…相性の合う相手は、すぐ近くにいると出てるよ。今、隣に立っているくらい近くにね"),
  N("リンはゆっくりとあなたを見た。めがねにろうそくの灯りが映り、目は見えない"),
  T("rin","happy","そういう占いが当たる確率は、隣に立っている人の数によります。今は…一人です"),
  {choice:[{t:"「じゃあ、的中率は百パーセントだ」",fx:G=>add(G,"rin","bond",3),then:[T("rin","flustered","…サンプル数一では結論を出せません！ …でも、このデータは消しません")]},
   {t:"「少し離れるよ。データが中立になるように」",fx:G=>add(G,"rin","bond",1),then:[T("rin","pout","…動かなくていいです。統制変数は元の位置にいてください")]}]},
  T("rin","flustered","…データ不足です。サンプルを増やす必要があります。来年もまた一緒に来てくれますか。再検証のために"),
  N("リンは占いの紙を丁寧に折ってかばんにしまった。いつもなら、レシートはすぐごみ箱に捨てるのに"),
  T("rin","happy","それから、マネージャー、ひとつ記録ミスです。最後の項目は、疑問符ではなく丸です")]},
 lk_ploy:{c:"ploy",r:"SR",ev:1,t:"広告モデル、逃走中",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("船着き場で、紫のタイ衣装の誰かがあなたの後ろに隠れた。カメラマンが三人、別の方向へ走り去っていく"),
  T("ploy","flustered","しっ！ そのまま動かないで。スポンサーに、灯籠を持って二時間も笑顔で立たされてたの"),
  T("ploy","happy","知ってる？ 二時間笑い続けるって、蹴られるより頬が痛いよ"),
  N("プロイはカメラマンが人混みに消えるまであなたの背中に張りつき、それからやっと出てきた"),
  T("ploy","sad","灯籠を持った写真を十年撮ってきた…でも、自分で流したことは一度もない。撮り終わると回収されるから"),
  {choice:[{t:"テーウおばさんの店の灯籠を渡す",fx:G=>{G.cash-=40;add(G,"ploy","bond",3);},then:[N("葉の灯籠を渡すと、プロイは優勝カップを受け取るように両手で受け取った")]},
   {t:"「テーウおばさんの店で、自分で折ろう」",fx:G=>add(G,"ploy","bond",3),then:[N("プロイは生まれて初めて葉の灯籠を折った。花びらの片側がゆがんだが、誰にも直させない"),T("ploy","happy","ゆがんでてもいい。これは私が作ったから")]}]},
  N("プロイは少し震える手で自分でろうそくに火をつけ、しゃがんで慎重に灯籠を水に浮かべた。高価なタイ衣装の裾が半分ぬれた"),
  N("手を合わせている時間は長かった。灯籠が十メートル以上流れていくまで"),
  T("ploy","flustered","…私がこんなに長く祈ってたこと、誰にも言わないで。何を願ったかも聞かないで"),
  T("ploy","happy","願いがかなったら、来年にはわかるよ…もう行こう。カメラマンが戻ってくる")]},
 lk_fah:{c:"fah",r:"SR",ev:1,t:"天灯の対決",hint:LOY_HINT,bg:"loy_night",need:()=>false,steps:[
  N("川辺の広場で、ファーとマリがひとつずつ天灯に火をつけている。高く上がった方が、花火のときにマネージャーの隣に立つという約束だ"),
  T("fah","angry","ファーの方が大きいし、芯も太い！ 圧勝よ！ 降参するなら今のうちよ、マリ！"),
  T("mali","happy","マリのにはお願いごとが書いてあります～ お願いごとのある天灯は必ず高く上がるって、テーウおばさんが言ってました"),
  T("fah","pout","おばさんが勝手に言ってるだけよ！ …あんた、ペン貸して。ファーも書くから"),
  {choice:[{t:"ペンを渡して、見ないでおく",fx:G=>add(G,"fah","bond",3),then:[N("ファーは背を向けて長いこと書いていた。二回線を引いて消し、とても小さな字で書き直した")]},
   {t:"何を書いているのか、こっそりのぞく",fx:G=>add(G,"fah","bond",1),then:[T("fah","angry","見るな！！ …あんたのことじゃないから！ ムエタイのこと！ 全部ムエタイ！")]}]},
  N("ファーの天灯は勢いよく上がり…最初のレインツリーの枝に引っかかった。降りる場所を間違えた星のように、枝の上で瞬いている"),
  N("マリの天灯はその横をゆっくりと優雅に通り過ぎ、小さな点になって、本物の星に紛れた"),
  T("fah","flustered","…今のはなし！ 木がずるいの！ あの木、絶対マリの味方よ！"),
  T("fah","flustered","…わかったわよ、ファーは反対側に立つわ。あんたには両側があるでしょ。どっちに立っても反則じゃないし"),
  N("最初の花火が夜空に開いた。あなたの両側には人が立ち、最後の花火が消えるまで、どちらも動こうとしなかった"),
  T("fah","happy","…来年また勝負よ。木のない場所を選ぶから、あんたも見に来なさい。すっぽかすの禁止！")]},
 // ===== ตู้กาชาลอยกระทง (lg:1) =====
 lg_kati_n:{c:"kati",r:"N",lg:1,t:"マネージャーの葉の灯籠",hint:LG_HINT,bg:"camp",need:()=>false,steps:[
  N("ロイクラトンの日の午後。カティがジムの前でバナナの葉の灯籠を折っている。葉の山は膝の高さまである"),
  T("kati","happy","マネージャー、一緒に折りましょう！ 花びらはこう、半分に折って、楊枝で留めるだけです。簡単ですよ"),
  N("三十分後。カティの灯籠は七つ、どれも同じようにきれいだ。あなたのはひとつ、見た目はヘルメット"),
  T("kati","flustered","…これ、かっこいいです！ お祭りで絶対にかぶりませんよ！ わたし、これを流したいです。わたしの七つと交換してくれませんか？")]},
 lg_kati_r:{c:"kati",r:"R",lg:1,t:"舌をやけどするカノムクロック",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("舟の上のカノムクロック屋から、船着き場じゅうにいい匂いが漂う。減量すると言っていたのに、カティは三皿も買ってきた"),
  T("kati","happy","満月の日は特別です。クルー・デーンもいないし、誰も見てません"),
  N("カティは熱々のひと口目をかじり、まる三秒固まった"),
  T("kati","sad","…あふいです。舌、やけどひまひた。マネージャー、うまくしゃべれまへん"),
  {choice:[{t:"カノムクロックを冷ましてから渡す",fx:G=>add(G,"kati","bond",2),then:[T("kati","flustered","…ありがとうございます。お菓子よりやさしいですね…冷ましてくれた人がです！ お菓子じゃなくて！")]},
   {t:"「クルー・デーンが見てるよ。ちょうど後ろに立ってる」",fx:G=>add(G,"kati","bond",1),then:[N("カティはびくっと振り向いた。後ろには誰もいない"),T("kati","pout","からかいましたね、マネージャー！ このお皿はもう分けてあげません！")]}]}]},
 lg_kati_sr:{c:"kati",r:"SR",lg:1,t:"カティの願いごと",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("真夜中を過ぎ、船着き場は静かになった。残っているのは、岸に引っかかった灯籠のろうそくの灯りだけ"),
  T("kati","happy","毎年、ジムが続きますようにってお願いしてます。もう七年、同じお願いです。何度もお願いすると神様が覚えてくれるって、おじいちゃんが言ってました"),
  T("kati","sad","おじいちゃんが亡くなった年は、流しに来ませんでした。一晩じゅうジムに一人で座ってたんです。外に出たら、ジムまでなくなっちゃう気がして"),
  {choice:[{t:"「今年はもう、ジムはなくならないよ」",fx:G=>add(G,"kati","bond",3),then:[T("kati","flustered","…はい。マネージャーがいますから")]},
   {t:"黙って聞く",fx:G=>add(G,"kati","bond",2),then:[N("カティは無意識のように、そっとあなたの肩にもたれ、そのまま動かなかった")]}]},
  T("kati","happy","だから今年は、新しいお願いをしました。七年で初めてです"),
  T("kati","flustered","…何をお願いしたかは内緒です。でも、マネージャーもその中にいます。それだけ")]},
 lg_mali_n:{c:"mali",r:"N",lg:1,t:"魚のためのパンの灯籠",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("マリはご飯皿ほどの大きさのパンの灯籠を持っている。本物のマリーゴールドが丸ごと飾られている"),
  T("mali","happy","パンの灯籠ですよ。水を汚さないし、魚も食べられます。朝の五時からマリが焼きました～"),
  N("灯籠は二メートルも進まないうちに、何十匹ものナマズに群がられ、ろうそくごと沈んでしまった"),
  T("mali","flustered","…お願いごと、まだ終わってなかったのに！ 魚のおなかの方が、マリのお願いより強いんです！ マネージャー、なんで笑うんですか！")]},
 lg_mali_r:{c:"mali",r:"R",lg:1,t:"採寸の時間",hint:LG_HINT,bg:"camp",need:()=>false,steps:[
  N("マリは朝からジムのみんなのサバイを繕っている。針山には針がびっしり"),
  T("mali","happy","マネージャー、じっとしててください。採寸しますね。来年はタイ衣装を仕立ててあげます。みんなとおそろいですよ"),
  N("巻き尺があなたの肩を回る。マリは小さなノートに数字を書き、胸囲のところで手が止まった"),
  T("mali","flustered","…この数字は特別なページに書いておきました。ノートを見せてって言うのは禁止です！ 一冊まるごと！"),
  {choice:[{t:"「マリの衣装と同じ色にできる？」",fx:G=>add(G,"mali","bond",3),then:[T("mali","flustered","おそろいの空色ですか！？ …できます、もちろんです。お正月までに仕上げますね！")]},
   {t:"「何色でもいいよ。マリが選んで」",fx:G=>add(G,"mali","bond",1),then:[T("mali","happy","じゃあ、マネージャーが一番かっこよく見える色にします～ …つまり、全部の色ですけど")]}]}]},
 lg_mali_sr:{c:"mali",r:"SR",lg:1,t:"川辺のラムウォン",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("船着き場の横の舞台から、懐かしいラムウォンの曲が流れる。タイ衣装の人たちの輪が、灯りの周りをゆっくり回っている"),
  T("mali","happy","マネージャー！ 踊りましょう！ 踊れなくても大丈夫。マリのあとについて歩いて、手首をこう回すだけです～"),
  {choice:[{t:"輪に入る",fx:G=>add(G,"mali","bond",3),then:[N("あなたは一曲ずっと拍子を外していた。でもマリも同じだけ外したので、輪の中で二人だけがぴったりそろっていた")]},
   {t:"「先に横で見てるよ」",fx:G=>add(G,"mali","bond",1),then:[N("マリは一人で二周踊った。あなたの前を通るたび、何も言わずに手を差し出す"),N("三周目、あなたはその手を取った")]}]},
  T("mali","flustered","…満月の夜に一緒に踊った人とは、来年もまた一緒に踊れるって、母が言ってました"),
  T("mali","happy","母の作り話かもしれません。でもマリは、母の言うことは全部信じてます～")]},
 lg_rin_n:{c:"rin",r:"N",lg:1,t:"ピン川の灯籠統計",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("リンは船着き場で数取器を押している。灯籠がひとつ流れるたびに、一回"),
  T("rin","happy","この一時間で1,284個です。発泡スチロール製は3%、去年より9%減りました。このデータは市役所に送ります"),
  T("rin","flustered","…そんな顔をしないでください、マネージャー。私だって灯籠を流します。数え終わってからですが"),
  N("午前一時。リンは自分の小さな葉の灯籠を4,071個目として流し、自分で数取器を押した")]},
 lg_rin_r:{c:"rin",r:"R",lg:1,t:"下手な自撮り",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("マリがリンにスマホを渡し、「タイ衣装の記念に」マネージャーとの写真を撮るように言った"),
  T("rin","flustered","自撮りは初めてです。前面カメラは顔の比率を約30%ゆがめるので、信頼できません"),
  N("一枚目はあごだけ、二枚目は空だけ、三枚目は画面の半分がリンの指だった"),
  {choice:[{t:"スマホを受け取って撮ってあげる",fx:G=>add(G,"rin","bond",3),then:[N("四枚目はうまく撮れた。リンは証明写真のように直立しているが、写真でもわかるほど耳が赤い"),T("rin","flustered","…元のファイルを送ってください。最高画質で。データ保存のためです")]},
   {t:"「三枚目もかわいいよ」",fx:G=>add(G,"rin","bond",2),then:[T("rin","pout","それは指です。顔ではありません…気に入ったなら、残してもいいです。止めません")]}]}]},
 lg_rin_sr:{c:"rin",r:"SR",lg:1,t:"百個目の天灯",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("リンは天灯をじっと持ち、中の空気が温まるのを待っている。唇が小さく数を数えている"),
  T("rin","happy","計算済みです。十分な浮力が出るまで47秒。早く放すと落ちます"),
  T("rin","sad","…子どもの頃は毎年、放すのが早すぎました。一度も上がったことがありません。せっかちだからだと、父に言われました"),
  {choice:[{t:"天灯の反対側を持って一緒に数える",fx:G=>add(G,"rin","bond",3),then:[N("二人で声をそろえて四十七まで数え、同じ瞬間に手を放した")]},
   {t:"「今日は急がなくていい。待ってるから」",fx:G=>add(G,"rin","bond",2),then:[N("リンは落ち着いて数え続け、ちょうど四十七秒で手を放した")]}]},
  N("天灯は少しも傾かず、まっすぐ上がり、ピン川の上に浮かぶ何百もの灯りに加わった"),
  T("rin","flustered","…上がりました。人生で初めてです"),
  T("rin","happy","新しい仮説です。せっかちだったからではなく、一緒に数えてくれる人がいなかったから。毎年、再検証が必要です")]},
 lg_ploy_n:{c:"ploy",r:"N",lg:1,t:"タイ衣装の看板",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("会場の入り口に、高さ三メートルのスポーツドリンクの看板。タイ衣装のプロイが灯籠を持って満面の笑みを浮かべている"),
  N("本人はその看板の下に、キャップとマスク姿で立っていた"),
  T("ploy","flustered","看板をじろじろ見ないで…あの日はすごく眠かった。あの笑顔、四十回撮り直したんだよ"),
  T("ploy","happy","でも、看板と一緒に写真を撮りたいなら止めない。人生で一番の笑顔だから")]},
 lg_ploy_r:{c:"ploy",r:"R",lg:1,t:"十年前のひとつの灯籠",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("プロイは船着き場の端に腰かけて足を垂らし、流れていく灯籠をひとつずつ見つめている"),
  T("ploy","sad","黄金虎ジムに入った最初の年、十二歳だった。みんなは家に帰って家族と灯籠を流した。残ったのは私だけ"),
  T("ploy","sad","タオケーが灯籠を買えって五十バーツくれた。買ったけど、流さなかった。ろうそくが消えるまで、持ったまま座ってた"),
  {choice:[{t:"「今年はもう一人じゃないよ」",fx:G=>add(G,"ploy","bond",3),then:[T("ploy","flustered","…わかってる。言わなくてもいいのに。でも、言ってくれるなら…まあ、いいよ")]},
   {t:"予備のろうそくを一本渡す",fx:G=>add(G,"ploy","bond",2),then:[T("ploy","happy","また消えたときのため？ …準備がいいね。本当にセコンドみたい")]}]}]},
 lg_ploy_sr:{c:"ploy",r:"SR",lg:1,t:"誰も気づかない夜",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("プロイはおもちゃ屋のヒーローのお面をキャップの上から着け、サングラスを襟元に掛けている。誰一人、振り向かない"),
  T("ploy","happy","三時間たっても、写真を頼まれない。こんなふうにお祭りを歩くの、子どものとき以来だよ"),
  N("プロイは肉団子の串を二本食べ、射的でくまのぬいぐるみを取り、あなたが外すたびに声を上げて笑った"),
  {choice:[{t:"「このヒーロー、チャンピオンより射撃がうまいね」",fx:G=>add(G,"ploy","bond",2),then:[T("ploy","happy","だって、中身がチャンピオンだから")]},
   {t:"「お面も似合うけど、外した方がきれいだよ」",fx:G=>add(G,"ploy","bond",3),then:[T("ploy","flustered","…お面をしててよかった。今、顔が真っ赤だから")]}]},
  N("別れ際、プロイはくまのぬいぐるみをあなたの手に押しつけた"),
  T("ploy","flustered","ジムに預かっておいて。みんなが知ってるプロイでいるのに疲れたら、会いに行くから…あなたにじゃなくて、くまにね")]},
 lg_fah_n:{c:"fah",r:"N",lg:1,t:"特大の爆竹",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("ファーは爆竹でいっぱいの布袋を抱え、試合に勝ったばかりのように得意げな顔をしている"),
  T("fah","happy","これ、店で一番大きいやつ！ ここで鳴らして、ファーが来たって市場じゅうに教えてあげるわ！"),
  P("テーウおばさん","銀髪のお嬢ちゃん！ ここで鳴らしたら、おばさんがお尻を叩くよ！ あっちでやりな！"),
  T("fah","pout","…うっす、おばさん。じゃなくて、はい、おばさん。あんた、袋持って。こっそりあっちへ移動するわよ")]},
 lg_fah_r:{c:"fah",r:"R",lg:1,t:"大きな花火",hint:LG_HINT,bg:"loy_night",need:()=>false,steps:[
  N("今夜一番の花火が頭の真上で開いた。店のガラスが震えるほどの音だった"),
  N("ファーは飛び上がり、無意識にあなたの腕をぎゅっとつかんだ"),
  T("fah","flustered","…怖くないから！ 音が大きすぎるのよ！ ファーはただ…あんたが驚かないようにしてるの！"),
  {choice:[{t:"「じゃあ、そのままつかんでて。また驚くかもしれないから」",fx:G=>add(G,"fah","bond",3),then:[T("fah","flustered","…いいわよ！ あんたのためよ！ 完全にあんたのため！"),N("それから十二発の花火が上がったが、ファーは一度も腕を離さなかった")]},
   {t:"「虎のタトゥーのチャンピオンが、花火は怖いんだ」",fx:G=>add(G,"fah","bond",1),then:[T("fah","angry","誰が怖いって！ …誰にも言わないでよ。マリの耳に入ったら、あんたを蹴るから！")]}]}]},
 lg_fah_sr:{c:"fah",r:"SR",lg:1,t:"ふたつの灯籠",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("ファーは灯籠をふたつ持ってきた。ひとつはきれいに整っていて、もうひとつは小さく、葉の縫い目がゆがんでいる"),
  T("fah","happy","きれいな方がファーの。ゆがんでる方は…誰にあげるか決めてないわ。ひとつ余分に作っちゃっただけ"),
  T("fah","sad","子どもの頃、毎年一人で流してたの。いつもふたつ作ってた。誰かが一緒に流してくれるかもって。結局、ふたつとも自分で流したけど"),
  {choice:[{t:"「そのゆがんだ方、もらっていい？」",fx:G=>add(G,"fah","bond",3),then:[T("fah","flustered","…なんでゆがんでる方を選ぶのよ！ …いいわ。それ、一番時間をかけたんだから")]},
   {t:"「今年は二人で流そう」",fx:G=>add(G,"fah","bond",3),then:[T("fah","flustered","…簡単に言ってくれるじゃない、あんた…わかったわよ、二人でね")]}]},
  N("ふたつの灯籠は一緒に流れていった。ゆがんだ方はきれいな方をずっと追いかけ、少しも離れない"),
  T("fah","happy","ほら、小さいのもちゃんと追いついてる。しっかり縫ったからよ。来年もふたつ作るわ。ファーを一人にしないでよ！")]},
 lg_team_ssr:{c:"kati",r:"SSR",lg:1,t:"陰暦十二月、満月の夜",hint:LG_HINT,bg:"river",need:()=>false,steps:[
  N("午前一時。祭りは終わり、船着き場にはシリチャイジムの面々と、川に浮かぶ無数のろうそくの灯りだけが残った"),
  {n:"coach",t:"チャイじいさんは毎年、ワシをここへ連れてきた。ジムも灯籠と同じで、誰かが支えないと沈んじまうって言ってな"},
  T("kati","happy","今年はうちの灯籠が一番遠くまで流れましたよ、クルー・デーン"),
  T("mali","happy","だってマリが折ったんですから！ …カティ先輩も少し手伝ってくれました"),
  T("rin","happy","私の見える範囲では一番遠くです。めがねの性能という制限はありますが"),
  T("ploy","happy","来年もこのジムと一緒に流しに来る。スポンサーもカメラもなしで"),
  T("fah","happy","ファーも来るわ！ 来年はファーの灯籠が一番遠くへ行くんだから！"),
  {choice:[{t:"「来年も、再来年も、毎年ずっと」",fx:G=>{for(const id of ["kati","mali","rin","ploy","fah"])add(G,id,"bond",2);},then:[N("誰も答えなかった。けれど、みんな少しずつ寄り添って座り直した")]},
   {t:"チャイじいさんの古いカメラで集合写真を撮る",fx:G=>{for(const id of ["kati","mali","rin","ploy","fah"])add(G,id,"bond",2);},then:[N("フラッシュが一度光った。できた写真では半分が目をつぶっていたが、誰も撮り直しを許さなかった")]}]},
  N("シリチャイジムの灯籠は見えなくなるまで流れていった。船着き場の最後のろうそくが消えるまで、誰も立ち上がらなかった")]}});

})();
/* v1.89.24: the riverside SR card stories keep their choices, but nothing (bond, cash) leaks into the main game */
(()=>{const mute=st=>(st||[]).forEach(x=>{if(x&&x.choice)x.choice.forEach(o=>{o.fx=()=>{};mute(o.then);});});for(const k of LOY_CARDS)if(CARDS[k])mute(CARDS[k].steps);})();
function loyCardDrop(G,order){G.cards=G.cards||{};const left=LOY_CARDS.filter(k=>!G.cards[k]);if(!left.length)return null;
  const pref=(order||[]).map(id=>"lk_"+id).filter(k=>left.includes(k));const L=loyOf(G);const id=pref[0]||left[((L&&L.runs)||0)%left.length];
  G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false}; /* v1.89.24: event card — no bond or stardust carried into the main game */
  return `新しいSRカード：「${CARDS[id].t}」（アルバムで見られる）`;}
function loyGold(G){const L=loyOf(G);if(!L)return null;return "マネージャーのタイ衣装と灯籠の帽子が解放（いつでも着られる · 設定 › キャラクター編集）";} /* v1.91.117 (Man): the gold tier now dresses the manager */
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
const thiefAgain=G=>"来週また来る";
const tuyOn=G=>!!loyOf(G)&&thiefDaily();
const tuyReady=G=>{const L=loyOf(G);return tuyOn(G)&&L.tuyDay!==todayStr();};
function thiefFix(G){const L=loyOf(G);if(!L)return;loyYear(G);if(L.thiefFrom==null&&L.runs>0&&L.thiefWk==null)L.thiefFrom=absWeek(G);thiefMail(G);tuyMail(G);}
function tuyMail(G){if(!tuyReady(G)||loyOf(G).noTuy===todayStr().slice(0,4))return;if((G.mail||[]).some(m=>m.ev==="tuy"&&!m.done&&!m.expired))return;
  addMail(G,{kind:"event",ev:"tuy",from:"お寺の前のソムタム屋、テーウおばさん",title:"トゥムの弟、トゥイが現れた！",exp:G.week+1,
    body:"マネージャーさん、今度はトゥムじゃないよ、弟の方だ。赤い覆面のトゥイ、兄貴よりたちが悪くてね。灯籠を袋ごと担いでいったよ。出てくるのは今だけだから、強い子たちをよこしておくれ"});}
const campPow=G=>{const R=roster(G).map(f=>ovr(f.a)).sort((a,b)=>b-a).slice(0,3);return R.length?R.reduce((s,x)=>s+x,0)/R.length:8;};
const campLv=G=>{const R=roster(G).map(f=>f.lvl||1).sort((a,b)=>b-a).slice(0,3);return R.length?Math.round(R.reduce((s,x)=>s+x,0)/R.length):1;};
function thiefMail(G){if(!thiefReady(G)||loyOf(G).noThief===(G.season||1))return;if((G.mail||[]).some(m=>m.ev==="thief"&&!m.done&&!m.expired))return;
  addMail(G,{kind:"event",ev:"thief",from:"お寺の前のソムタム屋、テーウおばさん",title:"またトゥムだよ！",exp:G.week+1,
    body:"マネージャーさん、ロイクラトンになると必ず灯籠泥棒のトゥムが出るんだよ。ゆうべもみんなの灯籠から、小銭を袋いっぱいさらっていった。捕まえるのを手伝っておくれ。カノムクロックを焼いて待ってるからね"});}
const THIEF_SCALE={m:1.04,mt:1.07,e:.5}; /* v1.91.7: scaled to the girl who steps up (her stats + half her skill/gear edge), not the camp average — a stand-out fighter no longer flattens him */
function thiefBase(G,f){const g=typeof loyBoost==="function"?loyBoost(f):f,me=ovr(g.a)+(g.camp==="player"?THIEF_SCALE.e*hiddenEdge(g):0);return Math.max(campPow(G),me);}
function evThief(G,f,tuy){const K=QK.gang1,target=Math.max(6,thiefBase(G,f)*(tuy?THIEF_SCALE.mt:THIEF_SCALE.m)),t=Math.min(tuy?19.5:19.2,target),rng=mulberry32((G.seed^(tuy?0x7b3:0x7a1))+absWeek(G)*17);const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);const id="q_evthief";
  const nm=tuy?LOY_TUY.name:LOY_THIEF.name;const o=baseFighter(id,{name:nm,full:nm,div:"X",camp:"quest",color:tuy?"#a8202c":"#6b7a2e",potential:t+2,a});
  o.vet=Math.min(12,Math.max(0,target-ovr(a)));o.nlsk=QSK.gang.slice(0,tuy?3:2);o.sprite=tuy?"thief2":"thief";o.kind="gang1";o.grp="gang";o.lvl=campLv(G)+(tuy?2:1);o.fatigue=0;o.morale=70;G.F[id]=o;return id;}
function thiefHTML(){const pool=gauntPool(),tuy=UI.thiefK==="tuy";return `${tuy?`<h2>赤覆面のトゥイを捕まえろ</h2><p class="meta">3ラウンド、けがなし · トゥムより強く、報酬も多い · 勝つとEXPと星のかけら ✦（負けても少しもらえる）· 期間限定 ${dayTxt(THIEF_DAYS[0])} – ${dayTxt(THIEF_DAYS[1])}、1日1回</p>`:`<h2>灯籠泥棒を捕まえる</h2><p class="meta">2ラウンド、けがなし · 勝つとEXPと星のかけら ✦（負けても残念賞の星のかけら）· トゥムはジムに合わせて強くなる · ロイクラトンの時期だけ、週に1回</p>`}
  <div class="gpick">${pool.map(f=>`<button class="gpk" data-act="thiefgo" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>${isLoyGuest(f)?"ゲスト · ":""}Lv.${f.lvl}</small></span></button>`).join("")}</div>
  <div class="center endbtns"><button class="btn" data-act="closeModal">また今度</button></div>`;}
function thiefGo(fid){const L=loyOf(G);if(!L)return;const f=G.F[fid];if(!f)return;UI.modal=null;const tuy=UI.thiefK==="tuy",X=tuy?LOY_TUY:LOY_THIEF;
  const pre=[...X.pre,f.canon&&LOY_THIEF.line[fid]?{n:fid,f:"angry",l:"thai",t:LOY_THIEF.line[fid]}:{n:"nar",t:`${f.name}船着き場に上がり、袖をまくって構える`}];
  playScene(pre,()=>{const qid=evThief(G,f,tuy);const bk={id:"bthief",a:fid,b:qid,week:G.week,tier:"evloy",rounds:3,ev:1,bg:"bg_loy_ring.webp"};
    openFight2(bk,()=>{const F=LASTF,win=F&&F.result&&F.result.win==="A",ko=win&&/KO|น็อก/.test(F.result.type||"");if(tuy)L.tuyDay=todayStr();else L.thiefWk=absWeek(G);delete G.F.q_evthief;
      for(const m of G.mail||[])if(m.ev===(tuy?"tuy":"thief")&&!m.done)m.done=true;
      const yr=G.season||1,xp=Math.round((win?30+10*yr:10)*(tuy?1.5:1)),du=tuy?(win?(ko?8:6):2):(win?(ko?5:4):1);if(f.camp==="player")gainXP(G,f,xp);G.dust=(G.dust||0)+du;
      /* v1.90.10 (Man): the villagers chip in when you win — Tuy ฿2,000 + ฿1,000 a year (KO +50%), Tum ฿200 */const cash=win?(tuy?Math.round((2000+1000*yr)*(ko?1.5:1)/100)*100:200):0;if(cash)G.cash+=cash;
      const rw=[cash?`お金 +${fmt(cash)}`:"",f.camp==="player"?`${f.name} EXP +${xp}`:"",`星のかけら ✦ +${du}`].filter(Boolean).join(" · ");
      if(win){if(tuy)L.tuyN=(L.tuyN||0)+1;else L.thiefN=(L.thiefN||0)+1;}save();
      playScene(win?[...X.win,{n:"nar",t:tuy?`トゥイを捕まえた ${L.tuyN}回 · ${rw}`:`トゥムを捕まえた ${L.thiefN}回 · ${rw}`}]:[...X.lose,{n:"nar",t:`大丈夫、これも経験 · ${rw}`}],()=>{AU.startMusic("hub");UI.tab="home";save();render();},{bg:"river",look:"thai"});});},{bg:"river",look:"thai"});}
Object.assign(ACT,{
  loyintro:()=>{UI.modal=null;playScene(loyIntro(G),()=>{AU.startMusic("hub");render();},{bg:"river",look:"thai"});},
  loyend:d=>{const E=LOY_END[d.v];if(!E)return;const L=loyOf(G);if(L&&L.run&&L.run.newEnd===d.v)L.run.newEnd=null;UI.modal=null;
    playScene(loyEndSteps(d.v,L&&L.endCast&&L.endCast[d.v],L&&L.endBoss&&L.endBoss[d.v]),()=>{AU.startMusic("hub");const back=()=>{if(L&&L.run&&L.run.done)UI.modal={type:"gaunt"};if(L&&L.petPend!=null){UI.petName=L.petPend;L.petPend=null;save();}render();};
      if(L&&(!L.wish||L.floatTok))loyWishOpen(back);else back();},{bg:"river",look:"thai"});},
  loywish:d=>loyWishPick(d.v),lwfloatdone:()=>{if(UI.lwGo)UI.lwGo();},
  kongka:d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m||m.done)return;const B=KONGKA[m.wish];if(!B)return;m.done=true;B.fx(G,m);save();UI.modal=null;
    playScene([{n:"nar",bg:"river_dawn",t:"マネージャーはジムの前の船着き場へ下りていく。朝もやはまだ晴れず、ゆうべの灯籠が岸に戻ってきていた。ろうそくはとうに消えているが、ジャスミンの香りは残っている"},{n:"nar",t:`手を合わせて川に感謝した · 獲得：${B.n} · ${B.d}`}],()=>{AU.sfx&&AU.sfx("level");render();},{bg:"river_dawn",look:"casual"});},lwskip:()=>{UI.lwSkip=true;render();},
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
    return `<div class="gacha loyg soon"><span><b class="goldt">ロイクラトンガチャ</b> <small>開催 ${dayTxt(LOY_FEST.from)} 〜 ${dayTxt(LOY_FEST.to)} · タイ衣装カード ${all} 枚 · 星のかけらを貯めておこう</small></span><button class="btn sm" disabled aria-disabled="true">🔒 開始 ${dayTxt(LOY_FEST.from)}</button></div>`;}
  if(!loyFest())return "";const own=Object.keys(CARDS).filter(k=>CARDS[k].lg&&(G.cards||{})[k]).length,all=Object.keys(CARDS).filter(k=>CARDS[k].lg).length;
  return `<div class="gacha loyg"><span><b class="goldt">ロイクラトンガチャ</b> <small>開催は ${dayTxt(LOY_FEST.to)} まで · タイ衣装カード ${own}/${all} 種類 · SSR確定まであと ${Math.max(1,LG_PITY-(G.lgPity||0))} 回 · 手に入れたカードはずっとアルバムに残る</small></span><button class="btn sm gold" data-act="gopen" data-v="loy">🏮 ロイクラトンガチャ ${LG_COST}✦</button></div>`;}
function codeContentHTML(){const L=loyOf(G),X=typeof xmasOf==="function"&&xmasOf(G);if(!L&&!X)return "";
  return `<div class="set"><span><b>イベント</b><small>いつでも遊べます</small></span><span class="obtns">${X?`<button class="btn sm" data-act="xmhub">クリスマス ▸</button>`:""}${L?`<button class="btn sm" data-act="loyhub">ロイクラトン ▸</button>`:""}</span></div>`;}
function loyHubHTML(){return `<h2>ロイクラトンの夜 水辺の決戦</h2><p class="meta">一年中遊べます · オープニングと見たエンディングはここから</p><div class="center endbtns col">${evMailAct({})}</div>${loyGachaHTML()}`;}
Object.assign(ACT,{
  loygacha:()=>{const r=loyPull(G);if(!r){if(loySoon())toast(`ロイクラトンガチャの開始日：${dayTxt(LOY_FEST.from)}`);else if(!loyFest())toast("ロイクラトンガチャは終了。また次のお祭りで");return;}AU.sfx&&AU.sfx(["SSR","SR"].includes(CARDS[r.id].r)?"level":"ui");save();UI.modal={type:"gacha",res:r};render();},
  loyhub:()=>{UI.modal={type:"loyhub"};render();},
  xmhub:()=>{const m=(G.mail||[]).find(x=>x.kind==="event"&&x.ev==="xmas");if(m)ACT.mopen({v:m.id});else{UI.modal={type:"xmhub"};render();}}, /* v1.91.520 (Man): the Christmas event was missing from the code list */
});
// v1.86: card levels — longer stories, a Lv.2 epilogue and a Lv.3 special scene (and a minigame on the SSR cards)
// choices here carry no bond effects: cards can be replayed, the bond comes from levelling the card up
const cN=t=>({n:"nar",t}),cP=(who,t)=>({n:"npc",who,t});
const CARD_LV={
 g_kati_sr:{main:[cN("絵の下に、震えた手書きの文字があった。「このベルトは、ジムを見捨てない者に」"),{n:"kati",f:"sad",l:"casual",t:"おじいちゃん、病気が重くなってから書いたんです。わたし、今日初めて気づきました"},{n:"kati",f:"happy",l:"casual",t:"じゃあこのベルト、もうわたしだけのものじゃないですね。マネージャーも、ジムを見捨てませんでしたから"}],lv2:[cN("翌朝、ベルトの絵は額に入れられ、練習場の入り口の上に掛けられていた"),{n:"coach",t:"カティ、なんでこの絵をここに掛けた"},{n:"kati",f:"happy",l:"casual",t:"毎朝みんなに見てもらうためです、クルー・デーン。何のために練習してるのかを"},{n:"coach",t:"…チャイじいさん、きっと笑ってるな。孫娘が自分にそっくりの頑固者で"}],lv3:[cN("ある夜、カティはおじいさんの絵を手に、市場の奥の銀細工の店へあなたを引っぱっていった"),{n:"kati",f:"happy",l:"casual",t:"おじさん、この絵のとおりにベルトを作れますか？ 本物の金じゃなくてもいいんです"},cP("銀細工師","この絵…チャイの字じゃないか。四十年前、まったく同じものを頼みに来たんだ。だが、金が足りなくてな"),{n:"kati",f:"sad",l:"casual",t:"おじいちゃんが…頼みに来たんですか"},cP("銀細工師","あの日からずっと、型を取ってある。あいつが戻ってくる日を待ってな"),{choice:[{t:"「今日は、お孫さんが代わりに来ました」",then:[{n:"kati",f:"flustered",l:"casual",t:"…マネージャーがそんなこと言うから、お店で泣いちゃうじゃないですか"}]},{t:"黙ってカティの代わりに手付金を払う",then:[cN("あとで気づいたカティは、あなたの肩を軽く三回たたき、ジムに着くまでずっと腕に抱きついていた")]}]},cN("シリチャイジム最初の模造ベルトが、チャイじいさんの写真の横に置かれた。本物が並ぶ日を待っている"),{n:"kati",f:"happy",l:"casual",t:"おじいちゃん、あともう少しだよ。マネージャーとわたしが、本物を持ってくるからね"}],lv3t:"最初のベルト"},
 g_mali_sr:{main:[{n:"mali",f:"flustered",l:"casual",t:"…マネージャーがやさしいって書いたところまで読んだなら、もういいです。本当のことですから"},cN("マリは手紙を封筒に入れたが、まだ封はしない"),{n:"mali",f:"sad",l:"casual",t:"毎月、母に手紙を書いてるんです。でも、一通も出したことがありません。読んだら心配するから。どの手紙も、けがの話ばかりで"},{n:"mali",f:"happy",l:"casual",t:"今月は出してもいいかなって。マネージャーが最後に何か書いてくれるなら～"}],lv2:[cN("二週間後、郵便屋さんが水色の封筒をジムに届けた。宛名はマリ"),{n:"mali",f:"happy",l:"casual",t:"母からお返事が来ました！！ …「娘の面倒を見てくれるマネージャーさんにお礼を伝えてね」って"},{n:"mali",f:"flustered",l:"casual",t:"マネージャー、マリの手紙の最後に何を書いたんですか！？ マリの恋人かって、母に聞かれてます！"}],lv3:[cN("日曜の朝、ジャスミン柄のブラウスを着た中年の女性がジムの入り口に立っていた。大きな重ね弁当を提げている"),{n:"mali",f:"flustered",l:"casual",t:"お母さん！？ どうやって来たの、先に言ってよ！"},cP("マリのお母さん","娘が本当に元気にしてるか、見に来たんだよ。手紙に太ったって書いてあったから、この目で確かめないとね"),cN("マリのお母さんは午後じゅうリングの横に座り、マリのミット蹴りを見ていた。一言も言わずに"),cP("マリのお母さん","お父さんよりきれいに蹴るね…もう心配しない。でも、ご飯は三食ちゃんと食べるんだよ"),{choice:[{t:"「食事は三食、きちんと見ておきます」",then:[{n:"mali",f:"happy",l:"casual",t:"お母さん！ 聞いた？ マネージャーが約束してくれたよ～"}]},{t:"マリのお母さんを誘い、ジムのみんなでご飯を食べる",then:[cN("五段の弁当は十分で空になった。クルー・デーンはカレーの作り方を三つも教わっていた")]}]},{n:"mali",f:"happy",l:"casual",t:"今日はマリの今年一番の日です。試合に勝った日よりも"}],lv3t:"お母さんがジムに来た日"},
 g_rin_sr:{main:[cN("リンはもう一本ペンを取り、Xの後ろの疑問符に線を引いた"),{n:"rin",f:"happy",l:"casual",t:"どんな値も代入してみました。給料、名声、チャンス。どれを入れても等式は成り立ちません"},{n:"rin",f:"flustered",l:"casual",t:"試していない値は、ひとつだけです。でも、紙に書く勇気がありません"}],lv2:[cN("翌日、同じ紙が映像室のホワイトボードに貼られていた"),cN("最後の行が直されている。「X＝このジム」。ただし「このジム」の下に、消しきれていない別の言葉がある"),{n:"rin",f:"flustered",l:"casual",t:"…消した言葉を読もうとしないでください。インクがにじんだだけです"}],lv3:[cN("リンからチャットで予定表が届いた。件名は「野外実験 第1回」"),{n:"rin",f:"happy",l:"casual",t:"仮説は、同じカフェに二人で五回行けば、変数Xは定数になる、です。データ収集が必要です"},cN("一回目、リンはすべてを書きとめた。三回目には減り、五回目にはノートを開くのも忘れていた"),{n:"rin",f:"flustered",l:"casual",t:"…五回目のデータがありません。あなたの話を聞いていて、書くのを忘れました"},{choice:[{t:"「じゃあ、あと五回やり直さないと」",then:[{n:"rin",f:"happy",l:"casual",t:"同意します。科学的には、結果は再現できなければなりません"}]},{t:"「それで、実験の結果は？」",then:[{n:"rin",f:"flustered",l:"casual",t:"結論です。Xは定数でした。値は教えません"}]}]},{n:"rin",f:"happy",l:"casual",t:"第一回から第五回の実験記録は、鍵のかかる引き出しに保管しています。機密データです"}],lv3t:"仮説の検証"},
 g_ploy_sr:{main:[cN("プロイは急いで写真をかばんにしまったが、立ち去ろうとはしなかった"),{n:"ploy",f:"happy",l:"casual",t:"母さんは二年目から試合を見に来なくなった。心臓がもたないって。でも試合のたびに電話で、勝ったか負けたか聞いてくる"},{n:"ploy",f:"flustered",l:"casual",t:"これを知ってるのは私たち二人だけ。誰にも言わないで。特にファーには"}],lv2:[cN("プロイの次の試合。会場の一番後ろに、つばの広い帽子で顔を隠した女性が立っていた"),cN("プロイは勝った。そして審判より先に、会場の後ろへ頭を下げた"),{n:"ploy",f:"happy",l:"casual",t:"知ってるよ。母さんにチケットを送ったの、あなたでしょ…隠さなくていい。母さんが全部話してくれた"}],lv3:[cN("プロイに呼び出されたのは、町の古い写真館。二十年前に、あの写真を撮った店だ"),{n:"ploy",f:"happy",l:"casual",t:"母さんが、昔の写真の隣に新しいのを置きたいって。だから来た…でも、一人で撮るのは嫌なんだ"},cP("カメラマン","お連れの方、もう少し寄ってください。そうそう。お嬢さんは笑って、試合に勝ったときみたいに"),{n:"ploy",f:"flustered",l:"casual",t:"勝ったときみたいに…？ 勝って笑ったこと、ないんだけど…これでいい？"},{choice:[{t:"シャッターの瞬間にこっそり変な顔をする",then:[cN("プロイは声を上げて笑った。その瞬間にシャッターが切られ、これまでで一番の笑顔が写った")]},{t:"じっと立って、普通にほほえむ",then:[cN("きちんとした、きれいな写真になった。プロイは長いこと見つめ、もう一枚頼んだ。二枚目の彼女は、あなたの肩に頭を預けていた")]}]},{n:"ploy",f:"happy",l:"casual",t:"かばんの中の写真が二枚になった。古い方は、私の代わりに怖がってくれた人。新しい方は、隣に立ってくれる人"}],lv3t:"二枚目の写真"},
 g_fah_sr:{main:[cN("ファーは虹がすっかり消えるまで見つめてから、やっと振り向いた"),{n:"fah",f:"happy",l:"casual",t:"お母さん、雨の中で踊るのが好きだったの。ずぶぬれで笑って。お父さんは変だって言ったけど、ファーは最高にかっこいいと思ってた"},{n:"fah",f:"flustered",l:"casual",t:"今でも雨が降ると、広場の真ん中に立ちたくなるの。でも、ジムのみんなに変だって言われそうで"}],lv2:[cN("ある午後、大雨が降った。ファーは黙って広場を見つめている"),cN("あなたは先に雨の中へ出て、手を振って呼んだ"),{n:"fah",f:"happy",l:"casual",t:"あんた、どうかしてる！！ …待って、ファーも行く！！"},{n:"fah",f:"flustered",l:"casual",t:"寒っ…でも、こんなに楽しいの、久しぶりよ"}],lv3:[cN("雨季の最初の雨。ファーがみんなを引っぱり出し、シリチャイジムは全員で広場の真ん中に立っていた"),{n:"fah",f:"happy",l:"casual",t:"ファーの決まり！ 年の最初の雨では、みんな踊ること！ 屋根の下に逃げるの禁止！"},{n:"coach",t:"お前ら、全員風邪ひくぞ…まあいい、ワシも一曲だけ踊ってやる"},{choice:[{t:"ロボットダンスをファーに見せる",then:[{n:"fah",f:"happy",l:"casual",t:"アハハハ、あんた、世界一下手！ もう一回！ もう一回！"}]},{t:"ファーの手を取って広場を回る",then:[{n:"fah",f:"flustered",l:"casual",t:"…回るの速すぎ！ …離さないでよ"}]}]},cN("夕暮れに雨がやみ、また川に虹がかかった。ファーは誰にも指さして教えなかった。もうみんな、一緒に見ていたから"),{n:"fah",f:"happy",l:"casual",t:"お母さん…ファーと一緒に変になってくれる人、見つけたよ"}],lv3t:"雨の中のダンス"},
 g_team_ssr:{main:[{n:"coach",t:"このフィルムはな、ジムがつぶれかけた日に、チャイじいさんが買ったんだ。ジムを立て直した連中の集合写真のために、取っておくってな"},{n:"kati",f:"sad",l:"casual",t:"…おじいちゃん、こんな日が来るって知ってたんですか"},{n:"coach",t:"知りはしなかったさ。ただ信じてた。それは時々、知ってるより強いんだ"}],lv2:[cN("フィルムが写真館から戻ってきた。みんなで引き伸ばした写真を囲む"),{n:"mali",f:"happy",l:"casual",t:"マリ、目をつぶってます！！ なんで誰も教えてくれないんですか！！"},{n:"rin",f:"happy",l:"casual",t:"数えました。この写真は全員が100%笑っています。クルー・デーンだけは60%ですが"},{n:"coach",t:"これでも精いっぱい笑ってるんだ。ワシの顔はこうなんだよ"}],lv3:[cN("集合写真からちょうど一年。クルー・デーンがチャイじいさんの古い太鼓を広場の真ん中に引っぱり出した"),{n:"coach",t:"チャイじいさんの頃は、毎年みんなで太鼓に合わせてサンドバッグを蹴った。拍子を外したやつは、一週間皿洗いだ"},{n:"kati",f:"happy",l:"casual",t:"覚えてます！ わたし、毎年外しました。手がふやけるまでお皿を洗ってました"},cN("全員がサンドバッグの前に立つ。そして太鼓のばちは、マネージャーの手に押しつけられた"),{n:"coach",t:"今日の太鼓はマネージャーだ。拍子が狂ったら、皿洗いはマネージャーだからな"},{n:"kati",f:"happy",l:"casual",t:"マネージャー！ 最初の一打、お願いします！"}],lv3t:"ジムがひとつになる拍子",mg:"bag",mgt:"ジムのみんなのために太鼓で拍子を取る"},
 g_mali_ssr:{lv2:[cN("二週間後、チャイヤーから大きな小包がジムに届いた。宛名はマリではなく「マネージャー様」"),cN("中には塩卵が二パック、えびの唐辛子味噌がひと瓶、そして大きな字の手紙"),cN("「マネージャーさんへ。お隣の子に書いてもらっています。マリに早く寝るように伝えてね。それから、電話のたびにうちの娘が笑っています。ありがとう」"),{n:"mali",f:"pout",l:"casual",t:"母、マリよりマネージャーにたくさん送ってます！ …すねてませんよ。ほんの少しだけです"}],lv3:[cN("チャックプラ祭りの季節。マリはまたあなたを実家に誘った。今度はお母さんが祭りにソムタムの店を出している"),cP("マリのお母さん","お客さんでいっぱいだよ！ マリはその臼、マネージャーさんはこの臼、急いでね！"),{n:"mali",f:"happy",l:"casual",t:"マネージャー、ソムタムをつけますか？ できなくても大丈夫。お祭りの太鼓に合わせてつけばいいんです"},{n:"mali",f:"happy",l:"casual",t:"いきますよ！ 最初の一杯！"}],lv3t:"マリのお母さんのソムタム屋",mg:"somtam",mgt:"お祭りでマリのお母さんのソムタム作りを手伝う"},
 g_rin_ssr:{lv2:[cN("リンは毎晩、新しいノートを書いている。でも数字はひとつもない"),{n:"rin",f:"happy",l:"casual",t:"気持ちの記録です。今日はカティがご飯を焦がし、マリはむせるほど笑い、クルー・デーンはこっそり猫にえさをあげていました"},{n:"rin",f:"flustered",l:"casual",t:"このページは、あなたのために空けてあります…何を書いてもいいです。分析しません。約束します"},{n:"rin",f:"flustered",l:"casual",t:"…少しだけ分析しました。字が右に傾いています。楽観的な人ということです"}],lv3:[cN("リンが太鼓のばちを二本と紙を一枚持って練習場に来た。紙には「実験1：計画禁止」とある"),{n:"rin",f:"happy",l:"train",t:"太鼓をでたらめに打ってください。予告は要りません。私は直感だけで蹴ります"},{n:"coach",t:"メガネが計画なしで練習だと。世界が終わるんじゃねえか"},{n:"rin",f:"flustered",l:"train",t:"クルー・デーンは静かにしてください！ …準備できました。何が来るか、まったくわかりませんが"}],lv3t:"計画のない実験",mg:"bag",mgt:"太鼓をでたらめに打ち、リンに直感で蹴ってもらう"},
 g_ploy_ssr:{lv2:[cN("日曜の朝、プロイのお母さんが三段弁当を持ってジムに来た"),cP("プロイの母","小さい頃のプロイはね、暗いのが怖くて、十二歳まで電気をつけて寝ていたんですよ。内緒にしてくださいね"),{n:"ploy",f:"flustered",l:"casual",t:"母さん！！ …覚えないで。今すぐ頭から消して"},{n:"ploy",f:"happy",l:"casual",t:"…たまには母さんの家にも寄って。勝ったときの写真を全部取ってあるの。あなたが写ってるのを見せたいんだって"}],lv3:[cN("プロイはあなたをお母さんの家に連れていった。壁には最初の試合からの写真。部屋の隅には、革が破れて中綿の見える小さなサンドバッグがある"),{n:"ploy",f:"happy",l:"casual",t:"私の最初のサンドバッグ。小さい頃は、母さんが手拍子をしてくれて、それに合わせてヒザを入れてた"},cP("プロイの母","もう手拍子は無理なのよ、手首が年でね。マネージャーさん、代わりに太鼓をお願いできますか"),{n:"ploy",f:"flustered",l:"train",t:"…このサンドバッグを打つのは二十年ぶり。拍子、お願いね"}],lv3t:"プロイの最初のサンドバッグ",mg:"bag",mgt:"プロイのお母さんの手拍子のように、ヒザの拍子を取る"},
 g_kati_ssr:{lv2:[cN("次の試合のあと、カティが手首を見せてきた。細い白い糸が結んである。おじいさんのモンコンの古い糸だ"),{"n":"kati","f":"happy","l":"casual","t":"二本に分けたんです。一本はわたしの…もう一本はマネージャーの。手を出してください"},{"n":"kati","f":"flustered","l":"casual","t":"ほどいちゃだめですよ。モンコンの糸は、もう要らなくなったときに自然に切れるって、おじいちゃんが言ってました"}],lv3:[cN("年に一度のお寺のお祭り。村の人たちは、シリチャイジムに開幕のワイクルーを頼んだ。だが太鼓の打ち手が来ない"),{"n":"kati","f":"happy","l":"thai","t":"マネージャー、太鼓を打ってもらえますか？ 小さい頃おじいちゃんが打ってくれたみたいに、ゆっくりした拍子で"},{"n":"kati","f":"flustered","l":"thai","t":"マネージャーの太鼓に合わせて舞いますね。準備できました！"}],lv3t:"おじいさんのワイクルーの太鼓",mg:"bag",mgt:"お寺のお祭りの開幕に、カティのワイクルーの太鼓を打つ"},
 g_fah_ssr:{lv2:[cN("ファーがポラロイド写真を差し出した。嵐のあとの朝の空。右下に大きなサインがある"),{n:"fah",f:"happy",l:"casual",t:"あの朝に撮ったの。一番きれいな空は、嵐のあとの空よ。取っておきなさい。なくすの禁止"},{n:"fah",f:"flustered",l:"casual",t:"それと…今年の雨季、夜に雷が鳴ったら、ドアをノックしに来てもいい？ 怖いんじゃないから。聞いてるだけ"}],lv3:[cN("また嵐が来た。けれど今度のファーは、太鼓を事務室の真ん中に引っぱってきた"),{n:"fah",f:"happy",l:"casual",t:"思いついたの！ 雷が鳴ったら、あんたがもっと大きく太鼓を打つ。ファーは太鼓に合わせて蹴るわ"},{n:"fah",f:"happy",l:"train",t:"そうすれば、聞こえるのはあんたの太鼓だけ。雷なんて聞こえない。頭いいでしょ！"},{n:"fah",f:"flustered",l:"train",t:"始めるわよ！ 雷が来た！"}],lv3t:"雷を消す太鼓",mg:"bag",mgt:"雷の音を太鼓で消して、ファーに蹴ってもらう"},
 lg_kati_sr:{lv2:[cN("翌朝、カティの小さな灯籠が船着き場の下の岸に引っかかっていた。ろうそくは消えている"),cN("灯籠の底に、小さく折られた紙があった。半分ぬれていて、読めるのは一言だけ。「マネージャー」"),{n:"kati",f:"flustered",l:"thai",t:"読まないでください！！ …神様はもう読みましたから、マネージャーは読まなくていいんです！"}],lv3:[cN("次の年のロイクラトン。カティは灯籠をふたつ持ってきた。ひとつにはおじいさんの名前、もうひとつにはジムの名前"),{n:"kati",f:"happy",l:"thai",t:"今年はもう、お願いはしません。お礼を言いに来ました"},{n:"kati",f:"sad",l:"thai",t:"ジムが続いてること、ありがとう。おじいちゃんがマネージャーを連れてきてくれたこと、ありがとう…わたし、本当におじいちゃんのおかげだと思ってるんです"},{choice:[{t:"「じゃあ今年は、代わりにお願いしておくよ」",then:[{n:"kati",f:"flustered",l:"thai",t:"何をお願いしたんですか、マネージャー…言わなくていいです！ 照れて、ここで倒れちゃいそうです"}]},{t:"カティとふたつのろうそくに火をつける",then:[cN("風が強く、ろうそくは三度消えた。二人で手をかざして、やっと火がついた")]}]},cN("ふたつの灯籠は一緒に流れていった。おじいさんの名前が先を行き、ジムの名前があとに続く"),{n:"kati",f:"happy",l:"thai",t:"来年は三つ作ります。三つ目にはマネージャーの名前を書きますね"}],lv3t:"カティのふたつの灯籠"},
 lg_mali_sr:{lv2:[cN("次の年。同じラムウォンの舞台、同じ曲。マリは宵のうちから輪の端で待っていた"),{n:"mali",f:"happy",l:"thai",t:"ほら！ 母の言ったとおりでした！ 今年もまた一緒に踊れますよ～"},{n:"mali",f:"flustered",l:"thai",t:"…今年はマネージャー、拍子も合ってます。こっそり練習したでしょう"}],lv3:[cN("ラムウォンの主催者がマリを探しに来た。輪を導く踊り手が、急病で来られなくなったのだ"),cP("ラムウォンの主催者","黄色い衣装のお嬢さん、代わりに輪を導いてくれないかい？ もう二年、きれいな踊りを見てきたからね"),{n:"mali",f:"flustered",l:"thai",t:"マリですか！？ 母のまねをして踊ってるだけで、習ったことは…"},{choice:[{t:"「輪の中でマリが一番きれいだよ。行っておいで」",then:[cN("マリは震える手で輪の先頭に立った。けれど曲が始まると、輪はみんな彼女の手に合わせて回りだした")]},{t:"「最前列で踊ってるよ」",then:[cN("あなたは一番前で踊った。マリは一拍ごとにあなたを見て、輪を導いていることなど忘れていた")]}]},cN("曲が終わると、広場じゅうから拍手が起こった。主催者がジャスミンの花輪をひとつ手渡した"),{n:"mali",f:"happy",l:"thai",t:"これ、母に持って帰ります…それと、半分はマネージャーのです～"}],lv3t:"輪を導く踊り手"},
 lg_rin_sr:{lv2:[cN("次の夜、リンから表のファイルが届いた。名前は「天灯の実験結果_v2」"),{n:"rin",f:"happy",l:"thai",t:"一人でさらに三つ、天灯を放してみました。三つとも落ちました"},{n:"rin",f:"flustered",l:"thai",t:"統計的な結論です。天灯が上がる変数は、あなたでした。来年もまた一緒に数えてください"}],lv3:[cN("次の年のロイクラトン。リンは段ボール箱に天灯を百個入れて現れた"),{n:"rin",f:"happy",l:"thai",t:"ひとつ目はもう上がりました。残り九十九個は、上がらなかった年の埋め合わせです。逆算済みです"},cN("二時間後。二人で四十七まで数えること、九十九回。天灯はすべてまっすぐ上がった"),{choice:[{t:"「最後のひとつは、逆に数えてみる？」",then:[{n:"rin",f:"happy",l:"thai",t:"四十七から逆に…やったことがありません。新しい変数ですね。興味深いです"}]},{t:"「最後のひとつは、リンが放したいときに放して」",then:[{n:"rin",f:"flustered",l:"thai",t:"…数えなくていいんですか。数えずに何かを放したことは、一度もないんですが"}]}]},cN("百個目の天灯が上がり、星に紛れて見分けがつかなくなった"),{n:"rin",f:"happy",l:"thai",t:"百個、完了です…来年はまた一から数えましょう。一緒に"}],lv3t:"百個目の天灯"},
 lg_ploy_sr:{lv2:[cN("次の週。ロイクラトンのくまのぬいぐるみが、シリチャイジムのトロフィー棚に座っていた"),cN("ある日、くまが消え、代わりに書き置きがあった。「一晩だけ抱いて寝るために借ります。明日の夜に返します ― ヒーロー」"),{n:"ploy",f:"flustered",l:"thai",t:"…知らないよ。どこのヒーローだろうね"}],lv3:[cN("次の年のロイクラトン。シリチャイジムの入り口に、ヒーローのお面がふたつ置いてあった。書き置きには「九時、お寺の前」"),{n:"ploy",f:"happy",l:"thai",t:"今年はヒーローが二人。これで二人とも気づかれない"},cN("二人のヒーローは会場をくまなく歩いた。プロイは八歳の子に的当てで負けたが、一言も文句を言わなかった"),{choice:[{t:"花火のときにお面を外そうと誘う",then:[{n:"ploy",f:"flustered",l:"thai",t:"…誰かに気づかれたら？"},cN("誰も振り向かなかった。みんな花火を見上げている。プロイを見ていたのは、あなただけだった")]},{t:"お面のまま花火を見る",then:[{n:"ploy",f:"happy",l:"thai",t:"花火を見るヒーロー。写真もなし、サインもなし…今夜がもっと長ければいいのに"}]}]},{n:"ploy",f:"happy",l:"thai",t:"来年も同じようにね。ヒーローは二人。ほかの人は連れてこないで"}],lv3t:"二人のヒーロー、お祭りに戻る"},
 lg_fah_sr:{lv2:[cN("お祭りのあと、ファーからチャットで写真が届いた。水路の先の水門に、ふたつの灯籠がくっついて引っかかっている"),{n:"fah",f:"happy",l:"thai",t:"ほら！ 最後までくっついてたのよ。ファー、見に行ってきたの。二キロも歩いたんだから！"},{n:"fah",f:"flustered",l:"thai",t:"…心配だったからじゃないわよ。ゆがんだ方が無事か、知りたかっただけ"}],lv3:[cN("次の年のロイクラトン。ファーは昼からジムの縁側で灯籠を縫っていた。今度は三つある"),{n:"fah",f:"pout",l:"thai",t:"聞かないで！ …わかったわよ、三つ目はあんたの。自分でも縫いなさいよ。ファーは半分しか縫ってないから"},cN("三つ目の灯籠は、去年のゆがんだものよりさらにゆがんでいた。ファーは涙が出るまで笑った"),{choice:[{t:"「ゆがんでた方が、誰のかすぐわかる」",then:[{n:"fah",f:"happy",l:"thai",t:"それもそうね！ 川じゅう探しても、こんなに不細工なのはひとつだけよ"}]},{t:"「まっすぐに縫うの、手伝ってくれる？」",then:[{n:"fah",f:"flustered",l:"thai",t:"…手を取って一緒に縫ってあげてもいいわ。ファーがやさしいって、誰にも言わないでよ"}]}]},cN("三つの灯籠が並んで流れていった。きれいなひとつが先を行き、ゆがんだふたつがぴったりついて、少しも離れない"),{n:"fah",f:"happy",l:"thai",t:"もう誰も一人で流さなくていいのね。ファーも、ゆがんだ灯籠も"}],lv3t:"三つ目の灯籠"},
 lg_team_ssr:{lv2:[cN("ロイクラトンの夜の集合写真ができあがった。フラッシュのせいで、全員そろって赤い目をしている"),{n:"fah",f:"happy",l:"thai",t:"アハハハ、みんなおばけみたい！ ファー、この写真が一番好き！"},{n:"ploy",f:"happy",l:"thai",t:"一枚もらえるかな…何かに使うわけじゃない。取っておくだけ"}],lv3:[cN("次の年。市役所がシリチャイジムに、大灯籠の行列の先頭で長太鼓隊を務めてほしいと頼んできた"),{n:"coach",t:"太鼓隊は全員同じ拍子で歩くんだ。外したら町じゅうに見られるぞ"},{n:"rin",f:"happy",l:"thai",t:"曲は分析済みです。一分間に132拍。誤差は三十ミリ秒までです"},{n:"fah",f:"happy",l:"thai",t:"ファーが一番大きい太鼓を打つ！"},{n:"ploy",f:"flustered",l:"thai",t:"…私は先頭で旗を持つだけでいい。踊らないから"},cN("マネージャーは先導の太鼓を任された。隊の全員が待っている"),{n:"kati",f:"happy",l:"thai",t:"マネージャー！ 最初の一打、お願いします！"}],lv3t:"シリチャイジムの長太鼓隊",mg:"bag",mgt:"長太鼓を打って行列を導く"},
};
Object.entries(CARD_LV).forEach(([id,X])=>{const C=CARDS[id];if(!C)return;if(X.main&&!C.mainDone){C.steps=C.steps.concat(X.main);C.mainDone=1;}C.lv2=X.lv2;C.lv3=X.lv3;C.lv3t=X.lv3t;if(X.mg){C.mg=X.mg;C.mgt=X.mgt;}C.rev=1;});
// v1.86 batch 2: one-copy story cards can't level, so their own stories grow instead (✦NEW for readers who saw the short version)
const CARD_MAIN={
 e_beatploy:[{n:"nar",t:"カティがまだグローブをしたまま部屋に入ってきて、入り口で立ち止まった"},{n:"kati",f:"happy",l:"fight",t:"プロイ先輩…お礼を言いに来ました。姉さんがあんなに強くなかったら、わたし、ここまで強くなれませんでした"},{n:"ploy",f:"flustered",l:"fight",t:"…負けたばかりの相手にお礼を言いに来たの？ シリチャイジムは、みんな変わってるね"},{n:"nar",t:"プロイはまだ半分バンデージを巻いた手を差し出した。カティはその手をしっかり握った"},{n:"ploy",f:"happy",l:"fight",t:"次は、お礼なんてなし。ただ思いきり戦おう"}],
 e_fahjoin:[{n:"nar",t:"最初の夜。ファーは眠れず、こっそり外に出てジムの前のベンチに座った"},{n:"fah",f:"sad",l:"casual",t:"静かね…黄金虎では一晩じゅう、扇風機の音とコーチの怒鳴り声がしてた。うるさいのに慣れちゃったみたい"},{n:"coach",t:"（クルー・デーンが熱いココアの杯を隣に置く）眠れないならこれを飲め。このジムは毎晩こんなに静かだ。じきに慣れる"},{n:"fah",f:"flustered",l:"casual",t:"…クルー・デーン、思ったよりやさしいじゃない。ファーがこう言ったって、誰にも言わないでよ"},{n:"fah",f:"happy",l:"casual",t:"明日は誰よりも早く起きる！ 最初の卵焼き、絶対に取るんだから！"}],
 e_ployjoin:[{n:"nar",t:"三週間後。プロイは松葉づえを壁に立てかけ、初めて自分の足で歩いた"},{n:"kati",f:"happy",l:"casual",t:"プロイ先輩が歩いた！！ マリ！ リン先輩！ 早く来て！"},{n:"ploy",f:"flustered",l:"casual",t:"静かに、カティ…歩いただけだよ。世界チャンピオンになったわけじゃない"},{n:"ploy",f:"happy",l:"casual",t:"でも…勝ったこと以外で誰かが喜んでくれたのは、ここが初めて"},{n:"ploy",f:"happy",l:"casual",t:"次のお茶は姉さんがいれるね。毎朝五時。寝坊しないで"}],
 h_kati:[{n:"nar",t:"十分後、カティの部屋のドアがまた少しだけ開いた"},{n:"kati",f:"flustered",l:"casual",t:"…言い忘れました。おやすみなさい"},{n:"nar",t:"ドアがバタンと閉まり、カティがベッドに飛びこむ音が聞こえた"},{n:"coach",t:"（隣の部屋から）もう夜中だぞ！ 寝るのか太鼓を打つのか、どっちだ！"},{n:"kati",f:"happy",l:"casual",t:"すみません、クルー・デーン！ …うれしくて、つい"}],
 h_mali:[{n:"nar",t:"マリは封筒に封をして、市場の前の郵便ポストまであなたを引っぱっていった"},{n:"mali",f:"flustered",l:"casual",t:"一緒に入れましょうね。いち、に…マネージャー！ まだ「さん」って言ってません！"},{n:"nar",t:"手紙がポストの中に、ことんと小さな音を立てて落ちた"},{n:"mali",f:"happy",l:"casual",t:"出しちゃいました…本当に出したのは、人生で初めてです"},{n:"mali",f:"happy",l:"casual",t:"もう逃げられませんよ、マネージャー。母がごあいさつを待ってます～"}],
 h_rin:[{n:"nar",t:"リンはノートを閉じ、丸ごとあなたの前に滑らせた"},{n:"rin",f:"happy",l:"casual",t:"このノートは、あなたが持っていてください。一番大切なデータは、関係する変数のそばにあるべきです"},{n:"rin",f:"flustered",l:"casual",t:"十四冊目の最初のページには、新しい式を書きます。変数は二つです"},{n:"rin",f:"happy",l:"casual",t:"二つ目の変数が誰か、推測は不要です。答えはもう、ここに座っています"}],
 h_ploy:[{n:"nar",t:"プロイは平たい石をもうひとつ拾い、あなたに差し出した"},{n:"ploy",f:"happy",l:"casual",t:"次はあなたの番。七回より多く跳ねたら、ごほうびは…うん、まだ決めてない。あとで考える"},{n:"nar",t:"あなたの石は三回跳ねて沈んだ"},{n:"ploy",f:"happy",l:"casual",t:"アハハ、三回。大丈夫、明日また練習しよう。同じ場所、同じ時間"},{n:"ploy",f:"flustered",l:"casual",t:"…デートに誘ってるんじゃないよ。石投げの練習。わかった？"}],
 h_fah:[{n:"nar",t:"ジムのみんなが窓の陰からのぞいている。カティとマリのひそひそ声は、普通の人の叫び声より大きい"},{n:"fah",f:"pout",l:"casual",t:"あの子たち、のぞいてるわ！！ …いいわよ！ ファーは恥ずかしくないから！"},{n:"fah",f:"flustered",l:"casual",t:"…ちょっとは恥ずかしいけど"},{n:"nar",t:"ファーは審判が勝者の手を上げるように、あなたの手を取って空に掲げた"},{n:"fah",f:"happy",l:"casual",t:"発表します！ シリチャイジムのマネージャーは、雨上がりのファーのものになりました！ 文句がある人は、ファーと勝負よ！"}],
 m_baghard:[{n:"nar",t:"その夜、あの白紙の予定表が本当にリンの部屋の壁に貼られた。下に小さな文字がある"},{n:"nar",t:"「直すところが何もない日 ― このチームは、もう十分に強い」"},{n:"rin",f:"happy",l:"casual",t:"読んだんですか…あんなに小さな字が見えるなんて。目がよすぎます、マネージャー"}],
 m_livehot:[{n:"nar",t:"三十一人目のお客さんは、ソムタム屋のテーウおばさんだった"},{n:"npc",who:"テーウおばさん",t:"いいんだよ、おばさんは次の入荷まで待てるから。シャツにみんなのサインを書いておくれ"},{n:"fah",f:"happy",l:"casual",t:"ファーのサインが一番大きいわ！ 背中いっぱいよ！"},{n:"rin",f:"happy",l:"casual",t:"私は右下に小さく書きます。全員分の場所を残して…計算した比率どおりです"}],
 e_champ:[{n:"nar",t:"翌朝、路地じゅうの人がジムの前に集まった。テーウおばさんはソムタムを三臼分、銀細工のおじさんはベルトを包む絹の布を持ってきた"},{n:"kati",f:"happy",l:"casual",t:"どうしてこんなに大勢！？ …ベルトを見に来たんですか？"},{n:"coach",t:"生き返ったジムを見に来たんだよ。十年前、この路地じゃ誰も、シリチャイが生き残るなんて信じてなかったんだから"},{n:"nar",t:"カティがベルトを頭上に掲げた。路地じゅうの拍手に、隣の闘鶏までつられて鳴いた"},{n:"kati",f:"happy",l:"casual",t:"来年も見に来てくださいね！ シリチャイが二本目を持ってきますから！"}],
};
Object.entries(CARD_MAIN).forEach(([id,L])=>{const C=CARDS[id];if(!C||C.mainDone2)return;C.steps=C.steps.concat(L);C.mainDone2=1;C.rev=Math.max(C.rev||0,1);});
// v1.86 batch 3: N/R cards — gacha/Loy cards gain Lv.2 epilogues and Lv.3 scenes, story cards grow their main story
const CARD_LV3={
 g_kati_n:{main:[{n:"kati",f:"happy",l:"casual",t:"これはマリの、これはリン先輩の。全部わかります。親指のところの破れ方で"},{n:"nar",t:"風が吹き、バンデージが一枚、物干しから外れて、ちょうどあなたの肩に落ちた"},{n:"kati",f:"flustered",l:"casual",t:"あっ、それ、わたしのです！ …マネージャー、留め直してもらえますか"}],lv2:[{n:"nar",t:"夕方、カティは乾いたバンデージを取りこみ、くるくる巻いてかごに並べた"},{n:"kati",f:"happy",l:"casual",t:"マネージャーが留めてくれたのは、次の試合で使います"},{n:"kati",f:"flustered",l:"casual",t:"…特別な意味はないですよ。一番よく乾いてるだけです"}],lv3:[{n:"nar",t:"ジムの記念日。カティが布の袋を差し出した。中には新しい赤いバンデージがひと組"},{n:"kati",f:"happy",l:"casual",t:"最初の試合の賞金で買いました。一年ずっと取っておいたんです"},{n:"kati",f:"happy",l:"casual",t:"マネージャーも巻けるようにならないとだめですよ。教えますね。まず左手、手首を三周です"},{choice:[{t:"手を差し出して巻いてもらう",then:[{n:"nar",t:"カティはとてもゆっくり巻いた。自分に巻くときの三倍も。けれど、誰も急がなかった"}]},{t:"「自分で巻けるよ。カティは横で見てて」",then:[{n:"kati",f:"happy",l:"casual",t:"間違ってます！ ゆるゆるです…貸してください、巻き直しますから"}]}]},{n:"kati",f:"happy",l:"casual",t:"これでわたしたち、バンデージの色もおそろいですね。本当に同じチームです"}],lv3t:"新しいバンデージ"},
 g_mali_n:{main:[{n:"nar",t:"手の中の最後のあめを、マリは配らずにシャツのポケットにしまった"},{n:"mali",f:"flustered",l:"train",t:"これはマネージャーの分です…一番すっぱいタマリンド味。マリが選びました～"}],lv2:[{n:"nar",t:"次の週、マリの実家から小包が届いた。中にはタマリンドあめが三ダース"},{n:"mali",f:"happy",l:"casual",t:"母からです！ 「マネージャーさんにも分けてね」って…母、どうしてわかったんでしょう"},{n:"mali",f:"flustered",l:"casual",t:"…あのあめのこと、母には話してませんよ。本当に話してません"}],lv3:[{n:"nar",t:"休みの日の午後。マリがジムの台所を占領し、タマリンドを砂糖と煮つめている。ジムじゅうが甘い香りだ"},{n:"mali",f:"happy",l:"casual",t:"母のレシピです。粘りが出るまで煮て、丸めるんです。マネージャーも丸めるのを手伝ってください"},{n:"nar",t:"マリのあめはどれも同じ丸さ。あなたのは、ハートに星に、何の形か誰にもわからないものもある"},{choice:[{t:"「これはマリの形」",then:[{n:"mali",f:"flustered",l:"casual",t:"どこがマリに似てるんですか！？ …でも、これは食べずに取っておきます"}]},{t:"丸めながらこっそり味見する",then:[{n:"mali",f:"flustered",l:"casual",t:"マネージャー！ もう五つも食べましたよ！ …おいしいですか？"}]}]},{n:"mali",f:"happy",l:"casual",t:"来年はこのレシピのあめを母に送ります。マネージャーも丸めてくれたって書きますね"}],lv3t:"お母さんのあめのレシピ"},
 g_rin_n:{main:[{n:"nar",t:"その週、リンの統計ページには、いつもの週より緑のインクが多かった"},{n:"rin",f:"happy",l:"casual",t:"緑が多い週は、選手の成績が8%上がります。今後も笑顔を続けることをおすすめします。ジムのためです"}],lv2:[{n:"nar",t:"リンの緑のペンが途中でインク切れになった"},{n:"rin",f:"flustered",l:"casual",t:"…赤と青を合わせたより早くなくなりました。想定外のデータです"},{n:"nar",t:"翌朝、リンの机に緑のペンが一ダース置いてあった。贈り主の名前はない"},{n:"rin",f:"happy",l:"casual",t:"…ありがとうございます。誰かは知りませんが、よく笑う方"}],lv3:[{n:"nar",t:"リンは文房具店の前に立ち、二本のペンの間で十五分も迷っている"},{n:"rin",f:"flustered",l:"casual",t:"四色目を足したいんです。記録するのは…あなたが選手にではなく、私に笑ってくれた時間です"},{n:"rin",f:"happy",l:"casual",t:"変数を分ける必要があります。でないとデータが混ざります"},{choice:[{t:"ピンクを選ぶ",then:[{n:"rin",f:"flustered",l:"casual",t:"ピンク…まったく公式な感じがしません。でも、使います"}]},{t:"紫を選ぶ",then:[{n:"rin",f:"happy",l:"casual",t:"紫は赤と青の間。失敗と命中の間…ちょうどいいです"}]}]},{n:"nar",t:"次の週、リンの統計ページに四色目が現れた。多くはないけれど、毎日ある"}],lv3t:"四色目"},
 g_ploy_n:{main:[{n:"nar",t:"あなたは黙ってプロイの隣に座った。猫に手は伸ばさない"},{n:"nar",t:"二分後、猫は自分から戻ってきて、プロイの膝に頭をこすりつけた"},{n:"ploy",f:"flustered",l:"casual",t:"…戻ってきたのは、あなたが静かに隣に座ってたからだよ。姉さんのおかげじゃない"}],lv2:[{n:"nar",t:"その猫は毎日夕方、プロイが走りに来る時間ぴったりに船着き場で待つようになった"},{n:"ploy",f:"happy",l:"casual",t:"名前をつけた。「審判」。姉さんが走るのを、採点するみたいにじっと見てるから"},{n:"ploy",f:"flustered",l:"casual",t:"…笑わないで。すごくいい名前でしょ"}],lv3:[{n:"nar",t:"一晩じゅう大雨だった。朝、プロイがシリチャイジムの入り口に立っていた。雨具の胸元から、ぬれた猫が顔を出している"},{n:"ploy",f:"sad",l:"casual",t:"黄金虎は動物禁止なんだ…あなたのジムで預かれる？ しばらくの間だけ"},{n:"coach",t:"このジムはな、行くところのないやつは誰でも受け入れる。猫もだ。よこせ"},{choice:[{t:"「プロイも毎日、審判に会いに来ていいよ」",then:[{n:"ploy",f:"happy",l:"casual",t:"…毎日いいの？ じゃあ姉さん、毎日夕方ここを走って通る"}]},{t:"プロイの雨具から猫を抱き取る",then:[{n:"nar",t:"猫は少しも暴れなかった。ただ、ずっとプロイを振り返り、小さな声で鳴いていた"}]}]},{n:"ploy",f:"happy",l:"casual",t:"頼んだよ、審判…姉さんの代わりに、このジムのマネージャーの面倒も見てあげて"}],lv3t:"審判のお引っ越し"},
 g_fah_n:{main:[{n:"nar",t:"三十一枚目の写真で、ファーはあなたの腕を引っぱって画面に入れた"},{n:"fah",f:"happy",l:"casual",t:"これよ、これ！ ファーの顔、一番変だけど、一番好き！"},{n:"fah",f:"flustered",l:"casual",t:"…投稿は禁止。ファーが自分で壁紙にするから、誰にも見せないで"}],lv2:[{n:"nar",t:"三日後、休憩室で眠るファーのスマホの画面を、マリがこっそり見てしまった"},{n:"mali",f:"happy",l:"casual",t:"ファー先輩、二人の写真を壁紙にしてます！！ マリ、見ちゃいました！！"},{n:"fah",f:"flustered",l:"casual",t:"マリ！！！ …二人の写真じゃないから！ あれはただ…誰かが勝手に写りこんだの！"}],lv3:[{n:"nar",t:"次の年のお寺のお祭り。ファーはあなたをプリントシール機に引っぱりこんだ。カーテンが閉まり、二人と四角い画面だけになる"},{n:"fah",f:"happy",l:"casual",t:"これ、四枚撮れるの！ ゆうべからポーズを考えてたんだから。まずは、怒った猫！"},{n:"nar",t:"一枚目は怒った猫、二枚目はカメラにパンチ、三枚目は笑いすぎてポーズを忘れたファー"},{choice:[{t:"四枚目は、二人でハートの形",then:[{n:"fah",f:"flustered",l:"casual",t:"…そのポーズは練習してないわよ！ …いいけど、一枚だけだからね"}]},{t:"四枚目は、優勝カップのようにファーを抱え上げる",then:[{n:"fah",f:"happy",l:"casual",t:"きゃあ！ ファーは優勝カップなの！？ …世界で一番きれいなカップね！"}]}]},{n:"fah",f:"happy",l:"casual",t:"このシール、スマホの裏に貼るわ。聞かれたら練習相手って言っておくから"}],lv3t:"プリントシール機"},
 lg_kati_n:{lv2:[{n:"nar",t:"ヘルメットみたいなあなたの灯籠は、カティのきれいな七つよりずっと遠くまで流れていった"},{n:"kati",f:"happy",l:"thai",t:"見ました！？ ヘルメット型の方が風に強いんです！ 作り方をメモしておきます"},{n:"kati",f:"flustered",l:"thai",t:"…来年もひとつ折ってくださいね。わたし、もうきれいなのは流しませんから"}],lv3:[{n:"nar",t:"次の年のロイクラトン。カティはジムの前で灯籠を売っている。看板には「ヘルメット型灯籠 マネージャー直伝」"},{n:"kati",f:"happy",l:"thai",t:"すごく売れてます！ 路地の子どもたちに大人気で、選手みたいでかっこいいって"},{n:"nar",t:"祭りの終わり、灯籠はあとひとつ。カティは一晩じゅう、それを自分のそばに置いていた"},{choice:[{t:"「最後のひとつは売らないの？」",then:[{n:"kati",f:"flustered",l:"thai",t:"これは売りません。マネージャーが折ったやつですから…これは、マネージャーと一緒に流すんです"}]},{t:"カティと売り上げを数える",then:[{n:"nar",t:"売り上げの半分をカティはお寺に寄付し、残りの半分でジムのみんなにカノムクロックを買った"}]}]},{n:"kati",f:"happy",l:"thai",t:"今年は何もお願いしませんでした。もう全部、もらっちゃいましたから"}],lv3t:"ジムの前の灯籠屋"},
 lg_kati_r:{lv2:[{n:"nar",t:"次の日、カティは一日じゅうろれつが回らなかった。どの言葉も、あめを口に入れたまま話しているように聞こえる"},{n:"coach",t:"カティ、今日は何を言ってるのかさっぱりわからんぞ。熱いカノムクロックを食べたな？"},{n:"kati",f:"flustered",l:"thai",t:"ひがいまふ、クルー・ヘーン！ カノムフロックなんて食べへまへん！"}],lv3:[{n:"nar",t:"次の年。同じ舟のカノムクロック屋は人手が足りない。店のおばさんがカティを見つけて手招きした"},{n:"npc",who:"カノムクロック売り",t:"去年、舌をやけどしたお嬢ちゃんじゃないか！ 生地を流すのを手伝っておくれ。ただで食べていいから"},{n:"nar",t:"カティが生地を流し、あなたが型から外す。一皿目はゆがみ、三皿目はおばさんに褒められるほどきれいにできた"},{choice:[{t:"カティに食べさせる前に、カノムクロックを冷ます",then:[{n:"kati",f:"flustered",l:"thai",t:"…今年は舌はやけどしません。代わりに顔が熱いです"}]},{t:"どちらがきれいに外せるか、カティと勝負する",then:[{n:"kati",f:"happy",l:"thai",t:"わたしの勝ちです！ …おばさんが引き分けだって。おばさん、マネージャーをひいきしてます！"}]}]},{n:"kati",f:"happy",l:"thai",t:"来年の満月の夜も、おばさんのお手伝いに来ましょうね。自分で焼いた方が、ずっとおいしいです"}],lv3t:"マネージャーの作ったカノムクロック"},
 lg_mali_n:{lv2:[{n:"nar",t:"次の年。マリはパンの灯籠をふたつ焼いた。ひとつは大きく、ひとつは小さい"},{n:"mali",f:"happy",l:"thai",t:"小さい方を先に投げて、魚をあっちへ引きつけます。そうすれば大きい方は、お願いごとが終わるまで流れていられます～"},{n:"mali",f:"flustered",l:"thai",t:"一年かけて考えた作戦なんですよ。笑うの禁止です"}],lv3:[{n:"nar",t:"マリの作戦は三秒しかもたなかった。川で一番大きなナマズが、小さい方には目もくれず、大きい方を食べに来た"},{n:"mali",f:"flustered",l:"thai",t:"この魚、マリより賢いです！！ マネージャー、助けて！"},{choice:[{t:"自分のパンの灯籠をマリに渡す",then:[{n:"mali",f:"happy",l:"thai",t:"マネージャーも焼いてきたんですか！？ …すごくゆがんでます。でも、これなら魚も怖がって食べませんね～"}]},{t:"マリがもっと早くお願いできるように手伝う",then:[{n:"nar",t:"二人は人生で一番の速さで手を合わせて願った。灯籠が沈む直前、ぎりぎり間に合った"}]}]},{n:"mali",f:"happy",l:"thai",t:"来年はお魚の分を別に焼きます。ひとつはお魚に、ひとつはマリたちに"}],lv3t:"川の主のナマズ"},
 lg_mali_r:{lv2:[{n:"nar",t:"一か月後、マネージャーの机に布の包みが置かれていた。中には、マリの衣装と同じ色の木綿の服"},{n:"mali",f:"happy",l:"thai",t:"着てみてください！ …ぴったりです！ マリの巻き尺はうそをつきません～"},{n:"mali",f:"flustered",l:"thai",t:"…特別なページの数字も、うそはついてませんよ"}],lv3:[{n:"nar",t:"次の年のロイクラトン。シリチャイジムは全員、マリが仕立てた衣装で大灯籠の行列を歩いた"},{n:"npc",who:"行列の司会者",t:"ムエタイジムのシリチャイです！ 今年の行列で一番きれいな衣装、仕立てたのはどなたですか！"},{n:"mali",f:"flustered",l:"thai",t:"マリです！ …一か月かかりました。針で指を十七回刺しました"},{choice:[{t:"マリの手を取って掲げ、みんなに拍手してもらう",then:[{n:"mali",f:"happy",l:"thai",t:"マネージャー！ …通りじゅうの人が、マリに拍手してくれてます～"}]},{t:"「この衣装が行列で一番きれいだ」",then:[{n:"mali",f:"flustered",l:"thai",t:"一番きれいに決まってます。それ、マリが一番心をこめたんですから"}]}]},{n:"mali",f:"happy",l:"thai",t:"来年は路地のみんなの分も仕立てます。そしたら、うちのジムだけの行列ができますね"}],lv3t:"行列のおそろいの衣装"},
 lg_rin_n:{lv2:[{n:"nar",t:"三日後、市役所からリンに電話があった。発泡スチロールの灯籠を減らす看板に、彼女のデータを使いたいという"},{n:"rin",f:"happy",l:"thai",t:"私のデータが川沿いの看板に載ります。赤い数字で、大きさは一メートルです"},{n:"rin",f:"flustered",l:"thai",t:"…下にシリチャイジムの名前を入れるよう頼みました。自分の名前ではありません"}],lv3:[{n:"nar",t:"次の年のロイクラトン。リンは市の灯籠数えボランティアの隊長になり、名札を首に下げている"},{n:"rin",f:"happy",l:"thai",t:"今年は助手が一人います。役職は集計助手。船着き場の左側があなたの担当です"},{n:"nar",t:"午前一時。両側の数字の差は、たった三つだった"},{choice:[{t:"「こっちが数え間違えたんだよ」",then:[{n:"rin",f:"happy",l:"thai",t:"誤差は0.07%です。初心者としては優秀です"}]},{t:"「その三つって、自分たちのじゃない？」",then:[{n:"rin",f:"flustered",l:"thai",t:"…見つかりました。私たち二人の灯籠を、最初に数えておいたんです。個人的なデータです"}]}]},{n:"rin",f:"happy",l:"thai",t:"来年も助手をお願いします。この役職は、ほかの人は募集しません"}],lv3t:"灯籠数えのボランティア"},
 lg_rin_r:{lv2:[{n:"nar",t:"リンはスマホの写真をすべて見直し、あごしか写っていない一枚を削除した"},{n:"rin",f:"flustered",l:"thai",t:"画面の半分が指の写真は消しません…誰かと一緒に写ろうとした、人生で最初の写真ですから"},{n:"rin",f:"happy",l:"thai",t:"自撮りを勉強します。記事はもう三本読みました"}],lv3:[{n:"nar",t:"次の年。リンはスマホを四十五度に掲げ、灯りの方へ顔を向け、心の中で三つ数えた"},{n:"rin",f:"happy",l:"thai",t:"この角度が、顔の比率のゆがみが最小です。横からの光は目の下の影を減らします。三で笑ってください"},{n:"nar",t:"写真は完璧だった。リンは黙って画面を見つめている"},{choice:[{t:"「指の写真よりきれいだね」",then:[{n:"rin",f:"flustered",l:"thai",t:"…でも私は、指の写真の方が好きです。統計的な理由はありません"}]},{t:"リンが油断した瞬間にもう一枚撮る",then:[{n:"rin",f:"flustered",l:"thai",t:"それは手順にありません！ …その写真も送ってください"}]}]},{n:"rin",f:"happy",l:"thai",t:"この二枚は、「重要データ」というフォルダに保存しました"}],lv3t:"手順どおりの自撮り"},
 lg_ploy_n:{lv2:[{n:"nar",t:"あなたは本当に看板と写真を撮り、チャットでプロイに送った"},{n:"ploy",f:"happy",l:"thai",t:"（笑う虎のスタンプを返す）…アイコンにしてもいいよ。勇気があるなら"},{n:"ploy",f:"flustered",l:"thai",t:"（五分後）待って、冗談！ 本当にしないで！"}],lv3:[{n:"nar",t:"次の年。飲料会社がタイ衣装の看板を撮り直したいと言ってきた。プロイの条件はひとつ、シリチャイジムで撮ること"},{n:"npc",who:"広告カメラマン",t:"プロイさん、去年みたいに笑えますか？ あの笑顔、すごく評判がよかったんです"},{n:"ploy",f:"flustered",l:"thai",t:"あの笑顔は四十回撮り直したんだよ…ねえ、カメラの後ろに立ってくれる？"},{choice:[{t:"カメラの後ろで変な顔をする",then:[{n:"nar",t:"プロイは一枚目から満面の笑みだった。自分の仕事で一番早い撮影だ、とカメラマンが言った"}]},{t:"カメラの後ろに立って、ただうなずく",then:[{n:"nar",t:"プロイはあなたを見て、自然に笑った。三枚目で採用の写真が撮れた"}]}]},{n:"ploy",f:"happy",l:"thai",t:"新しい看板の隅に、シリチャイジムのロゴもある。私が頼んだ。場所代ってことで"}],lv3t:"シリチャイで新しい看板を撮る"},
 lg_ploy_r:{lv2:[{n:"nar",t:"その夜、プロイは今年の灯籠を流した。小さく折った紙を一枚、灯籠の中に入れて"},{n:"ploy",f:"sad",l:"thai",t:"十年以上前の、五十バーツのレシート。ずっとかばんに入れてた"},{n:"ploy",f:"happy",l:"thai",t:"もう放してあげよう…あの灯籠、やっと流れた"}],lv3:[{n:"nar",t:"次の年。プロイは家に帰らなかった黄金虎の新しい練習生を五人、お祭りに連れてきた"},{n:"ploy",f:"happy",l:"thai",t:"一人五十バーツ。好きな灯籠を買って、ちゃんと流すこと。ろうそくが消えるまで持ってるのは禁止だよ"},{n:"nar",t:"五人の子どもたちは店じゅうに散らばり、プロイは一番上のお姉さんのように、一人ずつ見て回った"},{choice:[{t:"「プロイはいいお姉さんだね」",then:[{n:"ploy",f:"flustered",l:"thai",t:"…十二歳のとき、誰かにしてほしかったことをしてるだけ"}]},{t:"子どもたちのろうそくに火をつけるのを手伝う",then:[{n:"nar",t:"五本のろうそくに一斉に火がついた。子どもたちは「いち、に、さん」と叫び、同時に灯籠を放した"}]}]},{n:"ploy",f:"happy",l:"thai",t:"来年も連れてくる…あなたのジムにもね。ムエタイは勝つことだけじゃないって、知っておいてほしいから"}],lv3t:"五十バーツ"},
 lg_fah_n:{lv2:[{n:"nar",t:"市場の向こう側はもっと静かだ。ファーは特大の爆竹に火をつけ、走ってあなたの後ろに隠れた"},{n:"nar",t:"パーン！ 木の鳥が一斉に飛び立つほどの音だった"},{n:"fah",f:"happy",l:"thai",t:"アハハハ、ほらね！ ファーが来たって市場じゅうが知ったわ！"},{n:"fah",f:"flustered",l:"thai",t:"…あんたの後ろに隠れたことは、誰にも言わないで"}],lv3:[{n:"nar",t:"次の年、爆竹屋のおばさんがファーを店に呼び入れた"},{n:"npc",who:"爆竹屋のおばさん",t:"銀髪のお嬢ちゃん、今年は開幕の花火の点火役を譲るよ。去年一番たくさん買ってくれたからね"},{n:"fah",f:"happy",l:"thai",t:"本当、おばさん！！ ファーが開幕の花火に火をつけるの！！"},{choice:[{t:"ファーのためにライターを持つ",then:[{n:"fah",f:"happy",l:"thai",t:"あんたが火を持って、ファーがつける。同じチームよ！ …まだ逃げないで！"}]},{t:"離れて立ち、拍手で応援する",then:[{n:"fah",f:"flustered",l:"thai",t:"なんでそんなに遠くにいるのよ！ …もう少し近くに来て。怖くないけど、見ててほしいの"}]}]},{n:"nar",t:"祭りの最初の花火が川の上に上がった。ファーは少しもびくっとしなかった。火をつける前から、あなたの腕をつかんでいたから"}],lv3t:"開幕の花火の点火役"},
 lg_fah_r:{lv2:[{n:"nar",t:"続けて三発の花火が開いた。ファーはまだあなたの腕をつかんだまま、一度も離さない"},{n:"fah",f:"flustered",l:"thai",t:"…これは驚いたんじゃないわよ。ただつかんでるだけ"},{n:"fah",f:"happy",l:"thai",t:"今離したら、その方が変でしょ。花火が終わるまでこうしてるわ！"}],lv3:[{n:"nar",t:"次の年。ファーは爆竹屋のおばさんの許しをもらい、あなたを連れて店の屋根に登った。祭りで一番の花火の特等席だ"},{n:"fah",f:"happy",l:"thai",t:"ここなら川の花火が全部見えるの！ 下ほど音も大きくないし。ファーが調べておいたのよ"},{n:"nar",t:"今年も一番大きな花火が頭上で開いた。ファーはびくっとしなかったが、ほんの少し隣に寄ってきた"},{choice:[{t:"「今年はもう怖くないの？」",then:[{n:"fah",f:"flustered",l:"thai",t:"だって、隣に人がいるもの…腕をつかまなくても平気よ"}]},{t:"先に手を差し出す",then:[{n:"fah",f:"happy",l:"thai",t:"…またファーの考えてることがわかったのね、あんた。いいわよ、つないであげる！"}]}]},{n:"fah",f:"happy",l:"thai",t:"来年も同じ場所、同じ屋根ね。誰も連れてこないで。席はちょうど二つなの"}],lv3t:"屋根の上の花火"},
};
const CARD_MAIN3={
 k_n1:[{n:"nar",t:"その夜、カティは十八か所目のテープを貼った。ほかと同じ黒ではなく、赤いテープで"},{n:"kati",f:"happy",l:"train",t:"ここは赤です。一人で貼らなかった、最初の場所だから"},{n:"kati",f:"flustered",l:"train",t:"…マネージャーがテープを持っててくれたでしょう。それだけで、ちゃんと数に入るんです"}],
 k_r1:[{n:"nar",t:"店の主人がスープを二杯おまけして、カティを見てにやりとした"},{n:"npc",who:"カオマンガイ屋の主人",t:"チャイの孫が恋人を連れてきたのか？ 連れてきた日はただにしてやってくれって、じいさんに言われてるんだ"},{n:"kati",f:"flustered",l:"casual",t:"恋人じゃないです、おじさん！！ …でも、ごちそうさまです"}],
 m_n1:[{n:"nar",t:"その夕方、チャイじいさんの棚に新しい花輪が掛かっていた。マネージャーのものより、ほんの少しきれいに編まれている"},{n:"mali",f:"flustered",l:"casual",t:"チャイじいさんのは、きれいじゃないとだめです…目上の人が先ですから"},{n:"mali",f:"happy",l:"casual",t:"でもマネージャーのは、もっとゆっくり編みました。笑いながら編んでたので"}],
 m_r1:[{n:"nar",t:"一番下の子が画面に顔を近づけ、鼻しか見えなくなった"},{n:"npc",who:"マリの弟",t:"マネージャーさん！ マリお姉ちゃんをよろしくね！ お姉ちゃん、すっごく食べるよ！"},{n:"mali",f:"flustered",l:"casual",t:"その話はしないで！！ …もう切るからね！ バイバイ！"}],
 r_n1:[{n:"nar",t:"リンは一ページしか見せないと言っていたのに、次のページもめくって見せてくれた"},{n:"rin",f:"happy",l:"casual",t:"このページは、ジム全体の統計です。このノートがいっぱいになるまで書き続けます"},{n:"rin",f:"flustered",l:"casual",t:"…その次のノートも。あなたがまだ読みたいなら"}],
 r_r1:[{n:"nar",t:"三杯目はとうになくなったのに、リンはまだ席を立たない"},{n:"rin",f:"happy",l:"casual",t:"計算を間違えました。長く座っていられるのは三杯目のおかげではなく、目の前の人のおかげです"},{n:"rin",f:"flustered",l:"casual",t:"…明日も同じ場所でいいですか。二杯だけ頼みます。あなたが三杯目を頼んでくれるかもしれないので"}],
 p_n1:[{n:"nar",t:"部屋を出る前に、プロイはもう一度あなたを振り返った"},{n:"ploy",f:"flustered",l:"fight",t:"あなたの選手…三ラウンドの左のキック。私の膝じゃなかったら、効いてたよ"},{n:"ploy",f:"happy",l:"fight",t:"本人に伝えて。覚えてるって。あと少しだった相手は、みんな覚えてる"}],
 p_r1:[{n:"nar",t:"お茶がなくなると、プロイは何も聞かずにもう一杯注いだ"},{n:"ploy",f:"happy",l:"casual",t:"いつもは一杯分しかいれないのに…最近、よくいれすぎるんだ。飲んでくれる人を探さないと"},{n:"ploy",f:"flustered",l:"casual",t:"明日も多めにいれておく。あなたがこの辺を通るかもしれないから"}],
 f_n1:[{n:"nar",t:"朝、スマホにファーからのメッセージが一件。送信時刻は午前四時"},{n:"fah",f:"flustered",l:"casual",t:"（メッセージ）あんたの夢を見た…いい夢じゃないから！ あんたがファーの卵焼きを横取りしたの！"},{n:"fah",f:"happy",l:"casual",t:"（次のメッセージ）返事しなさいよ！ しないとスタンプもう十個送るから！"}],
 f_r1:[{n:"nar",t:"ファーは吸血鬼の牙を外し、もうひと組をあなたに差し出した"},{n:"fah",f:"happy",l:"casual",t:"一緒につけて！ 吸血鬼は一人より二人の方が怖いの！ …じゃなくて、かわいいの"},{n:"fah",f:"flustered",l:"casual",t:"来年も一緒にお祝いするわよ。ファーがおそろいのおばけの衣装を買うから"}],
 f_pet:[{n:"nar",t:"その夜、ふわふわの仲間はバンデージを離れ、マネージャーの靴の上で丸くなって眠った"},{n:"kati",f:"pout",l:"casual",t:"不公平です！ マネージャーを選びました！ ご飯のお皿を買ってあげたの、わたしなのに！"},{n:"coach",t:"動物にはジムの主が誰かわかるんだ。あきらめろ"}],
 f_ny:[{n:"nar",t:"最後の花火が消えてからずいぶんたっても、誰も屋根から下りようとしなかった"},{n:"kati",f:"happy",l:"casual",t:"来年はござを持ってきて敷きますね。カノムクロックも。特等席には食べ物がないと"},{n:"kati",f:"flustered",l:"casual",t:"…マネージャー、わたしの隣は予約済みですからね。ほかの席に座っちゃだめですよ"}],
 f_kt:[{n:"nar",t:"八枚目の花びらはあなたの灯籠にくっつき、並んで見えなくなるまで流れていった"},{n:"kati",f:"flustered",l:"casual",t:"…くっついちゃいました。狙ったわけじゃないですよ"},{n:"kati",f:"happy",l:"casual",t:"きっとおじいちゃんが言いたいんです。まだ来ていなかった人が、もう来てくれたって"}],
 f_sk:[{n:"nar",t:"クルー・デーンは今年一番の笑顔で、ホースの水を広場じゅうにまいた。全員がずぶぬれだ"},{n:"coach",t:"チャイじいさんの頃のソンクラーンは、池の水がなくなるまで一日じゅうかけ合ったもんだ。あんなににぎやかなのは久しぶりだな"},{n:"kati",f:"happy",l:"casual",t:"来年は自分のホースを買います！ クルーのより二メートル長いやつ！"}],
 b_kati:[{n:"nar",t:"カティはろうそくを吹き消し、それが立っていたカノムクロックをあなたに差し出した"},{n:"kati",f:"happy",l:"casual",t:"ろうそくの立ったのは幸運のひとつだって、おじいちゃんが言ってました。一番大事な人にあげるんですって"},{n:"kati",f:"flustered",l:"casual",t:"…去年は誰もいなかったから、自分で食べました。今年は、いますから"}],
 b_mali:[{n:"nar",t:"三日後、マリの実家から写真が届いた。箱ごとつぶれたケーキを持った弟や妹が、みんな満面の笑みだった"},{n:"mali",f:"happy",l:"casual",t:"ケーキ、ぺちゃんこですね、アハハ。でもみんな、世界一おいしかったって言ってます"},{n:"mali",f:"flustered",l:"casual",t:"来年はマネージャーも一緒に、マリの家でろうそくを消しましょうね。そしたらケーキもつぶれません～"}],
 b_rin:[{n:"nar",t:"リンは包み紙を少しも破らないように、慎重に贈り物を開けた"},{n:"rin",f:"happy",l:"casual",t:"包み紙は取っておきます…感動したからではなく、幾何学的にきれいに折れるからです"},{n:"rin",f:"flustered",l:"casual",t:"…うそです。感動しました"}],
 b_ploy:[{n:"nar",t:"真夜中ちょうど。町じゅうが新年のカウントダウンをする中、プロイは小さな声で自分の誕生日を数えていた"},{n:"ploy",f:"happy",l:"casual",t:"三、二、一…誕生日おめでとう、プロイ。今年は一人で言ってるんじゃない"},{n:"ploy",f:"flustered",l:"casual",t:"来年はあなたが数えて。姉さんも聞いてみたいから"}],
 b_fah:[{n:"nar",t:"市場のはずれで、ファーはかごの中の最後のあめをあなたにくれた"},{n:"fah",f:"happy",l:"casual",t:"最後の一個はあんたに取っておいたの！ 銀髪の魔女は、簡単には人にあげないんだからね！"},{n:"fah",f:"flustered",l:"casual",t:"…来年の誕生日は、あんたもファーとおそろいの吸血鬼になるのよ。断るの禁止"}],
 m_bag:[{n:"nar",t:"曲が終わると、クルー・デーンは古いスピーカーの前へ行き、同じ曲をもう一度流した"},{n:"coach",t:"もう一回だ。今度はワシも蹴る…四十年だ、一度くらいは追いつかんとな"},{n:"kati",f:"happy",l:"fight",t:"クルー・デーンがついてきてます！！ マネージャー、見てください、全部の拍子に合ってます！"}],
 m_tam:[{n:"nar",t:"テーウおばさんがやってきて、マリの肩をぽんとたたいた"},{n:"npc",who:"テーウおばさん",t:"その腕なら、選手をやめたらおばさんの隣に店を出しな。場所代はただでいいよ"},{n:"mali",f:"happy",l:"casual",t:"やめませんよ、おばさん！ でも年を取ったら、マリとマネージャーで並んでソムタムのお店を出します～"}],
 m_live:[{n:"nar",t:"二回目の配信。視聴者は十二人に増えた。一人はテーウおばさん、もう一人は銀細工のおじさんだ"},{n:"kati",f:"happy",l:"casual",t:"視聴者が四倍になりました！ リン先輩が、300%の成長だって"},{n:"kati",f:"flustered",l:"casual",t:"…クルー・デーンがまたシャツを一枚注文してます。クルー、もうジムのシャツは三枚目ですよ"}],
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
    addMail(G,{kind:"lotto",draw:d.season+"_"+d.i,from:"市場の前の宝くじ屋 ジャンおばさん",title:"今回の宝くじの当選番号が出た！",body:"おばさんが調べておいたよ。マネージャーさんのくじは自分で見比べてごらん。どきどきするね"});}}
const LOTTO_COL=[["#f6c9d4","#b8536f"],["#cde9c9","#3f8a4f"],["#cfe0f6","#3c6fb0"],["#f6e3b4","#b07a1c"],["#e3d1f2","#7a4fb0"],["#f3d2b8","#b0603c"]];
const LOTTO_DIG={0:"111101101101111",1:"010110010010111",2:"111001111100111",3:"111001111001111",4:"101101111001001",5:"111100111001111",6:"111100111101111",7:"111001001010010",8:"111101111101111",9:"111101111001111"};
const _ltk={};
function lottoTicketURL(num,ci,hl){const key=num+"|"+ci+"|"+(hl||0);if(_ltk[key])return _ltk[key];const S=3,W=96,H=46,c=document.createElement("canvas");c.width=W*S;c.height=H*S;const x=c.getContext("2d");
  const P=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a*S,b*S,w*S,h*S);};const [bg,ink]=LOTTO_COL[ci%6];
  P(0,0,W,H,ink);P(1,1,W-2,H-2,bg);for(let y=3;y<H-2;y+=4)P(1,y,2,2,"#ffffff");P(4,4,W-8,9,ink);P(5,5,W-10,7,bg);
  x.fillStyle=ink;x.font=`700 ${6*S}px "IBM Plex Sans Thai","Chakra Petch",sans-serif`;x.textBaseline="middle";x.fillText("お祭りの宝くじ",8*S,8.7*S);x.textAlign="right";x.fillText("฿80",(W-7)*S,8.7*S);
  /* a little pixel elephant in the corner */const el=["0110000","1111110","1111111","1111101","1101100","1001000"];el.forEach((row,yy)=>[...row].forEach((v,xx)=>{if(v==="1")P(80+xx,30+yy,1,1,ink);}));
  const dg=String(num).split(""),dw=3*2,gap=3,tot=dg.length*dw+(dg.length-1)*gap,x0=Math.round((W-tot)/2)-4;
  dg.forEach((d,k)=>{const on=hl&&k>=6-hl;const m=LOTTO_DIG[d];const ox=x0+k*(dw+gap);if(on)P(ox-1,17,dw+2,13,"#f2c94c");for(let r=0;r<5;r++)for(let cc=0;cc<3;cc++)if(m[r*3+cc]==="1")P(ox+cc*2,18+r*2,2,2,on?"#2a1d2e":ink);});
  P(4,H-6,40,1,ink);P(4,H-4,26,1,ink);_ltk[key]=c.toDataURL();return _ltk[key];}
function lottoPickHTML(i){const N=lottoTickets(G,i);return `<h2>クルーの番号選びを手伝おう · 第${i+1}回</h2><p class="meta">くじを1枚選ぶ 1枚 ฿80 結果は2週間後に郵便箱へ</p>
  <div class="ltgrid">${N.map((n,k)=>`<button class="ltk" data-act="lottobuy" data-v="${k}" aria-label="くじの番号 ${n}" ${G.cash<LOTTO_COST?"disabled":""}><img src="${lottoTicketURL(n,k)}" alt=""></button>`).join("")}</div>
  <div class="mfoot"><button class="btn ghost" data-act="lottoskip">今回は買わない</button></div>`;}
function lottoLetterAct(m){const [s,i]=String(m.draw).split("_").map(Number),d=lottoSt(G).draws.find(x=>x.season===s&&x.i===i);if(!d||!d.res)return "";const R=d.res,hl=R.out==="first"?6:R.out==="last3"?3:R.out==="last2"?2:0;
  return `<div class="ltres"><div><small>1等</small><b class="num">${R.first}</b></div><div><small>下3桁</small><b class="num">${R.l3}</b></div><div><small>下2桁</small><b class="num">${R.l2}</b></div></div>
  <div class="ltmine"><small>マネージャーのくじ</small><img src="${lottoTicketURL(d.pick,d.tk||0,hl)}" alt="${d.pick}"></div>
  ${d.done?`<p class="meta center">${R.prize?"換金済み "+fmt(R.prize):"破って捨てた"}</p>`:R.prize?`<p class="lamt take">+${fmt(R.prize)}</p><button class="btn primary" data-act="lottoclaim" data-v="${m.id}">換金する ${fmt(R.prize)}</button>`:`<p class="meta center">ひとつも当たらなかった…</p><button class="btn" data-act="lottoclaim" data-v="${m.id}">くじを破って捨てる</button>`}`;}
const LOTTO_COACH={first:["六桁全部的中だと！？ マネージャー…来年は新しいリングが買えるぞ！ …ワシには新しいサンダルを一足頼む"],
  last3:["下3桁が当たり！ 四千バーツ、子どもたちに新しいグローブがひと組買える。残りは次の宝くじに…冗談だ"],
  last2:["下2桁が当たり！ 二十五倍になって返ってきたぞ。この番号はワシの夢に出てきたと言っただろう…豚足飯を食う夢だったが"],
  none:["ひとつも当たらんか…番号がマネージャーに照れてるんだな。次はワシが選ぶ","八十バーツ。国に寄付したと思えばいい。今年の税金はもう納めたぞ","惜しい！ あとたったの六桁だった…","揚げバナナの包み紙にした方が、まだ役に立つな"]};
function lottoPending(G){if(!G||G.ended)return null;const L=G.lotto;if(L&&L.ask!=null&&!lottoDraw(G,L.ask))return {type:"lotto",i:L.ask};const m=(G.mail||[]).find(x=>x.kind==="lotto"&&!x.read);return m?{type:"letter",id:m.id}:null;}
XMODAL.lotto=m=>({body:lottoPickHTML(m.i),foot:false});
Object.assign(ACT,{
  lottobuy:d=>{const L=lottoSt(G),i=L.ask;if(i==null||G.cash<LOTTO_COST)return;const dd=lottoBuy(G,i,+d.v);AU.sfx("paid");UI.modal=null;save();render();toast(`購入した番号 ${dd.pick} · 結果は2週間後`);},
  lottoskip:()=>{const L=lottoSt(G),i=L.ask;if(i!=null)lottoBuy(G,i,null);UI.modal=null;save();render();},
  lottoclaim:d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m)return;const [s,i]=String(m.draw).split("_").map(Number),dd=lottoSt(G).draws.find(x=>x.season===s&&x.i===i);if(!dd||!dd.res||dd.done)return;
    dd.done=true;m.done=true;if(dd.res.prize){G.cash+=dd.res.prize;AU.sfx("level");}else AU.sfx("miss");save();const Ls=LOTTO_COACH[dd.res.out],line=Ls[(dd.i+dd.season)%Ls.length];
    UI.modal=null;render();playScene([{n:"coach",t:line}],()=>{render();},{bg:"camp",look:"casual"});}
});

/* v1.91.176 (Man): the runaway cow and rooster come back several times a year — each return opens differently (the first visit keeps its own scene) */
const RUNAWAY_INTRO={
 cow:[[["nar","市場の前の道の真ん中で、大きな乳牛がガードを構えて立っている。前脚は、どんな牛にもできるはずのないフットワークを刻んでいた"],["チャルームおじさん","そいつだ！ 前蹴りに気をつけな、お嬢ちゃん。毎晩、昔の試合を見てるんだ！"],["surprised","…本当に牛がガードしてる！？"]],
  [["nar","同じ乳牛がコーヒー屋の前に立ち、口を動かしながら頭を左右に振っている。パンチをよける練習のようだ"],["チャルームおじさん","ゆうべはテレビのメインイベントを最後まで見てたよ。今日はまた、よけるのがうまくなってる！"],["angry","よけるのがうまくても、追いかけて捕まえます！"]],
  [["nar","市場の前に人だかりの輪ができている。真ん中にはいつもの乳牛。角に巻かれた布が、まるでモンコンのようだ"],["チャルームおじさん","誰が巻いたんだか知らないが、もう試合に出るつもりでいるぞ！"],["surprised","…モンコンまでしてる。じゃあ、先にワイクルーをした方がいいですか？"]],
  [["nar","いつもの乳牛が横断歩道で待っていた。シリチャイジムの車を見ると、足を二回踏み鳴らした"],["チャルームおじさん","もうジムの車を覚えちまったんだ。いつもの好敵手を待ってるんだよ！"],["surprised","いつもの好敵手…わたし！？"]]],
 rooster:[[["nar","小さなチャボがサンドバッグの上に立ち、胸を張って首の羽を逆立てている"],["トンの旦那","甘く見ないでくださいよ。路地じゅうの大型犬を追い払ったこともあるんです"],["happy","かかってきなさい、ニワトリさん！わたしは犬じゃないよ！"]],
  [["nar","いつもの雄鶏が練習用リングのロープに止まり、朝の五時からジムじゅうに響く声で鳴いている"],["トンの旦那","こいつ、おたくのリングが気に入ってるんですよ。戸が開くたびに飛んでくるんです"],["happy","今日はリングを渡しませんからね！"]],
  [["nar","雄鶏が練習場の屋根に立ち、ガードを構えるように翼を半分だけ広げている"],["トンの旦那","毎晩、スマホでおたくのジムの動画を見てるんですよ。あの構えは、そっくりまねしたものです"],["surprised","…それ、わたしの構えです！"]],
  [["nar","いつもの雄鶏がサンドバッグの周りを歩き、ウォーミングアップのように一回ずつつついている"],["トンの旦那","ただおたくのジムに入りたいだけだと思いますよ…でも、つつかれると痛いんです"],["angry","ジムに入りたいなら、まずわたしに勝ってから！"]]]};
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
  const ow=L.find(it=>pre(it.k)>st(it.k));if(ow)return {s:"owe",t:`未発送：${ow.name} ${pre(ow.k)-st(ow.k)}個。催促される前に注文を`,o:(n=>{const a=mk(ow.k,n+Math.max(10,merchRate(G)*3));return a&&a.c<=G.cash*.4?a:mk(ow.k,n);})(pre(ow.k)-st(ow.k))}; /* v1.91.595: enough for what is owed and a few weeks of sales — the exact debt left one piece on the shelf */
  const tot=L.reduce((n,it)=>n+Math.max(0,st(it.k)-pre(it.k)),0),r=merchRate(G),wk=Math.floor(tot/r);if(wk>=6||merchRoom(G)<10)return {s:"ok",t:`在庫はあと約${Math.min(52,wk)}週間ぶん。まだ注文しなくて大丈夫`};
  const N=typeof ofKinds==="function"?Math.max(2,SHOP_KINDS[(G.fac&&G.fac.shop)||0]||0):2,sorted=L.map(it=>M.st[it.k]||0).sort((a,b)=>b-a),kth=sorted[N-1]||0,B=[...L].sort((a,b)=>merchGain(b)-merchGain(a));
  for(const it of B){const q=Math.max(20,r*6,kth-(M.st[it.k]||0)+10),o=mk(it.k,q);if(o&&o.q>=20&&o.c<=G.cash*.4)return {s:"low",t:tot?`残りの在庫は約${Math.max(1,wk)}週 · ${it.name}今いちばんもうかる`:`売り切れです · ${it.name}今いちばんもうかる`,o};}
  return {s:"low",t:tot?`残りの在庫は約${Math.max(1,wk)}週間ぶん。追加注文のお金も残しておこう`:"売り切れです。まずは注文のお金をためよう"};}
/* the counter: what went since the money was last collected, and the button to collect it */
function merchDeskHTML(G){if(typeof ofSale!=="function"||typeof flOk!=="function"||!flOk())return "";let s;try{s=ofSale(G);}catch(e){return "";}if(s.old)return "";const h=typeof slOf==="function"&&slOf(G)&&slOf(G).hrs||8,mx=Math.floor(OF_RATE[s.lv]*(typeof fanMul==="function"?fanMul(G):1)*(1+(typeof slOf==="function"&&slOf(G)&&slOf(G).spd||0))*h/8+1e-6);
  return `<div class="mdesk">${ofStall()}<div><small>${s.n?"留守の間に売れました":`閉じている間も売ります：${h}時間で最大${mx} 個`}</small>${s.n?`<b class="mds">${Object.entries(s.cut).map(([k,n])=>`<span>${merchImg(k)}×${n}</span>`).join("")}</b>`:`<b class="mds dim">開店したばかり</b>`}</div>${s.n?`<button class="btn sm gold" data-act="ofclaim">受け取る ${fmt(s.rev)}</button>`:""}</div>`;}
function merchTipHTML(G){const T=merchTip(G),S=typeof slOf==="function"&&slOf(G);return `<div class="mtip ${T.s}"><img class="face sm" src="${faceSrc(G.F.mali&&G.F.mali.camp==="player"?"mali":"kati",T.s==="ok"?"happy":"surprised")}" alt=""><p>${T.t}</p>${T.o&&typeof UI!=="undefined"&&UI.tab==="camp"?`<button class="btn sm primary" data-act="merchfill" data-v="${T.o.k}:${T.o.q}">補充 ${T.o.q}個<small>${fmt(T.o.c)}</small></button>`:""}</div>`;}
/* sales lift: the week after a win (more after a belt or trophy), and two weeks after an online promo */
function merchBoost(G){const M=merchOf(G),w=gameWeek(G);let m=1;if(M.hype&&w<=M.hype.until)m*=M.hype.m;if(M.promo&&w<=M.promo.until)m*=1.25;return m*(1+repMore(G,"shop"));}
function merchHype(G,m){const M=merchOf(G),w=gameWeek(G);if(!M.hype||M.hype.until<w||M.hype.m<m)M.hype={m,until:w+1};}
function merchWeek(G){const M=merchOf(G),w=gameWeek(G),out=[];M.wk=M.wk||{rev:0,cost:0,shop:0};
  const arr=M.inc.filter(x=>x.at<=w);M.inc=M.inc.filter(x=>x.at>w);for(const a of arr)M.st[a.k]=(M.st[a.k]||0)+a.n;
  if(arr.length)out.push(`📦 工場から商品が届いた： ${arr.map(a=>`${merchItem(a.k).name} ${a.n}`).join(" · ")}`);
  let sent=0;for(const p of M.pre){const take=Math.min(p.n,M.st[p.k]||0);if(take){M.st[p.k]-=take;p.n-=take;sent+=take;}}M.pre=M.pre.filter(p=>p.n>0);
  if(sent)out.push(`🚚 予約分を発送した ${sent} 個`);
  const late=M.pre.filter(p=>p.due<=w);if(late.length){const n=late.reduce((s,p)=>s+p.n,0),ref=late.reduce((s,p)=>s+p.n*merchItem(p.k).price,0),rp=Math.round(Math.min(1,.15*late.length)*100)/100;
    G.cash-=ref;M.wk.rev-=ref;G.rep=Math.max(0,(G.rep||0)-rp);M.angry=(M.angry||0)+1;M.pre=M.pre.filter(p=>p.due>w);out.push(`😠 予約分の発送が間に合わなかった ${n} 個 · 返金 ฿${ref.toLocaleString()} · 名声 −${rp}`);}
  const lv=(G.fac&&G.fac.shop)||0;if(lv){const [a,b]=SHOP_SALE[lv];let n=Math.round((a+Math.random()*(b-a))*(.8+Math.min(.4,(G.rep||0)/150))*merchBoost(G));
    const kinds=LIVE_ITEMS.filter(it=>it.open(G)&&(M.st[it.k]||0)>0).sort((x,y)=>(M.st[y.k]||0)-(M.st[x.k]||0)).slice(0,SHOP_KINDS[lv]);let sold=0,rev=0;const cut={};
    while(n>0&&kinds.some(it=>M.st[it.k]>0))for(const it of kinds){if(n<=0)break;if(M.st[it.k]>0){M.st[it.k]--;n--;sold++;rev+=it.price;cut[it.k]=(cut[it.k]||0)+1;}}merchNote(G,cut);
    if(sold){G.cash+=rev;M.wk.rev+=rev;M.wk.shop+=rev;out.push(`🛍️ ジムの売店の売り上げ ${sold} 個 +฿${rev.toLocaleString()}`);}else out.push("🛍️ ジムの売店に並べる商品がない · 商品倉庫で発注しよう");}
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
  const L=mali?[{n:"mali",f:"happy",t:`マネージャー～ ${it.name}、倉庫の残りはあと ${n} 個だけです～ 次の配信には足りませんよ`},{n:"mali",f:"happy",t:"工場に発注しないとです～ まとめて頼むと安いけど、売れ残ったら倉庫にたまっちゃいますよ～"},{n:"mali",f:"flustered",t:"配信中に売り切れたら、マリが予約を受けておきます。でも二週間以内に送らないと、お客さんに怒られちゃいます～"}]
    :[{n:"kati",f:"happy",t:`マネージャー、 ${it.name}、倉庫の残りはあと ${n} 個しかありません。次の配信には足りませんよ`},{n:"kati",f:"happy",t:"工場に発注しないといけません。まとめて頼むと安いですが、売れ残ったら倉庫にたまってしまいますよ"},{n:"kati",f:"flustered",t:"配信中に売り切れたら、わたしが予約を受けます。でも二週間以内に送らないと、お客さんが怒っちゃいます"}];
  return [{n:"nar",t:"配信のあと。ジムの裏の古い倉庫には、チャイじいさんの頃からの商品の箱があと数箱だけ"},...L,{n:"nar",t:"商品倉庫は、ジム画面のボタンか、配信前の商品選びから開ける · 商品は来週届く"}];}
function merchTutMaybe(){const M=G&&G.merch;if(!M||M.tut!==1)return false;M.tut=2;save();playScene(merchTutSteps(G),()=>{AU.startMusic("hub");UI.msel=M.tutK||"shirt";ACT.merchopen();},{bg:"camp",look:"casual"});return true;}

/* v1.91.220: the merch line of the books — last 4 weeks and what is sitting in the stockroom */
function merchMonthHTML(G){const M=merchOf(G),H=(G.history||[]).slice(-4),rev=H.reduce((s,h)=>s+(h.mr||0),0)+(M.wk.rev||0),cost=H.reduce((s,h)=>s+(h.mc||0),0)+(M.wk.cost||0),shop=H.reduce((s,h)=>s+(h.ms||0),0)+(M.wk.shop||0);
  const val=LIVE_ITEMS.reduce((s,it)=>s+(M.st[it.k]||0)*MERCH_COST[it.k],0),pc=LIVE_ITEMS.reduce((s,it)=>s+(M.st[it.k]||0),0);
  const row=(l,v)=>`<div class="kv-row"><span>${l}</span><b class="num ${v<0?"neg":"pos"}">${v<0?"−":"+"}${fmt(Math.abs(Math.round(v)))}</b></div>`;
  return `<h3>ジムの商品 · 直近4週間</h3>${row("販売数（配信＋売店）",rev)}${shop?`<div class="kv-row"><span class="meta">— うち売店</span><b class="num">${fmt(shop)}</b></div>`:""}${row("発注費",-cost)}${row("差し引き",rev-cost)}
   <p class="meta">在庫 ${pc} 個 · 仕入れ額 約 ${fmt(val)}${M.pre.length?` · 未発送の予約 ${M.pre.reduce((s,p)=>s+p.n,0)} 個`:""}</p>`;}

/* ===== v1.91.222 (Man): stockroom as an RPG-style inventory — slots, a capacity bar, and a slider to pick how many to order ===== */
const MERCH_CAP=[150,300,500,800];/* stockroom capacity by camp-shop level (stock + what is on its way) */
const merchCap=G=>MERCH_CAP[Math.min(3,(G.fac&&G.fac.shop)||0)];
const merchHeld=G=>{const M=merchOf(G);return LIVE_ITEMS.reduce((s,it)=>s+(M.st[it.k]||0),0)+M.inc.reduce((s,x)=>s+x.n,0);};
const merchRoom=G=>Math.max(0,merchCap(G)-merchHeld(G));
function merchMaxQ(G,k){let q=Math.floor(merchRoom(G)/10)*10;while(q>0&&merchUnit(k,q)*q>G.cash)q-=10;return q;}
const merchLockTxt=k=>({oil:"12週目に解放",key:"ジムのペットが必要",shorts:"ジム Lv.3"})[k]||"まだ開いていません";
/* the slot grid; act(name,value) gives the button attributes */
function merchGridHTML(G,sel,act){const M=merchOf(G),on=typeof ofKinds==="function"?ofKinds(G).map(it=>it.k):[],best=LIVE_ITEMS.filter(it=>it.open(G)).sort((a,b)=>merchGain(b)-merchGain(a))[0];
  return `<div class="igrid">${LIVE_ITEMS.map(it=>{const op=it.open(G),st=M.st[it.k]||0,inc=merchSum(M.inc,it.k),pre=merchSum(M.pre,it.k);
    return `<button class="islot ${it.k===sel?"on":""} ${op?"":"lock"}" ${op?act(it.k):"disabled"} aria-label="${it.name}">${op?merchImg(it.k):`<span class="ilock">🔒</span>`}
      ${op?`<b class="iq ${st||inc?"":"z"}">${st}</b>`:""}<small>${op?it.name:merchLockTxt(it.k)}</small>${op?`<em class="ig">${it===best?"★ ":""}+฿${merchGain(it)}</em>${on.includes(it.k)?`<u class="io">販売中</u>`:""}${inc?`<u class="io in">+${inc} 来週</u>`:""}${pre>st+inc?`<u class="io ow">未発送 ${pre}</u>`:""}`:""}</button>`;}).join("")}</div>`;}
function merchCapHTML(G){const M=merchOf(G),cap=merchCap(G),h=merchHeld(G),lv=(G.fac&&G.fac.shop)||0,w=gameWeek(G),pre=M.pre.reduce((s,p)=>s+p.n,0),ch=[];
  if(M.hype&&w<=M.hype.until)ch.push(`🔥 勝利のあとで絶好調 ×${M.hype.m}`);if(M.promo&&w<=M.promo.until)ch.push("📣 宣伝中");if(pre)ch.push(`<span class="negt">📝 未発送 ${pre}</span>`);
  return `<div class="icap one"><b>📦 倉庫</b><div class="ibar"><i style="width:${Math.min(100,Math.round(100*h/cap))}%"></i></div><span class="num">${h}<small>/${cap}</small></span></div>${cap-h<10&&lv<3?`<p class="meta icf">倉庫がいっぱいです。売店を強化すると${MERCH_CAP[lv+1]}個まで置けます</p>`:""}${ch.length?`<div class="ichips">${ch.map(x=>`<span>${x}</span>`).join("")}</div>`:""}`;}
/* detail + order slider for the selected slot */
function merchDetailHTML(G,k,buyAttr){const it=merchItem(k),M=merchOf(G);if(!it.open(G))return "";const st=M.st[k]||0,inc=merchSum(M.inc,k),pre=merchSum(M.pre,k),mx=merchMaxQ(G,k),TP=merchTip(G).o,q=Math.min(mx,TP&&TP.k===k?TP.q:50);
  return `<div class="idet">${merchImg(k,"big")}<div class="idet-i"><b>${it.name}</b><small>1個の利益 <b class="pos">฿${merchGain(it)}</b>（売値 ${it.price} 原価 ${MERCH_COST[k]}）</small>
      <div class="istat"><span>在庫 <b>${st}</b></span>${pre?`<span>未発送 <b class="negt">${pre}</b></span>`:""}<span>今月の販売 <b>${merchSold(G,k)}</b></span></div>${inc?`<div class="iinc">注文済み <b>${inc}</b> 個、来週届く${pre?` · 予約分を送ると、売れるのは <b>${Math.max(0,st+inc-pre)}</b>`:""}</div>`:""}</div>
    <div class="iord">${mx>0?`<div class="iord-h"><span>発注数 <b id="mqn">${q}</b> 個</span><span class="meta" id="mqd">${merchDiscTxt(q)}</span></div>
      <input type="range" id="mqr" data-mq="${k}" min="10" max="${mx}" step="10" value="${q}" aria-label="発注する数">
      <div class="iord-f"><span>1個 ฿<b id="mqu">${merchUnit(k,q)}</b> · 合計 <b class="goldt">฿<span id="mqt">${(merchUnit(k,q)*q).toLocaleString()}</span></b><small class="meta"> · 残金 ฿<span id="mql">${Math.round(G.cash-merchUnit(k,q)*q).toLocaleString()}</span></small></span>
      <button class="btn primary" ${buyAttr}>発注する</button></div><small class="meta">100個以上で5%引き · 200個以上で10%引き · 商品は来週届く</small>`
      :`<p class="meta">${merchRoom(G)<10?"倉庫がいっぱい · 先に商品を売るか、売店を強化して容量を増やそう":"お金が足りない（最低10個から）"}</p>`}</div></div>`;}
const merchDiscTxt=q=>q>=200?"10%引き":q>=100?"5%引き":"通常価格";
function merchQtyUpdate(el){const k=el.dataset.mq,q=+el.value,u=merchUnit(k,q),$=id=>document.getElementById(id);
  if($("mqn"))$("mqn").textContent=q;if($("mqd"))$("mqd").textContent=merchDiscTxt(q);if($("mqu"))$("mqu").textContent=u;if($("mqt"))$("mqt").textContent=(u*q).toLocaleString();if($("mql"))$("mql").textContent=Math.round(G.cash-u*q).toLocaleString();}
if(typeof document!=="undefined")document.addEventListener("input",e=>{const t=e.target;if(t&&t.dataset&&t.dataset.mq)merchQtyUpdate(t);});
function merchBuyQ(G,k){const r=document.getElementById("mqr"),q=r?+r.value:0;if(!q||!MERCH_COST[k]||merchHeld(G)+q>merchCap(G))return false;return merchBuy(G,k+":"+q);}
/* the whole stockroom page */
function merchPageHTML(G,sel,selAttr,buyAttr){return `<div class="istore">${typeof UI!=="undefined"&&UI.tab==="camp"?`<button class="linkbtn ihelp" data-act="merchhelp">❔ 商品倉庫の使い方</button>`:""}${merchDeskHTML(G)}${merchTipHTML(G)}${merchCapHTML(G)}${merchGridHTML(G,sel,selAttr)}${merchDetailHTML(G,sel,buyAttr)}</div>`;}

/* v1.91.222 (Man): how-to for the stockroom, shown the first time the Merch tab opens (and from the ❔ link) */
function merchHelpMaybe(){if(!G)return;G.flags=G.flags||{};if(G.flags.merchHelp)return;G.flags.merchHelp=1;UI.modal={type:"merchhelp"};save();}
function merchHelpHTML(){const st=[["📦","在庫を見る","一番上のバーは在庫と倉庫の容量 · 角の数字は今ある在庫 · 青い帯 = 来週届く分 · <b class=\"neg\">赤字</b> = まだ発送していない予約分"],
  ["👆","数を選ぶ","商品の枠をタップし、バーを動かして数を選ぶ · 100個以上で5%引き · 200個以上で10%引き · 合計と残金はすぐに変わる"],
  ["🚚","発注する","代金は発注時に支払い、商品は来週届く · 倉庫がいっぱいだと発注できない。売店を強化して容量を増やそう"],
  ["📱","商品を売る","配信で売るか、売店で毎週自動的に売れる · 配信中に売り切れても予約を受けられるが、2週間以内に発送しないと返金になり、名声も下がる"]];
  return `<h2>📦 商品倉庫の使い方</h2><div class="mhelp">${st.map(([ic,t,d],i)=>`<div class="mhs"><span class="mhn">${i+1}</span><span class="mhi">${ic}</span><div><b>${t}</b><p>${d}</p></div></div>`).join("")}</div>`;}
