/* ================= v1.91.629 (Benz 22 · Man, 1 Jan 2027: "make it complete: what it is, the conditions, and an animation when it unlocks") =================
   Every stage of the story map says what it still needs (✓ done, ○ not yet, with the number now) and what it gives; a stage finished since the last look is unlocked in front of the player:
   the road fills up to it, it pops with pixels, then the pin drops on the next one. */
const sqWk=(G,w)=>[(G.season||1)>1||G.week>=w,(G.season||1)>1?`Reach week ${w}`:`Reach week ${w} (current: ${G.week})`];
const sqIn=(G,id,t)=>[saArcIn(G,id),t],sqWait=n=>n>0?[false,`Wait ${n} weeks`]:null;
const sqTg=(G,w)=>{const t=typeof tgT==="function"?tgT(G):0;return sqWait(Number.isFinite(t)&&t>=0?w-t:0);};
const SM_REQ={
 kati_why:G=>[sqWk(G,3)],first_win:G=>[[saArcWins(G)>=1,"Win 1 fight"]],rival_meet:G=>[sqWk(G,3)],
 mali_meet:G=>[[saArcSeenK(G,"mali_meet"),"Meet Mali at the temple fair"],sqWk(G,14),sqIn(G,"mali","Sign her at Camp ▸ People")],
 rin_meet:G=>[sqWk(G,14),[saArcSeenK(G,"rin_meet"),"Meet Rin"],sqIn(G,"rin","Sign her at Camp ▸ People")],
 qual_result:G=>{const r=(G.season||1)===1&&G.week<=21&&typeof nbRank==="function"?nbRank():null;return [r?[r<=4,`Be in the local top 4 (now ${r})`]:null,sqWk(G,21)];},
 ploy_river:G=>[sqWk(G,24)],district_mid:G=>[sqWk(G,36)],semi_result:G=>[sqWk(G,44),[false,"Rank high enough for the provincial finals"]],
 final_result:G=>[sqWk(G,49),[false,"Win the semi-final, then the final"]],night_final:G=>[[false,"Beat Ploy in the provincial championship"]],
 fah_join:G=>[[(G.season||1)>2||(G.season||1)===2&&G.week>=10,"Year 2, week 10"],[(G.season||1)>2||((G.F.fah||{}).bond||0)>=40,`Closeness with Fah ${Math.round((G.F.fah||{}).bond||0)}/40`]],
 ploy_join:G=>[[typeof pv==="function"&&pv(G)>=3,`Ploy's heart ${typeof pv==="function"?pv(G):0}/3 · see the People page`]],
 tg_gate:G=>[sqIn(G,"fah","Fah is at our camp"),sqTg(G,1)],tg_contract:G=>[[saArcSeenK(G,"tg_gate"),"Golden Tiger has come to challenge us"],sqTg(G,4)],
 tg_smear:G=>[[saArcTgN(G)>=2,"Fight 2 challenge bouts"],sqTg(G,17)],tg_final:G=>[[saArcTgN(G)>=4,`Fight 4 challenge bouts (now ${saArcTgN(G)})`],[roster(G).length>=3,"Have 3 fighters ready"],sqTg(G,34)],
 tg_after:G=>[[saArcSeenK(G,"tg_final"),"Receive the final challenge"],[false,"Win 2 of 3 bouts"]],
 vec_home:G=>[[saArcSeenK(G,"vec_arrive"),"Pailin has arrived"],[!isAway(G,"ploy"),"Ploy is at the camp"]],vec_lab:G=>[[saArcSeenK(G,"vec_home"),"Clear the stage The sisters' home"],[!isAway(G,"ploy"),"Ploy is at the camp"]],
 vec_after:G=>[[!!(G.vec&&G.vec.finOn),"The sisters' bout is set"],[false,"Beat Pailin"]]};
/* what it gives: only what the game really does */
const SM_GIVE={first_win:"Money, fame and a higher rank",mali_meet:"A 2nd fighter, and sparring pairs",rin_meet:"A 3rd fighter",qual_result:"A place at district level",fah_join:"Fah joins the camp",ploy_join:"Ploy joins the camp"};
function smReq(n,i){const A=STORY_ARCS[n-1],st=saArcSt(G,n),o=st[i],x=o&&o.x;if(!x||o.d)return "";let L=[];
  try{const f=SM_REQ[x.ev];if(f)L=f(G).filter(Boolean);}catch(e){}
  if(A.fork){if(!x.ln&&!x.opt&&!x.side&&i>0){const p=st.slice(0,i).reverse().find(q=>!q.x.opt&&!q.x.side&&!q.x.ln);if(p&&!p.d)L.unshift([false,p.x.sp?"Clear the stage before this one":`Clear "${p.x.t}"`]);}}
  else{let p=i-1;while(p>=0&&(st[p].x.opt||st[p].x.side))p--;if(p>=0&&!st[p].d&&!L.some(r=>!r[0]&&/รออีก/.test(r[1])))L.unshift([false,`Clear stage ${p+1} first`]);}
  if(x.prog&&!L.length){try{const g=x.prog(G);if(g)L.push([false,`Progress ${g}`]);}catch(e){}}
  const last=st.map(q=>!q.x.opt&&!q.x.side).lastIndexOf(true)===i,nA=STORY_ARCS[n],gv=last&&nA&&!nA.soon?`The next story, Arc ${n+1}`:SM_GIVE[x.ev]||"";
  return `${L.length?`<ul class="smreq in">${L.map(r=>`<li class="${r[0]?"ok":""}"><i>${r[0]?"✓":"○"}</i>${esc(r[1])}</li>`).join("")}</ul>`:""}${gv?`<p class="smgv"><b>You get</b> ${esc(gv)}</p>`:""}`;}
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
  {n:"nar",t:"An envelope with a chicken-grease stain has been pushed under the gate. It says: 'From Mali, the little one from the temple fair.'"},
  {n:"nar",t:"Inside is a list of the seven fairs she promised to fight at. Three are crossed out. Underneath: 'Four to go!'"},
  {n:"kati",f:"surprised",l:"train",t:"I once fought twice in one night at a fair. I barely made it home. How does someone that small keep going?"},
  {n:"nar",t:"At the very bottom, in tiny letters: 'Does your camp… have room for one bag?'"},
  {choice:[
   {t:"Write back: there's always room",fx:G=>{add(G,"mali","bond",2);},then:[{n:"kati",f:"happy",l:"train",t:"I've cleared the bottom locker for her! I found three of my hair ties in there, too."}]},
   {t:"Send a whole grilled chicken back",fx:G=>{add(G,"mali","bond",2);},then:[{n:"nar",t:"A week later, a new envelope. Inside, just 'SO GOOD!!' and five greasy fingerprints."}]}]}]},
 {id:"mali_halfpay",look:"casual",bg:"fair_fest",pri:2,when:G=>mlOn(G)&&G.week>=10&&mlGap(G,"mali_letter",3),steps:[
  {n:"nar",t:"Another fair, another town. Kati points to the ring by the fence: Mali has just beaten someone bigger than her, again."},
  {n:"nar",t:"Behind the ring, the organiser counts out half her purse. No camp to vouch for you, he says, so that's all you get."},
  {n:"mali",f:"sad",l:"casual",t:"Half still covers the bus… I'm used to it."},
  {n:"kati",f:"angry",l:"casual",t:"Don't get used to it! You fought the whole fight, you get the whole purse."},
  {choice:[
   {t:"Tell him she's with Sirichai Camp",fx:G=>{add(G,"mali","trust",3);add(G,"mali","bond",2);},then:[{n:"nar",t:"He looks at you. He looks at Kati's fists. Then he counts out the other half."},{n:"mali",f:"surprised",l:"casual",t:"…So this is what it's like to have a camp."}]},
   {t:"Carry her bag and walk her to the bus",fx:G=>{add(G,"mali","bond",4);},then:[{n:"nar",t:"It's heavier than it looks. Inside: one pair of gloves, and a photo of three little kids taped to the lid."},{n:"mali",f:"flustered",l:"casual",t:"I send them money every month… If I had a camp, I could send more."}]}]},
  {n:"nar",t:"As the bus pulls out, Mali slides the window open and shouts, 'Two more to go!'"}]});
