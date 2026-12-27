/* ================= v1.91.560 (Man, 26 Dec 2026): "conveniences that keep the flow going and take load off the head" =================
   1 change her style straight from the style window (skills are handed back and spent again on the new line, at the reset price the game already had)
   2 the training sheet: the picture and both columns as before, with two clear ways to train
   3 "set it for me": training, fight plans and sparring pairs, for everyone, every week — anyone can still be changed by hand
   4 the week sheet: from the summary straight into the next week, everything that is left on one page
   5 fights: the bill slams down, splits and opens on the ring; "finish it" ends a routine bout at once
   Nothing here changes how strong anything is: the same programmes, plans, prices and corner values, set for you. */
const flS=G=>{if(!G.flow||typeof G.flow!=="object")G.flow={};return G.flow;};
const flOk=()=>typeof G!=="undefined"&&!!G&&!G.casual&&!G.ended&&((G.season||1)>1||G.week>=4);
const flTr=()=>flOk()&&!!(G.flow&&G.flow.tr),flFp=()=>flOk()&&!!(G.flow&&G.flow.fp);
const flMine=f=>!!f&&f.camp==="player"&&!f.injury&&!isAway(G,f.id);
/* her week is settled by Kru: on, hers, and not set by hand this week or for four weeks */
const flLock=f=>flTr()&&flMine(f)&&f.lockWeek!==gameWeek(G)&&!autoOn(f);
let FL_KEY={};
function flTrain(force){if(!flTr())return;for(const f of roster(G)){if(!flLock(f))continue;const b=nextBooking(f);
    const k=[gameWeek(G),Math.round(f.fatigue),b?b.id+b.week+(scouted(b.b)?"s":""):"",typeof twCell==="function"&&(twCell(f)||{}).n>=TW_N?1:0].join("|");if(!force&&FL_KEY[f.id]===k)continue;FL_KEY[f.id]=k;
    let A=null;try{A=trainAdvice(f);}catch(e){}if(!A||!PRESETS[A.p])continue;f.plan={...f.plan,preset:A.p,intensity:A.p==="rest"?"normal":A.i||"normal"};f.drillBonus=0;}}
/* a plan Kru wrote is his to rewrite (a tape watched later changes it); one the player touched is left alone */
function flPlans(){if(!flFp())return;for(const b of G.bookings||[]){const f=G.F[b.a];if(!f||f.camp!=="player"||!G.F[b.b])continue;
    const cur=(b.plan||"")+"|"+((b.tac&&b.tac.target)||"");if(b.planSet&&b.fla!==cur)continue;const k="p"+b.id,v=gameWeek(G)+(scouted(b.b)?"s":"");if(b.planSet&&FL_KEY[k]===v)continue;
    let A=null;try{A=planAdvice(b);}catch(e){}if(!A||!PLANS[A.pl])continue;FL_KEY[k]=v;b.plan=A.pl;b.tac={...(b.tac||{}),target:A.tg||"body"};b.planSet=true;b.fla=b.plan+"|"+b.tac.target;}}
function flApply(force){try{flTrain(force);flPlans();}catch(e){console.warn("flow",e);}}

/* ---------- 3 the bar over the training cards ---------- */
const FL_BOX=on=>`<svg class="flck" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M0 0h10v10H0zM1 1v8h8V1z" fill-rule="evenodd"/>${on?'<path fill="currentColor" d="M7 2h1v2H7v1H6v1H5v1H4v1H3V7H2V5h1v1h1V5h1V4h1V3h1z"/>':""}</svg>`;
function flBarHTML(R){if(!flOk()||R.length<2)return "";const S=flS(G),sp=typeof sparS==="function"&&(typeof featOn!=="function"||featOn("spar")),P=sp?sparS(G):null;
  const chip=(k,t,on)=>`<button class="flchip${on?" on":""}" data-act="flauto" data-v="${k}" aria-pressed="${!!on}">${FL_BOX(on)}<span>${t}</span></button>`;
  return `<div class="flbar" role="group" aria-label="毎週自動で設定"><div class="flcap"><b>毎週自動で設定</b>${sp?`<button class="linkbtn" data-act="tview" data-v="${UI.tview==="spar"?"cards":"spar"}">${UI.tview==="spar"?"◂ 戻る":"スパーを自分で組む ▸"}</button>`:""}</div>
   <div class="flrow">${chip("tr","練習",S.tr)}${chip("fp","作戦",S.fp)}${P?chip("sp","スパー相手",P.auto):""}</div></div>`;}

/* ---------- 2 the training sheet ---------- */
/* v1.91.561 (Man, 27 Dec: "the one-by-one training page was better the old way, just make it a bit easier; playing the gauge yourself should pay more than automatic", then
   "show light and heavy with a gauge, not words · drop Kru's advice on top, people can look at it outside · prettier programme buttons, clean, minimal, beautiful pixel · the title says choose a programme"):
   the picture in the middle, programmes on both sides. The only words are the programmes, what they raise, and the two ways to train with what they pay */
const tsHand=f=>!!f&&!f.injury&&f.plan.preset!=="rest"&&f.plan.preset!=="prep";
function trSheetHTML(id){const f=G.F[id];if(!f)return "";
  const cur=f.plan.preset,it=f.plan.intensity,hand=tsHand(f),I=drillInt(f),dsc=k=>esc((PRESETS[k].desc||"").split(":").pop().trim()),lv=Object.keys(INTENSITY),at=lv.indexOf(it);
  const tile=([k,t])=>`<button class="qh-m ${cur===k?"on":""}" data-act="preset" data-f="${id}" data-v="${k}" aria-pressed="${cur===k}" ${f.injury&&k!=="rest"?"disabled":""}><span class="qh-ic" aria-hidden="true">${PIC(k)}</span><b>${t}</b></button>`;
  const w=Object.entries(PRESETS[cur].w||{}).sort((a,b)=>b[1]-a[1]).slice(0,3),get=cur==="balanced"?["全能力"]:hand?w.map(x=>ATTR_LABEL[x[0]]):[],tv=hand&&typeof twGet==="function"&&twGet(f),up=tv&&tv[cur]!=null?twPct(tv[cur]):0;
  const mt=typeof sparMate==="function"&&!f.injury&&cur!=="rest"&&typeof sparOn==="function"&&sparOn(G,id)?G.F[sparMate(G,id)]:null,pg=mt?Math.round(sparPresetGain(G,f,cur)*100):0,ft=fatigueAfter(G,f,cur,it),lo=Math.round(clamp(f.fatigue,0,100)),hi=Math.round(clamp(ft,0,100));
  return `<h2>練習メニューを選ぶ</h2>
   <div class="fp-qh ts" style="--qc:${(typeof QP_COL!=="undefined"&&QP_COL[id])||"#d9373b"}"><div class="qh-main"><div class="qh-col">${[["balanced","バランス"],...QH_L].map(tile).join("")}</div>
     <div class="qh-stage"><div class="qh-scene" style="background-image:url(${ASSET}${gymBg()})"><b class="tsnm">${esc(f.name)}</b><canvas width="440" height="380" data-sprite="${id}" data-train="1" data-floor="1"></canvas></div>
      <div class="tsget">${f.injury?`<p>治療中 · あと${f.injury} 週</p>`:get.length?`<span>${get.map(x=>`<b>${esc(x)}</b>`).join("")}</span>${up>=5?`<em>勝率 +${up}%</em>`:""}${pg>0?`<i class="tsmt">${faceImg(mt)}+${pg}%</i>`:""}`:`<p>${dsc(cur)}</p>`}</div></div>
     <div class="qh-col">${QH_R.map(tile).join("")}</div></div>
   ${cur==="rest"||f.injury?"":`<div class="tint"><div class="tsl noroll ti-${it}" role="radiogroup" aria-label="強度" data-f="${id}"><div class="tsl-t"><i class="tsl-f" style="width:${at*50}%"></i><b class="tsl-k" style="left:${at*50}%">${PIC("w_"+it)}</b></div>${lv.map(k=>{const t=`${INTENSITY[k].name} · ${fatWord(fatigueAfter(G,f,cur,k))}`;return `<button role="radio" data-act="intensity" data-f="${id}" data-v="${k}" aria-checked="${it===k}" tabindex="${it===k?0:-1}" aria-label="${t}" title="${t}">${PIC("w_"+k)}</button>`;}).join("")}</div>
     <div class="tint-f${hi>70?" hot":""}" role="img" aria-label="今の疲労 ${lo} → 今週の練習後 ${hi}">${PIC("sweat")}<i class="fg2 ${hi>lo?"up":"down"}" style="--lo:${Math.min(lo,hi)}%;--hi:${Math.max(lo,hi)}%;--bc:${hi>70?"var(--red)":hi>55?"var(--warn)":"var(--green)"}"></i></div></div>`}</div>
   <label class="autotr"><input type="checkbox" data-act="autotr" data-id="${id}" ${autoOn(f)?"checked":""}><span>この練習を4週間続ける${autoOn(f)?` <small>(あと${autoLeft(f)})</small>`:""}</span></label>
   ${hand?`<div class="mfoot tsfoot"><button class="btn" data-act="tpickauto" data-id="${id}"><b>おまかせ</b><small>ボーナス +${rlPct(it,0)}–${rlPct(it,2)}%</small></button><button class="btn gold tpgo" data-act="tpickok" data-id="${id}"><b>手動で練習 ▸</b><small>ボーナス最大 +${I.need*I.pf}%</small></button></div>`
    :`<div class="mfoot tpfoot"><button class="btn gold tpgo" data-act="tpickok" data-id="${id}">メニューを確定</button></div>`}`;}
/* after a gauge: straight on to the next one who has not trained by hand yet */
const tsNext=id=>{const L=roster(G),i=L.findIndex(f=>f.id===id);return L.slice(i+1).concat(L.slice(0,Math.max(0,i))).find(f=>flMine(f)&&!handLocked(f)&&!autoOn(f))||null;};

/* ---------- 1 change her style ---------- */
/* spend every point the new line can take, then what is left on moves that belong to no other line; points nothing can take stay in hand */
function flSpend(G2,f,li,rest,keep){let n=0,guard=0;const own=s=>s.line===li&&s.school&&s.school!=="build",free=s=>!s.school||s.school==="build"||s.line>2;
  for(const pass of rest?[own,free]:[own])while(f.sp>0&&guard++<400){const ok=skillList(f.id).filter(s=>pass(s)&&!skillBlock(f,s.id).length);if(!ok.length)break;
      const v=s=>(s.row||0)*3-((f.skills||{})[s.id]||0)+(s.passive?.5:0);const p=ok.sort((a,b)=>v(b)-v(a))[0];if(!learnSkill(G2,f.id,p.id))break;n++;if(!rest&&heroLine(f)===li)return n;}
  if(rest&&!keep){const act=skillList(f.id).filter(s=>!s.passive&&(f.skills[s.id]||0)>0).sort((a,b)=>(own(b)-own(a))||(b.row||0)-(a.row||0)||(f.skills[b.id]-f.skills[a.id]));f.equip=act.slice(0,MAX_EQUIP).map(s=>s.id);}
  return n;}
/* what switching would take: points already in hand, a reset, or more training first. Worked out on a copy */
function flStySim(f,li){const mk=()=>{const c=JSON.parse(JSON.stringify(f));return [{...G,F:{...G.F,[f.id]:c}},c];};
  if((f.sp||0)>0){const [g,c]=mk(),n=flSpend(g,c,li,false);if(heroLine(c)===li)return {mode:"add",c,n};}
  const spent=skPointsSpent(f);if(spent||(f.sp||0)>0){const [g,c]=mk();flReset(g,c,li);if(heroLine(c)===li)return {mode:"reset",c,back:spent,cost:skResetCost(f)};}
  const s0=skillList(f.id).filter(s=>s.line===li&&s.school&&s.school!=="build"&&!s.pre).sort((a,b)=>(a.row||0)-(b.row||0))[0];
  const B=s0?skillReqs(f.id,s0.id,1).filter(q=>f.a[q.k]+1e-6<q.v):[];return {mode:"no",need:B[0]||null};}
/* her hidden power is not part of a style, so its level is bought back first */
function flReset(g,f,li){const tr=f.trLv||1,base=f.trBase||1;resetAllSkills(g,f.id);const c=Math.max(0,tr-base)*TR_COST;if(c&&f.sp>=c){f.trLv=tr;f.sp-=c;}flSpend(g,f,li,true);}
const flBd=k=>`<span class="stybadge sm st-${k}">${FSTYLE[k]}</span>`;
function flStyRows(f){const L=styleLines(f);if(!L||f.camp!=="player")return "";
  return `<div class="flsty"><b>スタイル変更</b>${L.filter(x=>!x.cur).map(x=>{const s=flStySim(f,x.i),t=s.mode==="add"?`手持ち${s.n}ポイントで`:s.mode==="reset"?(s.cost?fmt(s.cost):"無料"):"まだ持っていない";
    return `<button class="flso${s.mode==="no"?" no":""}" data-act="flsty" data-id="${f.id}" data-v="${x.i}">${flBd(x.st)}<span>${esc(x.name)}</span><em>${t}</em><i aria-hidden="true">▸</i></button>`;}).join("")}</div>`;}
{const _h=styleHelpHTML;styleHelpHTML=function(id){const h=_h(id),f=G.F[id],r=f?flStyRows(f):"";return r?h.replace(/<div class="shl">[\s\S]*?<\/div>/,()=>r):h;};}
XMODAL.flsty=m=>{const f=G.F[m.id],x=(styleLines(f)||[])[m.li];if(!f||!x)return {body:"",foot:true};const s=flStySim(f,m.li),st=x.st,win=FSTYLE_BEATS[st]||[],lose=Object.keys(FSTYLE_BEATS).filter(k=>FSTYLE_BEATS[k].includes(st));
  const poor=s.mode==="reset"&&s.cost>G.cash,wn=s.mode==="no";
  const L=wn?[s.need?`先に${ATTR_LABEL[s.need.k]}を${fmtA(s.need.v)}まで上げよう（今 ${fmtA(f.a[s.need.k])})`:"スキルポイントが足りない。レベルアップを待とう"]
   :s.mode==="add"?[`手持ちのスキルポイントを使う：${s.n}pt`,"今のスキルはそのまま、リセット不要"]
   :[`今のスキルはリセット、返却 ${s.back}pt`,`ポイントを自動で振り直し：${esc(x.name)}`,s.c.sp>0?`残り ${s.c.sp}ポイントは自分で使える`:""].filter(Boolean);
  return {foot:false,body:`<h2>スタイル変更：${esc(f.name)}</h2><p class="flto">${styleBadge(f)}<i aria-hidden="true">▸</i><span class="stybadge st-${st}">${FSTYLE[st]}</span></p>
   <ul class="fll">${L.map(t=>`<li>${t}</li>`).join("")}</ul>
   <div class="shw"><span>有利</span><i>${win.map(flBd).join("")}</i><span>不利</span><i>${lose.map(flBd).join("")}</i></div>
   ${s.mode==="reset"?`<p class="flcost"><span>費用</span><b class="${poor?"redt":"goldt"}">${s.cost?fmt(s.cost):"初回は無料"}</b></p>`:""}
   <div class="mfoot"><button class="btn ghost" data-act="flstyback" data-id="${f.id}">解除</button>${wn?`<button class="btn primary" data-act="flstytrain" data-id="${f.id}">練習へ ▸</button>`:`<button class="btn primary" data-act="flstygo" data-id="${f.id}" data-v="${m.li}" ${poor?"disabled":""}>${poor?"お金が足りない":"変更する"}</button>`}</div>`};};

/* ---------- skill points: a yellow banner from the game itself (Man: "not Kru Daeng here, the system; press the banner or close it; then the points go up by themselves the way the player wants this fighter to be") ---------- */
const flCan=f=>!!f&&f.camp==="player"&&f.sp>0&&skillList(f.id).some(k=>hasTree(f.id)?!skillBlock(f,k.id).length:((k.lv||1)<=f.lvl&&((f.skills||{})[k.id]||0)<3));
const flPts=()=>flOk()?roster(G).filter(flCan):[];
function flBanHTML(){const L=flPts();if(!L.length||flS(G).skOff===gameWeek(G))return "";
  return `<div class="flban"><button class="flbanb" data-act="flteam"><b>${L.length>1?`${L.slice(0,3).map(f=>esc(f.name)).join(" ")+(L.length>3?" +"+(L.length-3):"")}：スキルptあり`:`${esc(L[0].name)}スキルptが${L[0].sp}pt`}</b><span>タップで全員まとめて強化 ▸</span></button><button class="xbtn" data-act="flbanx" aria-label="閉じる">✕</button></div>`;}
/* spend what is in hand along one line (then on moves that belong to no line); what she carries into the ring stays as the player set it */
function flUp(g,f,li){if(li<0||!hasTree(f.id))return autoSkills(g,f);return flSpend(g,f,li,true,true);}
XMODAL.flskill=m=>{const f=G.F[m.id];if(!f)return {body:"",foot:true};const L=f.camp==="player"?styleLines(f):null,cur=L?heroLine(f):-1,sel=m.li==null?(cur>=0&&f.skAim!=null?f.skAim:cur):m.li,c=JSON.parse(JSON.stringify(f));flUp({...G,F:{...G.F,[f.id]:c}},c,sel);
  const got=skillList(f.id).map(k=>[k.name,(f.skills||{})[k.id]||0,(c.skills||{})[k.id]||0]).filter(x=>x[2]>x[1]);
  return {foot:false,body:`<h2>スキル強化：${esc(f.name)}</h2><p class="flsp">残り<b class="goldt">${f.sp}</b>ポイント${L?" · どのスタイルに育てる？":""}</p>
   ${L?`<div class="flaim" role="group" aria-label="スタイル">${L.map(x=>{const s=x.i===cur?null:flStySim(f,x.i);return `<button class="flso${x.i===sel?" on":""}${s&&s.mode==="no"?" no":""}" data-act="flaim" data-id="${f.id}" data-v="${x.i}" aria-pressed="${x.i===sel}">${flBd(x.st)}<span>${esc(x.name)}</span><em>${!s?"いま":s.mode==="add"?"変更できる":s.mode==="reset"?(s.cost?fmt(s.cost):"無料"):"まだ持っていない"}</em></button>`;}).join("")}</div>`:""}
   ${got.length?`<ul class="flgot">${got.slice(0,4).map(([n,a,b])=>`<li><b>${esc(n)}</b><span>${a?`ランク${a} ▸ ${b}`:`新・ランク${b}`}</span></li>`).join("")}${got.length>4?`<li><b>ほか${got.length-4}つ</b></li>`:""}</ul>`:`<p class="meta">このスタイルにはまだ使えない。先に能力を鍛えよう</p>`}
   <div class="mfoot"><button class="btn ghost" data-act="fighter" data-id="${f.id}" data-v="skill">自分で選ぶ</button><button class="btn primary big" data-act="flupgo" data-id="${f.id}" data-v="${sel}" ${got.length?"":"disabled"}>このスタイルにする</button></div>`};};

/* ---------- 4 the week sheet ---------- */
/* nothing is dropped: letters, scenes and choices stay where they were, this only lines up the doors */
const flIdle=()=>!!(G&&!G.ended&&!UI.modal&&!UI.scene&&!UI.fight&&!UI.montage&&!UI.ending&&!UI.creator&&!UI._iris&&!document.getElementById("minibag")&&!document.getElementById("xmg"));
let FL_T=0;
function flWait(){clearTimeout(FL_T);if(!UI.flNext)return;let n=0;const go=()=>{if(!UI.flNext||!G)return;if(!flIdle()){n=0;FL_T=setTimeout(go,300);return;}if(++n<2){FL_T=setTimeout(go,220);return;}UI.flNext=0;UI.tab="home";UI.modal={type:"flweek"};render();};FL_T=setTimeout(go,200);}
function flWeekHTML(){flApply();const R=roster(G),row=(t,b,btn,ok)=>`<div class="flw${ok?" ok":""}"><small>${t}</small><b>${b}</b>${btn||(ok?"<i class=\"flok\" aria-label=\"完了\">✓</i>":"")}</div>`,bt=(a,t,x="")=>`<button class="btn sm" data-act="${a}" ${x}>${t}</button>`;
  const todo=R.filter(f=>flMine(f)&&!trLocked(f)),L=[];
  L.push(row("練習",todo.length?`${todo.length}人が未設定`:flTr()?"自動で設定済み":"設定済み",todo.length?bt("tlockall","前と同じ"):"",!todo.length));
  const mine=(G.bookings||[]).filter(b=>G.F[b.a]&&G.F[b.a].camp==="player").sort((a,b)=>a.week-b.week),now=mine.filter(b=>b.week===G.week),nx=mine[0],un=now.filter(b=>!b.planSet);
  const vs=b=>`${esc(G.F[b.a].name)} vs ${esc(G.F[b.b].name.split(" ")[0])}`;
  if(now.length)L.push(row("今夜の試合",now.map(vs).join("<br>"),un.length?bt("flplan","おまかせ"):"",!un.length));
  else if(nx)L.push(row("次の試合",`${vs(nx)}・あと ${nx.week-G.week}週`,"",true));
  else L.push(row("試合",G.offers&&G.offers.length?`${G.offers.length}件の申し込みあり`:"今週は試合なし",G.offers&&G.offers.length?bt("tab","選ぶ",'data-v="fights"'):"",!(G.offers&&G.offers.length)));
  const used=G.campUsed&&CAMP_ACTIONS[G.campUsed],k=(G.actHist||[])[0],a=k&&CAMP_ACTIONS[k],can=a&&!a.hidden&&!a.mg&&!(a.yt&&!ytIn(G,a.yt))&&!campActLocked(G,a)&&!(a.cost>0&&G.cash<a.cost);
  L.push(used?row("ジム活動",esc(used.name),"",true):`<div class="flw two"><small>ジム活動</small><b>まだ選んでいない</b><span>${can?bt("flact",`${esc(a.name)}をもう一度${a.cost>0?` ${fmt(a.cost)}`:""}`,`data-v="${k}"`):""}${bt("flacts",can?"ほかを選ぶ":"選ぶ")}</span></div>`);
  const m=mailBadge();if(m)L.push(row("新しい手紙",`${m}通`,bt("flmail","読む")));
  const n=fightsNow();return `<h2>第${Math.min(G.week,52)}週</h2><div class="flweek">${L.join("")}</div><div class="mfoot"><button class="btn ghost" data-act="closeModal">ジムへ</button><button class="btn primary big" data-act="endgo">${n?`試合へ！${n>1?` (${n} 試合)`:""} ▸`:"今週を終える ▸"}</button></div>`;}
XMODAL.flweek=()=>({body:flWeekHTML(),foot:false});

/* ---------- 4b "is everyone set?" before the week ends ---------- */
/* v1.91.561 (Man, 27 Dec: "when they press to go and fight, pop up once with everyone's training set automatically, they confirm, then the training results, then the fight"):
   anyone without a programme gets Kru's pick, shown before it counts; a tap on a name still opens her own sheet. What is on the page is exactly what is applied */
const tgOpen=f=>flMine(f)&&!trLocked(f);
const tgNeed=()=>flOk()&&SETTINGS.askEnd!==false&&roster(G).some(tgOpen);
function tgPlan(f){let A=null;try{A=trainAdvice(f);}catch(e){}return A&&PRESETS[A.p]?{p:A.p,i:A.p==="rest"?"normal":A.i||"normal"}:{p:f.plan.preset,i:f.plan.intensity};}
function tgHTML(){const P=UI.tgP=UI.tgP&&UI.tgP.w===gameWeek(G)?UI.tgP:{w:gameWeek(G),m:{}},n=fightsNow(),nm=(p,i)=>p==="rest"?PRESETS.rest.name:PRESETS[p].name+" · "+INTENSITY[i].name;
  const rows=roster(G).map(f=>{const off=isAway(G,f.id)||f.injury,op=!off&&tgOpen(f);let p,tag;
    if(op){const q=P.m[f.id]=P.m[f.id]||tgPlan(f);p=nm(q.p,q.i);tag="<em>おまかせ</em>";}else if(off){p=f.injury?`療養中 · あと ${f.injury}週`:"不在";tag="";}else{p=nm(f.plan.preset,f.plan.intensity);tag=f.drillBonus>0?`<em class="hand">手動 +${Math.round(f.drillBonus*100)}%</em>`:'<em class="ok">✓</em>';}
    const fgt=(G.bookings||[]).some(b=>b.a===f.id&&b.week===G.week);
    return `<${op?`button data-act="tgedit" data-id="${f.id}"`:"div"} class="tgr${off?" off":""}">${faceImg(f)}<span><b>${esc(f.name)}${fgt?"<u>今夜試合</u>":""}</b><small>${p}</small></span>${tag}${op?'<i aria-hidden="true">▸</i>':""}</${op?"button":"div"}>`;}).join("");
  const rest=weekTodo().filter(t=>TODO_GO[t]&&TODO_GO[t][0]!=="train");
  return `<h2>今週の練習</h2><p class="flsp">未設定の選手はクルーが決めました。名前をタップで手動練習</p><div class="tgl pxscroll">${rows}</div>
   <button class="flw4" data-act="tgkeep" aria-pressed="${!!UI.tgKeep}">${FL_BOX(UI.tgKeep)}<span>毎週おまかせ、次から聞かない</span></button>
   ${rest.map(t=>`<button class="oflow" data-act="ewgo" data-v="${TODO_GO[t][0]}"><span>${t}</span><b>${TODO_GO[t][1]} ▸</b></button>`).join("")}
   <div class="mfoot"><button class="btn ghost" data-act="closeModal">戻る</button><button class="btn primary big" data-act="tggo">${n?"確定して試合へ ▸":"確定して週を終える ▸"}</button></div>`;}
XMODAL.trgo=()=>({body:tgHTML(),foot:false});
Object.assign(ACT,{
 tgedit:d=>{UI.tgBack=1;AU.sfx("ui");ACT.tpick({id:d.id});},
 tgkeep:()=>{UI.tgKeep=!UI.tgKeep;AU.sfx("ui");render();},
 tggo:()=>{const M=(UI.tgP||{}).m||{};let n=0;for(const f of roster(G)){if(!tgOpen(f))continue;const q=M[f.id]||tgPlan(f);f.plan={...f.plan,preset:q.p,intensity:q.i};f.lockWeek=gameWeek(G);f.drillBonus=0;n++;}
   if(UI.tgKeep)flS(G).tr=true;try{window.MTM_STATS&&MTM_STATS.track("train_popup",{n,keep:!!UI.tgKeep});}catch(e){}UI.tgKeep=false;UI.tgP=null;UI.tgBack=0;UI.modal=null;UI.skipWarn=true;save();ACT.endweek();}});
/* her own sheet opened from the pop-up comes back to it, whichever way it is left */
{const bk=(n,when)=>{const o=ACT[n];if(!o)return;ACT[n]=function(){const M=UI.modal,go=UI.tgBack&&(!when||when(M)),r=o.apply(this,arguments);if(go&&!UI.modal&&G&&!UI.montage&&!UI.fight){UI.modal={type:"trgo"};render();}return r;};};
 bk("closeModal",M=>M&&(M.type==="tpick"||M.type==="drill"||M.type==="advice"));bk("dskip");bk("tlock");
 const _w=ACT.endweek;ACT.endweek=function(){if(G&&!G.casual&&!UI.skipWarn&&!(G.dm&&!G.dm.done&&G.dm.wk===G.week)&&tgNeed()){UI.tgP=null;UI.tgBack=0;UI.tgKeep=false;UI.modal={type:"trgo"};AU.sfx("ui");render();return;}return _w.apply(this,arguments);};
 const _g=ACT.endgo;ACT.endgo=function(){if(UI.modal&&UI.modal.type==="flweek"&&tgNeed()){UI.skipWarn=false;return ACT.endweek();}return _g.apply(this,arguments);};
 const _t=ACT.tab;ACT.tab=function(){UI.tgBack=0;return _t.apply(this,arguments);};}

/* ---------- 5 fights ---------- */
/* The bill for tonight drops, lands with a bang, holds a beat, then tears down the middle and the ring is behind it. A tap skips the hold */
function flSlam(b,cb){if(typeof document==="undefined"||JUICE_RM()||(typeof gtOn==="function"&&gtOn()&&b.id===GT_BOUT)){irisIn(cb);return;}if(UI._iris)return;UI._iris=1;
  const d=document.createElement("div"),P=posterHTML(b,true),q=UI.flq;d.className="flslam";d.innerHTML=`<div class="flp">${P}</div><div class="flh l" hidden>${P}</div><div class="flh r" hidden>${P}</div><i class="flf"></i>${q&&q.n>1?`<b class="fln">試合 ${q.i}/${q.n}</b>`:""}`;document.body.appendChild(d);try{mountCanvases();startLoops();}catch(e){} /* the two on the bill are live sprites */
  let done=0;const land=setTimeout(()=>{AU.sfx("whstamp");AU.sfx("kd");buzz&&buzz([40]);d.classList.add("hit");},170);
  const open=()=>{if(done)return;done=1;clearTimeout(land);clearTimeout(hold);d.classList.add("split");d.querySelector(".flp").remove();d.querySelectorAll(".flh").forEach(e=>e.hidden=false);UI._iris=0;try{cb&&cb();}finally{setTimeout(()=>d.remove(),420);}};
  const hold=setTimeout(open,1150);d.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();open();});}
/* with Kru writing the plans, a routine bout goes from the bill straight to the bell; anything that asks for a decision still stops at the pre-fight screen */
function flStraight(b){if(!flFp()||!b||!b.planSet||b.watch||b.region||b.ev||b.dm||b.brawl||BIGFIGHT(b)||POSTER(b)||waiBig(b))return false;const f=G.F[b.a];return !!f&&!f.injury&&f.fatigue<=55&&(G.bookings||[]).includes(b);}
/* the rest of a routine bout at once: orders from the corner as AUTO would give them, the same corner care AUTO gives */
const flEndOk=U=>!!(U&&U.F&&U.stage==="playing"&&!U.tape&&!U.brawl&&!U.b.watch&&autoOK(U)&&!autoBig(U.b));
function flFinish(){const U=UI.fight;if(!flEndOk(U))return;const F=U.F;clearTimeout(U.timer);U.cutin=null;U.rban=null;while(!roundDone(F))U.pending.push(...fightEx(F));U.shown.push(...U.pending.filter(x=>!x.bell&&!x.tired));U.pending=[];roundFinish(F);
  while(!F.over){applyCare(F,AUTO_CARE);F.A.instr=aiCorner(F,F.A,F.B);F.B.instr=aiCorner(F,F.B,F.A);F.A.autoSkill=true;(U.rdI=U.rdI||[]).push([F.A.instr||"none",F.B.instr||"none"]);const lg=fightRound(F);U.shown.push({rd:`第${F.round}ラウンド`},...lg);}
  U.finish=1;fightEnd();}

/* ---------- actions and hooks ---------- */
Object.assign(ACT,{
 flauto:d=>{const S=flS(G);AU.sfx("plan");if(d.v==="sp"){ACT.spartoggle({});return;}S[d.v]=!S[d.v];FL_KEY={};
   if(S[d.v])flApply(true);else if(d.v==="fp")for(const b of G.bookings||[]){if(b.fla&&b.fla===(b.plan||"")+"|"+((b.tac&&b.tac.target)||""))b.planSet=false;delete b.fla;}
   try{window.MTM_STATS&&MTM_STATS.track("flow_auto",{k:d.v,on:!!S[d.v]});}catch(e){}
   toast(S[d.v]?(d.v==="tr"?"毎週、全員の練習を自動で決めます":"全試合の作戦を自動で決めます"):"手動に戻しました");save();render();},
 tpickauto:d=>{UI.modal=null;ACT.tlock({id:d.id,auto:1});},
 drnext:d=>{UI.drill=null;UI.trSay=null;UI.modal=null;if(G.F[d.id]&&!handLocked(G.F[d.id]))ACT.tpick({id:d.id});else render();},
 flsty:d=>{UI.modal={type:"flsty",id:d.id,li:+d.v,back:UI.modal};AU.sfx("ui");render();},
 flstyback:()=>{UI.modal=UI.modal&&UI.modal.back||null;render();},
 flstytrain:d=>{UI.modal=null;UI.tview="cards";ACT.tab({v:"train"});if(!handLocked(G.F[d.id])){UI.modal={type:"tpick",id:d.id};render();}},
 flstygo:d=>{const f=G.F[d.id],li=+d.v;if(!f)return;const s=flStySim(f,li);if(s.mode==="no"||(s.mode==="reset"&&s.cost>G.cash))return;const m=UI.modal;f.skAim=li;
   if(s.mode==="add")flSpend(G,f,li,false);else{flReset(G,f,li);G.cash-=s.cost;}AU.sfx("skillup");save();UI.modal=m&&m.back||null;if(UI.modal&&UI.modal.type==="flskill"){if(UI.tuAim)delete UI.tuAim[f.id];UI.modal=flPts().length?{type:"flteam"}:null;}popToast(`${f.name} · ${FSTYLE[fightStyle(f)]}`,"ok");
   try{window.MTM_STATS&&MTM_STATS.track("style_change",{id:f.id,mode:s.mode,to:fightStyle(f)});}catch(e){}render();},
 flskill:d=>{UI.modal={type:"flskill",id:d.id};AU.sfx("ui");render();},
 flbanx:()=>{flS(G).skOff=gameWeek(G);save();render();},
 flaim:d=>{const f=G.F[d.id],li=+d.v,m=UI.modal;if(!f||!m)return;AU.sfx("ui");if(li!==heroLine(f)&&flStySim(f,li).mode!=="add"){UI.modal={type:"flsty",id:d.id,li,back:{type:"flskill",id:d.id}};render();return;}UI.modal={type:"flskill",id:d.id,li};render();},
 flnext:()=>{UI.flNext=1;ACT.closeModal();flWait();},
 flplan:()=>{for(const b of G.bookings||[]){const f=G.F[b.a];if(!f||f.camp!=="player"||b.planSet||b.week!==G.week)continue;let A=null;try{A=planAdvice(b);}catch(e){}if(A&&PLANS[A.pl]){b.plan=A.pl;b.tac={...(b.tac||{}),target:A.tg||"body"};b.planSet=true;}}AU.sfx("plan");save();render();},
 flact:d=>{UI.flNext=1;UI.modal=null;ACT.campact({v:d.v});flWait();},
 flacts:()=>{UI.flNext=1;ACT.campacts({});flWait();},
 flmail:()=>{UI.flNext=1;ACT.mail({});flWait();},
 flend:()=>flFinish()});
/* "next" pressed on the page it points to goes one step further: the next fighter's sheet, the first offer */
{const _g=ACT.ewgo;ACT.ewgo=function(d){const at=UI.tab,r=_g.apply(this,arguments);if(at!==UI.tab||UI.modal)return r;
   if(at==="train"){const f=roster(G).find(x=>!x.injury&&!isAway(G,x.id)&&!trLocked(x));if(f){UI.tview="cards";ACT.tpick({id:f.id});}}
   else if(at==="fights"&&typeof document!=="undefined"){UI.fsub="offers";render();const e=document.querySelector('main [data-act="accept"],main [data-act="consider"]');if(e){e.scrollIntoView({block:"center",behavior:"smooth"});e.classList.add("flping");setTimeout(()=>e.classList.remove("flping"),1200);}}
   return r;};}
{const _t=ACT.tab;ACT.tab=function(){if(UI.modal&&UI.modal.type==="flweek")UI.modal=null;UI.flNext=0;return _t.apply(this,arguments);};
 const _s=ACT.fspeed;ACT.fspeed=function(){const r=_s.apply(this,arguments);SETTINGS.fspd=UI.speed;saveSettings();return r;};
 const _e=endWeek;endWeek=function(){flApply();UI.flNext=0;try{for(const b of G.bookings||[])if(b.week===G.week&&G.F[b.a]&&G.F[b.b]){sheetFor(G.F[b.a]);sheetFor(G.F[b.b]);}}catch(e){} /* tonight's sprites load while the week plays */return _e.apply(this,arguments);};
 const _r=render;render=function(){if(typeof G!=="undefined"&&G&&(G.flow&&(G.flow.tr||G.flow.fp))&&!UI.fight&&!UI.scene&&!UI.montage)flApply();return _r.apply(this,arguments);};}
UI.speed=[1,2,3].includes(SETTINGS.fspd)?SETTINGS.fspd:1;

/* ---------- the speaker in the top bar (Man: "the music is on all the time, it gets tiring") ---------- */
/* one tap silences the whole game and it stays that way next time; music alone is still a switch in Settings */
const FL_SPK=on=>`<svg class="pxi flspk" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#f3efff" d="M1 4h2v4H1zM3 3h1v6H3zM4 2h1v8H4zM5 1h1v10H5z"/>${on?'<path fill="#f2c14e" d="M7 4h1v4H7zM9 3h1v1H9zM10 4h1v4h-1zM9 8h1v1H9z"/>':'<path fill="#ff6b7d" d="M7 4h1v1H7zM8 5h1v2H8zM9 5h1v2H9zM10 4h1v1h-1zM7 7h1v1H7zM10 7h1v1h-1z"/>'}</svg>`;
function flMuteHTML(){return `<button class="iconbtn flmute" data-act="flmute" aria-pressed="${!!SETTINGS.mute}" aria-label="${SETTINGS.mute?"ミュート解除":"ミュート"}">${FL_SPK(!SETTINGS.mute)}</button>`;}
ACT.flmute=()=>{SETTINGS.mute=!SETTINGS.mute;saveSettings();AU.setMuted(!!SETTINGS.mute);if(!SETTINGS.mute){AU.resume();AU.sfx("ui");}render();};
if(SETTINGS.mute)AU.muted=true;
