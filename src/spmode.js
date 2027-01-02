/* ================= v1.91.582 (Man, 29 Dec 2026): "shouldn't the rewards have pictures? look at the side modes and bring them into the new style" =================
   Shadow Battles, the tag-team boss, the league, their two shops and the list that opens them were rows of text with rounded corners.
   Now they share the look of the building page: every reward is a picture, one window is one screen, a raised edge means it can be pressed,
   and each mode shows the prize being saved for. No price, reward, number of tries or strength is changed. */
Object.assign(PIC_G,{
 "sp_ticket":["","","","",".kkkkkkkkkkkkkkkkkk.","kRRRRRRRRRRRkRRRRRRk","kRrrrrGrrrrrrkrrrrdk","kRrrrGGGrrrr.rrrrrdk",".kkGGGGGGGrrdrrrrkk.","..krGGGGGrrr.rrrrk..","..krGGGGGrrrdrrrrk..",".kkrGGrGGrrr.rrrrkk.","kRrrGrrrGrrrdrrrrrdk","kRrrrrrrrrrr.rrrrrdk","kddddddddddddddddddk",".kkkkkkkkkkkkkkkkkk.","","","",""],
 "sp_dust":["","..........k.........",".........kGk........",".........kGk........","........kGGgk.......","........kGGgk...k...",".......kGGggk..kGk..","....kkkGGGgggkkkGgk.","..kkGGGGwwggggookgk.","...kkggggggggookk.k.","......kkgggookk.....",".......kggook.......","...k...kggok........","..kGk...kgok........",".kGwgk..kgok........","..kgk....kk...k.....","...k.........kGk....","............kGwgk...",".............kgk....","..............k....."],
 "sp_xp":["","...kkkkkkkkkkkkkkk..","..kdRRRRRRRRRRRRRRk.","..kdrrrrrrrrrrrrrrk.","..kdrrrrGGGGrrrrrrk.","..kdrrrGGGGGGrrrrrk.","..kdrrGGggggGGrrrrk.","..kdrrGgggggggGrrrk.","..kdrrGgggggGggrrrk.","..kdrrggggggooorrrk.","..kdrrrgggggorrrrrk.","..kdrrrwwwwwrrrrrrk.","..kdrrrWWWWWrrrrrrk.","..kdrrrrrrrrrrrrrrk.","..kdrrrrrrrrrrrrrrk.","..kdwwwwwwwwwwwwwwk.","..kdWWWWWWWWWWWWWWk.","..kdddddddddddddddk.","...kkkkkkkkkkkkkkk..",""],
 "sp_mark":["..kkkkk......kkkkk..","..kBbbnk....kBbbnk..","...kBbbnk..kBbbnk...","....kBbbnkkBbbnk....",".....kBbbnbbbnk.....","......kkkkkkkk......","....kkGGGGGGGGkk....","...kGGggggggggook...","..kGggggrrrrggggok..","..kGggrrRRrrrrggok..","..kGggrRrwwrrrggok..","..kGggrrwwwwrrggok..","..kGggrrwwwwrdggok..","..kGggrrrwwrddggok..","..kGggggrrddggggok..","...kGggggggggggok...","...kkooggggggookk...",".....kkoooooo"+"kk.....","......kkkkkkkk......",""],
 "sp_coin":["","","......kkkkkkkk......","....kkGGGGGGGGkk....","...kGGgggggggggGk...","..kGgggggwwgggggok..",".kGggggggwwggggggok.",".kGgggggwwwwgggggok.","kGggwwwwwwwwwwwwggok","kGgggwwwwwwwwwwgggok","kGggggwwwwwwwwggggok","kGggggwwwwwwwwggggok","kGgggwwwwggwwwwgggok",".kGggwwwggggwwwggok.",".kGggwggggggggwggok.","..kGgggggggggggook..","...kooggggggggook...","....kkooooooookk....","......kkkkkkkk......",""],
 "sp_chest":["","","","...kkkkkkkkkkkkkk...","..kMMMMMMMMMMMMMMk..",".kMmmgmmmmmmmmgmmhk.",".kMmmgmmmmmmmmgmmhk.",".kMmmgmmmmmmmmgmmhk.",".kGGGGGGGkkGGGGGGok.",".kooooookGgkoooooook".slice(0,19)+".",".kMmmgmmkggkmmgmmhk.",".kmmmgmmkkkkmmgmmhk.",".kmmmgmmmmmmmmgmmhk.",".kmmmgmmmmmmmmgmmhk.",".kmmmgmmmmmmmmgmmhk.",".khhhohhhhhhhhohhhk.","..kkkkkkkkkkkkkkkk..","","",""],
 "sp_chestx":["....G....w....G.....",".G.......G.......w..","...kkkkkkkkkkkkkk...","..khhhhhhhhhhhhhhk..",".khmmommmmmmmmommhk.",".kkkkkkkkkkkkkkkkkk.",".kwGwGGwwGGwwGGwGwk.",".kGGwGGGwGGGGwGGGGk.",".kGGGGGGGkkGGGGGGok.",".kooooookGgkoooooook".slice(0,19)+".",".kMmmgmmkggkmmgmmhk.",".kmmmgmmkkkkmmgmmhk.",".kmmmgmmmmmmmmgmmhk.",".kmmmgmmmmmmmmgmmhk.",".kmmmgmmmmmmmmgmmhk.",".khhhohhhhhhhhohhhk.","..kkkkkkkkkkkkkkkk..","","",""]});
const S2_CUR={tower:"sp_coin",pvp:"sp_mark"},S2_ART={out:"",title:"",spark:"sp_ticket",dust:"sp_dust",xp:"sp_xp"};
const s2Pic=(k,c)=>`<i class="s2i${c?" "+c:""}">${PIC(k)}</i>`,s2N=n=>(+n||0).toLocaleString("en-US");
const s2Kind=it=>it.id.split("_")[1];
/* who tries the prize on: anybody of ours who has the five girls' kind of sheet */
const s2Who=()=>{const L=Object.values(G.F).filter(f=>f&&f.canon&&f.camp==="player"&&!f.injury).map(f=>f.id);if(!L.length)L.push("kati");return L.includes(UI.s2w)?UI.s2w:L[0];};
const s2Wear=(k,px,live)=>`<canvas width="${px*2}" height="${px*2}" style="width:${px}px;height:${px}px" data-sprite="${s2Who()}" data-outfit="${k}" data-mode="${live?"cycle":"guard"}"${live?' data-live="1"':""} aria-hidden="true"></canvas>`;
const s2Plate=it=>`<span class="s2pl">${esc((/“(.+?)”/.exec(it.n)||[0,it.n])[1])}</span>`;
/* the picture of a prize */
const s2Prize=(it,px)=>{const k=s2Kind(it);return k==="out"?s2Wear(it.id,px||72):k==="title"?s2Plate(it):it.dec?mdPic(...it.dec):it.card?s2Pic(it.card==="SR"?"sp_cardsr":"sp_cardr","big"):s2Pic(S2_ART[k],"big");};
/* the prize being saved for: the outfit first, then the title, then the cheapest help of the month */
function s2Goal(c){const L=SHOP_ITEMS[c]||[],b=shopBal(G,c),it=L.find(x=>x.once&&!shopOwn(G,x.id))||L.filter(x=>x.month&&shopUsed(G,x.id)<x.month).sort((a,q)=>a.cost-q.cost)[0];return it?{it,b,p:Math.min(100,Math.round(b/it.cost*100)),left:Math.max(0,it.cost-b)}:null;}
function s2GoalHTML(c,back,from){const g=s2Goal(c),C=SHOP_CUR[c];if(!g)return `<button class="s2goal" data-act="shopopen" data-v="${c}${back?":"+back:""}">${s2Pic(S2_CUR[c],"mid")}<span><b>ร้าน${C.n}</b><small>${s2N(shopBal(G,c))}</small></span><i>›</i></button>`;
  return `<button class="s2goal${g.left?"":" ok"}" data-act="shopopen" data-v="${c}${back?":"+back:""}"><span class="s2gp">${s2Prize(g.it,58)}</span><span><b>${esc(g.it.n)}</b><u class="s2bar"><s style="width:${g.p}%${from!=null?`;--a:${from}%`:""}"${from!=null?' class="go"':""}></s></u><small>${s2Pic(S2_CUR[c])}${g.left?`${s2N(g.b)}/${s2N(g.it.cost)} · อีก ${s2N(g.left)}`:"แลกได้แล้ว!"}</small></span><i>›</i></button>`;}
const s2Tries=(n,max,t)=>`<div class="s2try"><span class="pips">${Array.from({length:Math.max(max,n)},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span><b>เหลือ ${n} ครั้ง</b><small>${t}</small></div>`;
const s2Tabs=(L,on,act)=>`<div class="cu-tabs">${L.map(([k,t])=>`<button role="tab" aria-selected="${k===on}" data-act="${act}" data-v="${k}">${t}</button>`).join("")}</div>`;
const s2Got=L=>`<div class="s2got">${L.filter(Boolean).map(([k,n,t])=>`<span>${s2Pic(k,"mid")}<b>+${n}</b>${t?`<small>${t}</small>`:""}</span>`).join("")}</div>`;

/* ---------- the two shops ---------- */
const S2_D={spark:()=>`ครบ 40 เลือก SSR ฟรี · มี ${G.spark||0}`,dust:()=>"ใช้สุ่มตู้ค่าย",xp:()=>"EXP +150 ทุกคน",title:()=>"ฉายาค่าย"};
/* v1.91.634: three drawers (to wear · for the camp · to use), so the window stays one screen with the new prizes in it */
const s2Drawer=it=>it.dec?"dec":it.once?"out":"use";
UPG_MODAL.shop=function(m){const c=m.cur||"tower",C=SHOP_CUR[c],b=shopBal(G,c),L=SHOP_ITEMS[c]||[],T=[["out","ชุดและฉายา"],["dec","แต่งค่าย"],["use","ของใช้"]].filter(([k])=>L.some(x=>s2Drawer(x)===k)),tab=T.some(([k])=>k===m.tab)?m.tab:T[0][0],S=L.filter(x=>s2Drawer(x)===tab),big=S.find(x=>s2Kind(x)==="out"),rest=S.filter(x=>x!==big);
  const btn=it=>{const why=shopCan(G,c,it),own=it.once&&shopOwn(G,it.id);return own?it.dec&&!mdOn(...it.dec)?`<button class="btn sm" data-act="mduse" data-v="${it.dec.join(":")}">ใช้ที่ค่าย</button>`:`<span class="cu-l ok">${it.dec?"ใช้อยู่":"มีแล้ว"}</span>`:it.month&&shopUsed(G,it.id)>=it.month?`<span class="cu-l">เดือนหน้ามาใหม่</span>`:`<button class="btn sm gold" data-act="shopbuy" data-v="${c}:${it.id}" ${why?"disabled":""} aria-label="แลก ${esc(it.n)} ${it.cost} ${C.n}">${s2Pic(S2_CUR[c])}${s2N(it.cost)}</button>`;};
  const n=Object.values(G.F).filter(f=>f&&f.canon&&f.camp==="player"&&!f.injury).length;
  return `<div class="s2 s2shop s2-${c}"><div class="s2h"><h2>ร้าน${C.n}</h2><b class="s2bal">${s2Pic(S2_CUR[c])}${s2N(b)}</b></div>${s2Tabs(T,tab,"s2tab")}
    ${big?`<div class="s2big${shopOwn(G,big.id)?" own":""}"><button class="s2st" data-act="s2who" ${n>1?"":"disabled"} aria-label="ลองให้คนอื่นใส่">${s2Wear(big.id,150,1)}${n>1?`<em>แตะเปลี่ยนคน</em>`:""}</button><div><b>${esc(big.n)}</b><small>ใส่ได้ทุกคนในค่าย</small>${shopOwn(G,big.id)?"":`<u class="s2bar"><s style="width:${Math.min(100,Math.round(b/big.cost*100))}%"></s></u><small>${b>=big.cost?"แลกได้แล้ว!":`อีก ${s2N(big.cost-b)}`}</small>`}${btn(big)}</div></div>`:""}
    <div class="cu-grid s2grid">${rest.map(it=>{const k=s2Kind(it);return `<div class="cut${it.once&&shopOwn(G,it.id)?" full":""}"><div class="s2p${it.dec?" md-st":""}">${s2Prize(it)}${it.month?cuPips(it.month-shopUsed(G,it.id),it.month):""}</div><b>${k==="title"?"ฉายาค่าย":esc(it.n)}</b><small>${k==="title"?"โชว์ในสนามพิเศษ":it.dec?MD_C[it.dec[0]]:S2_D[k]?S2_D[k]():esc(it.d)}</small>${btn(it)}</div>`;}).join("")}</div></div>
    <div class="mfoot">${m.back?`<button class="btn" data-act="${m.back.act}" data-v="${m.back.v||""}">กลับ</button>`:`<button class="btn" data-act="closeModal">กลับ</button>`}</div>`;};
ACT.s2tab=d=>{if(UI.modal&&UI.modal.type==="shop"){UI.modal.tab=d.v;AU.sfx("ui");render();}};
/* a prize that was just bought gets its moment */
UPG_MODAL.s2won=m=>{const it=(SHOP_ITEMS[m.c]||[]).find(x=>x.id===m.id);if(!it)return "";const k=s2Kind(it);const cd=it.card&&UI.s2card&&CARDS[UI.s2card.id],bk=`data-act="s2back" data-v="${m.c}"`;if(it.dec)return `<div class="s2 s2won"><div class="s2wp md-st">${mdPic(...it.dec)}</div><h2>ได้${esc(it.n)}แล้ว!</h2><p class="meta">ของแต่งค่าย · ${MD_C[it.dec[0]]}</p></div><div class="mfoot"><button class="btn" ${bk}>เก็บไว้</button><button class="btn gold" data-act="mduse" data-v="${it.dec.join(":")}">ใช้เลย</button></div>`;
  if(cd)return `<div class="s2 s2won"><div class="s2wp">${pvCardPic(UI.s2card.id)}</div><h2>${esc(it.n)}</h2><p class="meta">${UI.s2card.isNew?"การ์ดใบใหม่! ดูได้ในอัลบั้ม":"ได้ใบซ้ำ เอาไปอัปการ์ดได้"}</p></div><div class="mfoot"><button class="btn primary" ${bk}>เยี่ยมเลย</button></div>`;
  return `<div class="s2 s2won"><div class="s2wp">${k==="out"?s2Wear(it.id,150,1):s2Prize(it)}</div><h2>ได้${esc(it.n)}แล้ว!</h2><p class="meta">${k==="out"?"ไปใส่ได้ที่หน้าตัวละคร แท็บชุด":k==="title"?`ค่ายเราคือ “${esc(G.ptitle||"")}” แล้ว`:S2_D[k]?S2_D[k]():""}</p></div><div class="mfoot"><button class="btn primary" ${bk}>เยี่ยมเลย</button></div>`;};
ACT.s2back=d=>{const m=UI.modal||{};UI.modal={type:"shop",cur:d.v,back:m.back||null,tab:m.tab};render();};

/* ---------- Shadow Battles ---------- */
const s2Dark=n=>String(n||"").replace(/^เงา+/,"");
const S2_SIL=["kati","mali","rin","ploy","fah","pailin"];
const s2Face=(id,o,j)=>`<span class="s2f${o?" sh":""}${o&&!id?" sil":""}"><img src="${faceSrc(id||S2_SIL[(hashStr(o.name||"")+j*2)%S2_SIL.length],"angry")}" alt=""></span>`;
const s2Cmp=(a,b)=>{const d=b-a;return d>1.2?["หนักกว่าเรา","hard"]:d<-1.2?["เบากว่าเรา","easy"]:["สูสี","even"];};
UPG_MODAL.pvp=function(m){const P=pvpS(G),T=pvpTeam(G),left=Math.max(0,(P.max||PVP_DAY)-P.used),tab=m.tab||"fight",mine=pvpPower(T);
  const head=`<div class="s2h"><h2>ศึกเงา</h2><b class="s2rt">${s2N(P.r|0)}<small>${P.w|0} ชนะ ${P.l|0} แพ้</small></b></div>${s2Tabs([["fight","ท้าชิง"],["top","อันดับ"],["gift","รางวัล"]],tab,"pvptab").replace(/(data-v="gift">[^<]*)/,pvReady(G)?'$1<i class="cu-dot" aria-label="มีของรอรับ"></i>':"$1")}`;
  if(tab==="gift")return `<div class="s2 s2pv">${head}${pvGiftHTML(pvG(G))}</div><div class="mfoot"><button class="btn" data-act="closeModal">กลับ</button><button class="btn gold" data-act="pvptab" data-v="fight">ไปชกเลย</button></div>`;
  if(tab==="top")return `<div class="s2 s2pv">${head}${pvTopHTML()}</div><div class="mfoot"><button class="btn" data-act="closeModal">กลับ</button><button class="btn gold" data-act="pvptab" data-v="fight">ท้าชิง</button></div>`;
  const O=P.opp||[],k=Math.min(UI.s2o||0,Math.max(0,O.length-1)),o=O[k],c=o&&s2Cmp(mine,+o.pw||0),ok=left&&o&&!UI.pvpBusy;
  const vs=`<div class="s2vs"><div><span class="s2fs sp">${T.map(f=>pvMini(f.id,f.outfit)).join("")}</span><b>ค่ายเรา</b><small>พลัง ${mine}</small></div><i>VS</i><div class="foe"><span class="s2fs sp">${o?o.team.map((x,j)=>pvMini(x.id,x.o,1)||s2Face(x.id,o,j)).join(""):`<i class="s2q">?</i><i class="s2q">?</i><i class="s2q">?</i>`}</span><b>${o?esc(o.name):UI.pvpBusy?"กำลังหาคู่…":"ยังไม่มีคู่"}</b><small>${o?`พลัง ${o.pw}`:"&nbsp;"}</small></div></div>`;
  const pick=O.length>1?`<div class="s2ops">${O.map((x,i)=>{const q=s2Cmp(mine,+x.pw||0);return `<button class="${i===k?"on":""}" data-act="s2opp" data-v="${i}" aria-pressed="${i===k}">${s2Face((x.team[0]||{}).id,x,0)}<b>${esc(x.name)}</b><small class="${q[1]}">${q[0]}</small></button>`;}).join("")}</div>`:o?`<p class="s2one ${c[1]}">${c[0]}</p>`:"";
  return `<div class="s2 s2pv">${head}${vs}${pick}
    ${s2Got([["sp_mark",PVP_WIN+(P.first?0:PVP_FIRST),P.first?"ถ้าชนะ":"ชนะแรกของวัน"],["sp_mark",PVP_LOSS,"ถ้าแพ้"]])}
    ${s2Tries(left,PVP_DAY,`ได้วันละ ${PVP_DAY} เก็บได้ไม่เกิน ${PVP_DAY*2}`)}${UI.pvpOff?`<p class="meta center">ออฟไลน์อยู่ สู้กับเงาบอทไปก่อน</p>`:""}
    ${s2GoalHTML("pvp","pvpopen:fight")}</div>
    <div class="mfoot s2ft"><button class="btn" data-act="pvpfind" ${left&&!UI.pvpBusy?"":"disabled"}>${o?"หาคู่ใหม่":"หาคู่"}</button><button class="btn" data-act="pvpgo" data-v="${k}:sim" ${ok?"":"disabled"}>จำลองผล</button><button class="btn gold" data-act="pvpgo" data-v="${k}:live" ${ok?"":"disabled"}>${left?"ขึ้นชก!":"พรุ่งนี้มาใหม่"}</button></div>`;};
{const o=pvpBot;pvpBot=function(){const B=o.apply(this,arguments);B.team.forEach(x=>{x.name=s2Dark(x.name);});return B;};
 const f=pvpFoe;pvpFoe=function(G,op,i){const id=f.apply(this,arguments),x=G.F[id];if(x){x.name=x.name.replace(/^(เงา){2,}/,"เงา");x.full=x.full.replace(/^(เงา){2,}/,"เงา");}return id;};}
UPG_MODAL.pvpres=function(m){const {o,res,got,d}=m,win=!!res.win,g=s2Goal("pvp"),before=g?Math.max(0,Math.min(100,Math.round((g.b-got)/g.it.cost*100))):null;
  return `<div class="s2 s2res ${win?"win":"lose"}"><small>ศึกเงา · ${esc(o.name)}</small><h2>${win?"ชนะเงา!":"แพ้เงา"}</h2><div class="s2log">${(res.log||[]).map(r=>`<span class="${r.w==="A"?"w":r.w==="B"?"l":"d"}"><img src="${faceSrc(r.a,r.w==="A"?"happy":r.w==="B"?"sad":"angry")}" alt=""><b>${r.w==="A"?(r.ko?"น็อก":"ชนะ"):r.w==="B"?"แพ้":"เสมอ"}</b></span>`).join("")}</div>
    ${s2Got([["sp_mark",got,"ตราศึก"]])}<p class="s2rr">${m.wait?"กำลังส่งผล…":m.off?`เรตติ้งเท่าเดิม ${s2N(pvpS(G).r|0)}`:`เรตติ้ง ${s2N(pvpS(G).r|0)} <b class="${d>=0?"up":"dn"}">${d>=0?"+":""}${d}</b>`}</p>${s2GoalHTML("pvp","pvpopen:fight",before)}</div>
    <div class="mfoot"><button class="btn" data-act="closeModal">กลับค่าย</button><button class="btn gold" data-act="pvpopen">คู่ต่อไป</button></div>`;};

/* ---------- the tag-team boss: the board before the fight ---------- */
{const o=UPG_MODAL.raid;UPG_MODAL.raid=function(m){const S=UI.raid&&UI.raid.boss?UI.raid:null,R=rdS(G),B=rdBossOf(G);let h=o.apply(this,arguments);
  if(S){if(S.done)h=h.replace(/<p>🌟 \+[\s\S]*?<\/p>/,()=>`${s2Got([["sp_coin",S.coins,"เหรียญดาว"],S.dust&&["sp_dust",S.dust,"เศษดาว"]])}<p class="meta">ปฏิกิริยา ${S.react} ครั้ง · ${S.round} ยก</p>`).replace(/(<div class="rdparty">)/,x=>s2GoalHTML("tower","raidopen")+x);return h.replace('class="rdw"','class="rdw s2 s2rd"');}
  const left=Math.max(0,rdMax(R)-R.tries),paid=R.paid&&R.paid[B.id];
  return h.replace('class="rdw"','class="rdw s2 s2rd"').replace(/<p class="meta">เลือกทีม[\s\S]*?<\/p>/,()=>`${s2Got([["sp_coin",paid?"55–85":"95–125",paid?"ถ้าล้มได้":"ล้มครั้งแรกสัปดาห์นี้"],paid?null:["sp_dust",20,""]])}<p class="cu-n">เลือก 4 คน ล้มให้ได้ใน ${RD_ROUNDS} ยก</p>`)
   .replace(/<details class="ladguide">/,x=>`${s2Tries(left,RD_TRIES,`ได้สัปดาห์ละ ${RD_TRIES} เก็บได้ไม่เกิน ${RD_TRIES*2}`)}${s2GoalHTML("tower","raidopen")}${x}`).replace(/เริ่มศึก \(เหลือ \d+ รอบ\)/,left?"เริ่มศึก!":"สัปดาห์หน้ามาใหม่").replace(/<button class="btn primary" data-act="closeModal">ปิด<\/button>/,`<button class="btn" data-act="closeModal">กลับ</button>`);};}

/* ---------- the league: chests on the way ---------- */
const S2_CH=[[12,30],[24,60],[36,90]];
{const o=UPG_MODAL.ladder;UPG_MODAL.ladder=function(m){let h=o.apply(this,arguments);if((m.tab||"tower")!=="month")return h;const M=ladMS(G),n=ladStars(M);
  const bar=`<div class="s2h"><h2>ลีกเซียน</h2><b class="s2bal">${n}<small>/36 ดาว</small></b></div><div class="s2ch"><u class="s2bar"><s style="width:${Math.round(n/36*100)}%"></s></u>${S2_CH.map(([q,d])=>`<span class="${M.chest&&M.chest[q]?"got":n>=q?"on":""}" style="left:${q/36*100}%">${s2Pic(M.chest&&M.chest[q]?"sp_chestx":"sp_chest","mid")}<small>${q} ดาว</small><b>${s2Pic("sp_dust")}${d}</b></span>`).join("")}</div>`;
  return h.replace(/<div class="ladhead">[\s\S]*?<\/small><\/div>/,()=>bar).replace(/<button class="btn sm gold ladshop"[\s\S]*?<\/button>/,"").replace('class="ladder"','class="ladder s2 s2lg"').replace(/<\/div>\s*<div class="mfoot">/,x=>s2GoalHTML("tower","ladopen:month")+x).replace(/<button class="btn primary" data-act="closeModal">ปิด<\/button>/,`<button class="btn" data-act="closeModal">กลับ</button>`);};
 const r=UPG_MODAL.ladres;UPG_MODAL.ladres=function(m){return r.apply(this,arguments).replace(/<div class="ladgot">([\s\S]*?)<\/div>/,(x,a)=>{const G2=[...a.matchAll(/<span>🎁 (🌟|✦)? ?\+?(\d+)? ?([^<]*)<\/span>/g)].map(q=>q[2]?[q[1]==="✦"?"sp_dust":"sp_coin",q[2],q[3].replace(/^(เหรียญดาว|เศษดาว) ?/,"").replace(/[()]/g,"")]:null);return G2.every(Boolean)?s2Got(G2):x;});};}

/* ---------- the list of side modes ---------- */
spHubHTML=function(){const o=arenaOpen(G),P=pvpS(G),pl=Math.max(0,(P.max||PVP_DAY)-P.used),R=o.raid&&rdS(G),B=o.raid&&rdBossOf(G),rl=R?Math.max(0,rdMax(R)-R.tries):0,lg=leagueOn(G),M=lg&&ladMS(G),dream=typeof drS==="function"&&typeof dreamOn==="function"&&dreamOn();
  const T=(ok,act,v,art,t,s,n)=>`<${ok?"button":"div"} class="s2m${ok?"":" lock"}"${ok?` data-act="${act}" data-v="${v}"`:""}><span class="s2mp">${art}${n?`<em>${n}</em>`:""}</span><b>${t}</b><small>${s}</small></${ok?"button":"div"}>`;
  const sh=["kati","ploy","fah"].map((id,j)=>s2Face("",{name:"a"},j)).join("");
  return `<section class="px card sphub s2"><p class="cu-n">ชกเล่นนอกปฏิทิน ไม่เสียสัปดาห์ ไม่เหนื่อย</p><div class="s2ms">
    ${T(o.pvp,"pvpopen","fight",`<span class="s2fs">${sh}</span>`,"ศึกเงา",o.pvp?`เรตติ้ง ${s2N(P.r|0)}`:"",o.pvp&&pl?`เหลือ ${pl}`:"")}
    ${T(o.raid,"raidopen","",`<img class="s2bo" src="${ASSET}${B?B.img:"npc_gang_silver.webp"}" alt="">`,"แท็กทีมบอส",o.raid?esc(rdName(G,B)):"เปิดหลังจบฤดูกาลปีที่ 1",rl?`เหลือ ${rl}`:"")}
    ${lg?T(1,"ladopen","month",s2Pic("sp_chest","big"),"ลีกเซียน",`${ladStars(M)}/36 ดาว · ถึงสัปดาห์ ${LG_WEEKS[1]}`,""):o.league?T(0,"","",s2Pic("sp_chest","big"),"ลีกเซียน",`เปิดสัปดาห์ ${LG_WEEKS[0]}–${LG_WEEKS[1]}`,""):""}
    ${dream&&o.lad?T(1,"dreamopen","",`<img class="s2bo" src="${ASSET}npc_puchai.webp" alt="">`,"บันไดฝันปู่ชัย",`ชั้น ${drS(G).fl}/${DR_N} · ${drStars(drS(G))} ดาว`,""):!dream&&typeof drS==="function"&&typeof dreamOn==="function"&&upgOn()?T(0,"","",`<img class="s2bo" src="${ASSET}npc_puchai.webp" alt="">`,"บันไดฝันปู่ชัย","เปิด 2 ม.ค.",""):""}</div>
    ${o.pvp?s2GoalHTML("pvp"):""}${o.raid||lg||o.lad?s2GoalHTML("tower"):""}</section>`;};

/* ---------- the first lesson of a mode: its picture instead of an icon ---------- */
{const o=UPG_MODAL.sptut;UPG_MODAL.sptut=function(m){const k=m.k,B=k==="raid"&&rdBossOf(G);const pic=k==="raid"?`<img class="s2bo" src="${ASSET}${B.img}" alt="">`:k==="pvp"?`<span class="s2fs">${pvpTeam(G).map(f=>s2Face(f.id)).join("")}</span><i class="s2x">VS</i><span class="s2fs">${pvpTeam(G).map((f,j)=>s2Face("",{name:"a"},j)).join("")}</span>`:k==="lad"?`<img class="s2bo" src="${ASSET}npc_puchai.webp" alt="">`:k==="league"?["sp_chest","sp_chest","sp_chestx"].map(x=>s2Pic(x,"big")).join(""):"";
  const h=o.apply(this,arguments);return pic?h.replace(/<span class="sptic">[\s\S]*?<\/span>/,()=>`<div class="s2tp">${pic}</div>`).replace('class="sptut"','class="sptut s2"'):h;};}

Object.assign(ACT,{s2opp:d=>{UI.s2o=+d.v;AU.sfx("ui");render();},
 s2who:()=>{const L=Object.values(G.F).filter(f=>f&&f.canon&&f.camp==="player"&&!f.injury).map(f=>f.id),i=L.indexOf(s2Who());UI.s2w=L[(i+1)%L.length];AU.sfx("ui");render();}});
{const po=ACT.pvpopen;ACT.pvpopen=d=>{po(d);const m=UI.modal;if(m&&m.type==="pvp"&&(m.tab||"fight")==="fight"){const P=pvpS(G);if(!(P.opp||[]).length&&P.used<(P.max||PVP_DAY)&&!UI.pvpBusy){UI.s2o=0;pvpFind(G);}}};
 const pf=ACT.pvpfind;ACT.pvpfind=d=>{UI.s2o=0;pf(d);};
 const sb=ACT.shopbuy;ACT.shopbuy=d=>{const [c,id]=String(d.v).split(":"),b=shopBal(G,c),bk=UI.modal&&UI.modal.back,tb=UI.modal&&UI.modal.tab;sb(d);if(shopBal(G,c)<b){document.querySelectorAll(".toast").forEach(e=>e.remove());UI.toast=null;UI.toastQ=[];UI.modal={type:"s2won",c,id,back:bk,tab:tb};render();if(typeof grConf==="function"&&!JUICE_RM())setTimeout(()=>{const e=document.querySelector(".s2wp");if(e){const r=e.getBoundingClientRect();grConf(r.left+r.width/2,r.top+r.height/2,30);}},120);}};}
