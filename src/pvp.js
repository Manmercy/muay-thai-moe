/* v1.91.494 hidden upgrade (Man, 16 Dec: "PvP against other players' fighter shadows — go ahead").
   ศึกเงา: the camp's best three go up to the server as a "shadow" (stats, level, style, skills — nothing personal). Each day the player gets
   five challenges against shadows of camps near their rating, fought here on the device as a 3-on-3 relay (the Ladder engine), off the calendar:
   no week used, no fatigue, no record. A win moves the rating (Elo, on the server) and pays battle marks (🏅) for the PvP shop.
   With few players online, or offline, the list is topped up with bot shadows built from your own power, so there is always someone to fight. */
const PVP_URL=(()=>{try{return localStorage.getItem("mtm_srv")||"https://mtm-online.muaythaimoe.workers.dev";}catch(e){return "https://mtm-online.muaythaimoe.workers.dev";}})();
const PVP_DAY=5,PVP_WIN=12,PVP_LOSS=4,PVP_FIRST=10;
const PVP_BOT_NAMES=["ค่ายเงาราตรี","ค่ายเงาจันทร์ดำ","ค่ายเงาลมหนาว","ค่ายเงาพายุ","ค่ายเงาเพลิง","ค่ายเงาภูผา","ค่ายเงาสายน้ำ","ค่ายเงาเหล็กกล้า"];
const pvpToday=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();};
function pvpS(G){const P=G.pvp=G.pvp||{r:1000,w:0,l:0};if(P.day!==pvpToday()){const left=P.day==null?0:Math.max(0,(P.max||PVP_DAY)-(P.used||0));P.day=pvpToday();P.max=PVP_DAY+Math.min(PVP_DAY,left);P.used=0;P.first=0;P.opp=null;}return P;}
const pvpCamp=G=>typeof hofId==="function"?hofId(G):(G.hofId||"");
const pvpName=G=>{try{return (typeof lbStats==="function"&&lbStats(G).name)||G.player&&G.player.name||"ค่ายศิริชัย";}catch(e){return "ค่ายศิริชัย";}};
function pvpTeam(G){return Object.values(G.F).filter(f=>f&&f.camp==="player"&&f.canon&&!(typeof isAway==="function"&&isAway(G,f.id))).sort((a,b)=>ovr(b.a)-ovr(a.a)).slice(0,3);}
const pvpPower=T=>T.length?Math.round(T.reduce((n,f)=>n+ovr(f.a),0)/T.length*10)/10:0;
function pvpPack(f){const a={};for(const [k] of ATTRS)a[k]=Math.round((f.a[k]||1)*10)/10;return {id:f.id,name:f.name,lv:f.lvl||1,st:fightStyle(f),a,sk:{...(f.skills||{})},o:pvpOut(f.outfit)};} /* v1.91.629 (Benz 30): what she wears goes up too, so the other camp sees it */
/* her whole figure, in what she wears */
function pvSp(id,flip){return `<canvas class="pvsp big${flip?" flip":""}" width="220" height="220" data-sprite="${id}" data-mode="guard" data-floor="1"></canvas>`;}
function pvMini(id,o,flip){return id&&G.F[id]&&G.F[id].canon?`<canvas class="pvsp mini${flip?" flip":""}" width="150" height="150" data-sprite="${id}" data-outfit="${pvpOut(o)}" data-live="1" data-mode="guard" data-floor="1"></canvas>`:"";}
function pvpOut(o){return typeof o==="string"&&(OUTFITS[o]||o==="xmas"||o==="xfun")?o:"base";}
const pvpNet=()=>typeof lbLive==="function"&&lbLive(); /* v1.91.541: test links and test bots never put a team on the live server; they fight the bot shadows */
async function pvpUpload(G){const T=pvpTeam(G);if(!T.length||G.trial||!pvpNet())return null;try{const r=await netFetch(PVP_URL+"/pvp/team",{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({camp:pvpCamp(G),name:pvpName(G),team:T.map(pvpPack),power:pvpPower(T)})});
  const j=r.ok?await r.json():null;if(j&&j.ok){const P=pvpS(G);P.r=j.rating;P.w=j.w;P.l=j.l;P.up=Date.now();return j;}}catch(e){}return null;}
/* a bot shadow near our own power, so the list is never empty */
function pvpBot(G,i,seed){const rng=mulberry32(seed+i*7919),T=pvpTeam(G),pw=pvpPower(T)||8,d=(rng()-.45)*1.6,sty=["power","pressure","counter","footwork","inside"];
  const team=[0,1,2].map(j=>{const a={};for(const [k] of ATTRS)a[k]=clamp(pw+d+(rng()*1.4-.7),3,25);const src=T[j%Math.max(1,T.length)];return {id:"",name:["เงาหนึ่ง","เงาสอง","เงาสาม"][j],lv:Math.max(1,((src&&src.lvl)||8)+Math.round(d*2)),st:sty[Math.floor(rng()*5)],a,sk:{}};});
  return {c:"bot"+i,bot:1,name:PVP_BOT_NAMES[(seed+i)%PVP_BOT_NAMES.length],team,pw:Math.round((pw+d)*10)/10,r:Math.round(pvpS(G).r+d*60)};}
async function pvpFind(G){const P=pvpS(G);UI.pvpBusy=1;render();let L=[];
  if(!pvpNet())UI.pvpOff=1;else try{if(!P.up||Date.now()-P.up>6*3600e3)await pvpUpload(G);const r=await netFetch(`${PVP_URL}/pvp/match?camp=${encodeURIComponent(pvpCamp(G))}&r=${P.r|0}`);const j=r.ok?await r.json():null;if(j&&j.ok)L=j.opp||[];UI.pvpOff=!j;}catch(e){UI.pvpOff=1;}
  const seed=(G.seed||1)+P.day;for(let i=0;L.length<3;i++)L.push(pvpBot(G,i,seed));P.opp=L.slice(0,3);UI.pvpBusy=0;save();render();}
/* the shadow fighters, built where the Ladder builds its own (q_lad_ ids are cleared after every bout) */
function pvpFoe(G,o,i){const m=o.team[i%o.team.length],id=`q_lad_pv${i}`,a={};for(const [k] of ATTRS)a[k]=clamp(+m.a[k]||8,1,25);
  const base=Object.values(G.F).find(f=>f&&f.camp!=="player"&&!f.canon&&!/^q_/.test(f.id)&&f.a);
  const f=base?Object.assign(JSON.parse(JSON.stringify(base)),{id,camp:"quest",div:"X"}):baseFighter(id,{camp:"quest",div:"X",color:"#222",a});
  Object.assign(f,{name:`เงา${m.name}`,full:`เงา${m.name} (${o.name})`,a,lvl:m.lv||1,fstyle:m.st||"power",skills:{...(m.sk||{})},fatigue:0,injury:0,morale:80,rec:{w:0,l:0,d:0},form:[],potential:25,cap:25,grp:"pvp",own:o.bot?"":o.name});
  if(m.id&&G.F[m.id]&&G.F[m.id].canon){f.sprite=m.id;f.pvo=pvpOut(m.o);}G.F[id]=f;return id;}
function pvpFight(G,k,live){const P=pvpS(G),o=P.opp&&P.opp[k];if(!o||P.used>=(P.max||PVP_DAY))return;const ours=pvpTeam(G).map(f=>f.id);if(!ours.length){toast("ต้องมีนักมวยในค่ายอย่างน้อย 1 คน");return;}
  P.used++;ladClean(G);const foes=[0,1,2].slice(0,Math.max(1,o.team.length)).map(i=>pvpFoe(G,o,i));UI.modal=null;
  ladRelay(ours,foes,3,live,"pvp",res=>{ladClean(G);pvpDone(G,o,res);});if(!live)render();}
async function pvpDone(G,o,res){const P=pvpS(G),win=!!res.win;let got=win?PVP_WIN:PVP_LOSS;if(win&&!P.first){P.first=1;got+=PVP_FIRST;}shopGain(G,"pvp",got);
  if(win)P.w=(P.w||0)+1;else P.l=(P.l||0)+1;let d=0;const net=!o.bot&&pvpNet();
  if(o.bot){const E=1/(1+Math.pow(10,((o.r||1000)-P.r)/400));d=Math.round(16*((win?1:0)-E));P.r=Math.max(0,P.r+d);} /* bots move the local rating half as much */
  P.best=Math.max(P.best||0,P.r);P.opp=(P.opp||[]).filter(x=>x!==o);save();
  /* v1.91.541: the result shows at once; the rating fills in when the server answers (it used to wait on a slow connection with nothing on screen) */
  const m={type:"pvpres",o:{name:o.name,bot:o.bot},res,got,d,wait:net?1:0,off:!o.bot&&!net?1:0};UI.modal=m;render();try{AU.sfx&&AU.sfx(win?"level":"ui");}catch(e){}
  if(!net)return;let ok=0;
  try{const r=await netFetch(PVP_URL+"/pvp/result",{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({camp:pvpCamp(G),opp:o.c,win:win?1:0})});const j=r.ok?await r.json():null;if(j&&j.ok){m.d=j.d;P.r=j.rating;P.best=Math.max(P.best||0,P.r);ok=1;save();}}catch(e){}
  m.wait=0;if(!ok)m.off=1;if(UI.modal===m)render();}
TIER.pvp={name:"ศึกเงา",win:0,lose:0,rep:0,off:1};
/* ---- windows ---- */
function pvpFace(id,dark){const src=id&&typeof faceSrc==="function"?faceSrc(id,"angry"):"";return src?`<img class="pvface${dark?" shadow":""}" src="${src}" alt="" onerror="this.remove()">`:`<span class="pvface shadow">?</span>`;}
function pvpHTML(m){const P=pvpS(G),T=pvpTeam(G),left=(P.max||PVP_DAY)-P.used,tab=m.tab||"fight";
  const tabs=`<div class="pvtabs"><button class="${tab==="fight"?"on":""}" data-act="pvptab" data-v="fight">ท้าชิง</button><button class="${tab==="top"?"on":""}" data-act="pvptab" data-v="top">อันดับ</button></div>`;
  const head=`<div class="pvhead"><div><h2>⚔️ ศึกเงา</h2><small>สู้กับเงานักมวยของค่ายอื่น · ไม่เสียสัปดาห์ ไม่เหนื่อย ไม่บาดเจ็บ</small></div><div class="pvr"><b>${P.r|0}</b><small>เรตติ้ง · ${P.w|0}W ${P.l|0}L</small></div></div>`;
  let body="";
  if(tab==="top"){const D=UI.pvpTop;body=!D?`<p class="meta center">กำลังโหลดอันดับ…</p>`:D.err?`<p class="meta center">ยังโหลดอันดับไม่ได้ · ลองใหม่ภายหลัง</p>`:
      `<ol class="pvtop">${D.top.map((x,i)=>`<li><b>${i+1}</b><span>${esc(x.name)}</span><em>${x.r}</em><small>${x.w}W ${x.l}L</small></li>`).join("")||`<li class="meta">ยังไม่มีค่ายในอันดับ</li>`}</ol>${D.me?`<p class="meta center">ค่ายเราอันดับ ${D.me.rank} จาก ${D.n} ค่าย</p>`:""}`;}
  else{const opp=P.opp;
    body=`<div class="pvmine"><small>ทีมเงาของเรา (3 คนที่แกร่งที่สุด)</small><div>${T.map(f=>`<span class="pvf">${pvpFace(f.id)}<b>${esc(f.name)}</b><small>Lv.${f.lvl} · ${Math.round(ovr(f.a)*10)/10}</small></span>`).join("")}</div></div>
     <p class="pvleft">ท้าได้อีก <b>${left}</b> ครั้ง (เก็บสะสมได้)${!P.first?` · ชนะครั้งแรกของวันได้ 🏅 +${PVP_FIRST}`:""}</p>
     ${UI.pvpBusy?`<p class="meta center">กำลังหาคู่…</p>`:!opp||!opp.length?`<div class="center"><button class="btn gold" data-act="pvpfind" ${left?"":"disabled"}>หาคู่ท้าชิง</button></div>`:
      `<div class="pvopp">${opp.map((o,k)=>`<div class="pvo"><div class="pvoh"><b>${esc(o.name)}</b><small>${o.bot?"เงาบอท":"ทีมของผู้เล่น"} · เรตติ้ง ${o.r|0} · พลัง ${o.pw}</small></div>
        <div class="pvot">${o.team.map(x=>`<span class="pvf">${x.id&&G.F[x.id]&&G.F[x.id].canon?`<canvas class="pvsp" width="150" height="150" data-sprite="${x.id}" data-outfit="${pvpOut(x.o)}" data-mode="guard" data-floor="1"></canvas>`:pvpFace(x.id,1)}<b>เงา${esc(x.name)}</b><small>Lv.${x.lv}</small></span>`).join("")}</div>
        <div class="pvob"><button class="btn" data-act="pvpgo" data-v="${k}:sim" ${left?"":"disabled"}>จำลองผล</button><button class="btn gold" data-act="pvpgo" data-v="${k}:live" ${left?"":"disabled"}>ขึ้นชก!</button></div></div>`).join("")}</div>
       <div class="center"><button class="btn sm" data-act="pvpfind" ${left?"":"disabled"}>หาคู่ใหม่</button></div>`}
     ${UI.pvpOff?`<p class="meta center">ต่อเซิร์ฟเวอร์ไม่ได้ตอนนี้ · สู้กับเงาบอทไปก่อนได้</p>`:""}`;}
  const shopB=`<button class="btn sm gold" data-act="shopopen" data-v="pvp:pvpopen:${tab}">🏅 ${shopBal(G,"pvp").toLocaleString("en-US")} · ร้านตราศึก</button>`;
  return `<div class="pvw">${head}${tabs}${body}<div class="pvfoot">${shopB}${G.ptitle?`<small>ฉายาค่าย “${esc(G.ptitle)}”</small>`:""}</div></div><div class="mfoot"><button class="btn primary" data-act="closeModal">ปิด</button></div>`;}
function pvpResHTML(m){const {o,res,got,d}=m,win=!!res.win;
  const rows=(res.log||[]).map(r=>`<li class="${r.w==="A"?"w":r.w==="B"?"l":"d"}"><b>${esc((G.F[r.a]||{}).name||"")}</b> ${r.w==="A"?"ชนะ":r.w==="B"?"แพ้":"เสมอ"}${r.ko?" (น็อก)":""}${r.combo?` <em class="ladcb">🤝 ${esc(r.combo)}</em>`:""}</li>`).join("");
  return `<div class="ladres ${win?"win":"lose"}"><span class="ladn">ศึกเงา · ${esc(o.name)}</span><h2>${win?"ชนะเงา!":"แพ้เงา"}</h2>
    <p class="meta">${m.wait?"เรตติ้ง กำลังส่งผล…":m.off?`เรตติ้งเท่าเดิม ${pvpS(G).r|0} · ส่งผลขึ้นเซิร์ฟเวอร์ไม่ได้`:`เรตติ้ง ${d>=0?"+":""}${d} → ${pvpS(G).r|0}`}</p>${rows?`<ol class="ladlog">${rows}</ol>`:""}<div class="ladgot"><span>🏅 +${got} ตราศึก</span></div></div>
    <div class="mfoot"><button class="btn gold" data-act="pvpopen">กลับไปศึกเงา</button><button class="btn primary" data-act="closeModal">ปิด</button></div>`;}
if(typeof UPG_MODAL!=="undefined"){UPG_MODAL.pvp=pvpHTML;UPG_MODAL.pvpres=pvpResHTML;}
function pvpTopLoad(){UI.pvpTop=null;try{fetch(`${PVP_URL}/pvp/top?camp=${encodeURIComponent(pvpCamp(G))}`).then(r=>r.ok?r.json():null).then(j=>{UI.pvpTop=j&&j.ok?j:{err:1};render();}).catch(()=>{UI.pvpTop={err:1};render();});}catch(e){UI.pvpTop={err:1};}}
if(typeof ACT!=="undefined")Object.assign(ACT,{
  pvpopen:d=>{if(!upgOn())return;UI.modal={type:"pvp",tab:(d&&d.v)||"fight"};if(UI.modal.tab==="top")pvpTopLoad();render();},
  pvptab:d=>{const m=UI.modal;if(!m)return;m.tab=d.v;if(d.v==="top")pvpTopLoad();render();},
  pvpfind:()=>{pvpFind(G);},
  pvpgo:d=>{const [k,how]=String(d.v).split(":");pvpFight(G,+k,how==="live");},
});
/* ---- the Fights tab, split in two (Man 16 Dec UX pass: "don't let it clutter or get in the way of the main story")
   [ไฟต์หลัก] is the season exactly as before and opens by default; [สนามพิเศษ] lists the side modes one row each, with the two coins and the shops.
   The side modes open as the story goes: the Ladder after the first win, the league and Shadow Battles once Arc 1 is won.
   A dot on the toggle says something is waiting (Shadow Battles not played today, or a new month's league untouched). */
/* (Man 16 Dec: "don't open these early — one feature at a time, and teach each one the first time") the side arenas open one by one:
   the Ladder once Arc 1 is won · the monthly league once the Ladder reaches floor 10 and six weeks have passed · Shadow Battles once
   Golden Tiger's arc has begun and six more weeks have passed. Each unlock gets a short card once; each mode a short lesson on first open. */
const SP_GAP=6;
/* Man 17 Dec ("ทยอยเปิดในปีที่ 1–2"): the arenas open by game time, Genshin-style, one every ~10–20 weeks, each with its lesson —
   tower ~week 16 of year 1, raid near the end of year 1, monthly league start of year 2, PvP mid year 2. Unlock weeks already saved stay. */
const SP_AT={lad:16,raid:51,league:62}; /* raid lands in the off-season after the provincial final; league early in year 2; PvP has no lock */
const SP_PVP_NOTE=6; /* the PvP card and dot wait until week 6, so a new player meets the basics first */
function spU(G){const U=G.spU=G.spU||{},now=typeof absWeek==="function"?absWeek(G):0;
  const n3=Object.values(G.F||{}).filter(f=>f&&f.camp==="player").length>=3;
  if(U.lad==null&&now>=SP_AT.lad)U.lad=now;
  if(U.lad!=null&&U.raid==null&&n3&&now>=Math.max(SP_AT.raid,U.lad+(typeof dreamOn==="function"&&!dreamOn()?0:SP_GAP)))U.raid=now; /* dream hidden: no wait behind a mode nobody can see */
  if(U.lad!=null&&U.league==null&&(now>=SP_AT.league||(ladS(G).best||0)>=10)&&now>=Math.max(U.lad,U.raid||0)+SP_GAP)U.league=now;
  if(U.pvp==null)U.pvp=now; /* v1.91.517 (Man: "เล่นได้เลย ไม่ต้องล็อคปี"): Shadow Battles are open from the first week */
  return U;}
function arenaOpen(G){const U=spU(G);return {lad:U.lad!=null,league:U.league!=null,pvp:U.pvp!=null,raid:U.raid!=null,any:U.lad!=null||U.pvp!=null};}
/* v1.91.514 (Man: "สนามพิเศษ dot stuck"): the dream row is "coming soon" until DREAM_AT, so its lesson can never be opened — it no longer keeps the dot lit */
function spDot(G){const o=arenaOpen(G),U=G.spU||{},T=G.spTut||{};if(o.lad&&!T.lad&&typeof dreamOn==="function"&&dreamOn())return true;if(leagueOn(G)&&!T.league)return true;if(o.pvp&&!T.pvp&&(typeof absWeek!=="function"||absWeek(G)>=SP_PVP_NOTE))return true;if(o.raid&&!T.raid)return true;return false;}
function spHubHTML(){const o=arenaOpen(G),L=ladS(G),M=ladMS(G),P=pvpS(G);
  const row=(ok,act,v,ic,t,sub,lockTxt)=>ok?`<button class="sphrow" data-act="${act}" data-v="${v}"><span class="spic">${ic}</span><span><b>${t}</b><small>${sub}</small></span><i>›</i></button>`
    :`<div class="sphrow lock" aria-disabled="true"><span class="spic">🔒</span><span><b>${t}</b><small>${lockTxt}</small></span></div>`;
  return `<section class="px card sphub"><p class="meta">ชกนอกปฏิทิน · ไม่เสียสัปดาห์ ไม่เหนื่อย ไม่บาดเจ็บ</p><div class="splist">
    ${row(o.pvp,"pvpopen","fight","⚔️","ศึกเงา (PvP)",`เรตติ้ง ${P.r|0} · เหลือ ${(P.max||PVP_DAY)-P.used}`,"")}
    ${typeof drS==="function"&&!dreamOn()?`<div class="sphrow off"><span class="spic">🌙</span><span><b>บันไดฝันปู่ชัย</b><small>เปิด 2 ม.ค.</small></span></div>`:typeof drS==="function"?row(o.lad,"dreamopen","","🌙","บันไดฝันปู่ชัย",`ชั้น ${drS(G).fl}/${DR_N}`,"เปิดปีที่ 1 สัปดาห์ที่ 16"):row(o.lad,"ladopen","tower","🌟","บันไดสังเวียน",`ชั้น ${L.best}/${LAD_FLOORS}`,"เปิดปีที่ 1 สัปดาห์ที่ 16")}
    ${row(o.raid,"raidopen","","💀","ศึกแท็กทีมบอส",typeof rdS==="function"?`บอสสัปดาห์นี้: ${esc(rdName(G,rdBossOf(G)))} · เหลือ ${rdMax(rdS(G))-rdS(G).tries}`:"","เปิดหลังจบฤดูกาลปีที่ 1")}
    ${leagueOn(G)?row(true,"ladopen","month","🏆","ลีกเซียน",`${ladStars(M)}/36 ดาว · ถึงสัปดาห์ ${LG_WEEKS[1]}`,""):""}</div>
    <div class="spcoins"><button class="btn sm" data-act="shopopen" data-v="tower" ${o.lad?"":"disabled"}>🌟 ${shopBal(G,"tower").toLocaleString("en-US")} · ร้านดาว</button><button class="btn sm" data-act="shopopen" data-v="pvp" ${o.pvp?"":"disabled"}>🏅 ${shopBal(G,"pvp").toLocaleString("en-US")} · ร้านตราศึก</button></div></section>`;}
/* v1.91.517: the toggle moved into fightsHTML (ui.js) as a small button. Its own ACT.fsub used to swallow "อันดับ" and "ศึกชิงเจ้าสี่ภาค" from week 16 on — gone */

/* ---- unlock cards and first-time lessons ---- */
const SP_TUT={
 lad:{ic:"🌙",t:"บันไดฝันปู่ชัย",open:G=>ACT.dreamopen(),steps:[
  ["ปู่มาเข้าฝัน","ปู่ชัยพาทั้งค่ายไต่ 50 ชั้นในความทรงจำ บนยอดมีใครบางคนรออยู่"],
  ["ไปกันทุกคน เลือกชกทีละคน","ชนะแล้วเลือดไม่ฟื้นจนกว่าจะล้มบอสทุก 10 ชั้น · แพ้ไม่ตกชั้น"],
  ["ชั้นละ 3 ดาว","ชนะ เลือดเหลือ 75% และน็อก ได้อย่างละดวง · บันไดเริ่มใหม่ทุกต้นเดือน"]]},
 league:{ic:"🏆",t:"ลีกเซียน",open:G=>ACT.ladopen({v:"month"}),steps:[
  ["มาปีละครั้ง","สัปดาห์ 26–29 ของทุกปี มี 12 ด่าน กติกาไม่ซ้ำกัน เก็บดาวได้ด่านละ 1–3 ดวง"],
  ["ดาวแลกหีบ","ครบ 12 ★ 24 ★ 36 ★ เปิดหีบเศษดาว · ครบ 36 ★ ได้ฉายา “เซียนแห่งปี”"]]},
 raid:{ic:"💀",t:"ศึกแท็กทีมบอส",open:G=>ACT.raidopen(),steps:[
  ["4 คนรุมบอสตัวเดียว","บอสเลือดหลายแถบ เลือดไม่ฟื้นตลอดศึก · ต้องล้มให้ได้ภายใน 12 ยก · ท้าได้สัปดาห์ละ 3 ครั้ง"],
  ["ทุกยกเลือกใครลง","คนที่พักจะฟื้นเลือดนิดหน่อย · ส่งคนเดิมลงซ้ำจะล้า · เลือดบอสต่ำกว่าครึ่งบอสจะคลั่ง"],
  ["ติดรอยแล้วจุดปฏิกิริยา","คนที่ชกจะทิ้งรอยตามสไตล์ไว้บนตัวบอส · ส่งสไตล์ที่เข้ากับรอยลงต่อ = ⚡ ปฏิกิริยา ดาเมจระเบิด"]]},
 pvp:{ic:"⚔️",t:"ศึกเงา (PvP)",open:G=>ACT.pvpopen({v:"fight"}),steps:[
  ["สู้กับเงาของค่ายอื่น","3 คนที่แกร่งที่สุดของเราจะเป็น “เงา” ให้ค่ายอื่นมาท้า · เราท้าเงาของค่ายอื่นได้วันละ 5 ครั้ง"],
  ["เรตติ้งและตราศึก","ชนะแล้วเรตติ้งขึ้น ได้ 🏅 ตราศึกไปแลกของที่ร้านตราศึก · แพ้ก็ยังได้ตรานิดหน่อย"]]}};
function spTutHTML(m){const T=SP_TUT[m.k],i=m.i||0,st=T.steps[i],last=i>=T.steps.length-1;
  return `<div class="sptut"><span class="sptic">${T.ic}</span><small>${m.unlock?"ปลดล็อกใหม่":"สอนการเล่น"} · ${i+1}/${T.steps.length}</small><h2>${esc(T.t)}</h2><h3>${esc(st[0])}</h3><p>${esc(st[1])}</p>
    <div class="sptdots">${T.steps.map((x,j)=>`<i class="${j===i?"on":""}"></i>`).join("")}</div></div>
    <div class="mfoot">${m.unlock&&i===0?`<button class="btn" data-act="sptutlater" data-v="${m.k}">ไว้ทีหลัง</button>`:""}<button class="btn gold" data-act="sptutnext" data-v="${m.k}">${last?"เริ่มเลย":"ต่อไป"}</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.sptut=spTutHTML;
function spTeach(k,go){const T=G.spTut=G.spTut||{};if(T[k]){go();return true;}UI.modal={type:"sptut",k,i:0};render();return false;}
if(typeof ACT!=="undefined"){
  const lo=ACT.ladopen,po=ACT.pvpopen,ro=ACT.raidopen;
  if(ro)ACT.raidopen=d=>{if(upgOn()&&G&&!(G.spTut||{}).raid&&!(UI.modal&&UI.modal.type==="sptut")){spTeach("raid",()=>ro(d));return;}ro(d);};
  ACT.ladopen=d=>{const k=d&&d.v==="month"?"league":"lad";if(k==="league"&&!leagueOn(G)){UI.modal=null;toast("ลีกเซียนเปิดสัปดาห์ 26–29 ของทุกปี");render();return;}if(upgOn()&&G&&!(G.spTut||{})[k]&&!(UI.modal&&UI.modal.type==="sptut")){spTeach(k,()=>lo(d));return;}lo(d);};
  ACT.pvpopen=d=>{if(upgOn()&&G&&!(G.spTut||{}).pvp&&!(UI.modal&&UI.modal.type==="sptut")){spTeach("pvp",()=>po(d));return;}po(d);};
  ACT.sptutnext=d=>{const m=UI.modal;if(!m||m.type!=="sptut")return;const T=SP_TUT[m.k];if((m.i||0)<T.steps.length-1){m.i=(m.i||0)+1;render();return;}
    G.spTut=G.spTut||{};G.spTut[m.k]=1;save();UI.modal=null;T.open(G);};
  ACT.sptutlater=d=>{UI.modal=null;render();};
}
/* a new arena opened: one card, once, when the player is idle on the home page */
function spAnnounce(){if(!upgOn()||typeof G==="undefined"||!G||G.casual||G.demo||G.ended||UI.scene||UI.modal||UI.fight||UI.title||UI.tab!=="home")return;
  /* share Kru Daeng's one-new-feature-a-week budget with growth.js (G.featTw), and stay quiet in a big fight week */
  const gw=typeof gameWeek==="function"?gameWeek(G):0;if(G.featTw===gw||(typeof bigWeek==="function"&&bigWeek(G)))return;
  const U=spU(G),A=G.spAnn=G.spAnn||{};for(const k of ["lad","raid","pvp"])if(U[k]!=null&&!A[k]&&(k!=="lad"||dreamOn())&&(k!=="pvp"||absWeek(G)>=SP_PVP_NOTE)){A[k]=1;G.featTw=gw;save();UI.modal={type:"sptut",k,i:0,unlock:1};render();return;}}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{spAnnounce();}catch(e){}},4000);
