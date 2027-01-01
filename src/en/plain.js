/* ================= v1.91.629 (Man, 1 Jan 2027, from Benz's playtest notes): "make it easy to understand" =================
   Twelve notes, no balance touched: 5 6 7 8 13 16 17 22 24 28 30 32. The short edits sit where they belong (gtour.js, ui.js, flow.js …); what is new lives here. */
const plNew=()=>!!(typeof G!=="undefined"&&G&&!G.casual&&(G.season||1)===1&&G.week<=20);

/* ---------- 7 · a Thai word is explained the first time somebody says it ----------
   One small line under the dialogue, once per save. Foreign players get food, rites and titles; Thai players only the ring words.
   [key, pattern, gloss] — the pattern and the gloss are translated with everything else, so every language looks for its own word. A pattern of "-" = not explained in this language. */
const PL_W=[["mongkhon","pl:mongk?h?on","pl:Mongkhon: the sacred headband a fighter wears for the wai khru"],["prajioud","pl:pra ?ji","pl:Prajioud: armbands a fighter wears for luck and courage"],["ramkhru","pl:wai khru|ram muay","pl:Wai khru: the dance before a fight that honours a fighter's teachers"],
 ["bbq","pl:moo kratha","pl:Moo kratha: Thai BBQ, pork grilled on a domed pan with soup around it"],["somtam","pl:som tam","pl:Som tam: spicy green papaya salad"],["khaosoi","pl:khao soi","pl:Khao soi: northern Thai curry noodle soup"],["krathong","pl:krathong","pl:Krathong: a small leaf boat set afloat on Loy Krathong night"],
 ["merit","pl:mak(e|ing) merit|merit-making","pl:Making merit: doing good deeds, such as giving food to monks"],["kru","pl:\\bkru\\b","pl:Kru: Thai for teacher or coach"],["lukthung","pl:luk thung","pl:Luk thung: Thai country music"],["songthaew","pl:songthaew","pl:Songthaew: a shared pickup taxi with two long benches"],["boran","pl:muay boran","pl:Muay boran: the old form of Muay Thai, from before modern rules"]];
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
  for(const c of C)L.push([`Fight result · ${G.F[c.a].name}`,"",c.res==="W"?"Win":c.res==="L"?"Loss":"Draw",c.res!=="L",c.res==="W"?"Full pay and more fame":"She still gets paid. Train more and try again"]);
  if(mvp)L.push([`Stats · ${G.F[mvp.x.id].name}`,"",`+${mvp.t.toFixed(1)}`,true,"From training. The higher it is, the better her chances in the ring"]);
  if(G.lean.c0!=null)L.push(["Cash",fmt(G.lean.c0),fmt(r.cash),r.cash>=G.lean.c0,"Fight pay and class fees, minus wages and upkeep"]);
  if(me&&G.lean.r1){const o=G.lean.r0,n=G.lean.r1;L.push([`Rank · ${me.f.name}`,o&&o!==n?String(o):"",String(n),!o||n<=o,"Top 4 in week 20 goes on to the district round"]);}
  const rows=`<ul class="cdiff pl-rep">${L.map(([n,x,y,ok,w])=>`<li class="${ok?"up":"dn"}"><span>${esc(n)}<small>${w}</small></span><b>${x?`<i>${x}</i> → `:""}${y}</b></li>`).join("")}</ul>`;
  return `<h2>Week ${r.week}</h2><div class="nbrep">${rows}<p class="goal">${nextGoalText()}</p>
   ${X.hu.map(x=>`<p class="cr-note">♥ Closer with ${esc(G.F[x.id].name)} · Lv.${x.lv}</p>`).join("")}</div>${r.week>=3?`<details class="nbfull"><summary>Everyone in detail, and the accounts</summary>${reportFull(r,X)}</details>`:""}`;}

/* ---------- 13 · what closeness is, how it grows, what the next levels open (read from the game's own tables) ---------- */
function plPerks(f){const L=[],lv=b=>1+Math.floor(Math.min(100,b)/10),put=(n,t)=>L.push([n,t]),P=PROFILES[f.id];
  if(P){put(lv(UNLOCK.bday),"Her birthday and hobby");put(lv(UNLOCK.personality),"Her personality");put(lv(UNLOCK.story),"Her story");put(lv(UNLOCK.likesAll),"Everything she likes");put(lv(UNLOCK.secret),"Her secret");}
  if(SIGNATURE[f.id]&&f.camp==="player")put(lv(60),`Signature move: ${SIGNATURE[f.id].name}`);
  if(typeof LOVE_IDS!=="undefined"&&LOVE_IDS.includes(f.id))put(lv(75),"A key scene between you two (needs trust 40)");
  for(const a of Object.values(ACTIVITIES))if(a.heart&&(!a.campOnly||f.camp==="player"))put(a.heart,`New place to go: ${a.name}`);
  return L.sort((a,b)=>a[0]-b[0]);}
function plRel(f){const H=heartLv(f).lv,P=plPerks(f),nx=P.filter(x=>x[0]>H).slice(0,3),had=P.length-P.filter(x=>x[0]>H).length;
  return `<div class="pl-rel"><p>Hearts ♥ show how close she is to you. They grow from <b>chats</b>, <b>time together</b>, <b>gifts</b> and your answers in the story</p>${nx.length?`<h4>What comes next</h4><ul>${nx.map(([n,t])=>`<li><b class="num">Lv.${n}</b><span>${esc(t)}</span></li>`).join("")}</ul>`:""}${had?`<small>Unlocked: ${had}</small>`:""}</div>`;}

/* ---------- 16 · tape, plans and ranks say what they are ---------- */
const PL_TGT={head:"Harder hits, with a chance of a knockout",body:"Slightly lighter hits, but she tires faster",legs:"Kicks and knees slow her down bit by bit"};
const plScout=()=>G&&G.week===1&&(G.season||1)===1?"":`<p class="meta pl-sc">Scouting shows her <b>real stats, main weapon and weak spot</b>, and Kru tells you which plan works best</p>`;
/* year 1 of a new camp: her own table first; camps from week 8, levels from week 12. Everybody else sees all of it, as before */
function plRk(k){if(typeof lean2!=="function"||!lean2()||(G.season||1)>1)return true;if(k==="camps")return G.week>=8;if(k==="career")return G.week>=12;if(k==="div")return G.week>=8||roster(G).some(f=>f.div==="B");return true;}
function plRkMe(d,rows,cut){const L=rows.map((r,i)=>[r,i+1]).filter(([r])=>r.f.camp==="player");if(!L.length)return "";
  return `<div class="pl-me">${L.slice(0,3).map(([r,n])=>{const z=cut&&rows[cut-1],need=z&&n>cut?z.pts-r.pts:0;return `<div>${faceImg(r.f,"sm")}<span><b>${esc(r.f.name)} · rank ${n}<small>/${rows.length}</small></b><em>${r.pts} pts ${!cut?"":n<=cut?" · in the qualifying zone":need>0?` · behind the qualifying zone by ${need} pts`:" · level with the qualifying zone, one more win can get her in"}</em></span></div>`;}).join("")}</div>`;}

/* ---------- 30 · Shadow Battles can always be found again ---------- */
function plPvpRow(){if(typeof arenaOpen!=="function"||typeof upgOn!=="function"||!upgOn()||G.casual||!arenaOpen(G).pvp||absWeek(G)<SP_PVP_NOTE)return "";const P=pvpS(G),n=Math.max(0,(P.max||PVP_DAY)-P.used);
  return `<button class="pl-pvp px" data-act="pvpopen" data-v="fight"><span class="s2fs">${["kati","ploy","fah"].map((id,j)=>s2Face("",{name:"a"},j)).join("")}</span><span><b>Shadow Battles (PvP)</b><small>Fight other players' teams. Costs no week</small></span><em>${n?`${n}`:"Back tomorrow"}</em></button>`;}
{const _c=ACT.closeModal;ACT.closeModal=function(){const m=UI.modal,p=m&&(m.type==="pvp"||m.type==="sptut"&&m.k==="pvp");const r=_c.apply(this,arguments);try{if(p&&!UI.modal&&G&&!G.casual&&!(G.flags=G.flags||{}).pvWhere){G.flags.pvWhere=1;save();toast("Shadow Battles are always in Fights ▸ PvP · Special");}}catch(e){}return r;};}

/* ---------- 28 · the machines have a page of their own ---------- */
XMODAL.gboxes=()=>({foot:false,body:`<div class="gbxh"><h2>Gacha</h2><span>✦ ${G.dust||0}</span></div>${albBoxesHTML(1)}<p class="meta center">✦ from winning fights, daily boxes and camp activities</p><div class="mfoot"><button class="btn" data-act="album">🃏 Open the card album</button></div>`});
ACT.gboxes=()=>{const from=UI.modal&&UI.modal.type==="album";if(from)albKeep();GB.st=null;GB.ps=[];UI.modal={type:"gboxes",back:from?"album":null};AU.sfx("ui");render();};

/* ---------- 22 · somebody joined: what changed and what to do next ---------- */
const PL_FIVE=["kati","mali","rin","ploy","fah"];
XMODAL.pljoin=m=>{const f=G.F[m.id];if(!f)return {body:"",foot:true};const n=roster(G).length;return {foot:false,body:`<div class="pl-join"><img src="${faceSrc(f.id,"happy")}" alt=""><h2>${esc(f.name)} joined the camp!</h2><ul><li>Fighters in the camp: <b>${n}</b>. Each one trains and fights on her own</li>${f.wage?`<li>Wage <b>${fmt(f.wage)}</b>, paid every week</li>`:""}<li>Pair her with a sparring partner: both improve faster than alone</li></ul></div><div class="mfoot"><button class="btn" data-act="closeModal">Later</button><button class="btn primary" data-act="pljoingo" data-id="${f.id}">Set her training ▸</button></div>`};};
ACT.pljoingo=()=>{UI.modal=null;UI.tab="train";AU.sfx("ui");render();};
/* looked up, never told by a story step: an old save starts with everybody it already has */
function plJoinTick(){if(typeof G==="undefined"||!G||G.casual||!G.player||UI.scene||UI.modal||UI.fight||UI.montage||UI.creator||UI.chat||UI.title||UI.ending||(typeof onStage==="function"&&onStage()))return;
  const now=PL_FIVE.filter(id=>G.F[id]&&G.F[id].camp==="player");if(!G.plIn){G.plIn=now;return;}const x=now.find(id=>!G.plIn.includes(id));G.plIn=now.filter(id=>id!==x).concat(x?[x]:[]);if(!x)return;try{save();}catch(e){}UI.modal={type:"pljoin",id:x};render();}

/* ---------- 24 · one line for each part of the camp page, and the price of an answer in the neighbourhood's troubles ---------- */
const PL_CAMP={money:"Money in and out every week. Red means your cash goes down. Fight pay comes on top of this",camp:"Build or upgrade: pay once and the effect stays. Tap a picture to see what it helps",people:"Hire people to help. They're paid every week, so pick what the camp lacks",biz:"Extra income besides fights. Start with small batches of goods",hall:"Trophies and certificates the camp has won. Nothing to pay here"};
function plCampLine(g){if(!plNew()||!PL_CAMP[g]||(G.plc||{})[g])return "";return `<div class="pl-cl"><span>${PL_CAMP[g]}</span><button class="xbtn" data-act="plcx" data-v="${g}" aria-label="Close">✕</button></div>`;}
ACT.plcx=d=>{(G.plc=G.plc||{})[d.v]=1;AU.sfx("ui");save();render();};
if(typeof campNavHTML==="function"){const _n=campNavHTML;campNavHTML=function(cs){const h=_n.apply(this,arguments);try{const g=CAMP_GROUPS.find(x=>x[3].some(([k])=>k===cs));return h+(g?plCampLine(g[0]):"");}catch(e){return h;}};}
/* building: what is left in the box afterwards */
if(typeof UPG_MODAL!=="undefined"&&UPG_MODAL.cuopen){const _o=UPG_MODAL.cuopen;UPG_MODAL.cuopen=function(m){const h=_o.apply(this,arguments),F=FACILITIES[m.k],l=G.fac[m.k]||0;if(!F||facLocked(G,m.k)||l>=facMax(G,m.k))return h;const c=F.cost[l],ok=G.cash>=c;return h.replace('<div class="mfoot">',()=>`<p class="pl-pay${ok?"":" no"}">${ok?`One payment of ${fmt(c)} · cash left <b>${fmt(G.cash-c)}</b>`:`Short by <b>${fmt(c-G.cash)}</b>`}</p><div class="mfoot">`);};}
/* the troubles (dis_*): every answer carries what it really does, tried on a copy of the save like the turning points in choices.js */
for(const e of EVENTS)if(/^dis_/.test(e.id)&&Array.isArray(e.steps))for(const s of e.steps)if(Array.isArray(s.choice))for(const o of s.choice)o._d=1;
function plCost(o){if(!o._dl||o._dl.s!==UI.scene){let l="";try{const C=JSON.parse(JSON.stringify(G)),A=chxSnap(C),t0=JSON.stringify(C.trouble||0),d0=JSON.stringify(C.disaster||0);if(o.fx)o.fx(C);const P=[chxDiff(C,A,chxSnap(C),3)];
    if(C.trouble&&JSON.stringify(C.trouble)!==t0){const q=Math.round(((C.trouble.train==null?1:C.trouble.train)-1)*100),w=C.trouble.untilAbs-absWeek(C);if(q)P.push(`Training ${q>0?"+":"−"}${Math.abs(q)}%${w===1?" this week":` · ${w} weeks`}`);}
    if(C.disaster&&JSON.stringify(C.disaster)!==d0){const q=Math.round(((C.disaster.inc==null?1:C.disaster.inc)-1)*100),w=C.disaster.untilAbs-absWeek(C);if(q)P.push(`Class income ${q>0?"+":"−"}${Math.abs(q)}%${w===1?" this week":` · ${w} weeks`}`);}
    l=P.filter(Boolean).join(" · ");}catch(x){}o._dl={s:UI.scene,l};}return o._dl.l;}
{const _t=chxT;chxT=function(o){if(!o._d)return _t.apply(this,arguments);const t=val(o.t);if(typeof t!=="string"||!UI.scene)return t;const l=plCost(o);return l?`${t.replace(/\s*\([^()]*\)\s*$/,"")} (${l})`:t;};}

{const _r=render;render=function(){const r=_r.apply(this,arguments);try{plPetAt();}catch(e){}try{if(G&&!UI.plJ){UI.plJ=1;setTimeout(()=>{UI.plJ=0;try{plJoinTick();}catch(e){}},400);}}catch(e){}return r;};}
