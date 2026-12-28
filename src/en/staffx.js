/* ================= v1.91.567 (Man, 28 Dec 2026): "look at the staff too — does anybody upgrade them, what do they get for it? make it fun and interesting" =================
   Since 11 Dec 19 devices hired a coach and 5 ever sent one on a course: the price and the empty chair were plain to see, the gain was not. So:
   · a hired coach shows her grade as five pips, who she is teaching this week, and in one line what the next grade changes — from what to what
   · back from the course: a short scene with the girl she teaches, then a card that counts the old numbers up to the new ones
   No bonus, price or wage of a course is changed. Two coaches had no number a course could raise (Aunt Jan's massage, Ajarn Wit's tapes): it cost 440,000 and a doubled wage for nothing.
   They no longer go, and anyone who already paid gets the old wage back. */
const sxCan=k=>!!(KIDS[k]||(STAFF[k]&&STAFF[k].pre));
const sxAt=(G,k,lv,fn)=>{const o=G.staffLv;try{G.staffLv={...(o||{}),[k]:lv};return fn();}finally{if(o)G.staffLv=o;else delete G.staffLv;}};
const sxPct=v=>`+${Math.round(v*100)}%`;
const SX_ST={punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow",defense:"Defense-Counter",cond:"Fitness",prep:"Fight prep"};
const sxStyle=k=>{const S=STAFF[k];return S&&S.pre?[S.pre,S.pre2].filter(Boolean).map(p=>SX_ST[p]||p).join("-"):"";};
/* what one grade gives: [label, before, after, better?] */
function sxRows(G,k,a,b){const at=(lv,fn)=>sxAt(G,k,lv,fn),R=[];if(KIDS[k])R.push(["Kids' places",KIDS[k].seats+(a-1)*2,KIDS[k].seats+(b-1)*2,1]);else R.push([`Training: ${sxStyle(k)}`,sxPct(at(a,()=>staffSp(G,k))),sxPct(at(b,()=>staffSp(G,k))),1]);
  R.push(["Weekly wage",fmt(at(a,()=>staffWage(G,k))),fmt(at(b,()=>staffWage(G,k))),0]);return R;}
/* the fighters whose drill this week is hers */
const sxKids=(G,k)=>{const S=STAFF[k];return S&&S.pre?roster(G).filter(f=>f.plan&&(f.plan.preset===S.pre||f.plan.preset===S.pre2)&&!isAway(G,f.id)):[];};
const sxPips=(lv,mx)=>`<span class="sxp" aria-label="${"grade"} ${lv}/${mx}">${Array.from({length:mx},(_,i)=>`<i${i<lv?' class="on"':""}></i>`).join("")}</span>`;
staffCard=function(k,S,h,lk,btn){const lv=staffLv(G,k),aw=staffAway(G,k),C=h&&!aw?courseFor(G,k):null,cr=G.staffCourse&&G.staffCourse[k],mx=DEPT_MAX[deptOf(k)]||0,T=h&&!aw?sxKids(G,k):[],R=C?sxRows(G,k,lv,C.to):null,poor=C&&G.cash<C.c;
  return `<div class="staff sx ${h?"on":""} ${lk?"locked":""} ${S.tier?"t-"+S.tier:""}"><canvas width="84" height="84" data-staff="${k}" aria-label="${S.name}"></canvas>
   <div class="sinfo"><b>${S.name}${h&&sxCan(k)?sxPips(lv,mx):""}</b><span class="role">${S.role}</span><span class="meta">${h&&S.pre?S.desc.replace("+"+Math.round((S.sp||.1)*100)+"%",sxPct(staffSp(G,k))):S.desc}</span><span class="meta">${"Wages"} ${fmt(h?staffWage(G,k):Math.round(S.wage*staffPrice(G,k)/100)*100)}${"/wk"}${S.fight?` · ${"a fight"} ${fmt(S.fight)}`:""}${h?"":` · ${"Signing fee"} ${fmt(staffFee(G,k))}`}${staffPrice(G,k)>1.01?` <small class="goldt" title="The more famous your fighters, the more top coaches ask">×${staffPrice(G,k).toFixed(2)} for the camp's fame</small>`:""}</span></div>${btn}
   ${h&&STAFF[k]&&S.pre&&!aw?`<div class="sxt">${T.length?`<small>${"Teaching this week"}</small>${T.slice(0,6).map(f=>faceImg(f,"sm")).join("")}${T.length>6?`<small>+${T.length-6}</small>`:""}`:`<small>${"Nobody is on this drill this week"}${sxStyle(k)}</small>`}</div>`:""}
   ${aw?`<div class="sxn go"><b>${"On a course: grade"} ${cr.to}</b><small>${"back in"} ${cr.until-gameWeek(G)} ${"weeks"}</small></div>`
    :C?`<button class="sxn" data-act="staffcourse" data-v="${k}" ${poor?"disabled":""}><span><b>${"Send on a course: grade"} ${C.to}</b><small>${fmt(C.c)} · ${"Away"} ${C.w} ${"weeks"}</small></span><span class="sxg">${R.map(([l,a,b,g])=>`<small>${l}</small><b class="${g?"g":""}">${a}<i>▸</i>${b}</b>`).join("")}</span></button>`
    :h&&sxCan(k)&&lv>=mx?`<div class="sxn top"><b>${"Top grade"}</b></div>`:""}</div>`;};
/* ---------- back from the course ---------- */
const SX_SAY={kati:"{n} is back! I practised the same move every morning. What new things will you teach me?",mali:"{n}~! I saved half the sweets for you …the other half I ate by accident",rin:"What is the certificate number? I'd like a copy of every new technique page",ploy:"While you were gone nobody dared fix my form …Good that you're back",fah:"{n}! I came up with a new move while waiting! …Kru Daeng says it's banned. What do you say?"};
staffBackScene=function(done){if(G&&G.casual){done();return;}const Q=(G.staffBackQ||[]).filter(k=>anyStaff(k));G.staffBackQ=[];if(!Q.length){done();return;}const L=Q.slice(0,2),st=[];
  for(const k of L){const S=anyStaff(k),lv=staffLv(G,k),T=sxKids(G,k).filter(f=>SX_SAY[f.id]),who=T[0]||roster(G).find(f=>SX_SAY[f.id]&&!isAway(G,f.id));
    st.push({n:"nar",t:`${S.name} is back from the course with a grade ${lv} certificate`});if(who)st.push({n:who.id,f:"happy",l:"train",t:SX_SAY[who.id].replace("{n}",S.name)});
    st.push({n:"coach",t:lv>=5?`A certified Muay Thai master! Our camp's never had one. Dinner's on me tonight.`:lv>=3?`With all that learning, show the kids tomorrow.`:`Welcome back. The camp was too quiet without you.`});}
  save();playScene(st,()=>{UI.sxNext=done;UI.modal={type:"stback",ks:L,i:0};render();sxShow();},{bg:"gym",look:"train"});};
XMODAL.stback=M=>{const k=M.ks[M.i],S=anyStaff(k);if(!S)return {body:"",foot:true};const lv=staffLv(G,k),mx=DEPT_MAX[deptOf(k)],R=sxRows(G,k,lv-1,lv),T=sxKids(G,k);
  return {foot:false,body:`<div class="sxb"><i class="sxr" aria-hidden="true"></i><h2>${"Promoted to grade"} ${lv}!</h2><canvas width="150" height="150" data-staff="${k}"></canvas><b class="sxnm">${S.name}</b>${sxPips(lv,mx)}<div class="sxrow">${R.map(([l,a,b,g])=>`<p class="${g?"g":""}"><span>${l}</span><s>${a}</s><i>▸</i><b>${b}</b></p>`).join("")}</div>
   ${T.length?`<div class="sxt"><small>${"Works at once for"}</small>${T.slice(0,6).map(f=>faceImg(f,"sm")).join("")}</div>`:STAFF[k]?`<p class="meta">${"Set training"}${sxStyle(k)} ${"someone, then it counts"}</p>`:""}</div><div class="mfoot"><button class="btn primary big" data-act="stbackgo">${"Great"}</button></div>`};};
function sxShow(){const e=document.querySelector(".sxb");if(!e)return;AU.sfx("champ");buzz([20,40,60]);if(JUICE_RM()||typeof mcAnim!=="function")return;const c=e.querySelector("canvas"),q=[...e.querySelectorAll(".sxp i.on")].pop();mcAnim(c,[{translate:"0 40px",scale:".6"},{translate:"0 -16px",scale:"1.12",offset:.6},{translate:"0 0",scale:"1"}],{duration:480,easing:"ease-out"});
  if(q)mcAnim(q,[{scale:"0"},{scale:"0",offset:.5},{scale:"2.2",offset:.8},{scale:"1"}],{duration:900});[...e.querySelectorAll(".sxrow b")].forEach((b,i)=>mcAnim(b,[{opacity:0,scale:".4"},{opacity:0,scale:".4",offset:.6},{opacity:1,scale:"1.3",offset:.85},{opacity:1,scale:"1"}],{duration:800+i*220}));
  const r=c.getBoundingClientRect();setTimeout(()=>{if(e.isConnected&&typeof grConf==="function")grConf(r.left+r.width/2,r.top+r.height*.4,26);},280);}
ACT.stbackgo=()=>{const M=UI.modal;if(M&&M.type==="stback"&&M.i+1<M.ks.length){M.i++;render();sxShow();return;}UI.modal=null;const d=UI.sxNext;UI.sxNext=null;AU.sfx("ui");if(d)d();else render();};
{const _c=ACT.closeModal;ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="stback"){ACT.stbackgo();return;}return _c.apply(this,arguments);};}
