/* ================= v1.91.567 (Man, 28 Dec 2026): "look at the staff too — does anybody upgrade them, what do they get for it? make it fun and interesting" =================
   Since 11 Dec 19 devices hired a coach and 5 ever sent one on a course: the price and the empty chair were plain to see, the gain was not. So:
   · a hired coach shows her grade as five pips, who she is teaching this week, and in one line what the next grade changes — from what to what
   · back from the course: a short scene with the girl she teaches, then a card that counts the old numbers up to the new ones
   No bonus, price or wage of a course is changed. Two coaches had no number a course could raise (Aunt Jan's massage, Ajarn Wit's tapes): it cost 440,000 and a doubled wage for nothing.
   They no longer go, and anyone who already paid gets the old wage back. */
const sxCan=k=>!!(KIDS[k]||(STAFF[k]&&STAFF[k].pre));
const sxAt=(G,k,lv,fn)=>{const o=G.staffLv;try{G.staffLv={...(o||{}),[k]:lv};return fn();}finally{if(o)G.staffLv=o;else delete G.staffLv;}};
const sxPct=v=>`+${Math.round(v*100)}%`;
const SX_ST={punch:"パンチ",kick:"キック",knee:"ヒザ",elbow:"ヒジ",defense:"防御・カウンター",cond:"体調",prep:"試合準備"};
const sxStyle=k=>{const S=STAFF[k];return S&&S.pre?[S.pre,S.pre2].filter(Boolean).map(p=>SX_ST[p]||p).join("-"):"";};
/* what one grade gives: [label, before, after, better?] */
function sxRows(G,k,a,b){const at=(lv,fn)=>sxAt(G,k,lv,fn),R=[];if(KIDS[k])R.push(["子ども枠",KIDS[k].seats+(a-1)*2,KIDS[k].seats+(b-1)*2,1]);else R.push([`練習効果：${sxStyle(k)}`,sxPct(at(a,()=>staffSp(G,k))),sxPct(at(b,()=>staffSp(G,k))),1]);
  R.push(["週給",fmt(at(a,()=>staffWage(G,k))),fmt(at(b,()=>staffWage(G,k))),0]);return R;}
/* the fighters whose drill this week is hers */
const sxKids=(G,k)=>{const S=STAFF[k];return S&&S.pre?roster(G).filter(f=>f.plan&&(f.plan.preset===S.pre||f.plan.preset===S.pre2)&&!isAway(G,f.id)):[];};
const sxPips=(lv,mx)=>`<span class="sxp" aria-label="${"等級"} ${lv}/${mx}">${Array.from({length:mx},(_,i)=>`<i${i<lv?' class="on"':""}></i>`).join("")}</span>`;
staffCard=function(k,S,h,lk,btn){const lv=staffLv(G,k),aw=staffAway(G,k),C=h&&!aw?courseFor(G,k):null,cr=G.staffCourse&&G.staffCourse[k],mx=DEPT_MAX[deptOf(k)]||0,T=h&&!aw?sxKids(G,k):[],R=C?sxRows(G,k,lv,C.to):null,poor=C&&G.cash<C.c;
  return `<div class="staff sx ${h?"on":""} ${lk?"locked":""} ${S.tier?"t-"+S.tier:""}"><canvas width="84" height="84" data-staff="${k}" aria-label="${S.name}"></canvas>
   <div class="sinfo"><b>${S.name}${h&&sxCan(k)?sxPips(lv,mx):""}</b><span class="role">${S.role}</span><span class="meta">${h&&S.pre?S.desc.replace("+"+Math.round((S.sp||.1)*100)+"%",sxPct(staffSp(G,k))):S.desc}</span><span class="meta">${"給料"} ${fmt(h?staffWage(G,k):Math.round(S.wage*staffPrice(G,k)/100)*100)}${"/週"}${S.fight?` · ${"/ 試合"} ${fmt(S.fight)}`:""}${h?"":` · ${"契約金"} ${fmt(staffFee(G,k))}`}${staffPrice(G,k)>1.01?` <small class="goldt" title="ジムの選手が有名になるほど、上級コーチの報酬も高くなる">×${staffPrice(G,k).toFixed(2)} ジムの名声に応じて</small>`:""}</span></div>${btn}
   ${h&&STAFF[k]&&S.pre&&!aw?`<div class="sxt">${T.length?`<small>${"今週の担当"}</small>${T.slice(0,6).map(f=>faceImg(f,"sm")).join("")}${T.length>6?`<small>+${T.length-6}</small>`:""}`:`<small>${"今週はまだ誰も練習していません"}${sxStyle(k)}</small>`}</div>`:""}
   ${aw?`<div class="sxn go"><b>${"研修中：等級"} ${cr.to}</b><small>${"戻るまで"} ${cr.until-gameWeek(G)} ${"週"}</small></div>`
    :C?`<button class="sxn" data-act="staffcourse" data-v="${k}" ${poor?"disabled":""}><span><b>${"研修に送る：等級"} ${C.to}</b><small>${fmt(C.c)} · ${"不在"} ${C.w} ${"週"}</small></span><span class="sxg">${R.map(([l,a,b,g])=>`<small>${l}</small><b class="${g?"g":""}">${a}<i>▸</i>${b}</b>`).join("")}</span></button>`
    :h&&sxCan(k)&&lv>=mx?`<div class="sxn top"><b>${"最高等級"}</b></div>`:""}</div>`;};
/* ---------- back from the course ---------- */
const SX_SAY={kati:"{n}、おかえりなさい！毎朝同じ技を練習して待ってました。新しいこと、何を教えてくれますか？",mali:"{n}〜！お菓子、半分とっておきました…もう半分は、つい食べちゃいました",rin:"修了証の番号は何番ですか？新しい技術のページをすべてコピーさせてください",ploy:"いない間、誰も私のフォームを直してくれなかった…。戻ってきてよかった",fah:"{n}！待ってる間に新技を考えた！…クルー・デーンは禁止だって。どう思う？"};
staffBackScene=function(done){if(G&&G.casual){done();return;}const Q=(G.staffBackQ||[]).filter(k=>anyStaff(k));G.staffBackQ=[];if(!Q.length){done();return;}const L=Q.slice(0,2),st=[];
  for(const k of L){const S=anyStaff(k),lv=staffLv(G,k),T=sxKids(G,k).filter(f=>SX_SAY[f.id]),who=T[0]||roster(G).find(f=>SX_SAY[f.id]&&!isAway(G,f.id));
    st.push({n:"nar",t:`${S.name}研修から戻った。手には ${lv} の修了証`});if(who)st.push({n:who.id,f:"happy",l:"train",t:SX_SAY[who.id].replace("{n}",S.name)});
    st.push({n:"coach",t:lv>=5?`ムエタイ指導者の公式資格だ！ うちのジムには今まで一人もいなかった。今夜はワシのおごりだ`:lv>=3?`そんなに勉強してきたなら、明日は子どもたちに見本を見せてやれよ`:`おかえり。いない間、ジムが静かすぎたよ`});}
  save();playScene(st,()=>{UI.sxNext=done;UI.modal={type:"stback",ks:L,i:0};render();sxShow();},{bg:"gym",look:"train"});};
XMODAL.stback=M=>{const k=M.ks[M.i],S=anyStaff(k);if(!S)return {body:"",foot:true};const lv=staffLv(G,k),mx=DEPT_MAX[deptOf(k)],R=sxRows(G,k,lv-1,lv),T=sxKids(G,k);
  return {foot:false,body:`<div class="sxb"><i class="sxr" aria-hidden="true"></i><h2>${"昇格：等級"} ${lv}!</h2><canvas width="150" height="150" data-staff="${k}"></canvas><b class="sxnm">${S.name}</b>${sxPips(lv,mx)}<div class="sxrow">${R.map(([l,a,b,g])=>`<p class="${g?"g":""}"><span>${l}</span><s>${a}</s><i>▸</i><b>${b}</b></p>`).join("")}</div>
   ${T.length?`<div class="sxt"><small>${"すぐに効果が出る："}</small>${T.slice(0,6).map(f=>faceImg(f,"sm")).join("")}</div>`:STAFF[k]?`<p class="meta">${"練習メニューを組む"}${sxStyle(k)} ${"誰かに付けると効果が出ます"}</p>`:""}</div><div class="mfoot"><button class="btn primary big" data-act="stbackgo">${"いいね"}</button></div>`};};
function sxShow(){const e=document.querySelector(".sxb");if(!e)return;AU.sfx("champ");buzz([20,40,60]);if(JUICE_RM()||typeof mcAnim!=="function")return;const c=e.querySelector("canvas"),q=[...e.querySelectorAll(".sxp i.on")].pop();mcAnim(c,[{translate:"0 40px",scale:".6"},{translate:"0 -16px",scale:"1.12",offset:.6},{translate:"0 0",scale:"1"}],{duration:480,easing:"ease-out"});
  if(q)mcAnim(q,[{scale:"0"},{scale:"0",offset:.5},{scale:"2.2",offset:.8},{scale:"1"}],{duration:900});[...e.querySelectorAll(".sxrow b")].forEach((b,i)=>mcAnim(b,[{opacity:0,scale:".4"},{opacity:0,scale:".4",offset:.6},{opacity:1,scale:"1.3",offset:.85},{opacity:1,scale:"1"}],{duration:800+i*220}));
  const r=c.getBoundingClientRect();setTimeout(()=>{if(e.isConnected&&typeof grConf==="function")grConf(r.left+r.width/2,r.top+r.height*.4,26);},280);}
ACT.stbackgo=()=>{const M=UI.modal;if(M&&M.type==="stback"&&M.i+1<M.ks.length){M.i++;render();sxShow();return;}UI.modal=null;const d=UI.sxNext;UI.sxNext=null;AU.sfx("ui");if(d)d();else render();};
{const _c=ACT.closeModal;ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="stback"){ACT.stbackgo();return;}return _c.apply(this,arguments);};}
