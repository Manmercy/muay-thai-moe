/* ================= v1.91.629 (Benz 22 · Man, 1 Jan 2027: "make it complete: what it is, the conditions, and an animation when it unlocks") =================
   Every stage of the story map says what it still needs (✓ done, ○ not yet, with the number now) and what it gives; a stage finished since the last look is unlocked in front of the player:
   the road fills up to it, it pops with pixels, then the pin drops on the next one. */
const sqWk=(G,w)=>[(G.season||1)>1||G.week>=w,(G.season||1)>1?`第${w}週`:`第${w}週（現在 ${G.week})`];
const sqIn=(G,id,t)=>[saArcIn(G,id),t],sqWait=n=>n>0?[false,`あと ${n}週`]:null;
const sqTg=(G,w)=>{const t=typeof tgT==="function"?tgT(G):0;return sqWait(Number.isFinite(t)&&t>=0?w-t:0);};
const SM_REQ={
 kati_why:G=>[sqWk(G,3)],first_win:G=>[[saArcWins(G)>=1,"1勝する"]],rival_meet:G=>[sqWk(G,3)],
 mali_meet:G=>[[saArcSeenK(G,"mali_meet"),"縁日でマリに会う"],sqWk(G,14),sqIn(G,"mali","ジム ▸ 人材 で契約する")],
 rin_meet:G=>[sqWk(G,14),[saArcSeenK(G,"rin_meet"),"リンに会う"],sqIn(G,"rin","ジム ▸ 人材 で契約する")],
 qual_result:G=>{const r=(G.season||1)===1&&G.week<=21&&typeof nbRank==="function"?nbRank():null;return [r?[r<=4,`地区の上位4位に入る（現在 ${r})`]:null,sqWk(G,21)];},
 ploy_river:G=>[sqWk(G,24)],district_mid:G=>[sqWk(G,36)],semi_result:G=>[sqWk(G,44),[false,"県大会に進める順位に入る"]],
 final_result:G=>[sqWk(G,49),[false,"準決勝に勝ち、決勝にも勝つ"]],night_final:G=>[[false,"県選手権でプロイに勝つ"]],
 fah_join:G=>[[(G.season||1)>2||(G.season||1)===2&&G.week>=10,"2年目の第10週"],[(G.season||1)>2||((G.F.fah||{}).bond||0)>=40,`ファーとの仲 ${Math.round((G.F.fah||{}).bond||0)}/40`]],
 ploy_join:G=>[[typeof pv==="function"&&pv(G)>=3,`プロイの気持ち ${typeof pv==="function"?pv(G):0}/3 · 人物ページで見られる`]],
 tg_gate:G=>[sqIn(G,"fah","ファーがうちのジムにいる"),sqTg(G,1)],tg_contract:G=>[[saArcSeenK(G,"tg_gate"),"黄金虎が挑戦しに来た"],sqTg(G,4)],
 tg_smear:G=>[[saArcTgN(G)>=2,"挑戦試合を2つ終える"],sqTg(G,17)],tg_final:G=>[[saArcTgN(G)>=4,`挑戦試合を4つ終える（現在 ${saArcTgN(G)})`],[roster(G).length>=3,"試合に出られる選手が3人いる"],sqTg(G,34)],
 tg_after:G=>[[saArcSeenK(G,"tg_final"),"最終決戦の挑戦状を受け取る"],[false,"3試合中2勝する"]],
 vec_home:G=>[[saArcSeenK(G,"vec_arrive"),"パイリンが到着した"],[!isAway(G,"ploy"),"プロイがジムにいる"]],vec_lab:G=>[[saArcSeenK(G,"vec_home"),"「姉妹の家」をクリアする"],[!isAway(G,"ploy"),"プロイがジムにいる"]],
 vec_after:G=>[[!!(G.vec&&G.vec.finOn),"姉妹対決の約束をした"],[false,"パイリンに勝つ"]]};
/* what it gives: only what the game really does */
const SM_GIVE={first_win:"お金、知名度、順位アップ",mali_meet:"2人目の選手とスパー相手の機能",rin_meet:"3人目の選手",qual_result:"郡の大会に出場",fah_join:"ファーがジムに入る",ploy_join:"プロイがジムに入る"};
function smReq(n,i){const A=STORY_ARCS[n-1],st=saArcSt(G,n),o=st[i],x=o&&o.x;if(!x||o.d)return "";let L=[];
  try{const f=SM_REQ[x.ev];if(f)L=f(G).filter(Boolean);}catch(e){}
  if(A.fork){if(!x.ln&&!x.opt&&!x.side&&i>0){const p=st.slice(0,i).reverse().find(q=>!q.x.opt&&!q.x.side&&!q.x.ln);if(p&&!p.d)L.unshift([false,p.x.sp?"一つ前の段階をクリアする":`クリア："${p.x.t}"`]);}}
  else{let p=i-1;while(p>=0&&(st[p].x.opt||st[p].x.side))p--;if(p>=0&&!st[p].d&&!L.some(r=>!r[0]&&/รออีก/.test(r[1])))L.unshift([false,`段階 ${p+1}を先にクリアする`]);}
  if(x.prog&&!L.length){try{const g=x.prog(G);if(g)L.push([false,`進み具合 ${g}`]);}catch(e){}}
  const last=st.map(q=>!q.x.opt&&!q.x.side).lastIndexOf(true)===i,nA=STORY_ARCS[n],gv=last&&nA&&!nA.soon?`次の物語 Arc ${n+1}`:SM_GIVE[x.ev]||"";
  return `${L.length?`<ul class="smreq in">${L.map(r=>`<li class="${r[0]?"ok":""}"><i>${r[0]?"✓":"○"}</i>${esc(r[1])}</li>`).join("")}</ul>`:""}${gv?`<p class="smgv"><b>もらえる</b> ${esc(gv)}</p>`:""}`;}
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
  {n:"nar",t:"焼き鳥の油じみがついた封筒が、ジムの門の下に差し込まれていた。宛名の横に「縁日のちいさいの、マリより」"},
  {n:"nar",t:"中には、出ると約束した縁日が7つ書いてある。3つに線が引いてあり、下に「あと4つです」"},
  {n:"kati",f:"surprised",l:"train",t:"わたしも縁日で一晩に2試合したことがあって、帰るのもやっとでした。あんなに小さいのに、どうやって持つんだろう"},
  {n:"nar",t:"紙のいちばん下に、とても小さな字でもう一行。「そちらのジムに…かばんを1つ置く場所、ありますか」"},
  {choice:[
   {t:"「いつでも空いてる」と返事を書く",fx:G=>{add(G,"mali","bond",2);},then:[{n:"kati",f:"happy",l:"train",t:"いちばん下のロッカー、空けておきました！ わたしのヘアゴムも3本出てきました"}]},
   {t:"焼き鳥を丸ごと1羽、送り返す",fx:G=>{add(G,"mali","bond",2);},then:[{n:"nar",t:"1週間後、また封筒が届いた。中には「おいしかったです!!」の一言と、油の指紋が5つ"}]}]}]},
 {id:"mali_halfpay",look:"casual",bg:"fair_fest",pri:2,when:G=>mlOn(G)&&G.week>=10&&mlGap(G,"mali_letter",3),steps:[
  {n:"nar",t:"別の町の縁日の夜。カティが柵のそばのリングを指さす。マリがまた、自分より大きな相手に勝ったところだ"},
  {n:"nar",t:"リングの裏で、主催者が半分だけ金を数えて渡す。後ろ盾のジムがないなら、これだけだと言う"},
  {n:"mali",f:"sad",l:"casual",t:"半分でもバス代にはなります… 慣れてますから"},
  {n:"kati",f:"angry",l:"casual",t:"慣れちゃだめです！ 全部戦ったんだから、全部もらわなきゃ"},
  {choice:[
   {t:"「この子はシリチャイジムの選手だ」と言う",fx:G=>{add(G,"mali","trust",3);add(G,"mali","bond",2);},then:[{n:"nar",t:"主催者はあなたを見て、拳を握ったカティを見て、残りの半分を数えて出した"},{n:"mali",f:"surprised",l:"casual",t:"…ジムがあるって、こういうことなんですね"}]},
   {t:"かばんを持って、バス停まで送る",fx:G=>{add(G,"mali","bond",4);},then:[{n:"nar",t:"かばんは思ったより重い。中にはグローブが1組と、ふたの裏にテープで貼った弟妹3人の写真"},{n:"mali",f:"flustered",l:"casual",t:"毎月、仕送りしてるんです …ジムがあれば、もっと送れるのに"}]}]},
  {n:"nar",t:"バスが出る直前、マリが窓を開けて叫んだ。「あと2つでーす！」"}]});
