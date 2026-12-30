/* ================= v1.91.568 (Man, 28 Dec 2026): "are the building and staff pages pretty, easy, and fun when you press upgrade? if not, fix them" · "let players hire a seller for the offline shop and decide what kind of person they want" =================
   They were rows of text with 16-pixel icons, while the camp's real buildings only ever stood in the camp picture, and the people were below the fold.
   Now: every building is a tile with its own picture, one family at a time · building one plays out (dust, hammer, the new one pops up, the numbers climb, the camp level fills)
   · the team stands on the gym floor, empty places are easy to see, applicants are cards · hiring someone brings them in through the door.
   No price, effect, wage or unlock is changed. The shop sellers are new: they take a share of what they sell, never a weekly wage. */

/* ---------- buildings ---------- */
/* v1.91.580: one drawing per level (fuName in campart.js); the promotion sign keeps the posters painted by code */
const cuArt=(k,l)=>k==="brand"&&typeof csSignArt==="function"&&csSignArt(l)?`<img src="${csSignArt(l)}" alt="" draggable="false">`:FU[k]?`<img class="fu" src="${ASSET}camp/${caName(fuName(k,l))}.webp" alt="" draggable="false">`:`<span class="cu-ic">${(FAC_UI[k]||["🏠"])[0]}</span>`;
const cuPips=(n,m)=>m>1?`<span class="pips">${Array.from({length:m},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`:"";
const cuFx=(k,l)=>{const U=FAC_UI[k]||[0,0,null];return l?(U[2]?U[2](l):FACILITIES[k].desc.split(" · ")[0]):"";};
const CU_TAB=[["train","训练"],["rest","恢复"],["biz","销售额"],["home","住宿"],["prot","防护"]];
const cuGrp=k=>(FAC_UI[k]||[0,"home"])[1],cuList=g=>Object.keys(FACILITIES).filter(k=>cuGrp(k)===g);
const cuCan=k=>{const l=G.fac[k]||0;return l<facMax(G,k)&&!facLocked(G,k)&&G.cash>=FACILITIES[k].cost[l];};
/* how many steps to the next camp level, as a bar */
function cuCamp(t){const lv=campLevel(G),a=CAMP_LV_STEPS[lv]||0,b=CAMP_LV_STEPS[lv+1],n=t??facTotal(G);if(lv>=CAMP_LV_MAX||b==null){const M=facTotalMax();return {lv,p:Math.max(3,Math.min(100,Math.round((n-a)/Math.max(1,M-a)*100))),left:0,tx:n>=M?"全部齐全":`${n}/${M} 级`};}
  const left=Math.max(0,b-n);return {lv,p:Math.max(3,Math.min(100,Math.round((n-a)/(b-a)*100))),left,tx:left?`还差 ${left} 级`:cuWait(lv+1)};}
/* the steps are there but the level is not: say what it waits for (it used to say "highest level") */
function cuWait(L){if(!campArcOk(G,L))return `下一步：${CAMP_LV_ARC[L].t}`;const tm=campTeam(G);if(tm<CAMP_LV_TEAM[L])return `再雇 ${CAMP_LV_TEAM[L]-tm}`;const r=Math.max(G.rep||0,G.repBest||0);if(r<CAMP_LV_REP[L])return `名望还差 ${Math.ceil(CAMP_LV_REP[L]-r)}`;const b=(G.camp&&G.camp.beauty)||0;return b<CAMP_LV_BEAUTY[L]?`美观还差 ${CAMP_LV_BEAUTY[L]-b}`:"";}
facPageHTML=function(){const C=cuCamp(),tabs=CU_TAB.filter(([g])=>cuList(g).some(k=>!facLocked(G,k)));let cur=tabs.some(x=>x[0]===UI.cuG)?UI.cuG:(tabs.find(([g])=>cuList(g).some(cuCan))||tabs[0])[0];
  const tile=k=>{const F=FACILITIES[k],l=G.fac[k]||0,m=facMax(G,k),lk=facLocked(G,k),full=l>=m,cost=full?0:F.cost[l];
    return `<div class="cut${l?"":" new"}${full?" full":""}${lk?" lock":""}" data-cu="${k}"><button class="cu-p" data-act="cuopen" data-v="${k}" aria-label="${F.name}">${cuArt(k,l)}${cuPips(l,m)}${l?"":`<em>未建造</em>`}</button><b>${F.name}</b><small>${full?cuFx(k,l):cuFx(k,l+1)}</small>
      ${lk?`<span class="cu-l">${lk}</span>`:full?`<span class="cu-l ok">已满级</span>`:`<button class="btn sm gold" data-act="buyfac" data-v="${k}" ${G.cash<cost?"disabled":""}>${l?"强化":"建造"} ${fmt(cost)}</button>`}</div>`;};
  const L=cuList(cur),open=L.filter(k=>!facLocked(G,k)),rank=k=>(G.fac[k]||0)>=facMax(G,k)?1:0,lk=L.filter(k=>facLocked(G,k)).slice(0,1);
  return `<section class="cpane on cup"><button class="cu-lv" data-act="camplv"><b>拳馆 Lv.${C.lv}</b><i><u style="width:${C.p}%"></u></i><span>${C.tx}</span></button>
   <div class="cu-tabs" role="tablist">${tabs.map(([g,n])=>`<button role="tab" aria-selected="${g===cur}" data-act="cutab" data-v="${g}">${n}${cuList(g).some(cuCan)?"<i class=\"cu-dot\" aria-label=\"可升级\"></i>":""}</button>`).join("")}</div>
   <div class="cu-grid">${[...open.sort((a,b)=>rank(a)-rank(b)),...lk].map(tile).join("")}</div></section>`;};
UPG_MODAL.cuopen=m=>{const k=m.k,F=FACILITIES[k],l=G.fac[k]||0,mx=facMax(G,k),lk=facLocked(G,k),full=l>=mx,cost=full?0:F.cost[l];
  return `<div class="cuo"><div class="cu-st${l?"":" new"}">${cuArt(k,l)}</div><h2>${F.name}</h2>${cuPips(l,mx)}<div class="cu-ba">${l?`<span><small>现在</small>${cuFx(k,l)}</span>`:""}${full?"":`<span class="nx"><small>${l?"下一级":"建成后"}</small>${cuFx(k,l+1)}</span>`}</div><p class="meta">${F.desc}${k==="dorm"?` · 已用 ${dormUsed(G)}/${dormRooms(G)} 间`:""}</p></div>
   <div class="mfoot">${k==="shop"&&l?`<button class="btn" data-act="merchopen">库存</button>`:`<button class="btn" data-act="closeModal">返回</button>`}${lk?`<span class="pill">${lk}</span>`:full?`<span class="pill green">已满级</span>`:`<button class="btn primary" data-act="buyfac" data-v="${k}" ${G.cash<cost?"disabled":""}>${l?"强化":"建造"} ${fmt(cost)}</button>`}</div>`;};
/* the building moment */
UPG_MODAL.cuup=m=>{const k=m.k,F=FACILITIES[k],mx=facMax(G,k),full=m.b>=mx,cost=full?0:F.cost[m.b],up=m.lv1>m.lv0,A=cuCamp(m.t0),B=cuCamp();
  return `<div class="cuo cuu"><div class="cu-st"><div class="cu-old${m.a?"":" new"}">${cuArt(k,m.a)}</div><div class="cu-nw">${cuArt(k,m.b)}</div><i class="cu-ham">${PIC("p_hammer")||"🔨"}</i>${Array.from({length:9},(_,i)=>`<i class="cu-du" style="--i:${i}"></i>`).join("")}${Array.from({length:10},(_,i)=>`<i class="cu-sp" style="--i:${i}"></i>`).join("")}</div>
   <div class="cu-rs"><h2><span style="display:inline-block">${F.name}</span>${m.a?` 级 ${m.b}`:" 建好了！"}</h2><div class="cu-ba">${m.a?`<span><small>之前</small>${cuFx(k,m.a)}</span>`:""}<span class="nx"><small>${m.a?"现在是":"建成后"}</small>${cuFx(k,m.b)}</span></div>
   <div class="cu-lv st${up?" up":""}"><b>${up?`拳馆升到 Lv.${m.lv1}!`:`拳馆 Lv.${B.lv}`}</b><i><u style="--a:${up?0:A.p}%;--b:${B.p}%"></u></i><span>${up?CAMP_LV_NAME[m.lv1]:B.tx}</span></div></div></div>
   <div class="mfoot"><button class="btn${full||G.cash<cost?" primary":""}" data-act="closeModal">完成</button>${full?"":`<button class="btn primary" data-act="buyfac" data-v="${k}" ${G.cash<cost?"disabled":""}>继续升级 ${fmt(cost)}</button>`}</div>`;};
FXN.cuham=(D,t)=>{for(let i=0;i<3;i++){SV.wood(D,t+i*.2,.2,i%2);SV.n(D,t+i*.2,"bandpass",1100,1.2,.3,.05);}};
FXN.cupop=(D,t)=>{SV.o(D,t,"sine",180,.6,.002,.16,70);SV.n(D,t,"lowpass",900,.7,.35,.1);[72,76,79,84].forEach((m,i)=>SV.mal(D,t+.06+i*.06,m,.17));SV.bell(D,t+.34,91,.05);};
Object.assign(ACT,CC_ACT,{cutab:d=>{UI.cuG=d.v;AU.sfx("ui");render();},cuopen:d=>{UI.modal={type:"cuopen",k:d.v};AU.sfx("ui");render();},
 buyfac:d=>{const k=d.v,a=G.fac[k]||0,lv0=campLevel(G),t0=facTotal(G);if(!buyFacility(G,k)){toast("钱不够");return;}save();const lv1=campLevel(G);UI.modal={type:"cuup",k,a,b:G.fac[k]||0,lv0,lv1,t0,n:Date.now(),map:UI.modal&&UI.modal.map/* v1.91.591: built from the map of Thailand */};render();if(JUICE_RM()){AU.sfx(lv1>lv0?"level":"build");return;}
  AU.sfx("cuham");buzz([10,140,10,140,14]);const M=UI.modal;setTimeout(()=>{if(UI.modal!==M)return;AU.sfx("cupop");buzz(26);const e=document.querySelector(".cu-st");if(e&&typeof grConf==="function"){const r=e.getBoundingClientRect();grConf(r.left+r.width/2,r.top+r.height*.55,lv1>lv0?40:16);}if(lv1>lv0)setTimeout(()=>AU.sfx("level"),620);},640);}});

/* ---------- the shop's seller: one place, four kinds of person ---------- */
const SELLERS={
 lamai:{name:"拉迈阿姨",role:"卖得快",art:"slamai",fee:4000,cut:.1,spd:.3,d:"卖得快30%",say:"光摆着不行，孩子，得吆喝！",who:"早市摊主出身，嗓门能传到巷口"},
 kai:{name:"阿凯",role:"卖得贵",art:"skai",fee:6000,cut:.05,price:.15,d:"每件多赚15%",say:"这是最后一件了……今天的",who:"嘴甜，客人来买一件，走时拿三件"},
 fon:{name:"小芬",role:"守店久",art:"sfon",fee:5000,cut:.1,hrs:14,d:"可累积14小时销售（原为8小时）",say:"我不困，白天睡过了",who:"夜班女孩，适合每天只上线一次的人"},
 chit:{name:"奇叔",role:"眼光好",art:"schit",fee:5000,cut:.05,dust:2,d:"小店星尘翻倍",say:"老物件也值钱，得会看啊，小子",who:"钱币收藏家，能在旧货堆里翻出星尘"}};
const slOf=G=>G&&G.seller&&SELLERS[G.seller]||null;
{const o=ofSale;ofSale=function(G){const S=slOf(G);if(!S)return o(G);const F=flS(G),now=Date.now(),st0=F.shopAt;if(!st0||st0>now)return o(G);
  /* the clock of the old rule holds eight hours; a faster or longer day is fed to it as a longer one, then the hours are put back */
  const lv=ofLv(G),H=(S.hrs||8)*3600e3,el=Math.min(H,now-st0),K=ofKinds(G),st={...merchOf(G).st},cut={};let n=Math.min(ofStock(G),Math.floor(OF_RATE[lv]*(1+(S.spd||0))*(typeof fanMul==="function"?fanMul(G):1)*el/OF_CAP+1e-6)),got=0,rev=0;
  while(got<n){let any=0;for(const it of K){if(got>=n)break;if(st[it.k]>0){st[it.k]--;cut[it.k]=(cut[it.k]||0)+1;got++;rev+=it.price;any=1;}}if(!any)break;}
  const gross=Math.round(rev*(1+(S.price||0))),pay=Math.round(gross*S.cut);return {n:got,rev:gross-pay,gross,pay,who:G.seller,cut,dust:(got>=3?Math.min(4,1+Math.floor(got/8)):0)*(S.dust||1),full:el>=H,h:el/3600e3,lv};};}
if(typeof ofHTML==="function"){const o=ofHTML;ofHTML=function(){const h=o.apply(this,arguments),S=slOf(G);return S?h.replace(/(<span><small>)[^<\d]*/,(m,x)=>`${x}${S.name}卖出 `):h;};}

/* ---------- people ---------- */
const cuCv=(k,s)=>`<canvas width="${s||84}" height="${s||84}" data-staff="${k}" aria-hidden="true"></canvas>`;
const cuWage=k=>fmt(Math.round(anyStaff(k).wage*staffPrice(G,k)/100)*100);
function cuTeam(d){const L=deptList(G,d),n=d==="coach"?staffSlots(G):kidSlots(G),dg=d==="coach"?`<button class="cu-m" data-act="cudaeng"><img src="${faceSrc("coach")}" alt=""><b>丹教练</b><small>Lv.${G.fac.daeng}</small></button>`:"";
  return `<div class="cu-fl"><div class="cu-row">${dg}${L.map(k=>{const aw=staffAway(G,k);return `<button class="cu-m${aw?" aw":""}" data-act="custaff" data-v="${k}">${cuCv(k)}<b>${anyStaff(k).name}</b>${aw?`<small>进修中</small>`:cuPips(staffLv(G,k),DEPT_MAX[d])}</button>`;}).join("")}${Array.from({length:Math.max(0,n-L.length)},()=>`<span class="cu-m em"><i>+</i><b>空位</b></span>`).join("")}</div></div>`;}
function cuApply(d){const REG=d==="coach"?STAFF:KIDS,L=deptList(G,d),n=d==="coach"?staffSlots(G):kidSlots(G),full=L.length>=n,act=d==="coach"?"hirestaff":"hiredept",K=Object.keys(REG).filter(k=>!L.includes(k)),ok=K.filter(k=>!staffLocked(G,k)),lk=K.filter(k=>staffLocked(G,k));
  const card=k=>{const S=REG[k],l=staffLocked(G,k);return `<div class="cu-c${l?" lock":""}${S.tier?" t-"+S.tier:""}"><div class="cu-cp">${cuCv(k)}<em>${S.role.replace(/^ครู/,"").split(" · ").pop()}</em></div><b>${S.name}</b><small>${S.desc}</small><span class="cu-w">${cuWage(k)}/周</span>${l?`<span class="cu-l">${l}</span>`:`<button class="btn sm gold" data-act="${act}" data-v="${k}" ${full||G.cash<staffFee(G,k)?"disabled":""}>${full?"名额已满":`雇用 ${fmt(staffFee(G,k))}`}</button>`}</div>`;};
  return `<h4 class="cu-h">应聘者</h4>${ok.length?`<div class="cu-grid">${ok.map(card).join("")}</div>`:`<p class="meta">应聘者已全部录用</p>`}${lk.length?`<details class="cu-more"${UI.cuMore?" open":""}><summary>尚未应聘 ${lk.length}人</summary><div class="cu-grid">${lk.map(card).join("")}</div></details>`:""}`;}
function cuSell(){const lv=(G.fac&&G.fac.shop)||0,S=slOf(G);if(!lv)return `<div class="cu-no">${ofStall("cusv")}<p>先建小店，才能请店员</p><button class="btn gold" data-act="cuopen" data-v="shop">去建小店</button></div>`;
  return `<div class="cu-fl sh"><div class="cu-row">${ofStall("cusv")}${S?`<span class="cu-m">${cuCv(S.art)}<b>${S.name}</b><small>${S.role}</small></span>`:`<span class="cu-m em"><i>+</i><b>等店员</b></span>`}</div></div>
   <h4 class="cu-h">${S?"更换店员":"想请哪种店员？"}</h4><p class="cu-n">只能请一位，没有周薪，从销售额抽成</p><div class="cu-grid">${Object.entries(SELLERS).map(([k,X])=>{const on=G.seller===k;return `<div class="cu-c${on?" on":""}"><div class="cu-cp">${cuCv(X.art)}<em>${X.role}</em></div><b>${X.name}</b><small>${X.d}</small><span class="cu-w">抽成 ${Math.round(X.cut*100)}%</span>${on?`<button class="btn sm" data-act="slfire">解雇</button>`:`<button class="btn sm gold" data-act="slhire" data-v="${k}" ${G.cash<X.fee?"disabled":""}>雇用 ${fmt(X.fee)}</button>`}</div>`;}).join("")}</div>`;}
staffHTML=function(){const st=G.staff||[],kd=G.kids||[],keep=campSubOn("keeper"),T=[["coach","泰拳教练",`${st.length}/${staffSlots(G)}`],["kid","少儿教练",`${kd.length}/${kidSlots(G)}`],["crew","角落团队",Object.keys(G.crew||{}).length+careParts(G).length],["shop","店员",G.seller?1:0],...(keep?[["keeper","宠物",G.petKeeper&&G.petKeeper.lv?1:0]]:[])],tab=T.some(x=>x[0]===UI.stTab)?UI.stTab:"coach",want=studentDemand(G),cap=studentCap(G);
  return `<div class="cust" style="--gym:url(${ASSET}${gymBg()})"><div class="cu-tabs">${T.map(([k,t,c])=>`<button role="tab" aria-selected="${tab===k}" data-act="sttab" data-v="${k}">${t}<small>${c}</small></button>`).join("")}</div>
   ${tab==="coach"?cuTeam("coach")+cuApply("coach"):tab==="kid"?`<p class="cu-n${want>cap?" hot":""}">${want>cap?`还在排队的学员：${want-cap}人，请少儿教练可增加名额`:"名额够用，暂时不用再请人"}</p>`+cuTeam("kid")+cuApply("kid"):tab==="shop"?cuSell():tab==="keeper"?keeperHTML().replace(/<span class="pk-ic"[^>]*>.*?<\/span>/,`<span class="pk-ic">${cuCv("spook")}</span>`):(typeof crewHTML==="function"?crewHTML().replace(/^<h3>.*?<\/h3><p class="meta">.*?<\/p>/,`<p class="cu-n">回合间在角落协助，不占教练名额</p>`):"")}</div>`;};
UPG_MODAL.custaff=m=>{const k=m.k,d=deptOf(k),S=anyStaff(k);if(!S||!deptList(G,d).includes(k)){return `<p>已离开拳馆</p><div class="mfoot"><button class="btn primary" data-act="closeModal">返回</button></div>`;}
  return `<h2>${S.name}</h2><div class="staffs">${staffCard(k,S,true,"",`<button class="btn sm" data-act="${d==="coach"?"firestaff":"firedept"}" data-v="${k}">解雇</button>`)}</div><div class="mfoot"><button class="btn primary" data-act="closeModal">返回</button></div>`;};
UPG_MODAL.cudaeng=()=>{const l=G.fac.daeng,c=DAENG_COST[l];return `<div class="cuo"><img class="cu-dg" src="${faceSrc("coach")}" alt=""><h2>丹教练 Lv.${l}</h2>${cuPips(l,3)}<div class="cu-ba"><span><small>现在</small>学员 +${(l-1)*2} · 训练效果 +${(l-1)*5}%</span>${l<3?`<span class="nx"><small>进修后</small>学员 +${l*2} · 训练效果 +${l*5}%</span>`:""}</div></div><div class="mfoot"><button class="btn" data-act="closeModal">返回</button>${l<3?`<button class="btn primary" data-act="daeng" ${G.cash<c?"disabled":""}>送去进修 ${fmt(c)}</button>`:`<span class="pill green">最高</span>`}</div>`;};
/* the first day: they walk in and say hello */
const CU_HI={punch:"想要重拳就来找我",kick:"先让我看看大家的小腿",knee:"内围可不是拿来拥抱的",elbow:"肘短，记得久",defense:"少挨打就能赢",cond:"明早五点，跑步",prep:"给我看看对手的录像"};
UPG_MODAL.cuhire=m=>{const S=m.sl?SELLERS[m.k]:anyStaff(m.k);return `<div class="cuo cuh" style="--gym:url(${ASSET}${gymBg()})"><div class="cu-st"><div class="cu-in">${cuCv(m.sl?S.art:m.k,168)}</div></div><div class="cu-rs"><p class="cu-say">${m.sl?S.say:CU_HI[S.pre]||(KIDS[m.k]?"孩子们在哪儿呀？":"请多关照")}</p><h2>${S.name}来上班了！</h2><div class="cu-ba"><span class="nx"><small>${m.sl?S.role:S.role}</small>${m.sl?S.d:S.desc}</span></div>${m.sl?`<p class="meta">${S.who}</p>`:""}</div></div><div class="mfoot"><button class="btn primary" data-act="closeModal">开工吧</button></div>`;};
{const hi=(k,sl)=>{save();UI.modal={type:"cuhire",k,sl:sl?1:0,n:Date.now()};render();AU.sfx("hire");setTimeout(()=>{if(UI.modal&&UI.modal.type==="cuhire")AU.sfx("cupop");},JUICE_RM()?0:560);buzz(14);};
 const _st=ACT.closeModal;
 Object.assign(ACT,{hirestaff:d=>{if(hireStaff(G,d.v))hi(d.v);},hiredept:d=>{if(hireDept(G,d.v))hi(d.v);},custaff:d=>{UI.modal={type:"custaff",k:d.v};AU.sfx("ui");render();},cudaeng:()=>{UI.modal={type:"cudaeng"};AU.sfx("ui");render();},
  slhire:d=>{const S=SELLERS[d.v];if(!S||G.cash<S.fee||G.seller===d.v)return;const s=ofSale(G);if(s.n>0&&ACT.ofclaim)try{ACT.ofclaim();}catch(e){}G.cash-=S.fee;G.seller=d.v;flS(G).shopAt=Date.now();G.log=G.log||[];G.log.push(`${S.name}来当店员了 (${S.role})`);try{window.MTM_STATS&&MTM_STATS.track("seller_hire",{who:d.v,kind:S.role,shop:G.fac.shop||0});}catch(e){}hi(d.v,1);},
  slfire:()=>{const S=slOf(G);if(!S)return;const s=ofSale(G);if(s.n>0&&ACT.ofclaim)try{ACT.ofclaim();}catch(e){}G.seller=null;save();toast(`${S.name} 辞职回家了`);render();}});}
/* the head of the camp page shrinks on these two pages, so the pictures start on the first screen */
/* v1.91.616 (Man, 31 Dec: "I press the other tab and it jumps up and down"): the tabs come first, so they stay in one place whatever is under them; the junior page has the small head like the page next to it */
{const o=campHTML,nav=campNavHTML;let N="";campNavHTML=function(){N=nav.apply(this,arguments);return N;};
 campHTML=function(){let c=UI.csub==="keeper"?"staff":UI.csub||"money";if(!campSubOn(c))c="money";N="";let h=o.apply(this,arguments);if(N&&h.split(N).length===2)h=h.replace(N,()=>"").replace('<section class="px card camphead"',m=>N+m);return c==="fac"||c==="staff"||c==="branch"||c==="rookie"||c==="decor"?h.replace('card camphead"','card camphead mini"'):h;};}
