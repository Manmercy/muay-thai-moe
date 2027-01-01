/* v1.91.324 (Man: the tour was too much reading — "ring the button and let the player press it"; lock the rest of the screen while a button is ringed; teach the first fight too)
   Guided first weeks for a brand-new camp (G.gt). Each step is worked out from the game state, so it can never get out of step:
   week 1 = train → fights → accept the temple-fair show bout → end week; the first fight = what the bars mean, the corner break;
   week 2 = camp activity; week 3 = time with Kati. While a step shows, only the ringed button (or region) can be pressed; "ข้าม" turns it all off. */
const GT_BOUT="bo1_kati_first";
function gtOn(){return !!(typeof G!=="undefined"&&G&&G.gt&&!G.gtOff&&(G.season||1)===1);}
const gtDone=k=>!!(G.gtF&&G.gtF[k]);
function gtMark(k){G.gtF=G.gtF||{};G.gtF[k]=1;}
/* sel: first selector that exists wins · mode: tap (press it) · info (read, then "ต่อไป") · area (anything inside it) */
function gtStep(){if(!gtOn()||UI.scene||UI.montage||UI.ending||UI.creator)return null;
  const U=UI.fight;
  if(U){if(!U.b||U.b.id!==GT_BOUT)return null;
    if(U.stage==="pre")return {k:"f_go",mode:"tap",sel:['[data-act="fstart"]'],t:"This page compares the two fighters. <b>Red is Kati, blue is her opponent</b>. The longer bar is stronger in that skill.<br>Had a look? Tap <b>Fight!</b>"};
    if(U.stage==="playing"){if(!gtDone("f_bar"))return {k:"f_bar",mode:"info",sel:[".fside.a"],t:"These two bars are Kati's. <b>Green is health</b>: empty means she loses. <b>Gold is stamina</b>: the lower it is, the more she misses"};
      /* v1.91.482: the skill button is taught at the first level-up, not before she has one */
      return null;}
    if(U.stage==="corner"&&!gtDone("f_corner")){const C=U.care;
      if(C&&C.mode!=="off"&&!C.auto&&!C.done&&document.querySelector(".care"))return {k:"f_care",mode:"area",sel:[".care"],t:"<b>Corner break</b>: help Kati recover before the next round. Tap in order, <b>1 → 2 → 3</b>"};
      if(!U.pick)return {k:"f_pick",mode:"area",sel:[".opts"],t:"You decide how Kati fights the next round. <b>Pick one</b>"};
      return {k:"f_cgo",mode:"tap",sel:['[data-act="cgo"]'],t:"Orders given. Tap <b>Start round 2</b> and see how it goes"};}
    return null;}
  /* first level-up: ring one "+" so the skill page isn't a wall */
  if(UI.modal&&UI.modal.type==="levelup"&&!gtDone("lv")&&document.querySelector('.modal [data-act="lvgo"]'))
    return {k:"lv",mode:"tap",sel:['.modal [data-act="lvgo"]'],t:"Kati levelled up and got <b>skill points</b> for new moves. Tap <b>Learn skills</b>"};
  /* v1.91.526 (Man: "too many steps before the first fight — teach it short"): week 1 is only Fights tab → accept → ขึ้นชก.
     (v1.91.573: training is back in front of it, see below) */
  if(G.week===1){const k=G.F.kati;if(!k||k.camp!=="player"||UI.flq)return null; /* UI.flq: already on the way to the ring — "ขึ้นชก" used to flash up again between the wai khru and the bell */
    if(UI.modal&&UI.modal.type==="endwarn")return {k:"w1_endgo",mode:"tap",sel:['[data-act="endgo"]'],t:"This week is ready. Tap <b>End the week</b>"};
    /* v1.91.573 (Man, 28 Dec: "meet Kati, then the camp page: teach training, press accept, end the week and go up — so the player understands the process"): training comes first again, by hand */
    if(UI.modal&&UI.modal.type==="drill")return gtTrain(); /* the programme counts as set the moment the gauge opens */
    if(!gtDone("t2")&&!k.injury){if(trLocked(k)){if(gtDone("t1"))gtMark("t2");}else{const T=gtTrain();if(T){gtMark("t1");return T;}if(UI.modal)return null;}}
    if(UI.modal)return null;
    const o=(G.offers||[]).find(x=>x.first);
    if(o&&!G.bookings.some(b=>b.id===GT_BOUT)){if(UI.tab!=="fights")return {k:"w1_fights",mode:"tap",sel:['.tabs [data-act="tab"][data-v="fights"]'],t:"The <b>Fights page</b> lists everyone who wants to fight us. The temple fair wants Kati tonight"};
      return {k:"w1_accept",mode:"tap",sel:[`[data-act="accept"][data-v="${o.id}"]`],t:"A temple-fair show bout. You get paid win or lose, and your rank is safe. Tap <b>Accept</b>"};}
    return {k:"w1_end",mode:"tap",sel:[".endweek"],t:typeof fightsNow==="function"&&fightsNow()?"Trained and booked. Tap <b>Fight!</b> to end the week and step into the ring":"Nothing left to do. Tap <b>End week</b>"};}
  /* v1.91.526: week 2 — now that she has fought, set her training (short: Train tab → programme → confirm) */
  if(G.week===2&&!gtDone("t2")){const k=G.F.kati;
    if(!k||k.camp!=="player"||k.injury||trLocked(k)){gtMark("t2");} /* v1.91.560: knocked out and hurt on the first night — nothing to train, the lesson moves on instead of pointing at a button that is not there */
    else return gtTrain();}
  if(G.week===2&&!gtDone("w2")){if(UI.modal&&UI.modal.type==="campacts"){if(G.campUsed){gtMark("w2");return null;}const M=UI.modal;if(M.pick)return M.pick==="class"?{k:"w2_ok",mode:"tap",sel:['.modal [data-act="campok"]'],t:"Tap <b>Confirm</b>"}:null;return {k:"w2_pick",mode:"tap",sel:['.modal [data-act="campick"][data-v="class"]:not([disabled])'],t:"The camp costs money every week. Try the <b>special class</b>: instant cash"};}if(G.campUsed){gtMark("w2");}else if(UI.modal)return null;else{
    if(UI.tab!=="home")return {k:"w2_home",mode:"tap",sel:['.tabs [data-act="tab"][data-v="home"]'],t:"Something new on <b>Home</b>"};
    return {k:"w2_act",mode:"tap",sel:[".hs-camp"],t:"<b>Camp activity</b>: pick one a week for cash or better stats"};}}
  /* v1.91.359 (Man: Kru Daeng never taught the relationship side) — after the camp activity in week 2: Kati's first chat,
     what the hearts mean, then a day out together; week 3: the first gift. Kati's chat is sent for this lesson (gtRelSeed). */
  /* v1.91.482 (Man: one lesson a week) — week 3: chat + hearts · week 4: a day out · week 5: a gift */
  if(G.week>=3&&G.week<=7&&gtDone("w2")&&!gtDone("w2r")){const k=G.F.kati;if(!k||k.camp!=="player"){gtMark("w2r");return null;}
    if(UI.modal&&UI.modal.type==="chat"){gtMark("r_chat");return null;} /* v1.91.482: UI.chat stays set after the chat closes, which used to stall the lesson */
    if(typeof lean3==="function"&&lean3()){if(gtDone("r_chat")&&!UI.modal){if(gtDone("r_heart")||UI.tab!=="people"){gtMark("w2r");gtMark("w3g");return null;}return {k:"r_heart",mode:"info",sel:['.pcard:has([data-id="kati"]) .hearts','.pcard:has([data-id="kati"]) .pbond',".pcard"],t:"<b>Hearts</b> show how close you are. More hearts, more special scenes"};}}
    else if(gtDone("r_chat")){gtMark("w2r");gtMark("w3g");return null;}/* v1.91.582 (Man, 29 Dec: "less teaching from Kru Daeng, not every week"): her first message is the whole lesson; hearts, a day out and gifts explain themselves when tapped */
    if(UI.modal&&UI.modal.type==="hang"){gtMark("w2r");return null;}
    if(UI.modal)return null;
    if(gtDone("r_heart")&&G.week>=4&&(G.freeUsed||isAway(G,"kati"))){gtMark("w2r");return null;}
    const relNext=(!gtDone("r_chat")&&canChat(k))||!gtDone("r_heart")||G.week>=4;if(!relNext)return null;
    if(UI.tab!=="people")return {k:"r_people",mode:"tap",sel:['.tabs [data-act="tab"][data-v="people"]'],t:gtDone("r_chat")?"You have free time. Go see <b>Kati</b>":"<b>Kati</b> sent you a message!"};
    const card='.pcard:has([data-id="kati"])';
    if(!gtDone("r_chat")&&canChat(k))return {k:"r_chat",mode:"tap",sel:['.pcard [data-act="chat"][data-id="kati"]'],t:"Say what she likes to get <b>closer</b> ♥"};
    if(!gtDone("r_heart"))return {k:"r_heart",mode:"info",sel:[card+' .hearts','.pcard .hearts'],t:"<b>Hearts</b> show how close you are. More hearts, more special scenes"};
    if(G.freeUsed||isAway(G,"kati")){gtMark("w2r");return null;}
    return {k:"r_hang",mode:"tap",sel:['.pcard [data-act="hang"][data-id="kati"]','[data-act="hang"]'],t:"One <b>day out</b> a week"};}
  if(G.week>=5&&G.week<=8&&gtDone("w2r")&&!gtDone("w3g")){const k=G.F.kati;if(!k||k.camp!=="player"){gtMark("w3g");return null;}
    if(UI.modal&&UI.modal.type==="gift"){gtMark("w3g");return null;}if(UI.modal)return null;
    if(k.giftWeek===gameWeek(G)){gtMark("w3g");return null;}
    if(UI.tab!=="people")return {k:"g_people",mode:"tap",sel:['.tabs [data-act="tab"][data-v="people"]'],t:"Let's give Kati a <b>gift</b>"};
    return {k:"g_gift",mode:"tap",sel:['.pcard [data-act="giftpick"][data-id="kati"]','.pcard .giftb'],t:"<b>One gift</b> a week"};}
  /* v1.91.516: week 6 — the camp page opens (the two-way upgrade choice pops up there: unlock.js) */
  if(typeof upFirstDue==="function"&&upFirstDue()&&!UI.modal&&UI.tab!=="camp")
    return {k:"cp_tab",mode:"tap",sel:['.tabs [data-act="tab"][data-v="camp"]'],t:"The <b>Camp</b> page is open. Spend money there so training works better or more students can join"};
  return null;}
/* Train tab → programme → do it yourself → the gauge */
function gtTrain(){if(UI.modal&&UI.modal.type==="drill")return {k:"t2_drill",mode:"tap",sel:['[data-act="dtap"]','[data-act="dskip"]'],t:document.querySelector('[data-act="dtap"]')?"The needle swings back and forth. Tap <b>Punch!</b> in the <b>gold zone</b>. The more exact, the more she gains":"Training done. Tap <b>Next</b>"};
  if(UI.modal&&UI.modal.type==="tpick")return {k:"t2_tpok",mode:"tap",sel:['[data-act="tpickok"]'],t:"I picked <b>Balanced</b>, a bit of everything. Tap <b>Train by hand</b>: good timing pays more than Auto"};
  if(UI.modal)return null;
  if(UI.tab!=="train")return {k:"t2_train",mode:"tap",sel:['.tabs [data-act="tab"][data-v="train"]'],t:"The <b>Train page</b> is where Kati's stats go up. Train before a fight and she has the edge in the ring"};
  return {k:"t2_lock",mode:"tap",sel:['main .tcard [data-act="tpick"]','main [data-act="tpick"]'],t:"Here you choose what she trains this week. Tap the <b>training plan</b>"};}
let gtCur=null;
/* v1.91.629 (Benz 4): the first camp on a device goes through Kru Daeng's first two weeks without a skip button. A step that has stood for 40 s gives the button back, so a player can never be locked in */
let gtMK=null,gtMT=0;
function gtMust(st){if(!G||!G.opf||G.week>2&&!/^st_/.test(st.k)||(G.season||1)>1||!gtOn()||/^(gh|sc)_/.test(st.k))return false;if(gtMK!==st.k){gtMK=st.k;gtMT=Date.now();setTimeout(()=>{if(gtCur&&gtCur.k===st.k)gtPaint();},40500);}return Date.now()-gtMT<40000;}
function gtRelSeed(){try{if(gtOn()&&G.week>=3&&G.week<=6&&gtDone("w2")&&!gtDone("r_chat")&&!gtDone("w2r")){const k=G.F.kati;if(k&&k.camp==="player"&&k.met){G.chatIn=G.chatIn||{};if(!G.chatIn.kati)G.chatIn.kati=G.week;}}}catch(e){}}
function gtFind(st){for(const s of st.sel)for(const e of document.querySelectorAll(s)){const r=e.getBoundingClientRect();if(r.width>0&&r.height>0)return e;}return null;}
/* v1.91.367 (Man: "Kru Daeng's portrait while he teaches, like he's really talking to you"): his half-body art in the box, with a name plate;
   it slides in only when a new step starts, not on every redraw */
let gtPorKey=null;
function gtPor(k){const src=stand("coach"),x=/xmas/.test(src),fresh=gtPorKey!==k;gtPorKey=k;
  return `<span class="gt-por${fresh?" in":""}" aria-hidden="true"><img src="${src}" alt="" style="--cx:${x?.45:.483}"></span>`;}
/* v1.91.367 (Man: "he should come up from the bottom, with a dialogue box"): a visual-novel dialogue box at the bottom with Kru Daeng's
   half-body standing behind it. If the box would hide the glowing target it moves to the top (with a small portrait inside); if he would
   hide it, he steps to the other side, or out of the way. */
function gtPlace(ov,R){const vn=ov.querySelector(".gt-vn");if(!vn)return;const hit=(a)=>a&&R.L<a.right&&a.left<R.L+R.W&&R.T<a.bottom&&a.top<R.T+R.H;
  const dlg=vn.querySelector(".gt-dlg"),img=vn.querySelector(".gt-stand");/* v1.91.479: in a fight the box sits at the top, clear of the corner controls */if(UI.fight&&innerWidth>=760){vn.classList.add("top");return;}if(hit(dlg.getBoundingClientRect())){vn.classList.add("top");return;}
  const db=dlg.getBoundingClientRect(),mob=innerWidth<760,V=Math.round(Math.min(innerHeight*(mob?.27:.36),310)),ih=Math.round(V/.42),
    asp=img.naturalWidth?img.naturalWidth/img.naturalHeight:(/xmas/.test(img.src)?.75:.658),iw=ih*asp;
  img.style.height=ih+"px";img.style.top=Math.round(db.top-V)+"px";img.style.bottom="auto";img.style.clipPath=`inset(0 0 ${Math.max(0,Math.round(ih-V))}px 0)`;
  const place=right=>{const x=right?db.right-iw*.86:db.left-iw*.14;img.style.left=Math.round(x)+"px";img.style.right="auto";img.classList.toggle("flip",!!right);return {left:x+iw*.15,right:x+iw*.85,top:db.top-V,bottom:db.top};};
  if(hit(place(false))&&hit(place(true)))vn.classList.add("nostand");}
function gtPaint(){gtRelSeed();document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;if(document.querySelector("#roadtrip,.mgame"))return;/* v1.91.578: never over the road or a mini-game: her hand shut them */const st=gtStep();if(!st)return;const el=gtFind(st);if(!el)return;gtCur=st;
  const sc=el.closest(".pxscroll,.mbody,.modal,main");const r0=el.getBoundingClientRect();
  if(sc&&(r0.bottom>innerHeight-170||r0.top<60)){try{el.scrollIntoView({block:"center"});}catch(e){}}
  const r=el.getBoundingClientRect(),pad=6,L=Math.max(0,r.left-pad),T=Math.max(0,r.top-pad),W=Math.min(innerWidth,r.right+pad)-L,H=Math.min(innerHeight,r.bottom+pad)-T;
  const ov=document.createElement("div");ov.className="gt-ov";const below=T+H/2<innerHeight/2;
  const blk=(s)=>`<div class="gt-b" style="${s}"></div>`;
  ov.innerHTML=blk(`left:0;top:0;width:100%;height:${T}px`)+blk(`left:0;top:${T+H}px;width:100%;bottom:0`)+blk(`left:0;top:${T}px;width:${L}px;height:${H}px`)+blk(`left:${L+W}px;top:${T}px;right:0;height:${H}px`)
   +`<div class="gt-ring ${st.mode}" style="left:${L}px;top:${T}px;width:${W}px;height:${H}px"></div>${st.mode==="info"?`<div class="gt-b clear" style="left:${L}px;top:${T}px;width:${W}px;height:${H}px"></div>`:""}
   <div class="gt-vn"><img class="gt-stand${gtPorKey!==st.k?" in":""}" src="${stand("coach")}" alt="" aria-hidden="true"><div class="gt-dlg px">${gtPor(st.k)}<div class="gt-who"><b>Kru Daeng</b></div><p>${st.t}</p>
    <div class="gt-ft">${gtMust(st)?"<span></span>":`<button class="btn sm ghost" data-act="gtskip">Skip tutorial</button>`}${st.mode==="info"?`<button class="btn sm primary" data-act="gtnext" data-v="${st.k}">Next ▸</button>`:`${G.week>1&&typeof lean2==="function"&&lean2()?"":`<span class="gt-hint">${st.mode==="area"?"Use the lit-up area":"Tap the glowing button"}</span>`}`}</div></div></div>`;
  document.body.appendChild(ov);gtPlace(ov,{L,T,W,H});
  /* screens that slide or scale in move the button after the first paint — measure again once they settle */
  if(!gtPaint.again){gtPaint.again=1;setTimeout(()=>{gtPaint.again=0;if(gtCur&&gtCur.k===st.k)gtPaint.again=2,gtPaint(),gtPaint.again=0;},550);}}
/* the fight clock waits while an explanation is on screen */
function gtHold(){const st=gtCur;return !!(st&&st.mode==="info"&&UI.fight&&UI.fight.stage==="playing");}
Object.assign(ACT,{gtnext:d=>{gtMark(d.v);try{save();}catch(e){}render();},
  gtskip:()=>{G.gtOff=1;try{save();}catch(e){}document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();}});
{const _ln=ACT.learn;if(_ln)ACT.learn=function(){if(gtOn())gtMark("lv");return _ln.apply(this,arguments);};}
{const _cg=ACT.cgo;ACT.cgo=function(){if(gtOn()&&UI.fight&&UI.fight.b&&UI.fight.b.id===GT_BOUT&&UI.fight.pick)gtMark("f_corner");return _cg.apply(this,arguments);};}
{const _t=tick;tick=function(){const U=UI.fight;if(U&&U.stage==="playing"&&gtHold()){clearTimeout(U.timer);U.timer=setTimeout(tick,250);return;}return _t.apply(this,arguments);};}
/* v1.91.526 (Man: "teach it roughly — if the player looks stuck, a finger pops up and points"): a pixel finger taps at the ringed button
   after a few seconds without a press; for new camps it also points at "ขึ้นชก" when a fight is waiting and nothing happens for a while */
const GT_FINGER=`<svg viewBox="0 0 10 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#1b1222" d="M3 0h2v1h1v3h3v1h1v5H9v1H8v1H3v-1H2V9H1V8H0V6h2v1h1V1h0z"/><path fill="#fff" d="M4 1h1v5h1V5h1v1h1V5h1v5H8v1H4v-1H3V9H2V8H1V7h1v1h1V1h1z"/><path fill="#f2c14e" d="M4 1h1v1H4z"/></svg>`;
let gtIdleT=null,gtIdleK=null;
function gtFinger(el){document.querySelectorAll(".gt-finger").forEach(e=>e.remove());if(!el)return;const r=el.getBoundingClientRect();if(!r.width)return;
  const d=document.createElement("div");d.className="gt-finger";d.innerHTML=GT_FINGER;const x=Math.min(innerWidth-46,r.left+r.width*.62),y=Math.min(innerHeight-56,r.top+r.height*.55);
  d.style.left=Math.round(x)+"px";d.style.top=Math.round(y)+"px";document.body.appendChild(d);}
function gtIdleArm(){ /* re-renders keep the same countdown; only a new step or a press starts it again */
  let key=null,el=null;
  if(gtCur&&gtCur.mode==="tap"){key="t:"+gtCur.k;}
  else{try{if(G&&G.player&&G.gt&&(G.season||1)===1&&gameWeek(G)<=12&&!UI.modal&&!UI.scene&&!UI.fight&&!UI.montage&&!weekTodo().length&&fightsNow())key="ew:"+gameWeek(G);}catch(e){}}
  if(key===gtIdleK)return;gtIdleK=key;clearTimeout(gtIdleT);document.querySelectorAll(".gt-finger").forEach(e=>e.remove());if(!key)return;
  gtIdleT=setTimeout(()=>{if(gtIdleK!==key)return;const t=key[0]==="t"?(gtCur&&gtFind(gtCur)):document.querySelector(".endweek");if(t)gtFinger(t);},key[0]==="t"?1100:9000);}
if(typeof window!=="undefined")["pointerdown","keydown"].forEach(ev=>addEventListener(ev,()=>{document.querySelectorAll(".gt-finger").forEach(e=>e.remove());gtIdleK=null;setTimeout(()=>{try{gtIdleArm();}catch(e){}},50);},true));
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{gtPaint();gtIdleArm();}catch(e){}return r;};}
if(typeof window!=="undefined"){addEventListener("resize",()=>{if(gtCur)gtPaint();});addEventListener("scroll",()=>{if(gtCur&&!gtPaint.again){gtPaint.again=2;requestAnimationFrame(()=>{gtPaint();gtPaint.again=0;});}},true);
  /* keys can't jump past a ringed button: only Enter on a "ต่อไป" step goes through */
  document.addEventListener("keydown",e=>{if(!gtCur)return;if(e.key==="Enter"&&gtCur.mode==="info"){e.preventDefault();e.stopImmediatePropagation();ACT.gtnext({v:gtCur.k});return;}if(e.key!=="Tab"){e.preventDefault();e.stopImmediatePropagation();}},true);}

/* v1.91.336 (Man): after Nang Tani's first dream, walk the player through merit-making, then (later) through her spirit house.
   Only for camps that meet her from now on (G.ghTut, set when the wake scene ends) · "ข้ามการสอน" turns this lesson off on its own. */
function ghTutStep(){if(typeof G==="undefined"||!G||!G.ghTut||G.ghTutOff||!G.gh||!G.gh.on||UI.scene||UI.montage||UI.ending||UI.creator||UI.fight)return null;
  const S=G.gh,M=UI.modal,home='.tabs [data-act="tab"][data-v="home"]';
  const open=(k,t1,t2)=>{if(M)return null;if(UI.tab!=="home")return {k:k+"_home",mode:"tap",sel:[home],t:t1};return {k:k+"_act",mode:"tap",sel:[".hs-camp"],t:t2};};
  if(!gtDone("gh_t9")){
    if(M&&M.type==="campacts"){
      if(M.pick)return M.pick==="merit"&&!gtDone("gh_did")?{k:"gh_ok",mode:"tap",sel:['[data-act="campok"]'],t:"Tap <b>Confirm</b>. Tomorrow morning the whole camp gives alms together"}:null;
      if(!gtDone("gh_bar")&&document.querySelector(".ghbar"))return {k:"gh_bar",mode:"info",sel:[".ghbar"],t:"This is <b>camp merit 🪷</b>. The higher it is, the calmer Nang Tani gets<br>Under <b>50</b> it drops by 1 a week · under <b>25</b> she haunts more often and fights harder"};
      if(!gtDone("gh_did")&&!G.campUsed)return {k:"gh_pick",mode:"tap",sel:['[data-act="campick"][data-v="merit"]:not([disabled])'],t:"Start simple: tap <b>Morning alms</b> ฿300 · camp merit <b>+6</b>, any week"};
      return null;}
    if(!gtDone("gh_did")&&!G.campUsed&&G.cash>=300)return open("gh","Nang Tani came in a dream. Make merit, quick! Tap the <b>Home</b> tab","All merit-making is in <b>camp activities</b>. Tap to open");
    if(M)return null;if(UI.tab!=="home")return {k:"gh_home2",mode:"tap",sel:[home],t:"Almost there. Tap the <b>Home</b> tab"};
    if(!gtDone("gh_t1"))return {k:"gh_t1",mode:"info",sel:[".hs-camp"],t:(gtDone("gh_did")?"Nice! Camp merit +6<br>":"This week's camp activity is used. You can give alms next week<br>")+" There are more ways to make merit in camp activities: <b>Wai khru</b> +10 · <b>feed the monks at camp</b> +16 · <b>pha pa offering</b> +12<br>Seasonal ones, <b>Kathin</b> (after Lent) +30 and <b>novice ordination</b> (April) +24, appear by themselves when it's time"};
    if(!gtDone("gh_t2"))return {k:"gh_t2",mode:"info",sel:[".hs-camp"],t:"The long-term goal is <b>Nang Tani's shrine 🏮</b><br>This year: keep camp merit high so she haunts less and fighters rarely fall ill<br>Next year: after Lent, if camp merit reaches <b>50</b>, Luang Pho comes about the shrine, and the game walks you through it step by step"};
    return {k:"gh_t9",mode:"info",sel:[".hs-camp"],t:"If she haunts a dream, a fighter has to box the ghost. <b>Losing means a week with a fever</b> · a <b>mor phi</b> can chase her off, but it may not work<br>Read this again from <b>What is camp merit?</b> in camp activities, or in the <b>Game guide</b>"};}
  /* the shrine quest, step by step: teak from Phrae (sq 2) → Tani's test in a dream (sq 3) → build it (sq 4) */
  if(!S.shrine&&(S.sq===2||S.sq===4)){const k=S.sq===2?"gh_w":"gh_s",act=S.sq===2?"gh_wood":"gh_shrine";if(gtDone(k))return null;
    if(M&&M.type==="campacts"){if(M.pick)return null;return {k,mode:"info",sel:[`[data-act="campick"][data-v="${act}"]`],t:S.sq===2?"Shrine quest step 2: <b>order teak from Phrae</b> ฿15,000<br>The week after, Nang Tani tests you in a dream. Get <b>2 or more</b> right to pass":"You passed her test! <b>Build Nang Tani's shrine</b> ฿60,000 (once)<br>No more haunting · fighters shake off fatigue faster every week · she whispers lucky numbers when Kru Daeng buys lottery tickets<br>"+(G.cash>=60000?"You have enough. Tap to build the shrine":"Save up, then come back and tap here")};}
    return open(k,"Nang Tani's shrine story moves on. Tap the <b>Home</b> tab","The next step is in <b>camp activities</b>. Tap to open");}
  /* the shrine stands: show the offering once, next time the list is open */
  if(S.shrine&&!gtDone("gh_o")&&M&&M.type==="campacts"&&!M.pick&&document.querySelector('[data-act="campick"][data-v="gh_offer"]'))
    return {k:"gh_o",mode:"info",sel:['[data-act="campick"][data-v="gh_offer"]'],t:"<b>Offering at the shrine</b> ฿300 · camp merit +4<br>Make offerings often and Nang Tani stays in a good mood and looks after your fighters"};
  return null;}
{const _s=gtStep;gtStep=function(){return _s()||ghTutStep();};}
{const _d=doCampAction;doCampAction=function(G2,k){const r=_d(G2,k);try{if(k==="merit"&&G2.ghTut)gtMark("gh_did");}catch(e){}return r;};}
{const _k=ACT.gtskip;ACT.gtskip=function(){if(gtCur&&/^gh_/.test(gtCur.k)){G.ghTutOff=1;try{save();}catch(e){}document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};}

/* v1.91.345 (Man): the first time the card tab opens, walk the player through one card: empty slot → a card → "ติดการ์ดนี้" → what it gives.
   Only while nobody in the camp wears a card yet · "ข้ามการสอน" turns just this lesson off. */
function scTutStep(){if(typeof G==="undefined"||!G||G.scTutOff||gtDone("sc_done")||UI.scene||UI.fight)return null;
  const M=UI.modal;if(!M||M.type!=="fighter"||UI.ptab!=="card")return null;const f=G.F[M.id];if(!f||f.camp!=="player"||!Object.keys(G.cards||{}).length)return null;
  const D=UI.scd&&UI.scd.fid===f.id?UI.scd:null;
  if(gtDone("sc_on")){if(document.querySelector(".scsum .scp"))return {k:"sc_done",mode:"info",sel:[".scsum"],t:"Done! This shows <b>what</b> the cards add · <b>Training</b> means stats grow faster · the rest works in <b>fights</b><br>Up to 5 slots open with level · tap <b>?</b> to read this again"};return null;}
  /* v1.91.356: a camp that already wears cards never gets the lesson (it used to jump in when such a player opened a slot) */
  if(!G.scTutGo){if(Object.values(G.F).some(x=>x.camp==="player"&&(x.scards||[]).length)){gtMark("sc_done");return null;}G.scTutGo=1;}
  if(!D||D.pk==null)return {k:"sc_slot",mode:"tap",sel:[".scbtn.empty"],t:"Let's give a <b>training card</b> to "+esc(f.name)+". Tap an <b>empty slot</b>"};
  if(!D.sel)return {k:"sc_pick",mode:"tap",sel:[".scsheet .sct"],t:"The first row is the coach's pick. Tap a card to see what it gives"};
  if(document.querySelector('[data-act="scequip"]:not([disabled])'))return {k:"sc_eq",mode:"tap",sel:['[data-act="scequip"]'],t:"Press <b>Equip this card</b>. You pay the fee once and can take it off for free any time"};
  return {k:"sc_cash",mode:"area",sel:[".scsheet"],t:"Not enough money for this one. Try an <b>N</b> or <b>R</b> card, they cost less to equip"};}
{const _s=gtStep;gtStep=function(){return _s()||scTutStep();};}
{const _e=ACT.scequip;if(_e)ACT.scequip=function(){const r=_e.apply(this,arguments);try{if(!G.scTutOff&&!gtDone("sc_done")&&Object.values(G.F).some(x=>(x.scards||[]).length)){gtMark("sc_on");render();}}catch(e){}return r;};}
{const _k=ACT.gtskip;ACT.gtskip=function(){if(gtCur&&/^sc_/.test(gtCur.k)){G.scTutOff=1;try{save();}catch(e){}document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};}

/* v1.91.516 (playtest: "have steps you just repeat, and make the player follow them one by one") — week 2 of a new camp walks the whole weekly
   loop with the ring: (camp activity) → train → take a fight → end the week. From week 3 only what is new gets a ring; the loop is the player's,
   with Kru Daeng's one line on the home page. */
function loopStep(){if(!gtOn()||typeof lean2!=="function"||!lean2()||G.week!==2||!gtDone("w2")||UI.scene||UI.montage||UI.ending||UI.creator||UI.fight)return null;
  const M=UI.modal,f=roster(G).find(x=>!x.injury&&!isAway(G,x.id)&&!trLocked(x)),tab=k=>`.tabs [data-act="tab"][data-v="${k}"]`;
  if(M&&M.type==="drill")return {k:"l_drill",mode:"tap",sel:['[data-act="dtap"]','[data-act="dskip"]'],t:document.querySelector('[data-act="dtap"]')?"Tap <b>Punch!</b> when the needle is in the <b>gold zone</b>. The more exact, the more she gains":"Training done. Press <b>OK</b>."};
  if(M&&M.type==="tpick"&&f){if(f.plan.preset!=="kick"&&!gtDone("l_kick")&&document.querySelector('.modal [data-act="preset"][data-v="kick"]:not([disabled])'))
      return {k:"l_kick",mode:"tap",sel:['.modal [data-act="preset"][data-v="kick"]'],t:"Tap what you want to improve. Try <b>Kick</b>: her kick will rise the most"};
    return {k:"l_ok",mode:"tap",sel:['[data-act="tpickok"]'],t:"Tap <b>Train by hand</b>. Playing the gauge pays more"};}
  if(M)return null;
  if(f){if(UI.tab!=="train")return {k:"l_train",mode:"tap",sel:[tab("train")],t:"Next, <b>training</b>. Do it every week and the next fight gets easier"};
    return {k:"l_lock",mode:"tap",sel:['main .tcard [data-act="tpick"]','main [data-act="tpick"]'],t:"Tap the <b>training plan</b>"};}
  const o=loopOffer();
  if(o){if(UI.tab!=="fights")return {k:"l_fights",mode:"tap",sel:[tab("fights")],t:"Somebody wants to <b>fight</b> us. A win pays cash and ranking points"};
    return {k:"l_accept",mode:"tap",sel:[`[data-act="accept"][data-v="${o.id}"]`],t:o.hard?"She is a bit stronger. Train first and you can take her. Tap <b>Accept</b>":"You can beat her. A win pays. Tap <b>Accept</b>"};}
  return {k:"l_end",mode:"tap",sel:[".endweek"],t:"All done. Tap to go to next week. Every week goes like this: <b>activity, train, fight</b>"};}
/* the easiest offer on the table; none is ringed when a fight is booked. v1.91.561: she is tired from her first bout in week 2, so today's odds could fall under 40% and the lesson
   skipped the fight altogether (about one new camp in five) — it is still ringed, with an honest line; a week of training brings her odds up */
function loopOffer(){if(G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player"))return null;let best=null,r=-1;
  for(const o of G.offers||[]){if(o.status==="conflict"||!G.F[o.a]||!G.F[o.b]||G.F[o.a].injury)continue;let x=0;try{x=adviseCached(o.a,o.b,o.rounds||3).bestRate;}catch(e){}if(x>r){r=x;best=o;}}return best&&r>=.15?{id:best.id,hard:r<.4}:null;}
{const _s=gtStep;gtStep=function(){return _s()||loopStep();};}
{const _p=ACT.preset;if(_p)ACT.preset=function(d){if(gtOn()&&d&&d.v==="kick")gtMark("l_kick");return _p.apply(this,arguments);};}
