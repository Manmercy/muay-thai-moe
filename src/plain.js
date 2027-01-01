/* ================= v1.91.629 (Man, 1 Jan 2027, from Benz's playtest notes): "make it easy to understand" =================
   Twelve notes, no balance touched: 5 6 7 8 13 16 17 22 24 28 30 32. The short edits sit where they belong (gtour.js, ui.js, flow.js …); what is new lives here. */
const plNew=()=>!!(typeof G!=="undefined"&&G&&!G.casual&&(G.season||1)===1&&G.week<=20);

/* ---------- 7 · a Thai word is explained the first time somebody says it ----------
   One small line under the dialogue, once per save. Foreign players get food, rites and titles; Thai players only the ring words.
   [key, pattern, gloss] — the pattern and the gloss are translated with everything else, so every language looks for its own word. A pattern of "-" = not explained in this language. */
const PL_W=[["mongkhon","pl:สวมมงคล|ถอดมงคล|มงคลของ","pl:มงคล: ผ้าศักดิ์สิทธิ์ที่นักมวยสวมหัวตอนไหว้ครู"],["prajioud","pl:ประเจียด","pl:ประเจียด: ผ้าผูกต้นแขนนักมวย เสริมกำลังใจ"],["ramkhru","pl:ไหว้ครูรำมวย","pl:ไหว้ครูรำมวย: ท่ารำก่อนชก แสดงความเคารพครู"],
 ["bbq","pl:-หมูกระทะ","pl:-หมูกระทะ: หมูย่างบนกระทะโค้ง มีน้ำซุปรอบ ๆ"],["somtam","pl:-ส้มตำ","pl:-ส้มตำ: ยำมะละกอดิบรสจัด"],["khaosoi","pl:-ข้าวซอย","pl:-ข้าวซอย: ก๋วยเตี๋ยวแกงกะทิของภาคเหนือ"],["krathong","pl:-กระทง","pl:-กระทง: เรือใบตองลอยน้ำคืนลอยกระทง"],
 ["merit","pl:-ทำบุญ","pl:-ทำบุญ: ทำความดีสะสมบุญ เช่น ใส่บาตรพระ"],["kru","pl:-ครู","pl:-ครู: คำเรียกอาจารย์หรือโค้ช"],["lukthung","pl:-ลูกทุ่ง","pl:-ลูกทุ่ง: เพลงพื้นบ้านของคนชนบท"],["songthaew","pl:-สองแถว","pl:-สองแถว: รถกระบะรับส่งคน มีที่นั่งสองแถว"],["boran","pl:-มวยโบราณ","pl:-มวยโบราณ: มวยไทยแบบดั้งเดิมก่อนมีกติกาสากล"]];
const plTx=s=>s.slice(3);
let PL_RX=null;
function plWord(t){if(!PL_RX)PL_RX=PL_W.map(([k,p,g])=>{const q=plTx(p);return q[0]==="-"?null:[k,new RegExp(q,"i"),plTx(g)];}).filter(Boolean);const S=(G.plw=G.plw||{});for(const [k,r,g] of PL_RX)if(!S[k]&&r.test(t))return [k,g];return null;}
function plGloss(c){if(!c||c.choice||!c.t||!G||G.casual)return "";if(UI.plC!==c){UI.plC=c;UI.plG="";try{const w=plWord(String(val(c.t)||""));if(w){G.plw[w[0]]=1;UI.plG=w[1];}}catch(e){}}return UI.plG?`<div class="pl-w">${esc(UI.plG)}</div>`:"";}

/* ---------- 17 · the animal stands in its own scene ---------- */
const PL_PZ={cat:86,dog:97,rooster:84,turtle:99,otter:87,mudlek:84}; /* one frame of a/pet_<kind>.webp is this wide and 74 high: four across, the first row stands still */
function plPet(S,c){const m=/^pet_(\w+)$/.exec((S&&(S.evId||S.sid))||""),k=m&&m[1];if(!k||!PL_PZ[k]||!(window.__MTM_PETART||[]).includes(k))return "";if(k==="cat"&&S.steps.indexOf(c)===0)return "";
  return `<span class="pl-pet" style="--w:${PL_PZ[k]};--h:74;background-image:url(${ASSET}pet_${k}.webp)" role="img" aria-label="${esc(PETS[k].name)}"></span>`;}

/* it stands on the top edge of the dialogue box, however tall the box grows */
let plPT=null;
function plPetAt(){const e=document.querySelector(".pl-pet"),b=e&&document.querySelector(".vn .vbox");if(!b){clearInterval(plPT);plPT=null;return;}e.style.bottom=Math.round(innerHeight-b.getBoundingClientRect().top-3)+"px";if(!plPT)plPT=setInterval(plPetAt,120);}

/* ---------- 8 · the first weekly reports: what happened, in four lines, each with its reason ---------- */
function plReport(r,X,mvp){const S=G.season||1,L=[],C=(G.cal||[]).filter(c=>(c.season||1)===S&&c.wk===r.week&&G.F[c.a]&&G.F[c.a].camp==="player"),me=X.ann.find(a=>a.f.camp==="player");
  for(const c of C)L.push([`ผลชก · ${G.F[c.a].name}`,"",c.res==="W"?"ชนะ":c.res==="L"?"แพ้":"เสมอ",c.res!=="L",c.res==="W"?"ได้ค่าตัวเต็มและชื่อเสียงเพิ่ม":"แพ้ก็ยังได้ค่าตัว ฝึกเพิ่มแล้วลองใหม่"]);
  if(mvp)L.push([`ค่าพลังของ${G.F[mvp.x.id].name}`,"",`+${mvp.t.toFixed(1)}`,true,"มาจากการฝึก ยิ่งสูงยิ่งได้เปรียบบนเวที"]);
  if(G.lean.c0!=null)L.push(["เงินสด",fmt(G.lean.c0),fmt(r.cash),r.cash>=G.lean.c0,"ค่าตัวกับค่าเรียน หักค่าจ้างและค่าดูแลค่าย"]);
  if(me&&G.lean.r1){const o=G.lean.r0,n=G.lean.r1;L.push([`อันดับของ${me.f.name}`,o&&o!==n?String(o):"",String(n),!o||n<=o,"ติด 4 อันดับแรกในสัปดาห์ 20 จะได้ไปรอบอำเภอ"]);}
  const rows=`<ul class="cdiff pl-rep">${L.map(([n,x,y,ok,w])=>`<li class="${ok?"up":"dn"}"><span>${esc(n)}<small>${w}</small></span><b>${x?`<i>${x}</i> → `:""}${y}</b></li>`).join("")}</ul>`;
  return `<h2>สรุปสัปดาห์ที่ ${r.week}</h2><div class="nbrep">${rows}<p class="goal">${nextGoalText()}</p>
   ${X.hu.map(x=>`<p class="cr-note">♥ สนิทกับ${esc(G.F[x.id].name)}ขึ้นเป็น Lv.${x.lv}</p>`).join("")}</div>${r.week>=3?`<details class="nbfull"><summary>รายละเอียดทุกคนและบัญชี</summary>${reportFull(r,X)}</details>`:""}`;}

/* ---------- 13 · what closeness is, how it grows, what the next levels open (read from the game's own tables) ---------- */
function plPerks(f){const L=[],lv=b=>1+Math.floor(Math.min(100,b)/10),put=(n,t)=>L.push([n,t]),P=PROFILES[f.id];
  if(P){put(lv(UNLOCK.bday),"รู้วันเกิดและงานอดิเรก");put(lv(UNLOCK.personality),"รู้นิสัยของเธอ");put(lv(UNLOCK.story),"อ่านเรื่องราวของเธอ");put(lv(UNLOCK.likesAll),"รู้ทุกอย่างที่เธอชอบ");put(lv(UNLOCK.secret),"รู้ความลับของเธอ");}
  if(SIGNATURE[f.id]&&f.camp==="player")put(lv(60),`ท่าไม้ตาย ${SIGNATURE[f.id].name}`);
  if(typeof LOVE_IDS!=="undefined"&&LOVE_IDS.includes(f.id))put(lv(75),"ฉากสำคัญของเธอกับคุณ (ต้องเชื่อใจ 40)");
  for(const a of Object.values(ACTIVITIES))if(a.heart&&(!a.campOnly||f.camp==="player"))put(a.heart,`ที่เที่ยวใหม่: ${a.name}`);
  return L.sort((a,b)=>a[0]-b[0]);}
function plRel(f){const H=heartLv(f).lv,P=plPerks(f),nx=P.filter(x=>x[0]>H).slice(0,3),had=P.length-P.filter(x=>x[0]>H).length;
  return `<div class="pl-rel"><p>หัวใจ ♥ บอกว่าเธอสนิทกับคุณแค่ไหน เพิ่มได้จาก<b>แชท</b> <b>ใช้เวลาด้วยกัน</b> <b>ของขวัญ</b> และคำตอบในเนื้อเรื่อง</p>${nx.length?`<h4>จะได้อะไรต่อ</h4><ul>${nx.map(([n,t])=>`<li><b class="num">Lv.${n}</b><span>${esc(t)}</span></li>`).join("")}</ul>`:""}${had?`<small>ปลดแล้ว ${had} อย่าง</small>`:""}</div>`;}

/* ---------- 16 · tape, plans and ranks say what they are ---------- */
const PL_TGT={head:"ออกแรงหนักขึ้น มีลุ้นน็อก",body:"แรงเบาลงนิดหน่อย แต่ทำให้คู่ชกเหนื่อยเร็ว",legs:"ใช้กับเตะและเข่า ทำให้คู่ชกช้าลงเรื่อย ๆ"};
const plScout=()=>G&&G.week===1&&(G.season||1)===1?"":`<p class="meta pl-sc">ดูเทปแล้วเห็น <b>ค่าพลังจริง อาวุธหลัก จุดอ่อน</b> และครูจะแนะนำแผนที่ได้เปรียบ</p>`;
/* year 1 of a new camp: her own table first; camps from week 8, levels from week 12. Everybody else sees all of it, as before */
function plRk(k){if(typeof lean2!=="function"||!lean2()||(G.season||1)>1)return true;if(k==="camps")return G.week>=8;if(k==="career")return G.week>=12;if(k==="div")return G.week>=8||roster(G).some(f=>f.div==="B");return true;}
function plRkMe(d,rows,cut){const L=rows.map((r,i)=>[r,i+1]).filter(([r])=>r.f.camp==="player");if(!L.length)return "";
  return `<div class="pl-me">${L.slice(0,3).map(([r,n])=>{const z=cut&&rows[cut-1],need=z&&n>cut?z.pts-r.pts:0;return `<div>${faceImg(r.f,"sm")}<span><b>${esc(r.f.name)} · อันดับ ${n}<small>/${rows.length}</small></b><em>${r.pts} แต้ม${!cut?"":n<=cut?" · อยู่ในโซนเข้ารอบ":need>0?` · ห่างโซนเข้ารอบ ${need} แต้ม`:" · แต้มเท่าโซนเข้ารอบ ชนะอีกไฟต์ก็แซงได้"}</em></span></div>`;}).join("")}</div>`;}

/* ---------- 30 · Shadow Battles can always be found again ---------- */
function plPvpRow(){if(typeof arenaOpen!=="function"||typeof upgOn!=="function"||!upgOn()||G.casual||!arenaOpen(G).pvp||absWeek(G)<SP_PVP_NOTE)return "";const P=pvpS(G),n=Math.max(0,(P.max||PVP_DAY)-P.used);
  return `<button class="pl-pvp px" data-act="pvpopen" data-v="fight"><span class="s2fs">${["kati","ploy","fah"].map((id,j)=>s2Face("",{name:"a"},j)).join("")}</span><span><b>ศึกเงา (PvP)</b><small>ชกกับทีมของผู้เล่นคนอื่น ไม่เสียสัปดาห์</small></span><em>${n?`เหลือ ${n}`:"พรุ่งนี้มาใหม่"}</em></button>`;}
{const _c=ACT.closeModal;ACT.closeModal=function(){const m=UI.modal,p=m&&(m.type==="pvp"||m.type==="sptut"&&m.k==="pvp");const r=_c.apply(this,arguments);try{if(p&&!UI.modal&&G&&!G.casual&&!(G.flags=G.flags||{}).pvWhere){G.flags.pvWhere=1;save();toast("กลับมาเล่นศึกเงาได้ที่ ไฟต์ ▸ PvP · พิเศษ");}}catch(e){}return r;};}

/* ---------- 28 · the machines have a page of their own ---------- */
XMODAL.gboxes=()=>({foot:false,body:`<div class="gbxh"><h2>ตู้กาชา</h2><span>✦ ${G.dust||0}</span></div>${albBoxesHTML(1)}<p class="meta center">✦ ได้จากชนะไฟต์ กล่องประจำวัน และกิจกรรมค่าย</p><div class="mfoot"><button class="btn" data-act="album">🃏 เปิดอัลบั้มการ์ด</button></div>`});
ACT.gboxes=()=>{const from=UI.modal&&UI.modal.type==="album";if(from)albKeep();GB.st=null;GB.ps=[];UI.modal={type:"gboxes",back:from?"album":null};AU.sfx("ui");render();};

/* ---------- 22 · somebody joined: what changed and what to do next ---------- */
const PL_FIVE=["kati","mali","rin","ploy","fah"];
XMODAL.pljoin=m=>{const f=G.F[m.id];if(!f)return {body:"",foot:true};const n=roster(G).length;return {foot:false,body:`<div class="pl-join"><img src="${faceSrc(f.id,"happy")}" alt=""><h2>${esc(f.name)}เข้าค่ายแล้ว!</h2><ul><li>ค่ายมีนักมวย <b>${n} คน</b> ฝึกและรับไฟต์แยกกันได้</li>${f.wage?`<li>ค่าจ้าง <b>${fmt(f.wage)}</b> หักทุกสัปดาห์</li>`:""}<li>จับคู่ซ้อมกับคนอื่นในค่าย เก่งขึ้นเร็วกว่าซ้อมคนเดียว</li></ul></div><div class="mfoot"><button class="btn" data-act="closeModal">ไว้ก่อน</button><button class="btn primary" data-act="pljoingo" data-id="${f.id}">ตั้งโปรแกรมฝึกให้เธอ ▸</button></div>`};};
ACT.pljoingo=()=>{UI.modal=null;UI.tab="train";AU.sfx("ui");render();};
/* looked up, never told by a story step: an old save starts with everybody it already has */
function plJoinTick(){if(typeof G==="undefined"||!G||G.casual||!G.player||UI.scene||UI.modal||UI.fight||UI.montage||UI.creator||UI.chat||UI.title||UI.ending||(typeof onStage==="function"&&onStage()))return;
  const now=PL_FIVE.filter(id=>G.F[id]&&G.F[id].camp==="player");if(!G.plIn){G.plIn=now;return;}const x=now.find(id=>!G.plIn.includes(id));G.plIn=now.filter(id=>id!==x).concat(x?[x]:[]);if(!x)return;try{save();}catch(e){}UI.modal={type:"pljoin",id:x};render();}

/* ---------- 24 · one line for each part of the camp page, and the price of an answer in the neighbourhood's troubles ---------- */
const PL_CAMP={money:"เงินเข้าและออกทุกสัปดาห์ ตัวแดงแปลว่าเงินสดลดลง ค่าตัวไฟต์เข้ามาเพิ่มจากตรงนี้",camp:"สร้างหรืออัปเกรด จ่ายครั้งเดียว ผลอยู่ถาวร แตะรูปเพื่อดูว่าช่วยเรื่องไหน",people:"จ้างคนมาช่วย มีค่าจ้างทุกสัปดาห์ เลือกคนที่ช่วยเรื่องที่ค่ายยังขาด",biz:"รายได้เสริมนอกจากชก ทำของขายทีละน้อยก่อน",hall:"ถ้วยและเกียรติบัตรที่ค่ายเคยได้ ไม่มีค่าใช้จ่าย"};
function plCampLine(g){if(!plNew()||!PL_CAMP[g]||(G.plc||{})[g])return "";return `<div class="pl-cl"><span>${PL_CAMP[g]}</span><button class="xbtn" data-act="plcx" data-v="${g}" aria-label="ปิด">✕</button></div>`;}
ACT.plcx=d=>{(G.plc=G.plc||{})[d.v]=1;AU.sfx("ui");save();render();};
if(typeof campNavHTML==="function"){const _n=campNavHTML;campNavHTML=function(cs){const h=_n.apply(this,arguments);try{const g=CAMP_GROUPS.find(x=>x[3].some(([k])=>k===cs));return h+(g?plCampLine(g[0]):"");}catch(e){return h;}};}
/* building: what is left in the box afterwards */
if(typeof UPG_MODAL!=="undefined"&&UPG_MODAL.cuopen){const _o=UPG_MODAL.cuopen;UPG_MODAL.cuopen=function(m){const h=_o.apply(this,arguments),F=FACILITIES[m.k],l=G.fac[m.k]||0;if(!F||facLocked(G,m.k)||l>=facMax(G,m.k))return h;const c=F.cost[l],ok=G.cash>=c;return h.replace('<div class="mfoot">',()=>`<p class="pl-pay${ok?"":" no"}">${ok?`จ่ายครั้งเดียว ${fmt(c)} · เหลือเงินสด <b>${fmt(G.cash-c)}</b>`:`ขาดอีก <b>${fmt(c-G.cash)}</b>`}</p><div class="mfoot">`);};}
/* the troubles (dis_*): every answer carries what it really does, tried on a copy of the save like the turning points in choices.js */
for(const e of EVENTS)if(/^dis_/.test(e.id)&&Array.isArray(e.steps))for(const s of e.steps)if(Array.isArray(s.choice))for(const o of s.choice)o._d=1;
function plCost(o){if(!o._dl||o._dl.s!==UI.scene){let l="";try{const C=JSON.parse(JSON.stringify(G)),A=chxSnap(C),t0=JSON.stringify(C.trouble||0),d0=JSON.stringify(C.disaster||0);if(o.fx)o.fx(C);const P=[chxDiff(C,A,chxSnap(C),3)];
    if(C.trouble&&JSON.stringify(C.trouble)!==t0){const q=Math.round(((C.trouble.train==null?1:C.trouble.train)-1)*100),w=C.trouble.untilAbs-absWeek(C);if(q)P.push(`ผลฝึก ${q>0?"+":"−"}${Math.abs(q)}%${w===1?" ในสัปดาห์นี้":` · ${w} สัปดาห์`}`);}
    if(C.disaster&&JSON.stringify(C.disaster)!==d0){const q=Math.round(((C.disaster.inc==null?1:C.disaster.inc)-1)*100),w=C.disaster.untilAbs-absWeek(C);if(q)P.push(`รายได้ค่าเรียน ${q>0?"+":"−"}${Math.abs(q)}%${w===1?" ในสัปดาห์นี้":` · ${w} สัปดาห์`}`);}
    l=P.filter(Boolean).join(" · ");}catch(x){}o._dl={s:UI.scene,l};}return o._dl.l;}
{const _t=chxT;chxT=function(o){if(!o._d)return _t.apply(this,arguments);const t=val(o.t);if(typeof t!=="string"||!UI.scene)return t;const l=plCost(o);return l?`${t.replace(/\s*\([^()]*\)\s*$/,"")} (${l})`:t;};}

{const _r=render;render=function(){const r=_r.apply(this,arguments);try{plPetAt();}catch(e){}try{if(G&&!UI.plJ){UI.plJ=1;setTimeout(()=>{UI.plJ=0;try{plJoinTick();}catch(e){}},400);}}catch(e){}return r;};}
