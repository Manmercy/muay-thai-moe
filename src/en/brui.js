/* ================= v1.91.569 (Man, 28 Dec 2026): "when the regional chapter ends branches open, right? look at that system and make it flow with where the game is now" =================
   Same rules, prices and results as branch.js — only how it looks and plays:
   · every building is a tile with its picture and plays the same building moment as our own camp · people are cards with a face, applicants walk in and say hello
   · standing orders are cards that say whether they suit the place · one line on top says what is worth doing next and takes you there · land is compared with pips, not a paragraph
   · the camp in the picture looks like its region, with the people we hired walking in it (Kru Daeng stays home) */
const BU_FU={class:(l=>fuName("classroom",l*2)),ring:(l=>fuName("ring",l)),yard:(l=>fuName("gym",l)),dorm:(l=>fuName("dorm",Math.max(1,l)))};
const BU_LOOK={north:{gate:"lanna",tree:"sakura",ring:"green",vehicle:"none"},isan:{gate:"painted",tree:"rachaphruek",ring:"orange",vehicle:"none"},central:{gate:"gold",tree:"plain",ring:"blue",vehicle:"none"},south:{gate:"bougain",tree:"lilawadee",ring:"plain",vehicle:"none"}};
{const d0=decorChoice;decorChoice=function(G,s){return G&&G.brLook&&G.brLook[s]||d0(G,s);};}
/* people from the regions' stories who are clearly men or older borrow a coach's sheet that fits; everyone else gets a drawn NPC of their own */
const BU_ALLY={north:{mgr:"chaloem",coach:"tewan"},isan:{coach:"amnat"},south:{mgr:"jan",coach:"bunruean"},central:{mgr:"james"}};
const buKey=(s,r,k)=>!s?"":s.nm?BU_ALLY[r]&&BU_ALLY[r][k]||`bra_${r}_${k}`:`br${s.f||0}_${s.k||0}_${s.p||0}`;
{const a0=brArtG;brArtG=function(B){const g=a0(B);g.brLook=BU_LOOK[B.r];g.noCoach=1;g.staff=["mgr","coach","teacher"].filter(k=>brStaff(B,k)).map(k=>buKey(brStaff(B,k),B.r,k));return g;};}
const buArt=(k,l)=>`<img src="${ASSET}camp/${BU_FU[k](l)}.webp" class="fu" alt="" draggable="false">`;
const BU_FX={class:l=>`Max students: ${l*10}`,ring:l=>`Fighters win more easily`,yard:l=>`Fighters improve faster`,dorm:l=>`Max fighters: ${l*2}`};
const buPips=(n,m)=>`<span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;
/* what is worth doing at this branch now: one line and where it leads */
function buNext(B){const L=brLoc(B),need=k=>(B.fac[k]||0)<L.cap[k];
  if(!brStaff(B,"teacher"))return ["No teacher yet, so few people come","staff","teacher"];
  if(!brStaff(B,"mgr"))return ["With a manager you can set 2 focuses","staff","mgr"];
  if(!(B.ord||[]).some(Boolean))return ["This branch has no focus yet","ord",""];
  if(!brStaff(B,"coach"))return ["Hire a coach and fighters will apply","staff","coach"];
  if(!(B.fac.dorm||0)&&need("dorm"))return ["Fighters have nowhere to sleep. Build a dorm","fac",""];
  if(B.dem>brCap(B)&&need("class"))return ["More people want lessons. Expand the class yard","fac",""];
  if((B.fighters||[]).length>=brDorm(B)&&need("dorm"))return ["The dorm is full. Expand it for more fighters","fac",""];
  const H=B.hist||[];if(H.length>=2&&H.slice(-2).every(h=>h.inc-h.out<0))return ["Two months of losses. Try another focus","ord",""];
  return null;}
/* --- buildings --- */
function buFac(B){const r=B.r,L=brLoc(B);return `<div class="cu-grid">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k],full=l>=m,c=full?0:F.c[l];
  return `<div class="cut${l?"":" new"}${full?" full":""}"><div class="cu-p">${buArt(k,l)}${buPips(l,m)}${l?"":`<em>Not built</em>`}</div><b>${F.n}</b><small>${BU_FX[k](full?l:l+1)}</small>${full?`<span class="cu-l ok">Maxed</span>`:`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<c?"disabled":""}>${l?"Up":"Build"} ${fmt(c)}</button>`}</div>`;}).join("")}</div>`;}
UPG_MODAL.buup=m=>{const B=brOf(G,m.r);if(!B)return "";const F=BR_FAC[m.k],mx=brLoc(B).cap[m.k],full=m.b>=mx,c=full?0:F.c[m.b];
  return `<div class="cuo cuu"><div class="cu-st"><div class="cu-old${m.a?"":" new"}">${buArt(m.k,m.a)}</div><div class="cu-nw">${buArt(m.k,m.b)}</div><i class="cu-ham">${PIC("p_hammer")||""}</i>${Array.from({length:9},(_,i)=>`<i class="cu-du" style="--i:${i}"></i>`).join("")}${Array.from({length:10},(_,i)=>`<i class="cu-sp" style="--i:${i}"></i>`).join("")}</div>
   <div class="cu-rs"><h2>${F.n}${m.a?` rank ${m.b}`:" is built!"}</h2>${buPips(m.b,mx)}<div class="cu-ba"><span class="nx"><small>Branch: ${RG[m.r].name}</small>${BU_FX[m.k](m.b)}</span></div></div></div>
   <div class="mfoot"><button class="btn${full||G.cash<c?" primary":""}" data-act="bropen" data-v="${m.r}">Back to the branch</button>${full?"":`<button class="btn primary" data-act="brfac" data-v="${m.r}" data-k="${m.k}" ${G.cash<c?"disabled":""}>Upgrade ${fmt(c)}</button>`}</div>`;};
/* --- people --- */
const BU_JOB={mgr:"Manager",coach:"Coach",teacher:"Teacher"},BU_JOBD={mgr:"Runs the money, adds a focus slot",coach:"Trains the branch fighters",teacher:"Brings in more students"};
const buTr=(k,s)=>BR_TRAIT[k].find(t=>t.k===s.tr)||BR_TRAIT[k][0];
function buStaff(B){const r=B.r,hr=UI.brHire;if(hr&&BR_ROLE[hr]){const s=brStaff(B,hr);
    return `<div data-brs="hire"><div class="bu-bk"><button class="btn sm" data-act="bupick" data-v="">◂ Back</button><b>Applying as ${BU_JOB[hr]}</b></div><p class="cu-n">New applicants every 4 weeks</p>
     <div class="cu-grid">${brCand(G,B,hr).map((c,i)=>{const T=buTr(hr,c);return `<div class="cu-c${c.ally?" on":""}"><div class="cu-cp">${cuCv(buKey(c,r,hr))}<em>${T.n}</em></div><b>${esc(brName(c,r))}</b>${buPips(c.sk,5)}<small>${c.ally?"Someone you helped · ":""}${T.d}</small><span class="cu-w">${fmt(c.wage)}/week</span><button class="btn sm gold" data-act="brhire" data-v="${r}" data-k="${hr}" data-i="${i}" ${G.cash<BR_HIRE?"disabled":""}>Hire ${fmt(BR_HIRE)}</button></div>`;}).join("")||`<p class="meta">No new applicants yet. Check back in a few weeks</p>`}</div>
     ${s?`<button class="btn sm bu-out" data-act="brfire" data-v="${r}" data-k="${hr}">Let ${esc(brName(s,r))} go</button>`:""}</div>`;}
  return `<div class="cu-grid" data-brs="staff">${Object.keys(BR_ROLE).map(k=>{const s=brStaff(B,k),T=s&&buTr(k,s);
    return s?`<div class="cu-c"><div class="cu-cp gym">${cuCv(buKey(s,r,k))}<em>${BU_JOB[k]}</em></div><b>${esc(brName(s,r))}</b>${buPips(s.sk,5)}<small>${T.n} · ${T.d}</small><span class="cu-w">${fmt(s.wage)}/week</span><button class="btn sm" data-act="bupick" data-v="${k}">Replace</button></div>`
     :`<div class="cu-c"><div class="cu-cp gym"><i class="bu-em">+</i><em>${BU_JOB[k]}</em></div><b>Open spot</b><small>${BU_JOBD[k]}</small><button class="btn sm gold" data-act="bupick" data-v="${k}">See applicants</button></div>`;}).join("")}</div>`;}
const BU_HI={stingy:"If a light's not in use, switch it off",social:"I'll bring the whole market in for lessons",sloppy:"I'm here… wait, where are the keys?",steady:"Easy does it. The camp isn't going anywhere",hot:"Warmed up yet? Then let's go!",kind:"Tell me where it hurts. Don't push through it",scout:"That kid on the corner has good legs. I'll go have a word",old:"Old moves aren't old. People just forgot them",eng:"Hello! Ready to teach in two languages",fun:"No frowning in this class. Frown and it's ten push-ups",kids:"Kids, line up! …One line is enough",strict:"Five minutes late? Five laps"};
UPG_MODAL.buhire=m=>{const B=brOf(G,m.r),s=B&&brStaff(B,m.k);if(!s)return "";const T=buTr(m.k,s);
  return `<div class="cuo cuh" style="--gym:url(${ASSET}${gymBg()})"><div class="cu-st"><div class="cu-in">${cuCv(buKey(s,m.r,m.k),168)}</div></div><div class="cu-rs"><p class="cu-say">${BU_HI[s.tr]||"Glad to be here"}</p><h2>${esc(brName(s,m.r))} joined the camp!</h2><div class="cu-ba"><span class="nx"><small>${BU_JOB[m.k]} · Branch: ${RG[m.r].name}</small>${T.d}</span></div></div></div><div class="mfoot"><button class="btn primary" data-act="bropen" data-v="${m.r}">Back to the branch</button></div>`;};
/* --- standing orders --- */
const BU_ORD={online:["p_phone","More fame and students · ฿2,500/week",L=>L.onl],flyer:["s_book","Students grow slowly · ฿500/week",L=>L.fly],drill:["v_glove","Fighters improve fast, slightly fewer students",null],foreign:["p_cam","Much higher fees. Needs an English-speaking teacher",L=>L.tour],kids:["heart","Many students, low fees, a talent now and then",null],fight:["p_medal","Purses and fame, but more injuries",null],save:["coin","Costs −20%, but morale drops",null]};
const buFit=(k,L)=>{const f=BU_ORD[k][2],v=f?f(L):1;return v>=1.2?`<em class="ok">Good fit here</em>`:v<=.7?`<em class="no">Poor fit here</em>`:"";};
function buOrd(B){const r=B.r,L=brLoc(B),n=brSlots(B),sl=UI.brSlot;
  if(sl!=null&&sl<n){const o=(B.ord||[])[sl];
    return `<div data-brs="ord"><div class="bu-bk"><button class="btn sm" data-act="buslot" data-v="">◂ Back</button><b>What should it focus on?</b></div><div class="bu-os brords">${Object.keys(BR_ORD).map(k=>{const used=(B.ord||[]).some((x,j)=>x&&x.k===k&&j!==sl),lock=k==="foreign"&&!brTrait(B,"teacher","eng"),on=!!(o&&o.k===k);
      return `<button class="bu-o${on?" on":""}" data-act="brord" data-v="${r}" data-k="${k}" data-i="${sl}" ${used||lock?"disabled":""}><i>${PIC(BU_ORD[k][0])||""}</i><span><b>${BR_ORD[k].n}</b><small>${BU_ORD[k][1]}</small>${lock?`<em class="no">No English-speaking teacher</em>`:used?`<em>In use in another slot</em>`:buFit(k,L)}</span></button>`;}).join("")}</div></div>`;}
  return `<div data-brs="ord"><p class="cu-n">Set it once. Full effect in 6 weeks</p><div class="bu-os brords">${Array.from({length:3},(_,i)=>{const o=(B.ord||[])[i];if(i>=n)return `<div class="bu-o lock"><i>${PIC("p_flag")||""}</i><span><b>Focus ${i+1}</b><small>${i===1?"Hire a manager first":"Needs a 4-star manager"}</small></span></div>`;
    return `<button class="bu-o${o?" on":" new"}" data-act="buslot" data-v="${i}"><i>${o?PIC(BU_ORD[o.k][0])||"":"+"}</i><span><b>${o?BR_ORD[o.k].n:"Choose a focus"}</b><small>${o?BU_ORD[o.k][1]:"Tap to see what suits this place"}</small>${o?`<u class="bu-br"><s style="width:${Math.round(brEff(B,o.k)*100)}%"></s></u>`:""}</span></button>`;}).join("")}</div></div>`;}
/* --- money --- */
function buMoney(B){const x=B.last||{},n=brNet(B),H=(B.hist||[]).slice(-6),mx=Math.max(1,...H.map(h=>Math.abs(h.inc-h.out))),lg=B.log||[],row=l=>`<p class="brlog ${l.tone}"><small>Year ${Math.ceil(l.w/52)} week ${((l.w-1)%52)+1}</small> ${esc(l.t)}</p>`;
  return `<section class="px card" data-brs="money"><div class="kv-row"><span>Class fees · ${B.stu||0} students</span><b class="num pos">+${fmt((x.inc||0)-(x.purse||0))}</b></div><div class="kv-row"><span>Fight purses</span><b class="num pos">+${fmt(x.purse||0)}</b></div><div class="kv-row"><span>Wages</span><b class="num neg">−${fmt(x.wages||0)}</b></div><div class="kv-row"><span>Branch upkeep</span><b class="num neg">−${fmt((x.up||0)+(x.ords||0))}</b></div>
    <div class="kv-row bu-sum"><span>${n<0?"Last week's loss":"Last week's profit"}</span><b class="num ${n<0?"neg":"pos"}">${fmt(Math.abs(n))}</b></div>
    ${H.length>1?`<div class="bu-ch" aria-label="Monthly profit">${H.map(h=>{const v=h.inc-h.out;return `<i class="${v<0?"neg":""}" style="--h:${Math.max(6,Math.round(Math.abs(v)/mx*100))}%"><small>${v<0?"−":""}${Math.round(Math.abs(v)/1000)}k</small></i>`;}).join("")}</div>`:""}
    ${(B.titles||[]).length?`<p class="meta">Provincial titles: ${B.titles.map(t=>`${esc(t.f)} (${esc(ROAD_DEST[t.prov]?ROAD_DEST[t.prov].name:"")} year ${t.season})`).join(" · ")}</p>`:""}</section>
   <section class="px card" data-brs="log"><h3>Life at the branch</h3>${lg.slice(0,3).map(row).join("")||`<p class="meta">Nothing has happened yet</p>`}${lg.length>3?`<details><summary>Older stories (${lg.length-3})</summary>${lg.slice(3).map(row).join("")}</details>`:""}</section>`;}
/* --- the branch window --- */
{const m0=brModalHTML;brModalHTML=function(r){const B=brOf(G,r);if(!B)return "";const L=brLoc(B),now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,n=brNet(B),nx=buNext(B),F=(B.fighters||[]).length,sn=Object.keys(B.staff||{}).length;
  const T=[["fac","Buildings",`${Object.keys(BR_FAC).reduce((a,k)=>a+(B.fac[k]||0),0)}/${Object.keys(BR_FAC).reduce((a,k)=>a+L.cap[k],0)}`],["staff","Staff",`${sn}/3`],["ord","Focus",`${(B.ord||[]).filter(Boolean).length}/${brSlots(B)}`],["fighters","Fighters",`${F}/${brDorm(B)}`],["money","Money",n<0?"loss":"profit"]],t=T.some(x=>x[0]===UI.brTab)?UI.brTab:"fac";
  let body=t==="staff"?buStaff(B):t==="ord"?buOrd(B):t==="money"?buMoney(B):t==="fac"?buFac(B):"";
  if(t==="fighters"){const o=UI.brTab;UI.brTab="fighters";const h=m0(r);UI.brTab=o;const i=h.indexOf('data-brs="fighters"');body=i<0?"":h.slice(h.lastIndexOf("<section",i),h.indexOf("</section>",i)+10);}
  return `<div class="brmodal bu" style="--gym:url(${ASSET}${gymBg()})"><div class="brart"><canvas class="brcv" width="640" height="360" data-brcamp="${r}" style="background-image:url(${ASSET}${BR_IMG[r]})" aria-label="Branch camp in ${RG[r].name}"></canvas>
    <div class="brart-t"><b>Branch: ${RG[r].name}</b><small>${L.n}</small></div></div>
   <div class="brstats"><div><small>Fame</small><b>${Math.round(B.rep)}</b></div><div><small>Students</small><b>${B.stu||0}/${brCap(B)}</b></div><div><small>Morale</small><b>${Math.round(B.mood)}</b></div><div><small>Per week</small><b class="${n<0?"neg":"pos"}">${fmt(n)}</b></div></div>
   ${nx&&!(nx[1]===t&&(t!=="staff"||UI.brHire===nx[2]))?`<button class="bu-nx" data-act="bunext" data-v="${nx[1]}" data-k="${nx[2]}"><span>${nx[0]}</span><b>Go ▸</b></button>`:""}
   <div class="cu-tabs">${T.map(([k,l,c])=>`<button role="tab" aria-selected="${t===k}" data-act="brtab" data-v="${k}">${l}<small>${c}</small></button>`).join("")}</div>
   ${body}<button class="btn sm gold brvisitbtn" data-act="buvisit" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`Visit with a fighter ${fmt(BR_VISIT_COST)}`:`Visit again in ${BR_VISIT_GAP-(now-B.lastVisit)} weeks`}</button></div>`;};}
UPG_MODAL.buvisit=m=>{const B=brOf(G,m.r);if(!B)return "";return `<h2>Who comes along? Branch: ${RG[m.r].name}</h2><p class="cu-n">${B.wantLive?"The branch is waiting for a live stream. This visit brings extra fame":"Branch fame and morale go up, and you two grow closer"}</p><div class="bu-gs">${roster(G).filter(f=>!f.injury&&G.F[f.id]).slice(0,10).map(f=>`<button data-act="brvisit" data-v="${m.r}" data-k="${f.id}">${faceImg(f)}<b>${esc(f.name)}</b></button>`).join("")}</div><div class="mfoot"><button class="btn" data-act="bropen" data-v="${m.r}">Back</button></div>`;};
/* --- the list and the land --- */
const buM=(t,n)=>`<span class="bu-m"><small>${t}</small>${buPips(n,3)}</span>`;
brPickHTML=function(r){return `<div class="brpick"><div class="bu-bk"><button class="btn sm" data-act="brpickno">◂ Later</button><b>Branch: ${RG[r].name}: pick a spot</b></div><p class="cu-n">You can't move it later</p>${BR_LOC[r].map((l,i)=>{const c=brLandC(r,i),sp=c<l.c;return `<div class="brloc bu-l${sp?" sp":""}"><b>${l.n}</b><p>“${l.tip}” <small>${RG[r].champ}</small></p><div class="bu-ms">${buM("Students",l.dem>=1.3?3:l.dem>=.9?2:1)}${buM("Upkeep",l.up>=1.3?3:l.up>=.9?2:1)}${buM("Fighter rooms",l.cap.dorm-1)}${l.tour>=1.2?`<em>Many tourists</em>`:""}</div>
   ${sp?`<small class="goldt">Special price, from the people you helped</small>`:""}<button class="btn sm gold" data-act="brbuy" data-v="${r}" data-k="${i}" ${G.cash<c?"disabled":""}>Buy ${fmt(c)}${sp?` <s>${fmt(l.c)}</s>`:""}</button></div>`;}).join("")}</div>`;};
brListHTML=function(){const L=brList(G),open=RG_ORDER.filter(r=>brCanOpen(G,r)),pick=UI.brPick&&brCanOpen(G,UI.brPick)?UI.brPick:null;if(pick)return `<section class="px card cpane on brpage">${brPickHTML(pick)}</section>`;
  const tot=L.reduce((a,r)=>a+brNet(brOf(G,r)),0),shut=RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r));
  return `<section class="cpane on brpage bu-list"><div class="cu-lv"><b>Branches ${L.length}/4</b><i><u style="width:${L.length*25}%"></u></i><span>${L.length?`${fmt(tot)}/wk`:""}</span></div>
   <div class="brcards">${L.map(r=>{const B=brOf(G,r),n=brNet(B),nx=buNext(B);return `<button class="brcard" data-act="bropen" data-v="${r}" style="background-image:linear-gradient(180deg,rgba(20,16,32,.05),rgba(20,16,32,.92)),url(${ASSET}${BR_IMG[r]})">${nx?`<em>${nx[0]}</em>`:""}<b>Branch: ${RG[r].name}</b><span class="meta">Students ${B.stu||0} · Fighters ${(B.fighters||[]).length} · <b class="${n<0?"neg":"pos"}">${fmt(n)}/week</b></span></button>`;}).join("")}
    ${open.map(r=>`<button class="brcard new" data-act="brtour" data-v="${r}" style="background-image:linear-gradient(180deg,rgba(20,16,32,.55),rgba(20,16,32,.86)),url(${ASSET}${BR_IMG[r]})"><b>+ Open a branch: ${RG[r].name}</b><span class="meta">${RG[r].champ} shows you the land. Free to look</span></button>`).join("")}
    ${shut.length?`<div class="bu-sh">${brFinal(G)?`${shut.map(r=>RG[r].name).join(" · ")} · finish that region's story first`:"Branches open after you win the Naka League"}</div>`:""}</div></section>`;};
{const go=r=>{UI.brSel=r;UI.modal={type:"branch",r};};
Object.assign(ACT,{
  bunext:d=>{UI.brTab=d.v;UI.brHire=d.v==="staff"&&d.k?d.k:null;UI.brSlot=null;AU.sfx("ui");render();},
  bupick:d=>{UI.brHire=d.v||null;AU.sfx("ui");render();},
  buslot:d=>{UI.brSlot=d.v===""||d.v==null?null:+d.v;AU.sfx("ui");render();},
  buvisit:d=>{UI.modal={type:"buvisit",r:d.v};AU.sfx("ui");render();},
  brtab:d=>{UI.brTab=d.v;UI.brHire=null;UI.brSlot=null;AU.sfx("ui");render();},
  bropen:d=>{UI.brHire=null;UI.brSlot=null;UI.brTab=UI.brTab||"fac";go(d.v);AU.sfx("ui");render();},
  brfac:d=>{const B=brOf(G,d.v),a=B?B.fac[d.k]||0:0;if(!brFacBuy(G,d.v,d.k)){toast("Not enough money");return;}save();UI.modal={type:"buup",r:d.v,k:d.k,a,b:a+1,n:Date.now()};render();AU.sfx("cuham");setTimeout(()=>{if(UI.modal&&UI.modal.type==="buup")AU.sfx("cupop");},JUICE_RM()?0:640);buzz(14);},
  brhire:d=>{if(!brHire(G,d.v,d.k,+d.i)){toast("Not enough money");return;}UI.brHire=null;save();UI.modal={type:"buhire",r:d.v,k:d.k,n:Date.now()};render();AU.sfx("hire");setTimeout(()=>{if(UI.modal&&UI.modal.type==="buhire")AU.sfx("cupop");},JUICE_RM()?0:560);},
  brfire:d=>{if(brFire(G,d.v,d.k)){UI.brHire=null;save();}render();},
  brord:d=>{if(brOrdSet(G,d.v,+d.i,d.k||null)){save();AU.sfx("tick");UI.brSlot=null;}render();},
  brbuy:d=>{if(!brBuy(G,d.v,+d.k)){toast("Not enough money");return;}UI.brPick=null;UI.brTab="staff";AU.sfx("build");save();go(d.v);toast(`Branch: ${RG[d.v].name} is open. Now hire people`);render();},
  brvisit:d=>{const B=brOf(G,d.v),a=B?[B.rep,B.mood]:[0,0];UI.modal=null;if(!brVisit(G,d.v,d.k,()=>{go(d.v);render();toast(`Branch fame +${Math.round(B.rep-a[0])} · morale +${Math.round(B.mood-a[1])}`);}))toast("You can't visit yet");render();}});}
if(typeof POP_DYN!=="undefined")POP_DYN.br_open=G=>{const L=RG_ORDER.filter(r=>brCanOpen(G,r));if(!L.length)return null;return {ic:"🏘",t:"New! Branch camps",d:`The regional champions' families have land ready for you (${L.map(r=>RG[r].name).join(" · ")}). Hire people and the branch runs itself every week`,res:"Go see the land in Camp ▸ Business ▸ Branches"};};
