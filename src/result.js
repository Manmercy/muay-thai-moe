/* ================= v1.91.561 (Man, 27 Dec 2026, with a marked-up picture of the loss page) =================
   "1 the ring stays the same size, always full, never shrunk · 2 everything fits the screen and the next button can be pressed at once, no scrolling ·
    in this order: won or lost, the score, three reasons (the real main ones first), the graph, then review on the left and next on the right" */

/* ---------- what each thing was worth ---------- */
/* While the bout is on, copies of the two fighters box it again a few dozen times with one thing changed (no style edge, her weakest group brought level, rested, scouted…).
   How much the win rate moves is that thing's weight, so the first reason on the page is the one that mattered most. Two bouts at a time, nothing the fight uses is touched. */
const WI_N=36;
function wiTasks(U){const b=U.b,A=G.F[b.a],B=G.F[b.b],cp=(f,o)=>({...f,a:{...f.a},...o}),T=[["base",cp(A),cp(B)]];if(!A||!B||!A.a||!B.a)return null;
  if(styleEdge(fightStyle(A),fightStyle(B))!==0)T.push(["style",cp(A),cp(B),1]);
  const av=(f,ks)=>ks.reduce((t,k)=>t+(f.a[k]||0),0)/ks.length;
  for(const [n,ks] of ATTR_GROUPS){const d=av(B,ks)-av(A,ks);if(Math.abs(d)<.8)continue;const me=cp(A);for(const k of ks)me.a[k]=Math.max(1,(me.a[k]||0)+d);T.push([(d>0?"up:":"dn:")+n,me,cp(B)]);}
  if(Math.abs((B.vet||0)-(A.vet||0))>=.4)T.push(["vet",cp(A),cp(B,{vet:A.vet||0})]);
  if((A.fatigue||0)>=15)T.push(["fat",cp(A,{fatigue:0}),cp(B)]);
  T.push(["scout",cp(A,{counterPrep:!A.counterPrep}),cp(B)]);return T;}
function* wiRun(U,J){const T=J.T,b=U.b,seat=styleEdge;for(let i=0;i<WI_N;i++)for(const t of T){if(t[3])styleEdge=()=>0;try{const F=newFight(t[1],t[2],{seed:7001+i*37,rounds:b.rounds||3,planA:U.plan});while(!F.over){F.A.instr=aiCorner(F,F.A,F.B);F.B.instr=aiCorner(F,F.B,F.A);fightRound(F);}
    const w=F.result.win,x=F.A.dmgDealt,y=F.B.dmgDealt;J.w[t[0]]=(J.w[t[0]]||0)+(w==="A"?1:w==="D"?.5:0);J.s[t[0]]=(J.s[t[0]]||0)+(x+y?x/(x+y):.5);J.n[t[0]]=(J.n[t[0]]||0)+1;}finally{styleEdge=seat;}yield;}}
function wiStart(U){try{if(!U||!U.F||U.brawl||U.tape||U.wi)return;const T=wiTasks(U);if(!T)return;const J=U.wi={T,w:{},s:{},n:{},ft:Math.round(G.F[U.b.a].fatigue||0)};J.g=wiRun(U,J);
  const step=()=>{if(UI.fight!==U||J.done||U.stage==="done")return;if(document.hidden){setTimeout(step,900);return;}try{for(let i=0;i<2;i++)if(J.g.next().done){J.done=1;return;}}catch(e){J.done=J.bad=1;return;}setTimeout(step,70);};setTimeout(step,1500);}catch(e){}}
/* the bout is over: finish what is left for a moment (a skipped fight has had no time), then read the weights */
function wiEnd(U){const J=U&&U.wi;if(!J||!U.F)return;try{const t=performance.now();while(!J.done&&performance.now()-t<140)if(J.g.next().done)J.done=1;}catch(e){J.bad=1;}
  const W=U.F.wi={ft:J.ft};if(J.bad||(J.n.scout||0)<8)return;
  /* against someone far stronger (or weaker) the win rate sits at the floor whatever changes, so there the share of the damage speaks instead */
  const p=J.w.base/J.n.base,q=J.s.base/J.n.base,c=clamp(4*p*(1-p),0,1);for(const k in J.w)if(k!=="base")W[k]=(J.w[k]/J.n[k]-p)*c+(J.s[k]/J.n[k]-q)*2.6*(1-c);}
/* a tenth of the win rate = 1 point; without a measurement the old fixed weight stands. sg −1 = something that helped us */
const wiW=(F,k,d,sg)=>{const v=F&&F.wi&&F.wi[k];return v==null?d:Math.max(.05,v*10*(sg||1));};
{const _fs=fightStart;fightStart=function(quick){const U=UI.fight,r=_fs.apply(this,arguments);if(!quick)wiStart(U);return r;};
 const _fe=fightEnd;fightEnd=function(){wiEnd(UI.fight);return _fe.apply(this,arguments);};}

/* ---------- why she won ---------- */
function winWhy(F,U){try{const A=F.A,B=F.B,me=A.f,op=B.f,W=[],WN={punch:"หมัด",kick:"เตะ",knee:"เข่า",elbow:"ศอก"},ko=/KO/.test(F.result.type);
  if(A.fst&&B.fst&&styleEdge(A.fst,B.fst)>0)W.push([wiW(F,"style",2.6,-1),`ได้ทาง: ${FSTYLE[A.fst]}ชนะสาย${FSTYLE[B.fst]}`]);
  if(B.kd)W.push([1.3*B.kd+(ko?3:0),ko?"ต่อยเขาล้มจนลุกไม่ขึ้น":"ต่อยเขาล้มได้",`${B.kd} ครั้ง`]);
  if(A.landed>B.landed)W.push([(A.landed-B.landed)/A.landed*2.6,"เข้าเป้ามากกว่าเขา",`${A.landed} : ${B.landed}`]);
  const av=(f,ks)=>ks.reduce((t,k)=>t+(f.a[k]||0),0)/ks.length;for(const [n,ks] of ATTR_GROUPS){const d=av(me,ks)-av(op,ks);if(d>=.8)W.push([wiW(F,"dn:"+n,d/3,-1),`${n}เหนือกว่าเขา`,`+${Math.round(d*10)/10}`]);}
  if(A.counterPrep)W.push([wiW(F,"scout",1.4,-1),"ซ้อมแก้ทางเขามาก่อน"]);if(A.peak)W.push([1.2,"ขึ้นเวทีด้วยฟอร์มพีค"]);
  if(B.sta<30&&A.sta>B.sta)W.push([1+(30-B.sta)/30*1.2,"เขาหมดแรงก่อนเรา",`${Math.round(A.sta)}% : ${Math.round(B.sta)}%`]);
  if(A.rageUsed)W.push([1.5,"โหมดเลือดเดือดพลิกเกม"]);if(U.careOK)W.push([.35*U.careOK,"ดูแลมุมเวทีได้ถูก",`${U.careOK} ครั้ง`]);
  const w=Object.entries(A.wl||{}).sort((a,b)=>b[1]-a[1])[0];if(w&&w[1]>=3)W.push([.7,`${WN[w[0]]}ได้ผลที่สุด`,`${w[1]} ครั้ง`]);
  const C=F.cards||[],wr=C.filter(c=>c[0]>c[1]).length,pa=A.thrown?A.landed/A.thrown:0,pb=B.thrown?B.landed/B.thrown:0;if(wr&&!ko&&wr>C.length-wr)W.push([.6,"ชนะยกมากกว่า",`${wr} : ${C.filter(c=>c[1]>c[0]).length}`]);
  if(pa-pb>=.08&&A.thrown>=8)W.push([(pa-pb)*5,"ออกอาวุธแม่นกว่าเขา",`${Math.round(pa*100)}% : ${Math.round(pb*100)}%`]);if(B.sta>=30&&A.sta-B.sta>=4)W.push([.5,"แรงเหลือมากกว่าเขา",`${Math.round(A.sta)}% : ${Math.round(B.sta)}%`]);
  if(W.length<3&&A.hp/(A.hp0||100)>B.hp/(B.hp0||100)+.05)W.push([.3,"เจ็บตัวน้อยกว่าเขา"]);
  return W.sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x.slice(1));}catch(e){return [];}}
/* the short thing to do about each reason; the full advice is in the review */
/* of the styles that beat hers, one our fighter has a skill line for */
const fixSty=F=>{const ok=Object.keys(FSTYLE_BEATS).filter(s=>FSTYLE_BEATS[s].includes(F.B.fst));let L=[];try{L=(styleLines(G.F[F.A.f.id])||[]).map(x=>x.st);}catch(e){}return ok.find(s=>L.includes(s))||ok[0];};
function whyFix(x,F){const D=x[4]||{};return D.k==="style"?`ลองสาย${FSTYLE[fixSty(F)]}`
  :D.s?`ฝึก${ATTR_LABEL[D.s]}`:D.k==="sta"?`ฝึก${ATTR_LABEL.stamina}`:D.k==="stat"?`ฝึก${D.g}`:D.k==="lvl"?"เก็บเลเวลก่อน":D.k==="vet"?"เลือกคู่ใกล้ฝีมือเรา":D.k==="tape"?"ดูเทป ซ้อมแก้ทาง":D.k==="ctr"?"ซ้อมแก้ทาง":D.k==="fat"?"พักก่อนชก":D.k==="acc"?"สั่งรอจังหวะ":D.k==="less"?"ฝึกอาวุธที่ถนัด":"ขอแก้มือได้";}
/* ---------- the gaps that counted, largest first ---------- */
function resGaps(F,win){const A=F.A,B=F.B,me=A.f,op=B.f,s=win?1:-1,r1=x=>Math.round(x*10)/10,W=[],pc=S=>S.thrown?Math.round(S.landed/S.thrown*100):0,put=(w,n,a,b,u)=>{const d=(a-b)*s;if(d>0)W.push([w(d,Math.max(a,b,1)),n,a,b,u||""]);};
  if(A.kd!==B.kd)W.push([(B.kd-A.kd)*s>0?2.4+Math.abs(A.kd-B.kd):.3,"ล้ม",A.kd,B.kd,"",1]);
  put((d,m)=>d/m*3,"เข้าเป้า",A.landed,B.landed);put((d)=>d/100*2.6,"แรงเหลือ",Math.round(A.sta),Math.round(B.sta),"%");put(d=>d/2.5,"ฝีมือรวม",r1(effOvr(G,me)),r1(effOvr(G,op)));put(d=>d/18,"ความแม่น",pc(A),pc(B),"%");
  const all=[["เข้าเป้า",A.landed,B.landed,""],["ความแม่น",pc(A),pc(B),"%"],["แรงเหลือ",Math.round(A.sta),Math.round(B.sta),"%"]];
  const L=W.sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x.slice(1));for(const x of all)if(L.length<3&&!L.some(y=>y[0]===x[0]))L.push(x);return L;}
const resRounds=C=>C.length?`<p class="rsr">${C.map((c,i)=>`<span class="${c[0]>c[1]?"w":c[0]<c[1]?"l":""}"><small>ยก ${i+1}</small><b>${c[0]}–${c[1]}</b></span>`).join("")}</p>`:"";
/* ---------- the page ---------- */
const resType=r=>String(r.type).replace(/^ชนะ/,"").replace("\u52dd\u3061","").replace("Decision win","Decision");
function resCard(F,U){const r=F.result,win=r.win==="A",draw=r.win==="D",C=F.cards||[],ko=/KO/.test(r.type)&&(/TKO/.test(r.type)?"TKO":"KO"),dt=(/\((.+)\)/.exec(r.type)||[])[1],sum=i=>C.reduce((n,c)=>n+c[i],0),pts=C.length&&r.score&&!r.street;
  const L=win?winWhy(F,U):lossWhy(F).map(x=>[x[3]||x[0],whyFix(x,F)]),D=resGaps(F,!!win);if(!U.resAt)U.resAt=performance.now();const el=((performance.now()-U.resAt)/1000).toFixed(2);
  const bar=([n,a,b,u,bad],i)=>{const m=Math.max(a,b,1),w=v=>Math.max(2,Math.round(v/m*100));return `<div class="rsd" style="--i:${i}"><b class="ptA">${a}${u}</b><i class="a"><u style="width:${w(a)}%"></u></i><span>${n}</span><i class="b"><u style="width:${w(b)}%"></u></i><b class="ptB">${b}${u}</b></div>`;};
  const S=typeof boutSay==="function"?boutSay(U):null,say=S?herSayHTML(S):""; /* the last two rows only show where the screen has room for them */
  return `<div class="result px rsx ${win?"win":draw?"draw":"lose"}${U.resT?" t"+U.resT:""}" style="--el:${el}s">
   <div class="rsh"><b class="rsw">${win?"ชนะ!":draw?"เสมอ":"แพ้"}</b><b class="rss">${pts?`<i class="ptA" data-roll="${sum(0)}">${sum(0)}</i><s>–</s><i class="ptB" data-roll="${sum(1)}">${sum(1)}</i>`:ko?`<i class="ko">${ko}</i>`:""}</b><span class="rst"><small>${ko&&!pts?`${dt?esc(dt)+" · ":""}ยก ${r.round}`:pts&&!draw&&sum(0)===sum(1)?(win?"แต้มเท่า เราเหนือกว่า":"แต้มเท่า เขาเหนือกว่า"):esc(resType(r).replace(/ *\(.+\)$/,""))}</small>${U.res&&U.res.pay?`<b class="rsm">+${fmt(U.res.pay)}</b>`:""}</span></div>
   <div class="rsy"><h4><span>${win?"เหตุผลที่ชนะ":draw?"เหตุผลที่ยังไม่ชนะ":"เหตุผลที่แพ้"}</span>${win||!L.length?"":"<span>แก้ยังไง</span>"}</h4><ol>${L.map(([t,x],i)=>`<li style="--i:${i}"><i>${i+1}</i><span>${esc(t)}</span>${x?`<em>${esc(x)}</em>`:""}</li>`).join("")}</ol></div>
   <div class="rsg">${D.map(bar).join("")}</div>
   ${resRounds(C)}${say}
   <div class="ctrl frgo rsb"><button class="btn" data-act="frev">ทบทวน</button><button class="btn primary" data-act="fdone">ถัดไป ▸</button></div></div>`;}
/* everything else about the bout: round by round, what worked, what Kru and Rin say, the full log */
function resReview(F,U){const r=F.result,me=G.F[U.b.a],op=G.F[U.b.b],C=F.cards||[],acc=s=>s.thrown?Math.round(s.landed/s.thrown*100)+"%":"—",last=G.losses&&G.losses[G.losses.length-1],lost=r.win==="B"&&last&&last.a===me.id&&last.b===U.b.b;
  const log=`<details class="logd" ${UI.logOpen?"open":""} ontoggle="UI.logOpen=this.open"><summary>บันทึกการชกทั้งหมด</summary><div class="flog">${U.shown.map(l=>l.rd?`<div class="rd">${l.rd}</div>`:`<div class="${l.s}">${esc(l.t||"")}</div>`).join("")}</div></details>`;
  const S=typeof boutSay==="function"?boutSay(U):null,say=S?herSayHTML(S):"";
  const body=lost?lossBody(last):`<h3>ทบทวน: ${esc(me.name)} vs ${esc(op.name)}</h3>${resRounds(C)}
   <ul class="insight">${fightInsight(F,U)}</ul><div class="rs3">${[["เข้าเป้า",`${F.A.landed}/${F.A.thrown}`,`${F.B.landed}/${F.B.thrown}`],["ความแม่น",acc(F.A),acc(F.B)],["ถูกนับ",F.A.kd,F.B.kd]].map(([t,a,b])=>`<div><small>${t}</small><span><b class="num ptA">${a}</b><i>:</i><b class="num ptB">${b}</b></span></div>`).join("")}</div>
   ${coachOn()?`<div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${coachNote(F,me)}</span></div>`:""}${G.F.rin.camp==="player"&&me.id!=="rin"?`<div class="ctip big"><img src="${faceSrc("rin","happy")}" alt=""><span><b>ริน:</b> ${rinNote(F)}</span></div>`:""}`;
  return `<div class="fpop"><div class="fpop-in px">${body}${say}${log}<button class="btn primary rsx-c" data-act="frev">ปิด</button></div></div>`;}
/* whatever the language or the screen, the page fits: one notch tighter at a time until it does */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const U=UI.fight;if(U&&U.stage==="done"&&!U.brawl){const e=document.querySelector(".rsx");if(e){if(U.resW!==innerWidth+"x"+innerHeight){U.resW=innerWidth+"x"+innerHeight;U.resT=0;e.classList.remove("t1","t2","t3");}
   while((U.resT||0)<3&&e.scrollHeight>e.clientHeight+1){e.classList.remove("t"+U.resT);U.resT=(U.resT||0)+1;e.classList.add("t"+U.resT);}}}}catch(e){}return r;};
 addEventListener("resize",()=>{const U=UI.fight;if(U&&U.stage==="done"&&!U.brawl)render();});}
