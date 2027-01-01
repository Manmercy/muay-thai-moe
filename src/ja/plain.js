/* ================= v1.91.629 (Man, 1 Jan 2027, from Benz's playtest notes): "make it easy to understand" =================
   Twelve notes, no balance touched: 5 6 7 8 13 16 17 22 24 28 30 32. The short edits sit where they belong (gtour.js, ui.js, flow.js …); what is new lives here. */
const plNew=()=>!!(typeof G!=="undefined"&&G&&!G.casual&&(G.season||1)===1&&G.week<=20);

/* ---------- 7 · a Thai word is explained the first time somebody says it ----------
   One small line under the dialogue, once per save. Foreign players get food, rites and titles; Thai players only the ring words.
   [key, pattern, gloss] — the pattern and the gloss are translated with everything else, so every language looks for its own word. A pattern of "-" = not explained in this language. */
const PL_W=[["mongkhon","pl:モンコン","pl:モンコン：ワイクルーのとき選手が頭につける神聖な輪"],["prajioud","pl:プラ[チジ]アット","pl:プラチアット：選手が腕に巻くお守りの布"],["ramkhru","pl:ワイクルー","pl:ワイクルー：試合前に師への敬意を表す舞"],
 ["bbq","pl:ムーガタ","pl:ムーガタ：タイ式焼き肉。山形の鍋で肉を焼き、まわりでスープを煮る"],["somtam","pl:ソムタム","pl:ソムタム：青いパパイヤの辛いサラダ"],["khaosoi","pl:カオソーイ","pl:カオソーイ：タイ北部のカレースープ麺"],["krathong","pl:クラトン","pl:クラトン：ロイクラトンの夜に川へ流す、葉で作った小さな舟"],
 ["merit","pl:功徳","pl:功徳を積む：お坊さんに食べ物をささげるなど、よい行いをすること"],["kru","pl:クルー・","pl:クルー：タイ語で「先生」「コーチ」のこと"],["lukthung","pl:ルークトゥン","pl:ルークトゥン：タイの田舎で愛される歌謡曲"],["songthaew","pl:ソンテウ","pl:ソンテウ：荷台に座席が2列ある乗り合いトラック"],["boran","pl:-","pl:-"]];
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
  for(const c of C)L.push([`試合結果 · ${G.F[c.a].name}`,"",c.res==="W"?"勝ち":c.res==="L"?"負け":"引き分け",c.res!=="L",c.res==="W"?"報酬は満額、名声も上がる":"負けても報酬は出る。練習してまた挑戦しよう"]);
  if(mvp)L.push([`能力 · ${G.F[mvp.x.id].name}`,"",`+${mvp.t.toFixed(1)}`,true,"練習で上がる。高いほどリングで有利"]);
  if(G.lean.c0!=null)L.push(["所持金",fmt(G.lean.c0),fmt(r.cash),r.cash>=G.lean.c0,"試合の報酬と月謝から、給料と維持費を引いた額"]);
  if(me&&G.lean.r1){const o=G.lean.r0,n=G.lean.r1;L.push([`順位 · ${me.f.name}`,o&&o!==n?String(o):"",String(n),!o||n<=o,"第20週に4位以内なら郡大会へ進める"]);}
  const rows=`<ul class="cdiff pl-rep">${L.map(([n,x,y,ok,w])=>`<li class="${ok?"up":"dn"}"><span>${esc(n)}<small>${w}</small></span><b>${x?`<i>${x}</i> → `:""}${y}</b></li>`).join("")}</ul>`;
  return `<h2>週のまとめ 第${r.week}週</h2><div class="nbrep">${rows}<p class="goal">${nextGoalText()}</p>
   ${X.hu.map(x=>`<p class="cr-note">♥ ${esc(G.F[x.id].name)}と仲良くなった Lv.${x.lv}</p>`).join("")}</div>${r.week>=3?`<details class="nbfull"><summary>全員の詳細と会計</summary>${reportFull(r,X)}</details>`:""}`;}

/* ---------- 13 · what closeness is, how it grows, what the next levels open (read from the game's own tables) ---------- */
function plPerks(f){const L=[],lv=b=>1+Math.floor(Math.min(100,b)/10),put=(n,t)=>L.push([n,t]),P=PROFILES[f.id];
  if(P){put(lv(UNLOCK.bday),"誕生日と趣味がわかる");put(lv(UNLOCK.personality),"性格がわかる");put(lv(UNLOCK.story),"彼女の物語");put(lv(UNLOCK.likesAll),"好きなものが全部わかる");put(lv(UNLOCK.secret),"彼女の秘密");}
  if(SIGNATURE[f.id]&&f.camp==="player")put(lv(60),`必殺技：${SIGNATURE[f.id].name}`);
  if(typeof LOVE_IDS!=="undefined"&&LOVE_IDS.includes(f.id))put(lv(75),"二人の大切なシーン（信頼40が必要）");
  for(const a of Object.values(ACTIVITIES))if(a.heart&&(!a.campOnly||f.camp==="player"))put(a.heart,`新しいお出かけ先：${a.name}`);
  return L.sort((a,b)=>a[0]-b[0]);}
function plRel(f){const H=heartLv(f).lv,P=plPerks(f),nx=P.filter(x=>x[0]>H).slice(0,3),had=P.length-P.filter(x=>x[0]>H).length;
  return `<div class="pl-rel"><p>ハート ♥ は彼女との親しさ。<b>チャット</b>、<b>一緒に過ごす時間</b>、<b>プレゼント</b>、ストーリーでの答えで上がる</p>${nx.length?`<h4>次に解放されるもの</h4><ul>${nx.map(([n,t])=>`<li><b class="num">Lv.${n}</b><span>${esc(t)}</span></li>`).join("")}</ul>`:""}${had?`<small>解放済み：${had}個</small>`:""}</div>`;}

/* ---------- 16 · tape, plans and ranks say what they are ---------- */
const PL_TGT={head:"威力が上がり、KOも狙える",body:"威力は少し落ちるが、相手が早く疲れる",legs:"キックと膝で、相手の動きをだんだん鈍らせる"};
const plScout=()=>G&&G.week===1&&(G.season||1)===1?"":`<p class="meta pl-sc">映像を見ると<b>本当の能力、主な武器、弱点</b>がわかり、クルーが有利な作戦を教えてくれる</p>`;
/* year 1 of a new camp: her own table first; camps from week 8, levels from week 12. Everybody else sees all of it, as before */
function plRk(k){if(typeof lean2!=="function"||!lean2()||(G.season||1)>1)return true;if(k==="camps")return G.week>=8;if(k==="career")return G.week>=12;if(k==="div")return G.week>=8||roster(G).some(f=>f.div==="B");return true;}
function plRkMe(d,rows,cut){const L=rows.map((r,i)=>[r,i+1]).filter(([r])=>r.f.camp==="player");if(!L.length)return "";
  return `<div class="pl-me">${L.slice(0,3).map(([r,n])=>{const z=cut&&rows[cut-1],need=z&&n>cut?z.pts-r.pts:0;return `<div>${faceImg(r.f,"sm")}<span><b>${esc(r.f.name)} · 順位 ${n}<small>/${rows.length}</small></b><em>${r.pts}pt${!cut?"":n<=cut?" · 通過圏内":need>0?` · 通過圏まであと ${need}pt`:" · 通過圏と同点。あと1勝で上に行ける"}</em></span></div>`;}).join("")}</div>`;}

/* ---------- 30 · Shadow Battles can always be found again ---------- */
function plPvpRow(){if(typeof arenaOpen!=="function"||typeof upgOn!=="function"||!upgOn()||G.casual||!arenaOpen(G).pvp||absWeek(G)<SP_PVP_NOTE)return "";const P=pvpS(G),n=Math.max(0,(P.max||PVP_DAY)-P.used);
  return `<button class="pl-pvp px" data-act="pvpopen" data-v="fight"><span class="s2fs">${["kati","ploy","fah"].map((id,j)=>s2Face("",{name:"a"},j)).join("")}</span><span><b>シャドウバトル（PvP）</b><small>ほかのプレイヤーのチームと対戦。週は進まない</small></span><em>${n?`残り ${n}`:"また明日"}</em></button>`;}
{const _c=ACT.closeModal;ACT.closeModal=function(){const m=UI.modal,p=m&&(m.type==="pvp"||m.type==="sptut"&&m.k==="pvp");const r=_c.apply(this,arguments);try{if(p&&!UI.modal&&G&&!G.casual&&!(G.flags=G.flags||{}).pvWhere){G.flags.pvWhere=1;save();toast("シャドウバトルは 試合 ▸ PvP・特別 からいつでも遊べる");}}catch(e){}return r;};}

/* ---------- 28 · the machines have a page of their own ---------- */
XMODAL.gboxes=()=>({foot:false,body:`<div class="gbxh"><h2>ガチャ</h2><span>✦ ${G.dust||0}</span></div>${albBoxesHTML(1)}<p class="meta center">✦ 試合の勝利、毎日のボックス、ジム活動で手に入る</p><div class="mfoot"><button class="btn" data-act="album">🃏 カードアルバムを開く</button></div>`});
ACT.gboxes=()=>{const from=UI.modal&&UI.modal.type==="album";if(from)albKeep();GB.st=null;GB.ps=[];UI.modal={type:"gboxes",back:from?"album":null};AU.sfx("ui");render();};

/* ---------- 22 · somebody joined: what changed and what to do next ---------- */
const PL_FIVE=["kati","mali","rin","ploy","fah"];
XMODAL.pljoin=m=>{const f=G.F[m.id];if(!f)return {body:"",foot:true};const n=roster(G).length;return {foot:false,body:`<div class="pl-join"><img src="${faceSrc(f.id,"happy")}" alt=""><h2>${esc(f.name)}がジムに入った！</h2><ul><li>ジムの選手は<b>${n}人</b>。練習も試合も一人ずつ決められる</li>${f.wage?`<li>給料 <b>${fmt(f.wage)}</b>（毎週）</li>`:""}<li>ジムの仲間とスパーリングを組むと、一人より早く強くなる</li></ul></div><div class="mfoot"><button class="btn" data-act="closeModal">あとで</button><button class="btn primary" data-act="pljoingo" data-id="${f.id}">練習メニューを決める ▸</button></div>`};};
ACT.pljoingo=()=>{UI.modal=null;UI.tab="train";AU.sfx("ui");render();};
/* looked up, never told by a story step: an old save starts with everybody it already has */
function plJoinTick(){if(typeof G==="undefined"||!G||G.casual||!G.player||UI.scene||UI.modal||UI.fight||UI.montage||UI.creator||UI.chat||UI.title||UI.ending||(typeof onStage==="function"&&onStage()))return;
  const now=PL_FIVE.filter(id=>G.F[id]&&G.F[id].camp==="player");if(!G.plIn){G.plIn=now;return;}const x=now.find(id=>!G.plIn.includes(id));G.plIn=now.filter(id=>id!==x).concat(x?[x]:[]);if(!x)return;try{save();}catch(e){}UI.modal={type:"pljoin",id:x};render();}

/* ---------- 24 · one line for each part of the camp page, and the price of an answer in the neighbourhood's troubles ---------- */
const PL_CAMP={money:"毎週の収入と支出。赤字なら現金が減る。試合の報酬はこれとは別に入る",camp:"建設やアップグレードは一度の支払いで効果がずっと続く。絵をタップすると効果が見られる",people:"人を雇う。給料は毎週かかるので、足りない分野の人を選ぼう",biz:"試合以外の副収入。グッズは少しずつ作るのがおすすめ",hall:"ジムが獲得したトロフィーと賞状。お金はかからない"};
function plCampLine(g){if(!plNew()||!PL_CAMP[g]||(G.plc||{})[g])return "";return `<div class="pl-cl"><span>${PL_CAMP[g]}</span><button class="xbtn" data-act="plcx" data-v="${g}" aria-label="閉じる">✕</button></div>`;}
ACT.plcx=d=>{(G.plc=G.plc||{})[d.v]=1;AU.sfx("ui");save();render();};
if(typeof campNavHTML==="function"){const _n=campNavHTML;campNavHTML=function(cs){const h=_n.apply(this,arguments);try{const g=CAMP_GROUPS.find(x=>x[3].some(([k])=>k===cs));return h+(g?plCampLine(g[0]):"");}catch(e){return h;}};}
/* building: what is left in the box afterwards */
if(typeof UPG_MODAL!=="undefined"&&UPG_MODAL.cuopen){const _o=UPG_MODAL.cuopen;UPG_MODAL.cuopen=function(m){const h=_o.apply(this,arguments),F=FACILITIES[m.k],l=G.fac[m.k]||0;if(!F||facLocked(G,m.k)||l>=facMax(G,m.k))return h;const c=F.cost[l],ok=G.cash>=c;return h.replace('<div class="mfoot">',()=>`<p class="pl-pay${ok?"":" no"}">${ok?`支払いは一度だけ ${fmt(c)} · 残りの現金 <b>${fmt(G.cash-c)}</b>`:`あと <b>${fmt(c-G.cash)}</b>`}</p><div class="mfoot">`);};}
/* the troubles (dis_*): every answer carries what it really does, tried on a copy of the save like the turning points in choices.js */
for(const e of EVENTS)if(/^dis_/.test(e.id)&&Array.isArray(e.steps))for(const s of e.steps)if(Array.isArray(s.choice))for(const o of s.choice)o._d=1;
function plCost(o){if(!o._dl||o._dl.s!==UI.scene){let l="";try{const C=JSON.parse(JSON.stringify(G)),A=chxSnap(C),t0=JSON.stringify(C.trouble||0),d0=JSON.stringify(C.disaster||0);if(o.fx)o.fx(C);const P=[chxDiff(C,A,chxSnap(C),3)];
    if(C.trouble&&JSON.stringify(C.trouble)!==t0){const q=Math.round(((C.trouble.train==null?1:C.trouble.train)-1)*100),w=C.trouble.untilAbs-absWeek(C);if(q)P.push(`練習効果 ${q>0?"+":"−"}${Math.abs(q)}%${w===1?"（今週）":` · ${w}週`}`);}
    if(C.disaster&&JSON.stringify(C.disaster)!==d0){const q=Math.round(((C.disaster.inc==null?1:C.disaster.inc)-1)*100),w=C.disaster.untilAbs-absWeek(C);if(q)P.push(`月謝収入 ${q>0?"+":"−"}${Math.abs(q)}%${w===1?"（今週）":` · ${w}週`}`);}
    l=P.filter(Boolean).join(" · ");}catch(x){}o._dl={s:UI.scene,l};}return o._dl.l;}
{const _t=chxT;chxT=function(o){if(!o._d)return _t.apply(this,arguments);const t=val(o.t);if(typeof t!=="string"||!UI.scene)return t;const l=plCost(o);return l?`${t.replace(/\s*\([^()]*\)\s*$/,"")} (${l})`:t;};}

{const _r=render;render=function(){const r=_r.apply(this,arguments);try{plPetAt();}catch(e){}try{if(G&&!UI.plJ){UI.plJ=1;setTimeout(()=>{UI.plJ=0;try{plJoinTick();}catch(e){}},400);}}catch(e){}return r;};}
