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
const CU_TAB=[["train","練習"],["rest","回復"],["biz","売り上げ"],["home","宿舎"],["prot","安全"]];
const cuGrp=k=>(FAC_UI[k]||[0,"home"])[1],cuList=g=>Object.keys(FACILITIES).filter(k=>cuGrp(k)===g);
const cuCan=k=>{const l=G.fac[k]||0;return l<facMax(G,k)&&!facLocked(G,k)&&G.cash>=FACILITIES[k].cost[l];};
/* how many steps to the next camp level, as a bar */
function cuCamp(t){const lv=campLevel(G),a=CAMP_LV_STEPS[lv]||0,b=CAMP_LV_STEPS[lv+1],n=t??facTotal(G);if(lv>=CAMP_LV_MAX||b==null){const M=facTotalMax();return {lv,p:Math.max(3,Math.min(100,Math.round((n-a)/Math.max(1,M-a)*100))),left:0,tx:n>=M?"すべて完了":`${n}/${M} 回アップグレード`};}
  const left=Math.max(0,b-n);return {lv,p:Math.max(3,Math.min(100,Math.round((n-a)/(b-a)*100))),left,tx:left?`あと${left} 回アップグレード`:cuWait(lv+1)};}
/* the steps are there but the level is not: say what it waits for (it used to say "highest level") */
function cuWait(L){if(!campArcOk(G,L))return `次は：${CAMP_LV_ARC[L].t}`;const tm=campTeam(G);if(tm<CAMP_LV_TEAM[L])return `スタッフあと ${CAMP_LV_TEAM[L]-tm}`;const r=Math.max(G.rep||0,G.repBest||0);if(r<CAMP_LV_REP[L])return `名声あと ${Math.ceil(CAMP_LV_REP[L]-r)}`;const b=(G.camp&&G.camp.beauty)||0;return b<CAMP_LV_BEAUTY[L]?`美観あと${CAMP_LV_BEAUTY[L]-b}`:"";}
facPageHTML=function(){const C=cuCamp(),tabs=CU_TAB.filter(([g])=>cuList(g).some(k=>!facLocked(G,k)));let cur=tabs.some(x=>x[0]===UI.cuG)?UI.cuG:(tabs.find(([g])=>cuList(g).some(cuCan))||tabs[0])[0];
  const tile=k=>{const F=FACILITIES[k],l=G.fac[k]||0,m=facMax(G,k),lk=facLocked(G,k),full=l>=m,cost=full?0:F.cost[l];
    return `<div class="cut${l?"":" new"}${full?" full":""}${lk?" lock":""}" data-cu="${k}"><button class="cu-p" data-act="cuopen" data-v="${k}" aria-label="${F.name}">${cuArt(k,l)}${cuPips(l,m)}${l?"":`<em>未建設</em>`}</button><b>${F.name}</b><small>${full?cuFx(k,l):cuFx(k,l+1)}</small>
      ${lk?`<span class="cu-l">${lk}</span>`:full?`<span class="cu-l ok">最大</span>`:`<button class="btn sm gold" data-act="buyfac" data-v="${k}" ${G.cash<cost?"disabled":""}>${l?"強化":"建てる"} ${fmt(cost)}</button>`}</div>`;};
  const L=cuList(cur),open=L.filter(k=>!facLocked(G,k)),rank=k=>(G.fac[k]||0)>=facMax(G,k)?1:0,lk=L.filter(k=>facLocked(G,k)).slice(0,1);
  return `<section class="cpane on cup"><button class="cu-lv" data-act="camplv"><b>ジム Lv.${C.lv}</b><i><u style="width:${C.p}%"></u></i><span>${C.tx}</span></button>
   <div class="cu-tabs" role="tablist">${tabs.map(([g,n])=>`<button role="tab" aria-selected="${g===cur}" data-act="cutab" data-v="${g}">${n}${cuList(g).some(cuCan)?"<i class=\"cu-dot\" aria-label=\"強化できる\"></i>":""}</button>`).join("")}</div>
   <div class="cu-grid">${[...open.sort((a,b)=>rank(a)-rank(b)),...lk].map(tile).join("")}</div></section>`;};
UPG_MODAL.cuopen=m=>{const k=m.k,F=FACILITIES[k],l=G.fac[k]||0,mx=facMax(G,k),lk=facLocked(G,k),full=l>=mx,cost=full?0:F.cost[l];
  return `<div class="cuo"><div class="cu-st${l?"":" new"}">${cuArt(k,l)}</div><h2>${F.name}</h2>${cuPips(l,mx)}<div class="cu-ba">${l?`<span><small>今</small>${cuFx(k,l)}</span>`:""}${full?"":`<span class="nx"><small>${l?"次のレベル":"建てると"}</small>${cuFx(k,l+1)}</span>`}</div><p class="meta">${F.desc}${k==="dorm"?` · 使用中 ${dormUsed(G)}/${dormRooms(G)}部屋`:""}</p></div>
   <div class="mfoot">${k==="shop"&&l?`<button class="btn" data-act="merchopen">在庫</button>`:`<button class="btn" data-act="closeModal">戻る</button>`}${lk?`<span class="pill">${lk}</span>`:full?`<span class="pill green">最大</span>`:`<button class="btn primary" data-act="buyfac" data-v="${k}" ${G.cash<cost?"disabled":""}>${l?"強化":"建てる"} ${fmt(cost)}</button>`}</div>`;};
/* the building moment */
UPG_MODAL.cuup=m=>{const k=m.k,F=FACILITIES[k],mx=facMax(G,k),full=m.b>=mx,cost=full?0:F.cost[m.b],up=m.lv1>m.lv0,A=cuCamp(m.t0),B=cuCamp();
  return `<div class="cuo cuu"><div class="cu-st"><div class="cu-old${m.a?"":" new"}">${cuArt(k,m.a)}</div><div class="cu-nw">${cuArt(k,m.b)}</div><i class="cu-ham">${PIC("p_hammer")||"🔨"}</i>${Array.from({length:9},(_,i)=>`<i class="cu-du" style="--i:${i}"></i>`).join("")}${Array.from({length:10},(_,i)=>`<i class="cu-sp" style="--i:${i}"></i>`).join("")}</div>
   <div class="cu-rs"><h2><span style="display:inline-block">${F.name}</span>${m.a?` 段階 ${m.b}`:" 完成！"}</h2><div class="cu-ba">${m.a?`<span><small>前</small>${cuFx(k,m.a)}</span>`:""}<span class="nx"><small>${m.a?"いま":"建てると"}</small>${cuFx(k,m.b)}</span></div>
   <div class="cu-lv st${up?" up":""}"><b>${up?`ジムが Lv.${m.lv1}!`:`ジム Lv.${B.lv}`}</b><i><u style="--a:${up?0:A.p}%;--b:${B.p}%"></u></i><span>${up?CAMP_LV_NAME[m.lv1]:B.tx}</span></div></div></div>
   <div class="mfoot"><button class="btn${full||G.cash<cost?" primary":""}" data-act="closeModal">完了</button>${full?"":`<button class="btn primary" data-act="buyfac" data-v="${k}" ${G.cash<cost?"disabled":""}>続けて強化 ${fmt(cost)}</button>`}</div>`;};
FXN.cuham=(D,t)=>{for(let i=0;i<3;i++){SV.wood(D,t+i*.2,.2,i%2);SV.n(D,t+i*.2,"bandpass",1100,1.2,.3,.05);}};
FXN.cupop=(D,t)=>{SV.o(D,t,"sine",180,.6,.002,.16,70);SV.n(D,t,"lowpass",900,.7,.35,.1);[72,76,79,84].forEach((m,i)=>SV.mal(D,t+.06+i*.06,m,.17));SV.bell(D,t+.34,91,.05);};
Object.assign(ACT,CC_ACT,{cutab:d=>{UI.cuG=d.v;AU.sfx("ui");render();},cuopen:d=>{UI.modal={type:"cuopen",k:d.v};AU.sfx("ui");render();},
 buyfac:d=>{const k=d.v,a=G.fac[k]||0,lv0=campLevel(G),t0=facTotal(G);if(!buyFacility(G,k)){toast("お金が足りない");return;}save();const lv1=campLevel(G);UI.modal={type:"cuup",k,a,b:G.fac[k]||0,lv0,lv1,t0,n:Date.now(),map:UI.modal&&UI.modal.map/* v1.91.591: built from the map of Thailand */};render();if(JUICE_RM()){AU.sfx(lv1>lv0?"level":"build");return;}
  AU.sfx("cuham");buzz([10,140,10,140,14]);const M=UI.modal;setTimeout(()=>{if(UI.modal!==M)return;AU.sfx("cupop");buzz(26);const e=document.querySelector(".cu-st");if(e&&typeof grConf==="function"){const r=e.getBoundingClientRect();grConf(r.left+r.width/2,r.top+r.height*.55,lv1>lv0?40:16);}if(lv1>lv0)setTimeout(()=>AU.sfx("level"),620);},640);}});

/* ---------- the shop's seller: one place, four kinds of person ---------- */
const SELLERS={
 lamai:{name:"ラマイおばさん",role:"早売り",art:"slamai",fee:4000,cut:.1,spd:.3,d:"売れる速さ +30%",say:"置いとくだけじゃダメよ。呼び込まなきゃ！",who:"元朝市の売り子。声は通りの端まで届く"},
 kai:{name:"ガイ",role:"高く売る",art:"skai",fee:6000,cut:.05,price:.15,d:"1個あたりの売上 +15%",say:"これ、最後の1着です…今日の分は",who:"口がうまい。1つ買いに来て3つ買わせる"},
 fon:{name:"フォン",role:"長時間営業",art:"sfon",fee:5000,cut:.1,hrs:14,d:"売上を14時間ためる（通常8時間）",say:"眠くないです。昼に寝たので",who:"夜勤の子。1日1回遊ぶ人にぴったり"},
 chit:{name:"チットおじさん",role:"目利き",art:"schit",fee:5000,cut:.05,dust:2,d:"お店の星のかけらが2倍",say:"古い物にも値がつく。見る目があればな、坊主",who:"コイン収集家。古物の山から星のかけらを見つける"}};
const slOf=G=>G&&G.seller&&SELLERS[G.seller]||null;
{const o=ofSale;ofSale=function(G){const S=slOf(G);if(!S)return o(G);const F=flS(G),now=Date.now(),st0=F.shopAt;if(!st0||st0>now)return o(G);
  /* the clock of the old rule holds eight hours; a faster or longer day is fed to it as a longer one, then the hours are put back */
  const lv=ofLv(G),H=(S.hrs||8)*3600e3,el=Math.min(H,now-st0),K=ofKinds(G),st={...merchOf(G).st},cut={};let n=Math.min(ofStock(G),Math.floor(OF_RATE[lv]*(1+(S.spd||0))*(typeof fanMul==="function"?fanMul(G):1)*el/OF_CAP+1e-6)),got=0,rev=0;
  while(got<n){let any=0;for(const it of K){if(got>=n)break;if(st[it.k]>0){st[it.k]--;cut[it.k]=(cut[it.k]||0)+1;got++;rev+=it.price;any=1;}}if(!any)break;}
  const gross=Math.round(rev*(1+(S.price||0))),pay=Math.round(gross*S.cut);return {n:got,rev:gross-pay,gross,pay,who:G.seller,cut,dust:(got>=3?Math.min(4,1+Math.floor(got/8)):0)*(S.dust||1),full:el>=H,h:el/3600e3,lv};};}
if(typeof ofHTML==="function"){const o=ofHTML;ofHTML=function(){const h=o.apply(this,arguments),S=slOf(G);return S?h.replace(/(<span><small>)[^<\d]*/,(m,x)=>`${x}${S.name}の売上 `):h;};}

/* ---------- people ---------- */
const cuCv=(k,s)=>`<canvas width="${s||84}" height="${s||84}" data-staff="${k}" aria-hidden="true"></canvas>`;
const cuWage=k=>fmt(Math.round(anyStaff(k).wage*staffPrice(G,k)/100)*100);
function cuTeam(d){const L=deptList(G,d),n=d==="coach"?staffSlots(G):kidSlots(G),dg=d==="coach"?`<button class="cu-m" data-act="cudaeng"><img src="${faceSrc("coach")}" alt=""><b>デーン先生</b><small>Lv.${G.fac.daeng}</small></button>`:"";
  return `<div class="cu-fl"><div class="cu-row">${dg}${L.map(k=>{const aw=staffAway(G,k);return `<button class="cu-m${aw?" aw":""}" data-act="custaff" data-v="${k}">${cuCv(k)}<b>${anyStaff(k).name}</b>${aw?`<small>研修中</small>`:cuPips(staffLv(G,k),DEPT_MAX[d])}</button>`;}).join("")}${Array.from({length:Math.max(0,n-L.length)},()=>`<span class="cu-m em"><i>+</i><b>空き</b></span>`).join("")}</div></div>`;}
function cuApply(d){const REG=d==="coach"?STAFF:KIDS,L=deptList(G,d),n=d==="coach"?staffSlots(G):kidSlots(G),full=L.length>=n,act=d==="coach"?"hirestaff":"hiredept",K=Object.keys(REG).filter(k=>!L.includes(k)),ok=K.filter(k=>!staffLocked(G,k)),lk=K.filter(k=>staffLocked(G,k));
  const card=k=>{const S=REG[k],l=staffLocked(G,k);return `<div class="cu-c${l?" lock":""}${S.tier?" t-"+S.tier:""}"><div class="cu-cp">${cuCv(k)}<em>${S.role.replace(/^ครู/,"").split(" · ").pop()}</em></div><b>${S.name}</b><small>${S.desc}</small><span class="cu-w">${cuWage(k)}/週</span>${l?`<span class="cu-l">${l}</span>`:`<button class="btn sm gold" data-act="${act}" data-v="${k}" ${full||G.cash<staffFee(G,k)?"disabled":""}>${full?"満員":`雇う ${fmt(staffFee(G,k))}`}</button>`}</div>`;};
  return `<h4 class="cu-h">応募者</h4>${ok.length?`<div class="cu-grid">${ok.map(card).join("")}</div>`:`<p class="meta">応募者は全員雇いました</p>`}${lk.length?`<details class="cu-more"${UI.cuMore?" open":""}><summary>まだ応募していない人 ${lk.length}人</summary><div class="cu-grid">${lk.map(card).join("")}</div></details>`:""}`;}
function cuSell(){const lv=(G.fac&&G.fac.shop)||0,S=slOf(G);if(!lv)return `<div class="cu-no">${ofStall("cusv")}<p>店番を雇うには、まずお店が必要</p><button class="btn gold" data-act="cuopen" data-v="shop">お店を建てる</button></div>`;
  return `<div class="cu-fl sh"><div class="cu-row">${ofStall("cusv")}${S?`<span class="cu-m">${cuCv(S.art)}<b>${S.name}</b><small>${S.role}</small></span>`:`<span class="cu-m em"><i>+</i><b>店番募集中</b></span>`}</div></div>
   <h4 class="cu-h">${S?"店番を替える":"どんな店番がいい？"}</h4><p class="cu-n">1人だけ。週給なし、売上から取り分を払う</p><div class="cu-grid">${Object.entries(SELLERS).map(([k,X])=>{const on=G.seller===k;return `<div class="cu-c${on?" on":""}"><div class="cu-cp">${cuCv(X.art)}<em>${X.role}</em></div><b>${X.name}</b><small>${X.d}</small><span class="cu-w">取り分は売上の ${Math.round(X.cut*100)}%</span>${on?`<button class="btn sm" data-act="slfire">解雇</button>`:`<button class="btn sm gold" data-act="slhire" data-v="${k}" ${G.cash<X.fee?"disabled":""}>雇う ${fmt(X.fee)}</button>`}</div>`;}).join("")}</div>`;}
staffHTML=function(){const st=G.staff||[],kd=G.kids||[],keep=campSubOn("keeper"),T=[["coach","ムエタイコーチ",`${st.length}/${staffSlots(G)}`],["kid","キッズ",`${kd.length}/${kidSlots(G)}`],["crew","セコンド",Object.keys(G.crew||{}).length+careParts(G).length],["shop","店番",G.seller?1:0],...(keep?[["keeper","ペット",G.petKeeper&&G.petKeeper.lv?1:0]]:[])],tab=T.some(x=>x[0]===UI.stTab)?UI.stTab:"coach",want=studentDemand(G),cap=studentCap(G);
  return `<div class="cust" style="--gym:url(${ASSET}${gymBg()})"><div class="cu-tabs">${T.map(([k,t,c])=>`<button role="tab" aria-selected="${tab===k}" data-act="sttab" data-v="${k}">${t}<small>${c}</small></button>`).join("")}</div>
   ${tab==="coach"?cuTeam("coach")+cuApply("coach"):tab==="kid"?`<p class="cu-n${want>cap?" hot":""}">${want>cap?`入会待ち：${want-cap}人。キッズ先生を雇うと席が増える`:"席は足りている。まだ雇わなくて大丈夫"}</p>`+cuTeam("kid")+cuApply("kid"):tab==="shop"?cuSell():tab==="keeper"?keeperHTML().replace(/<span class="pk-ic"[^>]*>.*?<\/span>/,`<span class="pk-ic">${cuCv("spook")}</span>`):(typeof crewHTML==="function"?crewHTML().replace(/^<h3>.*?<\/h3><p class="meta">.*?<\/p>/,`<p class="cu-n">ラウンド間にコーナーで支える。コーチ枠は使わない</p>`):"")}</div>`;};
UPG_MODAL.custaff=m=>{const k=m.k,d=deptOf(k),S=anyStaff(k);if(!S||!deptList(G,d).includes(k)){return `<p>もうジムにいません</p><div class="mfoot"><button class="btn primary" data-act="closeModal">戻る</button></div>`;}
  return `<h2>${S.name}</h2><div class="staffs">${staffCard(k,S,true,"",`<button class="btn sm" data-act="${d==="coach"?"firestaff":"firedept"}" data-v="${k}">解雇</button>`)}</div><div class="mfoot"><button class="btn primary" data-act="closeModal">戻る</button></div>`;};
UPG_MODAL.cudaeng=()=>{const l=G.fac.daeng,c=DAENG_COST[l];return `<div class="cuo"><img class="cu-dg" src="${faceSrc("coach")}" alt=""><h2>デーン先生 Lv.${l}</h2>${cuPips(l,3)}<div class="cu-ba"><span><small>今</small>生徒枠 +${(l-1)*2} · 練習効果 +${(l-1)*5}%</span>${l<3?`<span class="nx"><small>研修後</small>生徒枠 +${l*2} · 練習効果 +${l*5}%</span>`:""}</div></div><div class="mfoot"><button class="btn" data-act="closeModal">戻る</button>${l<3?`<button class="btn primary" data-act="daeng" ${G.cash<c?"disabled":""}>研修へ ${fmt(c)}</button>`:`<span class="pill green">最高</span>`}</div>`;};
/* the first day: they walk in and say hello */
const CU_HI={punch:"重いパンチが欲しい奴は来い",kick:"まず全員のスネを見せて",knee:"首相撲はハグじゃないぞ",elbow:"肘は短い、記憶は長い",defense:"もらわなければ勝てる",cond:"明日は朝5時、走りますよ",prep:"相手の映像、見せてくれる？"};
UPG_MODAL.cuhire=m=>{const S=m.sl?SELLERS[m.k]:anyStaff(m.k);return `<div class="cuo cuh" style="--gym:url(${ASSET}${gymBg()})"><div class="cu-st"><div class="cu-in">${cuCv(m.sl?S.art:m.k,168)}</div></div><div class="cu-rs"><p class="cu-say">${m.sl?S.say:CU_HI[S.pre]||(KIDS[m.k]?"子どもたちはどこですか？":"よろしく頼むよ")}</p><h2>${S.name}が仲間入り！</h2><div class="cu-ba"><span class="nx"><small>${m.sl?S.role:S.role}</small>${m.sl?S.d:S.desc}</span></div>${m.sl?`<p class="meta">${S.who}</p>`:""}</div></div><div class="mfoot"><button class="btn primary" data-act="closeModal">さあ仕事だ</button></div>`;};
{const hi=(k,sl)=>{save();UI.modal={type:"cuhire",k,sl:sl?1:0,n:Date.now()};render();AU.sfx("hire");setTimeout(()=>{if(UI.modal&&UI.modal.type==="cuhire")AU.sfx("cupop");},JUICE_RM()?0:560);buzz(14);};
 const _st=ACT.closeModal;
 Object.assign(ACT,{hirestaff:d=>{if(hireStaff(G,d.v))hi(d.v);},hiredept:d=>{if(hireDept(G,d.v))hi(d.v);},custaff:d=>{UI.modal={type:"custaff",k:d.v};AU.sfx("ui");render();},cudaeng:()=>{UI.modal={type:"cudaeng"};AU.sfx("ui");render();},
  slhire:d=>{const S=SELLERS[d.v];if(!S||G.cash<S.fee||G.seller===d.v)return;const s=ofSale(G);if(s.n>0&&ACT.ofclaim)try{ACT.ofclaim();}catch(e){}G.cash-=S.fee;G.seller=d.v;flS(G).shopAt=Date.now();G.log=G.log||[];G.log.push(`${S.name} がお店の店番に (${S.role})`);try{window.MTM_STATS&&MTM_STATS.track("seller_hire",{who:d.v,kind:S.role,shop:G.fac.shop||0});}catch(e){}hi(d.v,1);},
  slfire:()=>{const S=slOf(G);if(!S)return;const s=ofSale(G);if(s.n>0&&ACT.ofclaim)try{ACT.ofclaim();}catch(e){}G.seller=null;save();toast(`${S.name}は家に帰った`);render();}});}
/* the head of the camp page shrinks on these two pages, so the pictures start on the first screen */
{const o=campHTML;campHTML=function(){const c=UI.csub==="keeper"?"staff":UI.csub||"money",h=o.apply(this,arguments);return c==="fac"||c==="staff"||c==="branch"?h.replace('card camphead"','card camphead mini"'):h;};}
