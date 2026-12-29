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
const BU_FX={class:l=>`学员上限 ${l*10}`,ring:l=>`选手更容易赢`,yard:l=>`选手进步更快`,dorm:l=>`选手上限 ${l*2}`};
const buPips=(n,m)=>`<span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;
/* what is worth doing at this branch now: one line and where it leads */
function buNext(B){const L=brLoc(B),need=k=>(B.fac[k]||0)<L.cap[k];
  if(!brStaff(B,"teacher"))return ["还没有老师，来学的人很少","staff","teacher"];
  if(!brStaff(B,"mgr"))return ["有了经理就能定两项方针","staff","mgr"];
  if(!(B.ord||[]).some(Boolean))return ["还没给分馆定方针","ord",""];
  if(!brStaff(B,"coach"))return ["请了教练，就会有选手来应征","staff","coach"];
  if(!(B.fac.dorm||0)&&need("dorm"))return ["选手没地方住，先建宿舍","fac",""];
  if(B.dem>brCap(B)&&need("class"))return ["想学的人太多，扩建教学场吧","fac",""];
  if((B.fighters||[]).length>=brDorm(B)&&need("dorm"))return ["宿舍满了，扩建可招更多选手","fac",""];
  const H=B.hist||[];if(H.length>=2&&H.slice(-2).every(h=>h.inc-h.out<0))return ["连亏两个月，换个方针试试","ord",""];
  return null;}
/* --- buildings --- */
function buFac(B){const r=B.r,L=brLoc(B);return `<div class="cu-grid">${Object.entries(BR_FAC).map(([k,F])=>{const l=B.fac[k]||0,m=L.cap[k],full=l>=m,c=full?0:F.c[l];
  return `<div class="cut${l?"":" new"}${full?" full":""}"><div class="cu-p">${buArt(k,l)}${buPips(l,m)}${l?"":`<em>未建造</em>`}</div><b>${F.n}</b><small>${BU_FX[k](full?l:l+1)}</small>${full?`<span class="cu-l ok">已满级</span>`:`<button class="btn sm gold" data-act="brfac" data-v="${r}" data-k="${k}" ${G.cash<c?"disabled":""}>${l?"强化":"建造"} ${fmt(c)}</button>`}</div>`;}).join("")}</div>`;}
UPG_MODAL.buup=m=>{const B=brOf(G,m.r);if(!B)return "";const F=BR_FAC[m.k],mx=brLoc(B).cap[m.k],full=m.b>=mx,c=full?0:F.c[m.b];
  return `<div class="cuo cuu"><div class="cu-st"><div class="cu-old${m.a?"":" new"}">${buArt(m.k,m.a)}</div><div class="cu-nw">${buArt(m.k,m.b)}</div><i class="cu-ham">${PIC("p_hammer")||""}</i>${Array.from({length:9},(_,i)=>`<i class="cu-du" style="--i:${i}"></i>`).join("")}${Array.from({length:10},(_,i)=>`<i class="cu-sp" style="--i:${i}"></i>`).join("")}</div>
   <div class="cu-rs"><h2>${F.n}${m.a?` 级 ${m.b}`:" 建好了！"}</h2>${buPips(m.b,mx)}<div class="cu-ba"><span class="nx"><small>分馆：${RG[m.r].name}</small>${BU_FX[m.k](m.b)}</span></div></div></div>
   <div class="mfoot"><button class="btn${full||G.cash<c?" primary":""}" data-act="bropen" data-v="${m.r}">回到分馆</button>${full?"":`<button class="btn primary" data-act="brfac" data-v="${m.r}" data-k="${m.k}" ${G.cash<c?"disabled":""}>继续升级 ${fmt(c)}</button>`}</div>`;};
/* --- people --- */
const BU_JOB={mgr:"经理",coach:"教练",teacher:"老师"},BU_JOBD={mgr:"管钱，可多设一项方针",coach:"培养分馆选手",teacher:"学员更多"};
const buTr=(k,s)=>BR_TRAIT[k].find(t=>t.k===s.tr)||BR_TRAIT[k][0];
function buStaff(B){const r=B.r,hr=UI.brHire;if(hr&&BR_ROLE[hr]){const s=brStaff(B,hr);
    return `<div data-brs="hire"><div class="bu-bk"><button class="btn sm" data-act="bupick" data-v="">◂ 返回</button><b>应聘：${BU_JOB[hr]}</b></div><p class="cu-n">应聘者每4周更换</p>
     <div class="cu-grid">${brCand(G,B,hr).map((c,i)=>{const T=buTr(hr,c);return `<div class="cu-c${c.ally?" on":""}"><div class="cu-cp">${cuCv(buKey(c,r,hr))}<em>${T.n}</em></div><b>${esc(brName(c,r))}</b>${buPips(c.sk,5)}<small>${c.ally?"曾受你帮助 · ":""}${T.d}</small><span class="cu-w">${fmt(c.wage)}/周</span><button class="btn sm gold" data-act="brhire" data-v="${r}" data-k="${hr}" data-i="${i}" ${G.cash<BR_HIRE?"disabled":""}>雇用 ${fmt(BR_HIRE)}</button></div>`;}).join("")||`<p class="meta">还没有新的人来应征，再等两三周吧</p>`}</div>
     ${s?`<button class="btn sm bu-out" data-act="brfire" data-v="${r}" data-k="${hr}">让${esc(brName(s,r))}离开</button>`:""}</div>`;}
  return `<div class="cu-grid" data-brs="staff">${Object.keys(BR_ROLE).map(k=>{const s=brStaff(B,k),T=s&&buTr(k,s);
    return s?`<div class="cu-c"><div class="cu-cp gym">${cuCv(buKey(s,r,k))}<em>${BU_JOB[k]}</em></div><b>${esc(brName(s,r))}</b>${buPips(s.sk,5)}<small>${T.n} · ${T.d}</small><span class="cu-w">${fmt(s.wage)}/周</span><button class="btn sm" data-act="bupick" data-v="${k}">换人</button></div>`
     :`<div class="cu-c"><div class="cu-cp gym"><i class="bu-em">+</i><em>${BU_JOB[k]}</em></div><b>空缺</b><small>${BU_JOBD[k]}</small><button class="btn sm gold" data-act="bupick" data-v="${k}">看应聘者</button></div>`;}).join("")}</div>`;}
const BU_HI={stingy:"不用的灯都关掉啊",social:"我把整个市场的人都拉来上课",sloppy:"我来了……咦，钥匙在哪儿来着",steady:"慢慢来，拳馆又不会跑",hot:"热身了吗？那就开始！",kind:"哪里疼就告诉我，别硬撑",scout:"巷口那孩子腿不错，我去聊聊",old:"老招不老，只是被人忘了",eng:"Hello! 两种语言都能教",fun:"这堂课不许板着脸，板脸做十个俯卧撑",kids:"孩子们排队！……排一队就够了",strict:"迟到五分钟，跑五圈"};
UPG_MODAL.buhire=m=>{const B=brOf(G,m.r),s=B&&brStaff(B,m.k);if(!s)return "";const T=buTr(m.k,s);
  return `<div class="cuo cuh" style="--gym:url(${ASSET}${gymBg()})"><div class="cu-st"><div class="cu-in">${cuCv(buKey(s,m.r,m.k),168)}</div></div><div class="cu-rs"><p class="cu-say">${BU_HI[s.tr]||"请多关照"}</p><h2>${esc(brName(s,m.r))}来上班了！</h2><div class="cu-ba"><span class="nx"><small>${BU_JOB[m.k]} · 分馆：${RG[m.r].name}</small>${T.d}</span></div></div></div><div class="mfoot"><button class="btn primary" data-act="bropen" data-v="${m.r}">回到分馆</button></div>`;};
/* --- standing orders --- */
const BU_ORD={online:["p_phone","名望和学员增加 · ฿2,500/周",L=>L.onl],flyer:["s_book","学员慢慢增加 · ฿500/周",L=>L.fly],drill:["v_glove","选手进步快，学员略减",null],foreign:["p_cam","学费大涨，需要会英语的老师",L=>L.tour],kids:["heart","学员多、学费低，偶尔冒出好苗子",null],fight:["p_medal","有奖金和名望，但容易受伤",null],save:["coin","开支−20%，但士气下降",null]};
const buFit=(k,L)=>{const f=BU_ORD[k][2],v=f?f(L):1;return v>=1.2?`<em class="ok">适合这里</em>`:v<=.7?`<em class="no">不太适合这里</em>`:"";};
function buOrd(B){const r=B.r,L=brLoc(B),n=brSlots(B),sl=UI.brSlot;
  if(sl!=null&&sl<n){const o=(B.ord||[])[sl];
    return `<div data-brs="ord"><div class="bu-bk"><button class="btn sm" data-act="buslot" data-v="">◂ 返回</button><b>让分馆专注什么？</b></div><div class="bu-os brords">${Object.keys(BR_ORD).map(k=>{const used=(B.ord||[]).some((x,j)=>x&&x.k===k&&j!==sl),lock=k==="foreign"&&!brTrait(B,"teacher","eng"),on=!!(o&&o.k===k);
      return `<button class="bu-o${on?" on":""}" data-act="brord" data-v="${r}" data-k="${k}" data-i="${sl}" ${used||lock?"disabled":""}><i>${PIC(BU_ORD[k][0])||""}</i><span><b>${BR_ORD[k].n}</b><small>${BU_ORD[k][1]}</small>${lock?`<em class="no">还没有会英语的老师</em>`:used?`<em>已用于另一栏</em>`:buFit(k,L)}</span></button>`;}).join("")}</div></div>`;}
  return `<div data-brs="ord"><p class="cu-n">设定一次即可，6周后效果最大</p><div class="bu-os brords">${Array.from({length:3},(_,i)=>{const o=(B.ord||[])[i];if(i>=n)return `<div class="bu-o lock"><i>${PIC("p_flag")||""}</i><span><b>方针 ${i+1}</b><small>${i===1?"先请经理":"需要4星经理"}</small></span></div>`;
    return `<button class="bu-o${o?" on":" new"}" data-act="buslot" data-v="${i}"><i>${o?PIC(BU_ORD[o.k][0])||"":"+"}</i><span><b>${o?BR_ORD[o.k].n:"选择方针"}</b><small>${o?BU_ORD[o.k][1]:"点击看看这里适合什么"}</small>${o?`<u class="bu-br"><s style="width:${Math.round(brEff(B,o.k)*100)}%"></s></u>`:""}</span></button>`;}).join("")}</div></div>`;}
/* --- money --- */
function buMoney(B){const x=B.last||{},n=brNet(B),H=(B.hist||[]).slice(-6),mx=Math.max(1,...H.map(h=>Math.abs(h.inc-h.out))),lg=B.log||[],row=l=>`<p class="brlog ${l.tone}"><small>第 ${Math.ceil(l.w/52)} 第${((l.w-1)%52)+1}周</small> ${esc(l.t)}</p>`;
  return `<section class="px card" data-brs="money"><div class="kv-row"><span>学费 ${B.stu||0}人</span><b class="num pos">+${fmt((x.inc||0)-(x.purse||0))}</b></div><div class="kv-row"><span>选手奖金</span><b class="num pos">+${fmt(x.purse||0)}</b></div><div class="kv-row"><span>工资</span><b class="num neg">−${fmt(x.wages||0)}</b></div><div class="kv-row"><span>分馆维护费</span><b class="num neg">−${fmt((x.up||0)+(x.ords||0))}</b></div>
    <div class="kv-row bu-sum"><span>${n<0?"上周亏损":"上周盈利"}</span><b class="num ${n<0?"neg":"pos"}">${fmt(Math.abs(n))}</b></div>
    ${H.length>1?`<div class="bu-ch" aria-label="每月盈利">${H.map(h=>{const v=h.inc-h.out;return `<i class="${v<0?"neg":""}" style="--h:${Math.max(6,Math.round(Math.abs(v)/mx*100))}%"><small>${v<0?"−":""}${Math.round(Math.abs(v)/1000)}k</small></i>`;}).join("")}</div>`:""}
    ${(B.titles||[]).length?`<p class="meta">府冠军：${B.titles.map(t=>`${esc(t.f)} (${esc(ROAD_DEST[t.prov]?ROAD_DEST[t.prov].name:"")} 第 ${t.season})`).join(" · ")}</p>`:""}</section>
   <section class="px card" data-brs="log"><h3>分馆趣事</h3>${lg.slice(0,3).map(row).join("")||`<p class="meta">还没有任何事</p>`}${lg.length>3?`<details><summary>更早的事 ${lg.length-3}条</summary>${lg.slice(3).map(row).join("")}</details>`:""}</section>`;}
/* --- the branch window --- */
{const m0=brModalHTML;brModalHTML=function(r){const B=brOf(G,r);if(!B)return "";const L=brLoc(B),now=gameWeek(G),cv=now-(B.lastVisit||-99)>=BR_VISIT_GAP,n=brNet(B),nx=buNext(B),F=(B.fighters||[]).length,sn=Object.keys(B.staff||{}).length;
  const T=[["fac","建筑",`${Object.keys(BR_FAC).reduce((a,k)=>a+(B.fac[k]||0),0)}/${Object.keys(BR_FAC).reduce((a,k)=>a+L.cap[k],0)}`],["staff","人员",`${sn}/3`],["ord","方针",`${(B.ord||[]).filter(Boolean).length}/${brSlots(B)}`],["fighters","选手",`${F}/${brDorm(B)}`],["money","钱",n<0?"亏损":"盈利"]],t=T.some(x=>x[0]===UI.brTab)?UI.brTab:"fac";
  let body=t==="staff"?buStaff(B):t==="ord"?buOrd(B):t==="money"?buMoney(B):t==="fac"?buFac(B):"";
  if(t==="fighters"){const o=UI.brTab;UI.brTab="fighters";const h=m0(r);UI.brTab=o;const i=h.indexOf('data-brs="fighters"');body=i<0?"":h.slice(h.lastIndexOf("<section",i),h.indexOf("</section>",i)+10);}
  return `<div class="brmodal bu" style="--gym:url(${ASSET}${gymBg()})"><div class="brart"><canvas class="brcv" width="640" height="360" data-brcamp="${r}" style="background-image:url(${ASSET}${BR_IMG[r]})" aria-label="分馆图片 ${RG[r].name}"></canvas>
    <div class="brart-t"><b>分馆：${RG[r].name}</b><small>${L.n}</small></div></div>
   <div class="brstats"><div><small>名望</small><b>${Math.round(B.rep)}</b></div><div><small>学生</small><b>${B.stu||0}/${brCap(B)}</b></div><div><small>士气</small><b>${Math.round(B.mood)}</b></div><div><small>每周</small><b class="${n<0?"neg":"pos"}">${fmt(n)}</b></div></div>
   ${nx&&!(nx[1]===t&&(t!=="staff"||UI.brHire===nx[2]))?`<button class="bu-nx" data-act="bunext" data-v="${nx[1]}" data-k="${nx[2]}"><span>${nx[0]}</span><b>去看看 ▸</b></button>`:""}
   <div class="cu-tabs">${T.map(([k,l,c])=>`<button role="tab" aria-selected="${t===k}" data-act="brtab" data-v="${k}">${l}<small>${c}</small></button>`).join("")}</div>
   ${body}<button class="btn sm gold brvisitbtn" data-act="buvisit" data-v="${r}" ${!cv||G.cash<BR_VISIT_COST?"disabled":""}>${cv?`带选手去探访 ${fmt(BR_VISIT_COST)}`:`距离下次可拜访 ${BR_VISIT_GAP-(now-B.lastVisit)} 周`}</button></div>`;};}
UPG_MODAL.buvisit=m=>{const B=brOf(G,m.r);if(!B)return "";return `<h2>带谁去？分馆：${RG[m.r].name}</h2><p class="cu-n">${B.wantLive?"分馆在等直播，这次名望涨得更多":"分馆名望和士气上升，同行的她也会更亲近你"}</p><div class="bu-gs">${roster(G).filter(f=>!f.injury&&G.F[f.id]).slice(0,10).map(f=>`<button data-act="brvisit" data-v="${m.r}" data-k="${f.id}">${faceImg(f)}<b>${esc(f.name)}</b></button>`).join("")}</div><div class="mfoot"><button class="btn" data-act="bropen" data-v="${m.r}">返回</button></div>`;};
/* --- the list and the land --- */
const buM=(t,n)=>`<span class="bu-m"><small>${t}</small>${buPips(n,3)}</span>`;
brPickHTML=function(r){return `<div class="brpick"><div class="bu-bk"><button class="btn sm" data-act="brpickno">◂ 以后再说</button><b>分馆：${RG[r].name}选个位置</b></div><p class="cu-n">选定后不能搬</p>${BR_LOC[r].map((l,i)=>{const c=brLandC(r,i),sp=c<l.c;return `<div class="brloc bu-l${sp?" sp":""}"><b>${l.n}</b><p>“${l.tip}” <small>${RG[r].champ}</small></p><div class="bu-ms">${buM("学员",l.dem>=1.3?3:l.dem>=.9?2:1)}${buM("维护费",l.up>=1.3?3:l.up>=.9?2:1)}${buM("选手住宿",l.cap.dorm-1)}${l.tour>=1.2?`<em>游客多</em>`:""}</div>
   ${sp?`<small class="goldt">曾受你帮助的人给的特价</small>`:""}<button class="btn sm gold" data-act="brbuy" data-v="${r}" data-k="${i}" ${G.cash<c?"disabled":""}>购买 ${fmt(c)}${sp?` <s>${fmt(l.c)}</s>`:""}</button></div>`;}).join("")}</div>`;};
brListHTML=function(){const L=brList(G),open=RG_ORDER.filter(r=>brCanOpen(G,r)),pick=UI.brPick&&brCanOpen(G,UI.brPick)?UI.brPick:null;if(pick)return `<section class="px card cpane on brpage">${brPickHTML(pick)}</section>`;
  const tot=L.reduce((a,r)=>a+brNet(brOf(G,r)),0),shut=RG_ORDER.filter(r=>!brOf(G,r)&&!brCanOpen(G,r));
  return `<section class="cpane on brpage bu-list"><div class="cu-lv"><b>分馆 ${L.length}/4</b><i><u style="width:${L.length*25}%"></u></i><span>${L.length?`${fmt(tot)}/周`:""}</span></div>
   <div class="brcards">${L.map(r=>{const B=brOf(G,r),n=brNet(B),nx=buNext(B);return `<button class="brcard" data-act="bropen" data-v="${r}" style="background-image:linear-gradient(180deg,rgba(20,16,32,.05),rgba(20,16,32,.92)),url(${ASSET}${BR_IMG[r]})">${nx?`<em>${nx[0]}</em>`:""}<b>分馆：${RG[r].name}</b><span class="meta">学员 ${B.stu||0} · 选手 ${(B.fighters||[]).length} · <b class="${n<0?"neg":"pos"}">${fmt(n)}/周</b></span></button>`;}).join("")}
    ${open.map(r=>`<button class="brcard new" data-act="brtour" data-v="${r}" style="background-image:linear-gradient(180deg,rgba(20,16,32,.55),rgba(20,16,32,.86)),url(${ASSET}${BR_IMG[r]})"><b>+ 开分馆：${RG[r].name}</b><span class="meta">${RG[r].champ}带你看地，看看不花钱</span></button>`).join("")}
    ${shut.length?`<div class="bu-sh">${brFinal(G)?`${shut.map(r=>RG[r].name).join(" · ")} · 先完成该地区的故事`:"赢得那伽联赛后可开分馆"}</div>`:""}</div></section>`;};
{const go=r=>{UI.brSel=r;UI.modal={type:"branch",r};};
Object.assign(ACT,{
  bunext:d=>{UI.brTab=d.v;UI.brHire=d.v==="staff"&&d.k?d.k:null;UI.brSlot=null;AU.sfx("ui");render();},
  bupick:d=>{UI.brHire=d.v||null;AU.sfx("ui");render();},
  buslot:d=>{UI.brSlot=d.v===""||d.v==null?null:+d.v;AU.sfx("ui");render();},
  buvisit:d=>{UI.modal={type:"buvisit",r:d.v};AU.sfx("ui");render();},
  brtab:d=>{UI.brTab=d.v;UI.brHire=null;UI.brSlot=null;AU.sfx("ui");render();},
  bropen:d=>{UI.brHire=null;UI.brSlot=null;UI.brTab=UI.brTab||"fac";go(d.v);AU.sfx("ui");render();},
  brfac:d=>{const B=brOf(G,d.v),a=B?B.fac[d.k]||0:0;if(!brFacBuy(G,d.v,d.k)){toast("钱不够");return;}save();UI.modal={type:"buup",r:d.v,k:d.k,a,b:a+1,n:Date.now()};render();AU.sfx("cuham");setTimeout(()=>{if(UI.modal&&UI.modal.type==="buup")AU.sfx("cupop");},JUICE_RM()?0:640);buzz(14);},
  brhire:d=>{if(!brHire(G,d.v,d.k,+d.i)){toast("钱不够");return;}UI.brHire=null;save();UI.modal={type:"buhire",r:d.v,k:d.k,n:Date.now()};render();AU.sfx("hire");setTimeout(()=>{if(UI.modal&&UI.modal.type==="buhire")AU.sfx("cupop");},JUICE_RM()?0:560);},
  brfire:d=>{if(brFire(G,d.v,d.k)){UI.brHire=null;save();}render();},
  brord:d=>{if(brOrdSet(G,d.v,+d.i,d.k||null)){save();AU.sfx("tick");UI.brSlot=null;}render();},
  brbuy:d=>{if(!brBuy(G,d.v,+d.k)){toast("钱不够");return;}UI.brPick=null;UI.brTab="staff";AU.sfx("build");save();go(d.v);toast(`分馆：${RG[d.v].name} 开张了，去请人吧`);render();},
  brvisit:d=>{const B=brOf(G,d.v),a=B?[B.rep,B.mood]:[0,0];UI.modal=null;if(!brVisit(G,d.v,d.k,()=>{go(d.v);render();toast(`分馆名望 +${Math.round(B.rep-a[0])} · 士气 +${Math.round(B.mood-a[1])}`);}))toast("现在还不能拜访");render();}});}
if(typeof POP_DYN!=="undefined")POP_DYN.br_open=G=>{const L=RG_ORDER.filter(r=>brCanOpen(G,r));if(!L.length)return null;return {ic:"🏘",t:"新！分馆",d:`地区冠军的家人已为你备好土地（${L.map(r=>RG[r].name).join(" · ")}）。请人打理后，分馆每周自行运转`,res:"可到 拳馆 ▸ 业务 ▸ 分馆 去看地"};};
