/* v1.91.453 (Man): sparring pairs — every camp fighter can spar with one camp-mate a week.
   Both train a little better, each learns faster in what her partner is better at, and pairs that stay together build
   rapport (Lv.1–3). Lineage partners (Kati–Baibua, Ploy–Tabtim, Mali–Chaba, Rin–Alicia, Fah–Baiyok) build it twice as fast.
   It speeds growth only — no stat ceiling moves, so nobody old gets weaker. Injured, resting or away fighters cannot spar:
   the pair stays but pauses. Spec: claude/sparring-pairs-and-champion-traits.md */
const SPAR_LINE={kati:"baibua",baibua:"kati",ploy:"tabtim",tabtim:"ploy",mali:"chaba",chaba:"mali",rin:"alicia",alicia:"rin",fah:"prod_B",prod_B:"fah"};
const SPAR_BASE=.05,SPAR_LEARN=.08,SPAR_GAP=.05,SPAR_CAP=.15,SPAR_LV=[0,4,10];
const sparKey=(a,b)=>[a,b].sort().join("|");
function sparS(G){if(!G.spar||typeof G.spar!=="object")G.spar={p:[],auto:false,rap:{}};const S=G.spar;S.p=S.p||[];S.rap=S.rap||{};return S;}
const sparLine=(a,b)=>SPAR_LINE[a]===b;
/* can she spar this week? (injury, rest week, away from camp, Rin out scouting) */
function sparWhy(G,f){if(!f||f.camp!=="player")return "ジムにいない";if(f.injury>0)return "ケガ";if(typeof isAway==="function"&&isAway(G,f.id))return "不在";
  if(f.id==="rin"&&G.rinSpyAbs===gameWeek(G))return "相手の偵察中";if(f.plan&&f.plan.preset==="rest")return "回復";return "";}
const sparCan=(G,f)=>!sparWhy(G,f);
/* clean up: drop pairs with someone who left the camp */
function sparTidy(G){const S=sparS(G);S.p=S.p.filter(x=>x&&x.a!==x.b&&G.F[x.a]&&G.F[x.b]&&G.F[x.a].camp==="player"&&G.F[x.b].camp==="player");
  const seen=new Set();S.p=S.p.filter(x=>{if(seen.has(x.a)||seen.has(x.b))return false;seen.add(x.a);seen.add(x.b);return true;});return S;}
function sparPair(G,id){const S=sparS(G);return S.p.find(x=>x.a===id||x.b===id)||null;}
function sparMate(G,id){const p=sparPair(G,id);return p?(p.a===id?p.b:p.a):null;}
/* is the pair actually sparring this week (both able)? */
function sparOn(G,id){const m=sparMate(G,id);return !!(m&&sparCan(G,G.F[id])&&sparCan(G,G.F[m]));}
function sparRap(G,a,b){return (sparS(G).rap[sparKey(a,b)]||0);}
function sparLv(G,a,b){const w=sparRap(G,a,b);return w>=SPAR_LV[2]?3:w>=SPAR_LV[1]?2:1;}
const sparK=lv=>lv>=3?2:lv>=2?1.5:1;
/* what she learns from her partner: the stats where the partner is ahead by 2+ (best four shown) */
function sparLearn(f,g){if(!f||!g)return [];return Object.keys(f.a).filter(k=>(g.a[k]||0)-(f.a[k]||0)>=2).sort((x,y)=>(g.a[y]-f.a[y])-(g.a[x]-f.a[x]));}
/* training multiplier for one stat this week */
function sparMul(G,f,k){if(!G||!f||f.camp!=="player")return 1;const m=sparMate(G,f.id);
  if(!m||!sparOn(G,f.id))return 1; /* no partner this week: normal training (no hidden buff for camps that never use pairs) */
  const g=G.F[m],K=sparK(sparLv(G,f.id,m));let b=SPAR_BASE;
  if((g.a[k]||0)-(f.a[k]||0)>=2)b+=SPAR_LEARN;
  if((g.lvl||1)>(f.lvl||1))b+=Math.min(SPAR_GAP,((g.lvl||1)-(f.lvl||1))*.01);
  else if((f.lvl||1)>(g.lvl||1)+2&&(k==="iq"||k==="comp"))b+=.05; /* teaching makes it stick */
  return 1+Math.min(SPAR_CAP,b*K);}
/* the headline numbers for the UI: base bonus, and the bonus on what she learns */
function sparSum(G,f){const m=sparMate(G,f.id);if(!m)return null;const g=G.F[m],K=sparK(sparLv(G,f.id,m));
  const gap=(g.lvl||1)>(f.lvl||1)?Math.min(SPAR_GAP,((g.lvl||1)-(f.lvl||1))*.01):0;
  return {all:Math.min(SPAR_CAP,(SPAR_BASE+gap)*K),learn:Math.min(SPAR_CAP,(SPAR_BASE+gap+SPAR_LEARN)*K),ks:sparLearn(f,g),teach:(f.lvl||1)>(g.lvl||1)+2};}
/* pair score for the auto matcher */
function sparScore(G,a,b){const f=G.F[a],g=G.F[b];return sparLearn(f,g).length+sparLearn(g,f).length+(sparLine(a,b)?4:0)+Math.min(6,sparRap(G,a,b)*.6);}
/* auto: keep pinned pairs (and, unless redo, any pair that can spar) then match the rest greedily */
function sparAuto(G,redo){const S=sparTidy(G),R=roster(G);
  S.p=S.p.filter(x=>x.pin||(!redo&&sparCan(G,G.F[x.a])&&sparCan(G,G.F[x.b])));
  const used=new Set();S.p.forEach(x=>{used.add(x.a);used.add(x.b);});
  let free=R.filter(f=>!used.has(f.id)&&sparCan(G,f)).map(f=>f.id);
  while(free.length>=2){let best=null;for(let i=0;i<free.length;i++)for(let j=i+1;j<free.length;j++){const s=sparScore(G,free[i],free[j]);if(!best||s>best.s)best={s,a:free[i],b:free[j]};}
    S.p.push({a:best.a,b:best.b,pin:false});free=free.filter(x=>x!==best.a&&x!==best.b);}
  return S;}
function sparSet(G,a,b){const S=sparTidy(G);if(!a||!b||a===b)return;S.p=S.p.filter(x=>x.a!==a&&x.b!==a&&x.a!==b&&x.b!==b);S.p.push({a,b,pin:false});}
function sparBreak(G,id){const S=sparS(G);S.p=S.p.filter(x=>x.a!==id&&x.b!==id);}
/* week hooks: before training (auto fill), after training (rapport + a little fatigue from real contact) */
function sparWeekPre(G){const S=sparTidy(G);if(S.auto)sparAuto(G,false);}
function sparWeekPost(G){const S=sparS(G),done=[];
  for(const x of S.p){if(!(sparCan(G,G.F[x.a])&&sparCan(G,G.F[x.b])))continue;const k=sparKey(x.a,x.b),lv0=sparLv(G,x.a,x.b);
    S.rap[k]=(S.rap[k]||0)+(sparLine(x.a,x.b)?2:1);
    for(const id of [x.a,x.b]){const f=G.F[id];f.fatigue=clamp((f.fatigue||0)+1,0,100);}
    const lv=sparLv(G,x.a,x.b);done.push(`${G.F[x.a].name}–${G.F[x.b].name}`);
    if(lv>lv0){G.log.push(`🤝 ${G.F[x.a].name}と${G.F[x.b].name}スパーで息が合った Lv.${lv}${lv===3?" · スパーの効果は最大":""}`);(G.pops=G.pops||[]).push({id:"spar_lv",sp:1,a:x.a,b:x.b,lv});}}
  if(done.length)G.log.push(`今週のスパー：${done.join(" · ")}`);}

/* ---------- UI: the "คู่ซ้อม" view of the training page ---------- */
const SPAR_HEART=lv=>"♥".repeat(lv)+"♡".repeat(3-lv);
function sparFace(G,f,sel){const why=sparWhy(G,f);return `<button class="spf${sel?" sel":""}${why?" off":""}" data-act="sparpick" data-id="${f.id}" aria-pressed="${!!sel}" aria-label="${esc(f.name)}${why?" · "+why:""}">${faceImg(f)}<b>${esc(f.name)}</b>${why?`<small>${why}</small>`:`<small>Lv.${f.lvl}</small>`}</button>`;}
function sparGain(G,f){const s=sparSum(G,f);if(!s)return "";const nm=k=>esc(ATTR_LABEL[k]||k);
  return `<span><b>${esc(f.name)}</b> ${s.ks.length?`${s.ks.slice(0,2).map(nm).join(" ")} +${Math.round(s.learn*100)}% · その他 +${Math.round(s.all*100)}%`:`全部 +${Math.round(s.all*100)}%`}${s.teach?" · 教えて機転が伸びた":""}</span>`;}
function sparHTML(){const R=roster(G);sparTidy(G);const S=sparS(G),sel=UI.sparSel;
  if(R.length<2)return `<section class="px spwrap"><h3>スパー相手</h3><p class="meta">ジムに選手が2人以上いるとスパーリングを組める</p></section>`;
  const inP=new Set();S.p.forEach(x=>{inP.add(x.a);inP.add(x.b);});
  const rows=S.p.map(x=>{const a=G.F[x.a],b=G.F[x.b],on=sparCan(G,a)&&sparCan(G,b),lv=sparLv(G,x.a,x.b),line=sparLine(x.a,x.b);
    return `<div class="sprow${on?"":" paused"}">${sparFace(G,a,sel===a.id)}
      <button class="splink" data-act="sparbreak" data-id="${a.id}" aria-label="ペア解消 ${esc(a.name)} と ${esc(b.name)}">${on?`<canvas class="spcv" width="132" height="70" data-spar="${a.id}|${b.id}" aria-hidden="true"></canvas>`:""}<i class="sph">${SPAR_HEART(lv)}</i><small>${on?`息が合う Lv.${lv}`:"ペア休み"}${line?" · 同門のペア":""}</small><em>ペア解消</em></button>
      ${sparFace(G,b,sel===b.id)}
      <button class="sppin${x.pin?" on":""}" data-act="sparpin" data-id="${a.id}" aria-pressed="${!!x.pin}" aria-label="${x.pin?"ペアの固定を外す":"このペアを固定"}" title="${x.pin?"固定中。自動のペア組みでも変わらない":"このペアを固定"}">📌</button>
      <div class="spgain">${sparMoveRow(G,x.a,x.b)}${on?sparGain(G,a)+sparGain(G,b):`<span>${esc(sparWhy(G,a)?a.name+" "+sparWhy(G,a):b.name+" "+sparWhy(G,b))} · このペアはひと休み。もう1人は普段通り練習</span>`}</div></div>`;}).join("");
  const loose=R.filter(f=>!inP.has(f.id));
  return `<section class="px spwrap"><div class="sphead"><h3>スパー相手</h3>
     <div class="spbtns"><button class="btn sm gold" data-act="sparauto" data-v="redo">自動でペアを組む</button><button class="btn sm" data-act="sparclear">ペアを全部解消</button></div>
     <label class="spauto"><input type="checkbox" data-act="spartoggle" ${S.auto?"checked":""}> 毎週ペアを組む</label></div>
    <p class="meta">${sel?`選ぶ${esc(G.F[sel].name)} を選択 · もう1人をタップしてペアに（もう一度タップで取り消し）`:"1人の顔をタップし、次にもう1人をタップしてペアに · 真ん中のハートをタップで解消"}</p>
    ${rows?`<div class="sprows">${rows}</div>`:`<p class="meta center">スパー相手はまだいない</p>`}
    ${loose.length?`<div class="sploose"><h4>ペアなし <small>普段通り練習</small></h4><div class="spfaces">${loose.map(f=>sparFace(G,f,sel===f.id)).join("")}</div></div>`:""}
    <details class="sphelp"><summary>スパーで得られるもの</summary><ul>
     <li>練習効果 +${Math.round(SPAR_BASE*100)}% 2人とも · 相手が自分より2以上高い能力はさらに +${Math.round(SPAR_LEARN*100)}%</li>
     <li>レベルが上の相手とだと少し多くもらえる · うまい方が教える側になり、機転と落ち着きが伸びる</li>
     <li>同じペアで続けて ${SPAR_LV[1]} / ${SPAR_LV[2]} 週で息が合う Lv.2 / Lv.3、ボーナス ×1.5 / ×2（合計最大 +${Math.round(SPAR_CAP*100)}%）· 同門のペアは2倍の速さで息が合う</li>
     <li>ケガ、療養中、ジムにいない選手はスパー不可 · ペアは休み、もう1人は普段通り練習 · スパーは疲労 +1</li>
     <li>伸びる速さが上がるだけで、能力の上限は変わらない</li><li>同門で息が Lv.3 まで合ったペアは合体技を覚え、あとでペアを解消しても2人ともすべての試合で使える</li></ul></details></section>`;}
/* small partner face for each training card */
function sparBadge(G,f){const m=sparMate(G,f.id);if(!m)return "";const on=sparOn(G,f.id);
  return `<button class="spbadge${on?"":" off"}" data-act="tview" data-v="spar" aria-label="スパー相手 ${esc(G.F[m].name)}${on?"":" （ペア休み）"}" title="スパー相手：${esc(G.F[m].name)}">${faceImg(G.F[m])}</button>`;}
function sparActs(){return {
  sparpick:d=>{const S=sparS(G),id=d.id;if(!G.F[id])return;const why=sparWhy(G,G.F[id]);
    if(!UI.sparSel){if(why){toast(`${G.F[id].name} ${why} は今週スパーできない`);return;}UI.sparSel=id;render();return;}
    if(UI.sparSel===id){UI.sparSel=null;render();return;}
    if(why){toast(`${G.F[id].name} ${why} は今週スパーできない`);return;}
    sparSet(G,UI.sparSel,id);UI.sparSel=null;AU.sfx&&AU.sfx("ui");save();render();},
  sparbreak:d=>{sparBreak(G,d.id);UI.sparSel=null;save();render();},
  sparpin:d=>{const p=sparPair(G,d.id);if(p){p.pin=!p.pin;save();render();}},
  sparauto:d=>{sparAuto(G,d.v==="redo");UI.sparSel=null;AU.sfx&&AU.sfx("ui");save();render();},
  sparclear:()=>{const S=sparS(G);S.p=S.p.filter(x=>x.pin);UI.sparSel=null;save();render();},
  spartoggle:()=>{const S=sparS(G);S.auto=!S.auto;if(S.auto)sparAuto(G,false);save();render();}};}
if(typeof ACT!=="undefined")Object.assign(ACT,sparActs());
/* v1.91.454 (Man): show the partner's buffs where the week's programme is picked, like Quick Mode */
function sparPresetGain(G,f,pk){const P=PRESETS[pk];if(!P||!f||!sparOn(G,f.id))return 0;const W=Object.entries(P.w||{});if(!W.length)return 0;let s=0,n=0;for(const [k,w] of W){s+=(sparMul(G,f,k)-1)*w;n+=w;}return n?s/n:0;}
function sparPresetHit(G,f,pk){const P=PRESETS[pk];if(!P||!sparOn(G,f.id))return false;const L=sparLearn(f,G.F[sparMate(G,f.id)]);return Object.entries(P.w||{}).some(([k,w])=>w>=.5&&L.includes(k));}
function sparTag(G,f,pk){if(!sparOn(G,f.id)||!PRESETS[pk]||pk==="rest")return "";const m=G.F[sparMate(G,f.id)];return `<span class="qsup-f" aria-hidden="true">${faceImg(m)}</span>`;}
function sparLineHTML(G,f){if(!f||f.camp!=="player"||roster(G).length<2)return "";const m=sparMate(G,f.id),pk=f.plan&&f.plan.preset;
  if(!m)return `<p class="qsup-l off">スパー相手なし · <button class="lnk" data-act="sparopen">ペアを組む ▸</button></p>`;
  const g=G.F[m];if(!sparOn(G,f.id)){const w=sparWhy(G,f)?f.name+" "+sparWhy(G,f):g.name+" "+sparWhy(G,g);return `<p class="qsup-l off">スパー相手 ${esc(g.name)} · ペア休み（${esc(w)}）· 今週は普段通り練習</p>`;}
  const s=sparSum(G,f),nm=k=>esc(ATTR_LABEL[k]||k),pg=Math.round(sparPresetGain(G,f,pk)*100);
  return `<p class="qsup-l">スパー相手 ${esc(g.name)} ${SPAR_HEART(sparLv(G,f.id,m))} · ${s.ks.length?`${s.ks.slice(0,3).map(nm).join(" ")} +${Math.round(s.learn*100)}% · その他 +${Math.round(s.all*100)}%`:`全部 +${Math.round(s.all*100)}%`}${pk&&pk!=="rest"?` · このメニュー +${pg}%`:""}</p>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{sparopen:()=>{UI.modal=null;UI.tab="train";UI.tview="spar";render();}});

/* v1.91.459 (Man): make sparring felt — two sprites trading strikes on the pair card, the extra growth in the weekly montage,
   a small card when a pair levels up, and a pair move for lineage pairs at Lv.3 (kept for good, both fighters, every fight) */
const SPAR_MOVE={
  "baibua|kati":{name:"ターサオ流、拳で入ってヒジで続く",desc:"ヒジ精度 +3%、威力 +5%",fx:{hit:{elbow:.03},dmg:{elbow:.05}}},
  "ploy|tabtim":{name:"カオヤイのヒザ、ピマーイのスネ",desc:"キックとヒザの精度 +3%",fx:{hit:{kick:.03,knee:.03}}},
  "chaba|mali":{name:"お隣さんのチャイヤーの足運び",desc:"回避 +2% · カウンター頻度 +2%",fx:{evade:.02,ctr:.02}},
  "alicia|rin":{name:"黒いノートの通りに返す",desc:"カウンター威力 +8% · 基本精度 +1%",fx:{ctrDmg:.08,prep:.01}},
  "fah|prod_B":{name:"虎と金のリボン",desc:"パンチのポイント +5% · 試合での士気の効果 +2%",fx:{pts:{punch:.05},mor:.02}}};
function sparMoveOf(G,id){const m=SPAR_LINE[id];if(!m||!G||!G.F||!G.F[m])return null;const P=SPAR_MOVE[sparKey(id,m)];return P&&sparRap(G,id,m)>=SPAR_LV[2]?P:null;}
function sparMoveRow(G,a,b){const P=sparLine(a,b)&&SPAR_MOVE[sparKey(a,b)];if(!P)return "";const on=sparRap(G,a,b)>=SPAR_LV[2];
  return `<span class="spmove${on?" on":""}"><b>合体技：${esc(P.name)}</b> ${on?esc(P.desc):`息が Lv.3 で解放（あと ${Math.max(1,Math.ceil((SPAR_LV[2]-sparRap(G,a,b))/2))}週）`}</span>`;}
/* the level-up card, shown by the camp popup queue (popev.js) */
function sparPopEv(G,q){const A=G.F[q.a],B=G.F[q.b];if(!A||!B)return null;const P=q.lv>=3&&sparLine(q.a,q.b)?SPAR_MOVE[sparKey(q.a,q.b)]:null;
  const d=q.lv>=3?`長く一緒に練習してきたので、相手が少し動いただけで何を出すかわかる。クルー・デーンは黙って見ていて、うなずいた`:`最近2人はリズムが合ってきた。練習が終わっても座って技の話を続けている`;
  const res=`スパーボーナス ×${q.lv>=3?2:1.5}`+(P?` · 合体技「${P.name}" (${P.desc})`:"");
  return {ic:"🤝",t:`${A.name}と${B.name} 息が合う Lv.${q.lv}`,d,res,faces:[A,B]};}
function mountSpar(){document.querySelectorAll("canvas[data-spar]").forEach(cv=>{const x=cv.getContext("2d");const [ia,ib]=cv.dataset.spar.split("|");
  LOOPS.add(t=>{if(!cv.isConnected||!G)return;const a=G.F[ia],b=G.F[ib];if(!a||!b)return;x.clearRect(0,0,cv.width,cv.height);x.imageSmoothingEnabled=true;
    const ph=Math.floor(t/1400)%2,fr=Math.floor(t/150)%4,h=cv.height*.98,fy=cv.height*.96,calm=typeof HIT_CALM==="function"&&HIT_CALM();
    const ra=calm?"guard":ph?"guard":(Math.floor(t/2800)%2?"knee":"punch"),rb=calm?"guard":ph?(Math.floor(t/2800)%2?"knee":"punch"):"guard";
    x.fillStyle="rgba(0,0,0,.22)";x.beginPath();x.ellipse(cv.width/2,cv.height*.95,cv.width*.4,cv.height*.04,0,0,7);x.fill();
    drawFrame(x,sheetFor(a),ROW[ra],fr,cv.width*.33,fy,h,false);drawFrame(x,sheetFor(b),ROW[rb],fr,cv.width*.67,fy,h,true);});});}
