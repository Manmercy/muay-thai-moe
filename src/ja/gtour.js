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
    if(U.stage==="pre")return {k:"f_go",mode:"tap",sel:['[data-act="fstart"]'],t:"試合前に二人の力を比べるページ。<b>赤がカティ、青が相手</b>。バーが長いほうが、その力で上だ。<br>確認したら<b>ファイト！</b>をタップ"};
    if(U.stage==="playing"){if(!gtDone("f_bar"))return {k:"f_bar",mode:"info",sel:[".fside.a"],t:"この2本はカティのバー。<b>緑は体力</b>で、なくなると負け。<b>金はスタミナ</b>で、減るほど攻撃が外れる"};
      /* v1.91.482: the skill button is taught at the first level-up, not before she has one */
      return null;}
    if(U.stage==="corner"&&!gtDone("f_corner")){const C=U.care;
      if(C&&C.mode!=="off"&&!C.auto&&!C.done&&document.querySelector(".care"))return {k:"f_care",mode:"area",sel:[".care"],t:"<b>インターバル</b>。次のラウンドまでにカティを休ませる。<b>1 → 2 → 3</b>の順にタップ"};
      if(!U.pick)return {k:"f_pick",mode:"area",sel:[".opts"],t:"次のラウンドのカティの戦い方は、あなたが決める。<b>1つ選ぼう</b>"};
      return {k:"f_cgo",mode:"tap",sel:['[data-act="cgo"]'],t:"指示は出した。<b>第2ラウンド</b>へ進んで結果を見よう"};}
    return null;}
  /* first level-up: ring one "+" so the skill page isn't a wall */
  if(UI.modal&&UI.modal.type==="levelup"&&!gtDone("lv")&&document.querySelector('.modal [data-act="lvgo"]'))
    return {k:"lv",mode:"tap",sel:['.modal [data-act="lvgo"]'],t:"カティのレベルが上がり、技を増やす<b>スキルポイント</b>を獲得。<b>スキルを習得</b>をタップ"};
  /* v1.91.526 (Man: "too many steps before the first fight — teach it short"): week 1 is only Fights tab → accept → ขึ้นชก.
     (v1.91.573: training is back in front of it, see below) */
  if(G.week===1){const k=G.F.kati;if(!k||k.camp!=="player"||UI.flq)return null; /* UI.flq: already on the way to the ring — "ขึ้นชก" used to flash up again between the wai khru and the bell */
    if(UI.modal&&UI.modal.type==="endwarn")return {k:"w1_endgo",mode:"tap",sel:['[data-act="endgo"]'],t:"今週の準備はできた。<b>週を終える</b>をタップ"};
    /* v1.91.573 (Man, 28 Dec: "meet Kati, then the camp page: teach training, press accept, end the week and go up — so the player understands the process"): training comes first again, by hand */
    if(UI.modal&&UI.modal.type==="drill")return gtTrain(); /* the programme counts as set the moment the gauge opens */
    if(!gtDone("t2")&&!k.injury){if(trLocked(k)){if(gtDone("t1"))gtMark("t2");}else{const T=gtTrain();if(T){gtMark("t1");return T;}if(UI.modal)return null;}}
    if(UI.modal)return null;
    const o=(G.offers||[]).find(x=>x.first);
    if(o&&!G.bookings.some(b=>b.id===GT_BOUT)){if(UI.tab!=="fights")return {k:"w1_fights",mode:"tap",sel:['.tabs [data-act="tab"][data-v="fights"]'],t:"<b>試合ページ</b>には対戦の申し込みが集まる。今夜、お寺の祭りがカティを呼んでいる"};
      return {k:"w1_accept",mode:"tap",sel:[`[data-act="accept"][data-v="${o.id}"]`],t:"お寺の祭りのショーマッチだ。勝っても負けてもお金が出て、順位は下がらない。<b>試合を受ける</b>をタップ"};}
    return {k:"w1_end",mode:"tap",sel:[".endweek"],t:typeof fightsNow==="function"&&fightsNow()?"練習も試合の予約も済んだ。<b>リングへ</b>をタップして週を終え、リングに上がろう":"やることは全部済んだ。<b>週を終える</b>をタップ"};}
  /* v1.91.526: week 2 — now that she has fought, set her training (short: Train tab → programme → confirm) */
  if(G.week===2&&!gtDone("t2")){const k=G.F.kati;
    if(!k||k.camp!=="player"||k.injury||trLocked(k)){gtMark("t2");} /* v1.91.560: knocked out and hurt on the first night — nothing to train, the lesson moves on instead of pointing at a button that is not there */
    else return gtTrain();}
  if(G.week===2&&!gtDone("w2")){if(UI.modal&&UI.modal.type==="campacts"){if(G.campUsed){gtMark("w2");return null;}const M=UI.modal;if(M.pick)return M.pick==="class"?{k:"w2_ok",mode:"tap",sel:['.modal [data-act="campok"]'],t:"<b>確定</b>をタップ"}:null;return {k:"w2_pick",mode:"tap",sel:['.modal [data-act="campick"][data-v="class"]:not([disabled])'],t:"ジムは毎週お金がかかる。<b>特別クラス</b>なら、すぐお金が入る"};}if(G.campUsed){gtMark("w2");}else if(UI.modal)return null;else{
    if(UI.tab!=="home")return {k:"w2_home",mode:"tap",sel:['.tabs [data-act="tab"][data-v="home"]'],t:"<b>ホーム</b>に新しいものがある"};
    return {k:"w2_act",mode:"tap",sel:[".hs-camp"],t:"<b>ジム活動</b>は週に1つ。お金か能力が手に入る"};}}
  /* v1.91.359 (Man: Kru Daeng never taught the relationship side) — after the camp activity in week 2: Kati's first chat,
     what the hearts mean, then a day out together; week 3: the first gift. Kati's chat is sent for this lesson (gtRelSeed). */
  /* v1.91.482 (Man: one lesson a week) — week 3: chat + hearts · week 4: a day out · week 5: a gift */
  if(G.week>=3&&G.week<=7&&gtDone("w2")&&!gtDone("w2r")){const k=G.F.kati;if(!k||k.camp!=="player"){gtMark("w2r");return null;}
    if(UI.modal&&UI.modal.type==="chat"){gtMark("r_chat");return null;} /* v1.91.482: UI.chat stays set after the chat closes, which used to stall the lesson */
    if(typeof lean3==="function"&&lean3()){if(gtDone("r_chat")&&!UI.modal){if(gtDone("r_heart")||UI.tab!=="people"){gtMark("w2r");gtMark("w3g");return null;}return {k:"r_heart",mode:"info",sel:['.pcard:has([data-id="kati"]) .hearts','.pcard:has([data-id="kati"]) .pbond',".pcard"],t:"<b>ハート</b>は仲の良さ。増えると特別なシーンが開く"};}}
    else if(gtDone("r_chat")){gtMark("w2r");gtMark("w3g");return null;}/* v1.91.582 (Man, 29 Dec: "less teaching from Kru Daeng, not every week"): her first message is the whole lesson; hearts, a day out and gifts explain themselves when tapped */
    if(UI.modal&&UI.modal.type==="hang"){gtMark("w2r");return null;}
    if(UI.modal)return null;
    if(gtDone("r_heart")&&G.week>=4&&(G.freeUsed||isAway(G,"kati"))){gtMark("w2r");return null;}
    const relNext=(!gtDone("r_chat")&&canChat(k))||!gtDone("r_heart")||G.week>=4;if(!relNext)return null;
    if(UI.tab!=="people")return {k:"r_people",mode:"tap",sel:['.tabs [data-act="tab"][data-v="people"]'],t:gtDone("r_chat")?"時間がある。<b>カティ</b>に会いに行こう":"<b>カティ</b>からメッセージだ！"};
    const card='.pcard:has([data-id="kati"])';
    if(!gtDone("r_chat")&&canChat(k))return {k:"r_chat",mode:"tap",sel:['.pcard [data-act="chat"][data-id="kati"]'],t:"喜ぶ返事で<b>仲良く</b>なれる ♥"};
    if(!gtDone("r_heart"))return {k:"r_heart",mode:"info",sel:[card+' .hearts','.pcard .hearts'],t:"<b>ハート</b>は仲の良さ。増えると特別なシーンが開く"};
    if(G.freeUsed||isAway(G,"kati")){gtMark("w2r");return null;}
    return {k:"r_hang",mode:"tap",sel:['.pcard [data-act="hang"][data-id="kati"]','[data-act="hang"]'],t:"<b>おでかけ</b>は週に1回"};}
  if(G.week>=5&&G.week<=8&&gtDone("w2r")&&!gtDone("w3g")){const k=G.F.kati;if(!k||k.camp!=="player"){gtMark("w3g");return null;}
    if(UI.modal&&UI.modal.type==="gift"){gtMark("w3g");return null;}if(UI.modal)return null;
    if(k.giftWeek===gameWeek(G)){gtMark("w3g");return null;}
    if(UI.tab!=="people")return {k:"g_people",mode:"tap",sel:['.tabs [data-act="tab"][data-v="people"]'],t:"カティに<b>プレゼント</b>をあげよう"};
    return {k:"g_gift",mode:"tap",sel:['.pcard [data-act="giftpick"][data-id="kati"]','.pcard .giftb'],t:"プレゼントは<b>週に1つ</b>"};}
  /* v1.91.516: week 6 — the camp page opens (the two-way upgrade choice pops up there: unlock.js) */
  if(typeof upFirstDue==="function"&&upFirstDue()&&!UI.modal&&UI.tab!=="camp")
    return {k:"cp_tab",mode:"tap",sel:['.tabs [data-act="tab"][data-v="camp"]'],t:"<b>ジム</b>ページが開いた。お金を使って練習の効果を上げたり、生徒を増やしたりできる"};
  return null;}
/* Train tab → programme → do it yourself → the gauge */
function gtTrain(){if(UI.modal&&UI.modal.type==="drill")return {k:"t2_drill",mode:"tap",sel:['[data-act="dtap"]','[data-act="dskip"]'],t:document.querySelector('[data-act="dtap"]')?"針が左右に動く。<b>金色のゾーン</b>で<b>パンチ！</b> 正確なほど強くなる":"練習の結果が出た。<b>次へ</b>をタップ"};
  if(UI.modal&&UI.modal.type==="tpick")return {k:"t2_tpok",mode:"tap",sel:['[data-act="tpickok"]'],t:"<b>バランス</b>を選んでおいた。全部をまんべんなく鍛える。<b>手動で練習</b>をタップ。うまく合わせれば自動よりボーナスが多い"};
  if(UI.modal)return null;
  if(UI.tab!=="train")return {k:"t2_train",mode:"tap",sel:['.tabs [data-act="tab"][data-v="train"]'],t:"<b>練習ページ</b>ではカティの能力を上げる。試合前に練習すれば、リングで有利になる"};
  return {k:"t2_lock",mode:"tap",sel:['main .tcard [data-act="tpick"]','main [data-act="tpick"]'],t:"今週の練習内容をここで決める。<b>練習メニュー</b>をタップ"};}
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
   <div class="gt-vn"><img class="gt-stand${gtPorKey!==st.k?" in":""}" src="${stand("coach")}" alt="" aria-hidden="true"><div class="gt-dlg px">${gtPor(st.k)}<div class="gt-who"><b>クルー・デーン</b></div><p>${st.t}</p>
    <div class="gt-ft">${gtMust(st)?"<span></span>":`<button class="btn sm ghost" data-act="gtskip">説明をスキップ</button>`}${st.mode==="info"?`<button class="btn sm primary" data-act="gtnext" data-v="${st.k}">次へ ▸</button>`:`${G.week>1&&typeof lean2==="function"&&lean2()?"":`<span class="gt-hint">${st.mode==="area"?"明るい枠の中を操作":"光るボタンをタップ"}</span>`}`}</div></div></div>`;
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
      if(M.pick)return M.pick==="merit"&&!gtDone("gh_did")?{k:"gh_ok",mode:"tap",sel:['[data-act="campok"]'],t:"<b>決定</b>を押すと、明日の朝、ジムのみんなで托鉢のお坊さんにお供えに行きます"}:null;
      if(!gtDone("gh_bar")&&document.querySelector(".ghbar"))return {k:"gh_bar",mode:"info",sel:[".ghbar"],t:"これが<b>ジムの功徳 🪷</b>。高いほどナーン・ターニーは穏やかです<br><b>50</b> 未満だと週に 1 ずつ減り、<b>25</b> 未満だと幽霊がよく出て、強くなります"};
      if(!gtDone("gh_did")&&!G.campUsed)return {k:"gh_pick",mode:"tap",sel:['[data-act="campick"][data-v="merit"]:not([disabled])'],t:"まずは簡単なものから。<b>朝の托鉢のお供え</b>を押す ฿300 · ジムの功徳 <b>+6</b>。毎週できます"};
      return null;}
    if(!gtDone("gh_did")&&!G.campUsed&&G.cash>=300)return open("gh","ナーン・ターニーが夢に出ました。急いで功徳を積もう！<b>ホーム</b>のタブをタップ","功徳を積む行事はすべて<b>ジムの活動</b>にあります。タップして開こう");
    if(M)return null;if(UI.tab!=="home")return {k:"gh_home2",mode:"tap",sel:[home],t:"あと少し。<b>ホーム</b>のタブをタップ"};
    if(!gtDone("gh_t1"))return {k:"gh_t1",mode:"info",sel:[".hs-camp"],t:(gtDone("gh_did")?"できました！ジムの功徳 +6<br>":"今週はもうジムの活動をしました。お供えは来週できます<br>")+"功徳はジムの活動でほかにも増やせます：<b>ワイクルー</b> +10 · <b>ジムで僧侶にお食事</b> +16 · <b>トート・パーパー</b> +12<br>季節の行事の <b>カティン</b>（雨安居明け）+30 · <b>少年僧の得度</b>（4月）+24 は、時期が来ると出てきます"};
    if(!gtDone("gh_t2"))return {k:"gh_t2",mode:"info",sel:[".hs-camp"],t:"長い目で見た目標は<b>ナーン・ターニーの祠 🏮</b><br>今年：ジムの功徳を高く保てば、幽霊が減り、選手が熱を出しにくくなります<br>来年：雨安居明けにジムの功徳が <b>50</b> あると、ルアンポーが祠のことを教えに来て、ゲームが順番に案内します"};
    return {k:"gh_t9",mode:"info",sel:[".hs-camp"],t:"夢で幽霊に襲われると、選手は幽霊と戦います。<b>負けると1週間熱が出ます</b> · <b>悪霊祓い</b>を雇えますが、効果は保証されません<br>ジムの活動の<b>ジムの功徳って何？</b>か、<b>ゲームガイド</b>でいつでも読み返せます"};}
  /* the shrine quest, step by step: teak from Phrae (sq 2) → Tani's test in a dream (sq 3) → build it (sq 4) */
  if(!S.shrine&&(S.sq===2||S.sq===4)){const k=S.sq===2?"gh_w":"gh_s",act=S.sq===2?"gh_wood":"gh_shrine";if(gtDone(k))return null;
    if(M&&M.type==="campacts"){if(M.pick)return null;return {k,mode:"info",sel:[`[data-act="campick"][data-v="${act}"]`],t:S.sq===2?"祠クエスト 2段階目：<b>プレーからチーク材を注文</b> ฿15,000<br>注文の翌週、ナーン・ターニーが夢で試験をします。<b>2問以上</b>正解で合格です":"試験に合格！<b>ナーン・ターニーの祠を建てる</b> ฿60,000（一回だけ）<br>幽霊が出なくなる · 選手の疲労が毎週早く回復 · クルー・デーンが宝くじに誘う時、ナーン・ターニーが当たりの数字をささやく<br>"+(G.cash>=60000?"お金は足りています。今すぐ建てられます":"お金をためてから、またここを押してください")};}
    return open(k,"ナーン・ターニーの祠の話が進みました。<b>ホーム</b>のタブをタップ","次は<b>ジムの活動</b>の中です。タップして開こう");}
  /* the shrine stands: show the offering once, next time the list is open */
  if(S.shrine&&!gtDone("gh_o")&&M&&M.type==="campacts"&&!M.pick&&document.querySelector('[data-act="campick"][data-v="gh_offer"]'))
    return {k:"gh_o",mode:"info",sel:['[data-act="campick"][data-v="gh_offer"]'],t:"<b>祠にお供えする</b> ฿300 · ジムの功徳 +4<br>よくお供えすると、ナーン・ターニーが機嫌よく選手を見守ってくれます"};
  return null;}
{const _s=gtStep;gtStep=function(){return _s()||ghTutStep();};}
{const _d=doCampAction;doCampAction=function(G2,k){const r=_d(G2,k);try{if(k==="merit"&&G2.ghTut)gtMark("gh_did");}catch(e){}return r;};}
{const _k=ACT.gtskip;ACT.gtskip=function(){if(gtCur&&/^gh_/.test(gtCur.k)){G.ghTutOff=1;try{save();}catch(e){}document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};}

/* v1.91.345 (Man): the first time the card tab opens, walk the player through one card: empty slot → a card → "ติดการ์ดนี้" → what it gives.
   Only while nobody in the camp wears a card yet · "ข้ามการสอน" turns just this lesson off. */
function scTutStep(){if(typeof G==="undefined"||!G||G.scTutOff||gtDone("sc_done")||UI.scene||UI.fight)return null;
  const M=UI.modal;if(!M||M.type!=="fighter"||UI.ptab!=="card")return null;const f=G.F[M.id];if(!f||f.camp!=="player"||!Object.keys(G.cards||{}).length)return null;
  const D=UI.scd&&UI.scd.fid===f.id?UI.scd:null;
  if(gtDone("sc_on")){if(document.querySelector(".scsum .scp"))return {k:"sc_done",mode:"info",sel:[".scsum"],t:"つけました！ここでカードが<b>何を</b>伸ばすかわかります · <b>練習</b>は能力値が早く上がる · ほかは<b>試合</b>で効きます<br>枠はレベルに応じて5つまで · <b>?</b> を押すと読み返せます"};return null;}
  /* v1.91.356: a camp that already wears cards never gets the lesson (it used to jump in when such a player opened a slot) */
  if(!G.scTutGo){if(Object.values(G.F).some(x=>x.camp==="player"&&(x.scards||[]).length)){gtMark("sc_done");return null;}G.scTutGo=1;}
  if(!D||D.pk==null)return {k:"sc_slot",mode:"tap",sel:[".scbtn.empty"],t:"<b>練習カード</b>をつけよう： "+esc(f.name)+" 。<b>空き枠</b>をタップ"};
  if(!D.sel)return {k:"sc_pick",mode:"tap",sel:[".scsheet .sct"],t:"いちばん上の列が先生のおすすめ。カードをタップすると効果が見られます"};
  if(document.querySelector('[data-act="scequip"]:not([disabled])'))return {k:"sc_eq",mode:"tap",sel:['[data-act="scequip"]'],t:"<b>このカードをつける</b>を押す。費用は一回だけ、外すのはいつでも無料"};
  return {k:"sc_cash",mode:"area",sel:[".scsheet"],t:"このカードはまだお金が足りません。<b>N</b> か <b>R</b> のカードなら安くつけられます"};}
{const _s=gtStep;gtStep=function(){return _s()||scTutStep();};}
{const _e=ACT.scequip;if(_e)ACT.scequip=function(){const r=_e.apply(this,arguments);try{if(!G.scTutOff&&!gtDone("sc_done")&&Object.values(G.F).some(x=>(x.scards||[]).length)){gtMark("sc_on");render();}}catch(e){}return r;};}
{const _k=ACT.gtskip;ACT.gtskip=function(){if(gtCur&&/^sc_/.test(gtCur.k)){G.scTutOff=1;try{save();}catch(e){}document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};}

/* v1.91.516 (playtest: "have steps you just repeat, and make the player follow them one by one") — week 2 of a new camp walks the whole weekly
   loop with the ring: (camp activity) → train → take a fight → end the week. From week 3 only what is new gets a ring; the loop is the player's,
   with Kru Daeng's one line on the home page. */
function loopStep(){if(!gtOn()||typeof lean2!=="function"||!lean2()||G.week!==2||!gtDone("w2")||UI.scene||UI.montage||UI.ending||UI.creator||UI.fight)return null;
  const M=UI.modal,f=roster(G).find(x=>!x.injury&&!isAway(G,x.id)&&!trLocked(x)),tab=k=>`.tabs [data-act="tab"][data-v="${k}"]`;
  if(M&&M.type==="drill")return {k:"l_drill",mode:"tap",sel:['[data-act="dtap"]','[data-act="dskip"]'],t:document.querySelector('[data-act="dtap"]')?"針が<b>金色のゾーン</b>に入ったら<b>パンチ！</b> 正確なほど強くなる":"練習終了。<b>OK</b>をタップ"};
  if(M&&M.type==="tpick"&&f){if(f.plan.preset!=="kick"&&!gtDone("l_kick")&&document.querySelector('.modal [data-act="preset"][data-v="kick"]:not([disabled])'))
      return {k:"l_kick",mode:"tap",sel:['.modal [data-act="preset"][data-v="kick"]'],t:"伸ばしたい力をタップ。<b>キック</b>を選ぶと、キックが一番伸びる"};
    return {k:"l_ok",mode:"tap",sel:['[data-act="tpickok"]'],t:"<b>手動で練習</b>をタップ。ゲージで決めるとボーナスが多い"};}
  if(M)return null;
  if(f){if(UI.tab!=="train")return {k:"l_train",mode:"tap",sel:[tab("train")],t:"次は<b>練習</b>。毎週やれば、次の試合が楽になる"};
    return {k:"l_lock",mode:"tap",sel:['main .tcard [data-act="tpick"]','main [data-act="tpick"]'],t:"<b>練習メニュー</b>をタップ"};}
  const o=loopOffer();
  if(o){if(UI.tab!=="fights")return {k:"l_fights",mode:"tap",sel:[tab("fights")],t:"<b>試合</b>の申し込みだ。勝てばお金も順位も上がる"};
    return {k:"l_accept",mode:"tap",sel:[`[data-act="accept"][data-v="${o.id}"]`],t:o.hard?"相手は少し格上。練習すれば勝負になる。<b>試合を受ける</b>をタップ":"勝てる相手だ。勝てばお金が入る。<b>試合を受ける</b>をタップ"};}
  return {k:"l_end",mode:"tap",sel:[".endweek"],t:"全部そろった。タップして来週へ。毎週この繰り返しだ：<b>活動、練習、試合</b>"};}
/* the easiest offer on the table; none is ringed when a fight is booked. v1.91.561: she is tired from her first bout in week 2, so today's odds could fall under 40% and the lesson
   skipped the fight altogether (about one new camp in five) — it is still ringed, with an honest line; a week of training brings her odds up */
function loopOffer(){if(G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player"))return null;let best=null,r=-1;
  for(const o of G.offers||[]){if(o.status==="conflict"||!G.F[o.a]||!G.F[o.b]||G.F[o.a].injury)continue;let x=0;try{x=adviseCached(o.a,o.b,o.rounds||3).bestRate;}catch(e){}if(x>r){r=x;best=o;}}return best&&r>=.15?{id:best.id,hard:r<.4}:null;}
{const _s=gtStep;gtStep=function(){return _s()||loopStep();};}
{const _p=ACT.preset;if(_p)ACT.preset=function(d){if(gtOn()&&d&&d.v==="kick")gtMark("l_kick");return _p.apply(this,arguments);};}
