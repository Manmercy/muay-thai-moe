/* ================= v1.91.629 (Benz 22 · Man, 1 Jan 2027: "make it complete: what it is, the conditions, and an animation when it unlocks") =================
   Every stage of the story map says what it still needs (✓ done, ○ not yet, with the number now) and what it gives; a stage finished since the last look is unlocked in front of the player:
   the road fills up to it, it pops with pixels, then the pin drops on the next one. */
const sqWk=(G,w)=>[(G.season||1)>1||G.week>=w,(G.season||1)>1?`周数达到 ${w}`:`周数达到 ${w}（现在 ${G.week})`];
const sqIn=(G,id,t)=>[saArcIn(G,id),t],sqWait=n=>n>0?[false,`再等 ${n} 周`]:null;
const sqTg=(G,w)=>{const t=typeof tgT==="function"?tgT(G):0;return sqWait(Number.isFinite(t)&&t>=0?w-t:0);};
const SM_REQ={
 kati_why:G=>[sqWk(G,3)],first_win:G=>[[saArcWins(G)>=1,"赢 1 场比赛"]],rival_meet:G=>[sqWk(G,3)],
 mali_meet:G=>[[saArcSeenK(G,"mali_meet"),"在庙会遇到茉莉"],sqWk(G,14),sqIn(G,"mali","在 拳馆 ▸ 人手 签约")],
 rin_meet:G=>[sqWk(G,14),[saArcSeenK(G,"rin_meet"),"遇到琳"],sqIn(G,"rin","在 拳馆 ▸ 人手 签约")],
 qual_result:G=>{const r=(G.season||1)===1&&G.week<=21&&typeof nbRank==="function"?nbRank():null;return [r?[r<=4,`进入本区前4名（现在 ${r})`]:null,sqWk(G,21)];},
 ploy_river:G=>[sqWk(G,24)],district_mid:G=>[sqWk(G,36)],semi_result:G=>[sqWk(G,44),[false,"排名够进府冠军赛"]],
 final_result:G=>[sqWk(G,49),[false,"赢下半决赛，再赢决赛"]],night_final:G=>[[false,"在府冠军赛击败珀洛伊"]],
 fah_join:G=>[[(G.season||1)>2||(G.season||1)===2&&G.week>=10,"第2年第10周"],[(G.season||1)>2||((G.F.fah||{}).bond||0)>=40,`和珐的亲密度 ${Math.round((G.F.fah||{}).bond||0)}/40`]],
 ploy_join:G=>[[typeof pv==="function"&&pv(G)>=3,`珀洛伊的心意 ${typeof pv==="function"?pv(G):0}/3 · 可在人物页面查看`]],
 tg_gate:G=>[sqIn(G,"fah","珐在我们拳馆"),sqTg(G,1)],tg_contract:G=>[[saArcSeenK(G,"tg_gate"),"金虎已经来挑战"],sqTg(G,4)],
 tg_smear:G=>[[saArcTgN(G)>=2,"打完 2 场挑战赛"],sqTg(G,17)],tg_final:G=>[[saArcTgN(G)>=4,`打完 4 场挑战赛（现在 ${saArcTgN(G)})`],[roster(G).length>=3,"有 3 名能上场的拳手"],sqTg(G,34)],
 tg_after:G=>[[saArcSeenK(G,"tg_final"),"收到决战的挑战书"],[false,"3 场赢 2 场"]],
 vec_home:G=>[[saArcSeenK(G,"vec_arrive"),"派琳已经来了"],[!isAway(G,"ploy"),"珀洛伊在拳馆"]],vec_lab:G=>[[saArcSeenK(G,"vec_home"),"通过关卡“姐妹的家”"],[!isAway(G,"ploy"),"珀洛伊在拳馆"]],
 vec_after:G=>[[!!(G.vec&&G.vec.finOn),"姐妹对决已约定"],[false,"击败派琳"]]};
/* what it gives: only what the game really does */
const SM_GIVE={first_win:"金钱、名声和排名上升",mali_meet:"第 2 名拳手，并开放对练搭档",rin_meet:"第 3 名拳手",qual_result:"可参加县级比赛",fah_join:"珐加入拳馆",ploy_join:"珀洛伊加入拳馆"};
function smReq(n,i){const A=STORY_ARCS[n-1],st=saArcSt(G,n),o=st[i],x=o&&o.x;if(!x||o.d)return "";let L=[];
  try{const f=SM_REQ[x.ev];if(f)L=f(G).filter(Boolean);}catch(e){}
  if(A.fork){if(!x.ln&&!x.opt&&!x.side&&i>0){const p=st.slice(0,i).reverse().find(q=>!q.x.opt&&!q.x.side&&!q.x.ln);if(p&&!p.d)L.unshift([false,p.x.sp?"通过前一关":`通过："${p.x.t}"`]);}}
  else{let p=i-1;while(p>=0&&(st[p].x.opt||st[p].x.side))p--;if(p>=0&&!st[p].d&&!L.some(r=>!r[0]&&/รออีก/.test(r[1])))L.unshift([false,`需先通过关卡 ${p+1} `]);}
  if(x.prog&&!L.length){try{const g=x.prog(G);if(g)L.push([false,`进度 ${g}`]);}catch(e){}}
  const last=st.map(q=>!q.x.opt&&!q.x.side).lastIndexOf(true)===i,nA=STORY_ARCS[n],gv=last&&nA&&!nA.soon?`开放下一章 Arc ${n+1}`:SM_GIVE[x.ev]||"";
  return `${L.length?`<ul class="smreq in">${L.map(r=>`<li class="${r[0]?"ok":""}"><i>${r[0]?"✓":"○"}</i>${esc(r[1])}</li>`).join("")}</ul>`:""}${gv?`<p class="smgv"><b>获得</b> ${esc(gv)}</p>`:""}`;}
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
  {n:"nar",t:"拳馆门下塞着一个沾了烤鸡油的信封，上面写着：“庙会上那个小个子，茉莉寄”"},
  {n:"nar",t:"里面是她答应去打的七个庙会，划掉了三个，下面写着“还剩四个～”"},
  {n:"kati",f:"surprised",l:"train",t:"我在庙会上一晚打过两场，差点走不回家。她那么小一只，是怎么撑住的"},
  {n:"nar",t:"纸的最下面还有一行很小的字：“你们拳馆……有放一个包的地方吗？”"},
  {choice:[
   {t:"回信说：永远有地方",fx:G=>{add(G,"mali","bond",2);},then:[{n:"kati",f:"happy",l:"train",t:"最下面的柜子我已经给她腾出来了！还找到我自己的三根发圈"}]},
   {t:"寄一整只烤鸡回去",fx:G=>{add(G,"mali","bond",2);},then:[{n:"nar",t:"一星期后又来了一个信封，里面只有“太好吃了！！”和五个油指印"}]}]}]},
 {id:"mali_halfpay",look:"casual",bg:"fair_fest",pri:2,when:G=>mlOn(G)&&G.week>=10&&mlGap(G,"mali_letter",3),steps:[
  {n:"nar",t:"另一个镇的庙会之夜，卡蒂指着栅栏边的擂台：茉莉又赢了个比她高大的对手"},
  {n:"nar",t:"擂台后面，主办人只数了一半的钱给她，说没有拳馆作保，就只有这么多"},
  {n:"mali",f:"sad",l:"casual",t:"一半也够车费了……我习惯了"},
  {n:"kati",f:"angry",l:"casual",t:"不要习惯啊！打满了就该拿满"},
  {choice:[
   {t:"告诉他：她是诗里猜拳馆的人",fx:G=>{add(G,"mali","trust",3);add(G,"mali","bond",2);},then:[{n:"nar",t:"主办人看看你，又看看握紧拳头的卡蒂，把另一半钱也数了出来"},{n:"mali",f:"surprised",l:"casual",t:"……原来有拳馆是这样的啊"}]},
   {t:"帮她拿包，送她去车站",fx:G=>{add(G,"mali","bond",4);},then:[{n:"nar",t:"包比想象中重，里面有一双拳套，盖子上贴着三个弟妹的照片"},{n:"mali",f:"flustered",l:"casual",t:"我每个月都寄钱给他们……要是有拳馆，就能多寄一点了"}]}]},
  {n:"nar",t:"车要开了，茉莉推开窗大喊：“还剩两个～！”"}]});
