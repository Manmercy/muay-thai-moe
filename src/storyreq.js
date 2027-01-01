/* ================= v1.91.629 (Benz 22 · Man, 1 Jan 2027: "make it complete: what it is, the conditions, and an animation when it unlocks") =================
   Every stage of the story map says what it still needs (✓ done, ○ not yet, with the number now) and what it gives; a stage finished since the last look is unlocked in front of the player:
   the road fills up to it, it pops with pixels, then the pin drops on the next one. */
const sqWk=(G,w)=>[(G.season||1)>1||G.week>=w,(G.season||1)>1?`ถึงสัปดาห์ ${w}`:`ถึงสัปดาห์ ${w} (ตอนนี้ ${G.week})`];
const sqIn=(G,id,t)=>[saArcIn(G,id),t],sqWait=n=>n>0?[false,`รออีก ${n} สัปดาห์`]:null;
const sqTg=(G,w)=>{const t=typeof tgT==="function"?tgT(G):0;return sqWait(Number.isFinite(t)&&t>=0?w-t:0);};
const SM_REQ={
 kati_why:G=>[sqWk(G,3)],first_win:G=>[[saArcWins(G)>=1,"ชนะ 1 ไฟต์"]],rival_meet:G=>[sqWk(G,3)],
 mali_meet:G=>[[saArcSeenK(G,"mali_meet"),"พบมะลิที่งานวัด"],sqWk(G,14),sqIn(G,"mali","เซ็นสัญญาที่ ค่าย ▸ บุคลากร")],
 rin_meet:G=>[sqWk(G,14),[saArcSeenK(G,"rin_meet"),"พบริน"],sqIn(G,"rin","เซ็นสัญญาที่ ค่าย ▸ บุคลากร")],
 qual_result:G=>{const r=(G.season||1)===1&&G.week<=21&&typeof nbRank==="function"?nbRank():null;return [r?[r<=4,`ติด 4 อันดับแรกของตำบล (ตอนนี้ ${r})`]:null,sqWk(G,21)];},
 ploy_river:G=>[sqWk(G,24)],district_mid:G=>[sqWk(G,36)],semi_result:G=>[sqWk(G,44),[false,"ติดอันดับที่ได้ไปชิงแชมป์จังหวัด"]],
 final_result:G=>[sqWk(G,49),[false,"ชนะรอบรอง แล้วชนะรอบชิง"]],night_final:G=>[[false,"ชนะพลอยในศึกชิงแชมป์จังหวัด"]],
 fah_join:G=>[[(G.season||1)>2||(G.season||1)===2&&G.week>=10,"ปีที่ 2 สัปดาห์ 10"],[(G.season||1)>2||((G.F.fah||{}).bond||0)>=40,`ความสนิทกับฟ้า ${Math.round((G.F.fah||{}).bond||0)}/40`]],
 ploy_join:G=>[[typeof pv==="function"&&pv(G)>=3,`ใจของพลอย ${typeof pv==="function"?pv(G):0}/3 · ดูได้ในหน้าตัวละคร`]],
 tg_gate:G=>[sqIn(G,"fah","ฟ้าอยู่ค่ายเรา"),sqTg(G,1)],tg_contract:G=>[[saArcSeenK(G,"tg_gate"),"พยัคฆ์ทองมาท้าชนแล้ว"],sqTg(G,4)],
 tg_smear:G=>[[saArcTgN(G)>=2,"ท้าชนครบ 2 คู่"],sqTg(G,17)],tg_final:G=>[[saArcTgN(G)>=4,`ท้าชนครบ 4 คู่ (ตอนนี้ ${saArcTgN(G)})`],[roster(G).length>=3,"มีนักมวยพร้อมชก 3 คน"],sqTg(G,34)],
 tg_after:G=>[[saArcSeenK(G,"tg_final"),"ได้รับคำท้าศึกปิดบัญชี"],[false,"ชนะ 2 ใน 3 คู่"]],
 vec_home:G=>[[saArcSeenK(G,"vec_arrive"),"ไพลินมาถึงแล้ว"],[!isAway(G,"ploy"),"พลอยอยู่ที่ค่าย"]],vec_lab:G=>[[saArcSeenK(G,"vec_home"),"ผ่านด่าน บ้านของสองพี่น้อง"],[!isAway(G,"ploy"),"พลอยอยู่ที่ค่าย"]],
 vec_after:G=>[[!!(G.vec&&G.vec.finOn),"นัดศึกสองพี่น้องแล้ว"],[false,"ชนะไพลิน"]]};
/* what it gives: only what the game really does */
const SM_GIVE={first_win:"เงิน ชื่อเสียง และอันดับขึ้น",mali_meet:"นักมวยคนที่ 2 และระบบคู่ซ้อม",rin_meet:"นักมวยคนที่ 3",qual_result:"ไปแข่งระดับอำเภอ",fah_join:"ฟ้าเข้าค่าย",ploy_join:"พลอยเข้าค่าย"};
function smReq(n,i){const A=STORY_ARCS[n-1],st=saArcSt(G,n),o=st[i],x=o&&o.x;if(!x||o.d)return "";let L=[];
  try{const f=SM_REQ[x.ev];if(f)L=f(G).filter(Boolean);}catch(e){}
  if(A.fork){if(!x.ln&&!x.opt&&!x.side&&i>0){const p=st.slice(0,i).reverse().find(q=>!q.x.opt&&!q.x.side&&!q.x.ln);if(p&&!p.d)L.unshift([false,p.x.sp?"ผ่านด่านก่อนหน้า":`ผ่านด่าน "${p.x.t}"`]);}}
  else{let p=i-1;while(p>=0&&(st[p].x.opt||st[p].x.side))p--;if(p>=0&&!st[p].d&&!L.some(r=>!r[0]&&/รออีก/.test(r[1])))L.unshift([false,`ผ่านด่าน ${p+1} ให้ได้ก่อน`]);}
  if(x.prog&&!L.length){try{const g=x.prog(G);if(g)L.push([false,`คืบหน้า ${g}`]);}catch(e){}}
  const last=st.map(q=>!q.x.opt&&!q.x.side).lastIndexOf(true)===i,nA=STORY_ARCS[n],gv=last&&nA&&!nA.soon?`เปิดเรื่องต่อไป Arc ${n+1}`:SM_GIVE[x.ev]||"";
  return `${L.length?`<ul class="smreq in">${L.map(r=>`<li class="${r[0]?"ok":""}"><i>${r[0]?"✓":"○"}</i>${esc(r[1])}</li>`).join("")}</ul>`:""}${gv?`<p class="smgv"><b>ได้</b> ${esc(gv)}</p>`:""}`;}
/* nothing to press while the only thing left is the calendar */
function smWait(x){if(x.k!=="s")return false;try{const f=SM_REQ[x.ev];return !!f&&f(G).filter(Boolean).some(r=>!r[0]&&/ถึงสัปดาห์|รออีก/.test(r[1]));}catch(e){return false;}}
/* ---- the unlocking ---- */
const smDone=n=>saArcSt(G,n).map((o,i)=>o.d?i:-1).filter(i=>i>=0);
function smFresh(n){const S=G.smAn=G.smAn||{},now=smDone(n),was=S[n];S[n]=now;if(!was)return (G.season||1)===1&&n===1&&G.week<=14?now.slice(-2):[];return now.filter(i=>!was.includes(i));}
function smUnlock(m){const W=document.querySelector(".smroad");if(!W||!m)return;const n=m.n||saCurArc(G);if(m.an===n)return;m.an=n;let L=[];try{L=smFresh(n).slice(-3);save();}catch(e){return;}
  const op=saCurArc(G),T=G.smTab||0;G.smTab=op;if(T&&op>T){const t=document.querySelector(`.smtab[data-v="${op}"]`);if(t)t.classList.add("unl");}
  if(!L.length||JUICE_RM())return;const N=[...W.querySelectorAll(".smnode")],now=W.querySelector(".smnode.now"),P=W.querySelector(".smpd"),el=i=>N.find(b=>+b.dataset.v===i);
  W.classList.add("anim");if(now)now.classList.add("pre");L.forEach(i=>{const b=el(i);if(b)b.classList.add("pre");});
  /* the gold road is uncovered from the last stage seen to the newest one */
  if(P&&!STORY_ARCS[n-1].fork){const len=P.getTotalLength(),k=N.filter(b=>b.classList.contains("ok")).length,a=len*Math.max(0,1-L.length/Math.max(1,k)),id="smmk";const S=P.ownerSVGElement,c=P.cloneNode();c.removeAttribute("class");c.setAttribute("fill","none");c.setAttribute("stroke","#fff");c.setAttribute("stroke-width","22");c.style.strokeDasharray=len;
    const M=document.createElementNS("http://www.w3.org/2000/svg","mask");M.id=id;M.setAttribute("maskUnits","userSpaceOnUse");M.setAttribute("x","-40");M.setAttribute("y","-40");M.setAttribute("width",S.viewBox.baseVal.width+80);M.setAttribute("height",S.viewBox.baseVal.height+80);M.appendChild(c);S.appendChild(M);P.setAttribute("mask",`url(#${id})`);
    c.animate([{strokeDashoffset:len-a},{strokeDashoffset:0}],{duration:520*L.length+300,fill:"both",easing:"linear"});}
  L.forEach((i,j)=>setTimeout(()=>{const b=el(i);if(!b||!b.isConnected)return;b.classList.remove("pre");b.classList.add("pop");for(let q=0;q<14;q++){const s=document.createElement("i");s.className="smsp";const a=q/14*6.283,r=46+q%3*12;s.style.cssText=`--dx:${Math.round(Math.cos(a)*r)}px;--dy:${Math.round(Math.sin(a)*r)}px;--c:${["#ffd34d","#fff","#ff7a59"][q%3]}`;b.appendChild(s);setTimeout(()=>s.remove(),750);}try{AU.sfx(j===L.length-1?"level":"choose");}catch(e){}},420+j*620));
  setTimeout(()=>{if(now&&now.isConnected){now.classList.remove("pre");now.classList.add("drop");}W.classList.remove("anim");},500+L.length*620);}
if(typeof render==="function"){const o=render;window.render=render=function(){const r=o.apply(this,arguments);try{const m=UI.modal;if(m&&m.type==="arcmap"&&!UI.replay)requestAnimationFrame(()=>smUnlock(m));}catch(e){}return r;};}
/* ================= Mali, before she comes (Benz 31 · Man: "it probably needs more foreshadowing") =================
   met at the temple fair (week 4–6) → a letter (about two weeks later) → why she needs a camp (week 11–13) → at the gate (week 14) */
const mlGap=(G,id,n)=>!!G.seen[id]&&gameWeek(G)-((G.seenAbs||{})[id]||0)>=n,mlOn=G=>!!(G.flags||{}).maliSoon&&(G.season||1)===1&&G.F.mali.camp==="free"&&G.week<14;
EVENTS.push(
 {id:"mali_letter",look:"casual",bg:"camp_day",pri:2,when:G=>mlOn(G)&&G.week>=7&&mlGap(G,"mali_meet",2),steps:[
  {n:"nar",t:"มีซองจดหมายเปื้อนน้ำมันไก่ย่างสอดอยู่ใต้ประตูค่าย จ่าหน้าว่า 'จากมะลิ คนตัวเล็กที่งานวัดค่ะ'"},
  {n:"nar",t:"ข้างในเป็นรายชื่องานวัดเจ็ดงานที่เธอรับปากไว้ ขีดฆ่าไปแล้วสามงาน ข้างล่างเขียนว่า 'เหลืออีกสี่ค่ะ'"},
  {n:"kati",f:"surprised",l:"train",t:"หนูเคยชกงานวัดคืนเดียวสองไฟต์ กลับบ้านแทบไม่ถึงเลยค่ะ ตัวแค่นั้นเขาไหวได้ยังไง"},
  {n:"nar",t:"ท้ายกระดาษมีอีกบรรทัด ตัวเล็กมาก: 'ค่ายคุณ… มีที่ให้วางกระเป๋าใบนึงไหมคะ'"},
  {choice:[
   {t:"เขียนตอบว่า มีที่ว่างเสมอ",fx:G=>{add(G,"mali","bond",2);},then:[{n:"kati",f:"happy",l:"train",t:"หนูเคลียร์ตู้ล่างสุดไว้ให้แล้วค่ะ! เจอยางรัดผมตัวเองสามเส้นด้วย"}]},
   {t:"ส่งไก่ย่างกลับไปให้หนึ่งตัว",fx:G=>{add(G,"mali","bond",2);},then:[{n:"nar",t:"อาทิตย์ต่อมามีซองใหม่ ข้างในมีแค่คำว่า 'อร่อยมากค่ะ!!' กับรอยนิ้วมันห้ารอย"}]}]}]},
 {id:"mali_halfpay",look:"casual",bg:"fair_fest",pri:2,when:G=>mlOn(G)&&G.week>=10&&mlGap(G,"mali_letter",3),steps:[
  {n:"nar",t:"คืนงานวัดอีกตำบล กะทิชี้ไปที่เวทีข้างรั้ว มะลิเพิ่งชนะคนที่ตัวใหญ่กว่าอีกแล้ว"},
  {n:"nar",t:"หลังเวที คนจัดงานนับเงินให้เธอครึ่งเดียว บอกว่าไม่มีค่ายมารับรอง ก็ได้เท่านี้"},
  {n:"mali",f:"sad",l:"casual",t:"ครึ่งเดียวก็พอค่ารถค่ะ… หนูชินแล้ว"},
  {n:"kati",f:"angry",l:"casual",t:"ไม่ต้องชินสิคะ! ชกเต็มก็ต้องได้เต็ม"},
  {choice:[
   {t:"บอกเขาว่า เธอมากับค่ายศิริชัย",fx:G=>{add(G,"mali","trust",3);add(G,"mali","bond",2);},then:[{n:"nar",t:"คนจัดงานมองคุณ มองกะทิที่กำหมัดอยู่ แล้วนับเงินอีกครึ่งหนึ่งออกมา"},{n:"mali",f:"surprised",l:"casual",t:"…มีค่ายแล้ว มันเป็นแบบนี้เองเหรอคะ"}]},
   {t:"ช่วยถือกระเป๋า เดินไปส่งที่ท่ารถ",fx:G=>{add(G,"mali","bond",4);},then:[{n:"nar",t:"กระเป๋าหนักกว่าที่คิด ข้างในมีนวมหนึ่งคู่ กับรูปน้องสามคนติดเทปไว้ที่ฝา"},{n:"mali",f:"flustered",l:"casual",t:"หนูส่งเงินให้น้องทุกเดือนค่ะ …ถ้ามีค่ายอยู่ คงส่งได้เยอะกว่านี้"}]}]},
  {n:"nar",t:"ก่อนรถออก มะลิเปิดหน้าต่างมาตะโกนว่า 'เหลืออีกสองงานค่ะ!'"}]});
