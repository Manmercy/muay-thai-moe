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
    if(U.stage==="pre")return {k:"f_go",mode:"tap",sel:['[data-act="fstart"]'],t:"หน้านี้เทียบฝีมือก่อนชก <b>แดงคือกะทิ ฟ้าคือคู่ชก</b> แถบใครยาวกว่า ด้านนั้นเก่งกว่า<br>ดูแล้วกด<b>ขึ้นชก!</b>"};
    if(U.stage==="playing"){if(!gtDone("f_bar"))return {k:"f_bar",mode:"info",sel:[".fside.a"],t:"สองแถบนี้ของกะทิ <b>เขียวคือเลือด</b> หมดแล้วแพ้ <b>ทองคือแรง</b> ยิ่งน้อยยิ่งชกพลาด"};
      /* v1.91.482: the skill button is taught at the first level-up, not before she has one */
      return null;}
    if(U.stage==="corner"&&!gtDone("f_corner")){const C=U.care;
      if(C&&C.mode!=="off"&&!C.auto&&!C.done&&document.querySelector(".care"))return {k:"f_care",mode:"area",sel:[".care"],t:"<b>พักยก</b> ช่วยกะทิให้หายเหนื่อยก่อนยกหน้า กดตามลำดับ <b>1 → 2 → 3</b>"};
      if(!U.pick)return {k:"f_pick",mode:"area",sel:[".opts"],t:"คุณเป็นคนสั่งว่ายกหน้ากะทิจะชกแบบไหน <b>เลือก 1 อย่าง</b>"};
      return {k:"f_cgo",mode:"tap",sel:['[data-act="cgo"]'],t:"สั่งเสร็จแล้ว กด<b>เริ่มยก 2</b> ไปดูผล"};}
    return null;}
  /* first level-up: ring one "+" so the skill page isn't a wall */
  if(UI.modal&&UI.modal.type==="levelup"&&!gtDone("lv")&&document.querySelector('.modal [data-act="lvgo"]'))
    return {k:"lv",mode:"tap",sel:['.modal [data-act="lvgo"]'],t:"กะทิเลเวลขึ้น ได้<b>แต้มสกิล</b>ไว้เพิ่มท่าชก กด<b>อัปสกิล</b>"};
  /* v1.91.526 (Man: "too many steps before the first fight — teach it short"): week 1 is only Fights tab → accept → ขึ้นชก.
     (v1.91.573: training is back in front of it, see below) */
  if(G.week===1){const k=G.F.kati;if(!k||k.camp!=="player"||UI.flq)return null; /* UI.flq: already on the way to the ring — "ขึ้นชก" used to flash up again between the wai khru and the bell */
    if(UI.modal&&UI.modal.type==="endwarn")return {k:"w1_endgo",mode:"tap",sel:['[data-act="endgo"]'],t:"สัปดาห์นี้พร้อมแล้ว กด<b>จบสัปดาห์เลย</b>"};
    /* v1.91.573 (Man, 28 Dec: "meet Kati, then the camp page: teach training, press accept, end the week and go up — so the player understands the process"): training comes first again, by hand */
    if(UI.modal&&UI.modal.type==="drill")return gtTrain(); /* the programme counts as set the moment the gauge opens */
    if(!gtDone("t2")&&!k.injury){if(trLocked(k)){if(gtDone("t1"))gtMark("t2");}else{const T=gtTrain();if(T){gtMark("t1");return T;}if(UI.modal)return null;}}
    if(UI.modal)return null;
    const o=(G.offers||[]).find(x=>x.first);
    if(o&&!G.bookings.some(b=>b.id===GT_BOUT)){if(UI.tab!=="fights")return {k:"w1_fights",mode:"tap",sel:['.tabs [data-act="tab"][data-v="fights"]'],t:"<b>หน้าไฟต์</b>รวมคนที่มาขอชก งานวัดชวนกะทิขึ้นชกคืนนี้"};
      return {k:"w1_accept",mode:"tap",sel:[`[data-act="accept"][data-v="${o.id}"]`],t:"ไฟต์โชว์งานวัด ได้ค่าตัวทั้งแพ้และชนะ ไม่เสียอันดับ กด<b>รับไฟต์</b>"};}
    return {k:"w1_end",mode:"tap",sel:[".endweek"],t:typeof fightsNow==="function"&&fightsNow()?"ซ้อมแล้ว รับไฟต์แล้ว กด<b>ขึ้นชก</b>เพื่อจบสัปดาห์และขึ้นเวที":"ไม่มีอะไรค้างแล้ว กด<b>จบสัปดาห์</b>"};}
  /* v1.91.526: week 2 — now that she has fought, set her training (short: Train tab → programme → confirm) */
  if(G.week===2&&!gtDone("t2")){const k=G.F.kati;
    if(!k||k.camp!=="player"||k.injury||trLocked(k)){gtMark("t2");} /* v1.91.560: knocked out and hurt on the first night — nothing to train, the lesson moves on instead of pointing at a button that is not there */
    else return gtTrain();}
  if(G.week===2&&!gtDone("w2")){if(UI.modal&&UI.modal.type==="campacts"){if(G.campUsed){gtMark("w2");return null;}const M=UI.modal;if(M.pick)return M.pick==="class"?{k:"w2_ok",mode:"tap",sel:['.modal [data-act="campok"]'],t:"กด<b>ยืนยัน</b>"}:null;return {k:"w2_pick",mode:"tap",sel:['.modal [data-act="campick"][data-v="class"]:not([disabled])'],t:"ค่ายต้องใช้เงินทุกสัปดาห์ ลอง<b>สอนคลาสพิเศษ</b> ได้เงินทันที"};}if(G.campUsed){gtMark("w2");}else if(UI.modal)return null;else{
    if(UI.tab!=="home")return {k:"w2_home",mode:"tap",sel:['.tabs [data-act="tab"][data-v="home"]'],t:"มีของใหม่ที่<b>หน้าหลัก</b>"};
    return {k:"w2_act",mode:"tap",sel:[".hs-camp"],t:"<b>กิจกรรมค่าย</b> เลือกได้สัปดาห์ละ 1 อย่าง ได้เงินหรือค่าพลังเพิ่ม"};}}
  /* v1.91.359 (Man: Kru Daeng never taught the relationship side) — after the camp activity in week 2: Kati's first chat,
     what the hearts mean, then a day out together; week 3: the first gift. Kati's chat is sent for this lesson (gtRelSeed). */
  /* v1.91.482 (Man: one lesson a week) — week 3: chat + hearts · week 4: a day out · week 5: a gift */
  if(G.week>=3&&G.week<=7&&gtDone("w2")&&!gtDone("w2r")){const k=G.F.kati;if(!k||k.camp!=="player"){gtMark("w2r");return null;}
    if(UI.modal&&UI.modal.type==="chat"){gtMark("r_chat");return null;} /* v1.91.482: UI.chat stays set after the chat closes, which used to stall the lesson */
    if(typeof lean3==="function"&&lean3()){if(gtDone("r_chat")&&!UI.modal){if(gtDone("r_heart")||UI.tab!=="people"){gtMark("w2r");gtMark("w3g");return null;}return {k:"r_heart",mode:"info",sel:['.pcard:has([data-id="kati"]) .hearts','.pcard:has([data-id="kati"]) .pbond',".pcard"],t:"<b>หัวใจ</b>คือความสนิท ยิ่งเต็ม ยิ่งมีฉากพิเศษ"};}}
    else if(gtDone("r_chat")){gtMark("w2r");gtMark("w3g");return null;}/* v1.91.582 (Man, 29 Dec: "less teaching from Kru Daeng, not every week"): her first message is the whole lesson; hearts, a day out and gifts explain themselves when tapped */
    if(UI.modal&&UI.modal.type==="hang"){gtMark("w2r");return null;}
    if(UI.modal)return null;
    if(gtDone("r_heart")&&G.week>=4&&(G.freeUsed||isAway(G,"kati"))){gtMark("w2r");return null;}
    const relNext=(!gtDone("r_chat")&&canChat(k))||!gtDone("r_heart")||G.week>=4;if(!relNext)return null;
    if(UI.tab!=="people")return {k:"r_people",mode:"tap",sel:['.tabs [data-act="tab"][data-v="people"]'],t:gtDone("r_chat")?"มีเวลาว่าง ไปหา<b>กะทิ</b>กัน":"<b>กะทิ</b>ส่งข้อความมา!"};
    const card='.pcard:has([data-id="kati"])';
    if(!gtDone("r_chat")&&canChat(k))return {k:"r_chat",mode:"tap",sel:['.pcard [data-act="chat"][data-id="kati"]'],t:"ตอบให้ถูกใจ จะ<b>สนิทขึ้น</b> ♥"};
    if(!gtDone("r_heart"))return {k:"r_heart",mode:"info",sel:[card+' .hearts','.pcard .hearts'],t:"<b>หัวใจ</b>คือความสนิท ยิ่งเต็ม ยิ่งมีฉากพิเศษ"};
    if(G.freeUsed||isAway(G,"kati")){gtMark("w2r");return null;}
    return {k:"r_hang",mode:"tap",sel:['.pcard [data-act="hang"][data-id="kati"]','[data-act="hang"]'],t:"ชวน<b>เที่ยว</b>ได้สัปดาห์ละ 1 ครั้ง"};}
  if(G.week>=5&&G.week<=8&&gtDone("w2r")&&!gtDone("w3g")){const k=G.F.kati;if(!k||k.camp!=="player"){gtMark("w3g");return null;}
    if(UI.modal&&UI.modal.type==="gift"){gtMark("w3g");return null;}if(UI.modal)return null;
    if(k.giftWeek===gameWeek(G)){gtMark("w3g");return null;}
    if(UI.tab!=="people")return {k:"g_people",mode:"tap",sel:['.tabs [data-act="tab"][data-v="people"]'],t:"ลองให้<b>ของขวัญ</b>กะทิกัน"};
    return {k:"g_gift",mode:"tap",sel:['.pcard [data-act="giftpick"][data-id="kati"]','.pcard .giftb'],t:"ให้ได้สัปดาห์ละ <b>1 ชิ้น</b>"};}
  /* v1.91.516: week 6 — the camp page opens (the two-way upgrade choice pops up there: unlock.js) */
  if(typeof upFirstDue==="function"&&upFirstDue()&&!UI.modal&&UI.tab!=="camp")
    return {k:"cp_tab",mode:"tap",sel:['.tabs [data-act="tab"][data-v="camp"]'],t:"หน้า<b>ค่าย</b>เปิดแล้ว ใช้เงินปรับค่ายให้ฝึกได้ผลขึ้นหรือรับนักเรียนเพิ่ม"};
  return null;}
/* Train tab → programme → do it yourself → the gauge */
function gtTrain(){if(UI.modal&&UI.modal.type==="drill")return {k:"t2_drill",mode:"tap",sel:['[data-act="dtap"]','[data-act="dskip"]'],t:document.querySelector('[data-act="dtap"]')?"เข็มวิ่งไปมา กด<b>ต่อย!</b>ตอนเข้า<b>ช่องทอง</b> ยิ่งแม่นยิ่งเก่งขึ้นเยอะ":"ได้ผลฝึกแล้ว กด<b>ต่อไป</b>"};
  if(UI.modal&&UI.modal.type==="tpick")return {k:"t2_tpok",mode:"tap",sel:['[data-act="tpickok"]'],t:"ครูเลือก<b>สมดุล</b>ให้แล้ว คือฝึกทุกด้าน กด<b>ฝึกเอง</b> ถ้ากดแม่นได้โบนัสมากกว่าอัตโนมัติ"};
  if(UI.modal)return null;
  if(UI.tab!=="train")return {k:"t2_train",mode:"tap",sel:['.tabs [data-act="tab"][data-v="train"]'],t:"<b>หน้าฝึก</b>คือที่เพิ่มค่าพลังให้กะทิ ซ้อมก่อนชก จะได้เปรียบบนเวที"};
  return {k:"t2_lock",mode:"tap",sel:['main .tcard [data-act="tpick"]','main [data-act="tpick"]'],t:"เลือกได้ว่าสัปดาห์นี้จะฝึกอะไร กด<b>โปรแกรมฝึก</b>"};}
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
   <div class="gt-vn"><img class="gt-stand${gtPorKey!==st.k?" in":""}" src="${stand("coach")}" alt="" aria-hidden="true"><div class="gt-dlg px">${gtPor(st.k)}<div class="gt-who"><b>ครูแดง</b></div><p>${st.t}</p>
    <div class="gt-ft">${gtMust(st)?"<span></span>":`<button class="btn sm ghost" data-act="gtskip">ข้ามการสอน</button>`}${st.mode==="info"?`<button class="btn sm primary" data-act="gtnext" data-v="${st.k}">ต่อไป ▸</button>`:`${G.week>1&&typeof lean2==="function"&&lean2()?"":`<span class="gt-hint">${st.mode==="area"?"ทำในกรอบที่สว่าง":"แตะปุ่มที่กระพริบ"}</span>`}`}</div></div></div>`;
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
      if(M.pick)return M.pick==="merit"&&!gtDone("gh_did")?{k:"gh_ok",mode:"tap",sel:['[data-act="campok"]'],t:"กด<b>ยืนยัน</b> พรุ่งนี้เช้าทั้งค่ายไปตักบาตรด้วยกัน"}:null;
      if(!gtDone("gh_bar")&&document.querySelector(".ghbar"))return {k:"gh_bar",mode:"info",sel:[".ghbar"],t:"นี่คือ<b>บุญค่าย 🪷</b> ยิ่งสูง นางตานียิ่งใจเย็น<br>ต่ำกว่า <b>50</b> บุญจะลดลงสัปดาห์ละ 1 · ต่ำกว่า <b>25</b> ผีมาหลอกบ่อยและดุขึ้น"};
      if(!gtDone("gh_did")&&!G.campUsed)return {k:"gh_pick",mode:"tap",sel:['[data-act="campick"][data-v="merit"]:not([disabled])'],t:"เริ่มง่าย ๆ กด<b>ทำบุญตักบาตรเช้า</b> ฿300 · บุญค่าย <b>+6</b> ทำได้ทุกสัปดาห์"};
      return null;}
    if(!gtDone("gh_did")&&!G.campUsed&&G.cash>=300)return open("gh","นางตานีมาเข้าฝันแล้ว ต้องรีบทำบุญ! แตะแท็บ<b>หน้าหลัก</b>","งานบุญทุกอย่างอยู่ใน<b>กิจกรรมค่าย</b> แตะเปิดเลย");
    if(M)return null;if(UI.tab!=="home")return {k:"gh_home2",mode:"tap",sel:[home],t:"อีกนิดเดียว แตะแท็บ<b>หน้าหลัก</b>"};
    if(!gtDone("gh_t1"))return {k:"gh_t1",mode:"info",sel:[".hs-camp"],t:(gtDone("gh_did")?"เยี่ยม! บุญค่าย +6 แล้ว<br>":"สัปดาห์นี้ใช้กิจกรรมค่ายไปแล้ว ตักบาตรได้สัปดาห์หน้า<br>")+"บุญเพิ่มได้อีกหลายทางในกิจกรรมค่าย: <b>ไหว้ครู</b> +10 · <b>เลี้ยงพระที่ค่าย</b> +16 · <b>ทอดผ้าป่า</b> +12<br>งานตามฤดู <b>กฐิน</b> (หลังออกพรรษา) +30 · <b>บวชเณร</b> (เมษายน) +24 จะโผล่เองเมื่อถึงเวลา"};
    if(!gtDone("gh_t2"))return {k:"gh_t2",mode:"info",sel:[".hs-camp"],t:"เป้าหมายระยะยาวคือ<b>ศาลนางตานี 🏮</b><br>ปีนี้: รักษาบุญค่ายให้สูง ผีจะมาน้อยลง นักมวยไม่ค่อยไข้<br>ปีหน้า: หลังออกพรรษา ถ้าบุญค่ายถึง <b>50</b> หลวงพ่อจะมาแนะนำเรื่องศาล แล้วเกมจะพาทำทีละขั้น"};
    return {k:"gh_t9",mode:"info",sel:[".hs-camp"],t:"ถ้าโดนหลอกในฝัน นักมวยต้องชกกับผี <b>แพ้แล้วเป็นไข้หนึ่งสัปดาห์</b> · จ้าง<b>หมอผี</b>ไล่ได้ แต่ไม่รับประกันผล<br>อ่านซ้ำได้ที่ปุ่ม<b>บุญค่ายคืออะไร?</b> ในกิจกรรมค่าย หรือ<b>คู่มือเกม</b>"};}
  /* the shrine quest, step by step: teak from Phrae (sq 2) → Tani's test in a dream (sq 3) → build it (sq 4) */
  if(!S.shrine&&(S.sq===2||S.sq===4)){const k=S.sq===2?"gh_w":"gh_s",act=S.sq===2?"gh_wood":"gh_shrine";if(gtDone(k))return null;
    if(M&&M.type==="campacts"){if(M.pick)return null;return {k,mode:"info",sel:[`[data-act="campick"][data-v="${act}"]`],t:S.sq===2?"เควสต์ศาลขั้นที่ 2: <b>สั่งไม้สักจากแพร่</b> ฿15,000<br>สั่งแล้ว สัปดาห์ถัดไปนางตานีจะมาทดสอบในฝัน ตอบถูก <b>2 ข้อขึ้นไป</b>ถึงจะผ่าน":"ผ่านบททดสอบแล้ว! <b>ตั้งศาลนางตานี</b> ฿60,000 (ครั้งเดียว)<br>ผีเลิกหลอก · นักมวยหายล้าเร็วขึ้นทุกสัปดาห์ · นางตานีกระซิบเลขเด็ดตอนครูแดงชวนซื้อหวย<br>"+(G.cash>=60000?"เงินพอแล้ว กดตั้งศาลได้เลย":"เก็บเงินให้พอแล้วกลับมากดตรงนี้")};}
    return open(k,"เรื่องศาลนางตานีเดินต่อแล้ว แตะแท็บ<b>หน้าหลัก</b>","ขั้นต่อไปอยู่ใน<b>กิจกรรมค่าย</b> แตะเปิดดู");}
  /* the shrine stands: show the offering once, next time the list is open */
  if(S.shrine&&!gtDone("gh_o")&&M&&M.type==="campacts"&&!M.pick&&document.querySelector('[data-act="campick"][data-v="gh_offer"]'))
    return {k:"gh_o",mode:"info",sel:['[data-act="campick"][data-v="gh_offer"]'],t:"<b>ถวายของที่ศาล</b> ฿300 · บุญค่าย +4<br>ถวายบ่อย ๆ นางตานีอารมณ์ดี คอยดูแลนักมวยให้"};
  return null;}
{const _s=gtStep;gtStep=function(){return _s()||ghTutStep();};}
{const _d=doCampAction;doCampAction=function(G2,k){const r=_d(G2,k);try{if(k==="merit"&&G2.ghTut)gtMark("gh_did");}catch(e){}return r;};}
{const _k=ACT.gtskip;ACT.gtskip=function(){if(gtCur&&/^gh_/.test(gtCur.k)){G.ghTutOff=1;try{save();}catch(e){}document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};}

/* v1.91.345 (Man): the first time the card tab opens, walk the player through one card: empty slot → a card → "ติดการ์ดนี้" → what it gives.
   Only while nobody in the camp wears a card yet · "ข้ามการสอน" turns just this lesson off. */
function scTutStep(){if(typeof G==="undefined"||!G||G.scTutOff||gtDone("sc_done")||UI.scene||UI.fight)return null;
  const M=UI.modal;if(!M||M.type!=="fighter"||UI.ptab!=="card")return null;const f=G.F[M.id];if(!f||f.camp!=="player"||!Object.keys(G.cards||{}).length)return null;
  const D=UI.scd&&UI.scd.fid===f.id?UI.scd:null;
  if(gtDone("sc_on")){if(document.querySelector(".scsum .scp"))return {k:"sc_done",mode:"info",sel:[".scsum"],t:"ติดแล้ว! ตรงนี้บอกว่าการ์ดเสริม<b>อะไร</b> · <b>ซ้อม</b>คือค่าพลังขึ้นเร็วขึ้น · ที่เหลือทำงานตอน<b>ชก</b><br>ช่องเพิ่มได้ถึง 5 ช่องตามเลเวล · กด <b>?</b> อ่านซ้ำได้"};return null;}
  /* v1.91.356: a camp that already wears cards never gets the lesson (it used to jump in when such a player opened a slot) */
  if(!G.scTutGo){if(Object.values(G.F).some(x=>x.camp==="player"&&(x.scards||[]).length)){gtMark("sc_done");return null;}G.scTutGo=1;}
  if(!D||D.pk==null)return {k:"sc_slot",mode:"tap",sel:[".scbtn.empty"],t:"ติด<b>การ์ดช่วยซ้อม</b>ให้"+esc(f.name)+"กัน แตะ<b>ช่องว่าง</b>"};
  if(!D.sel)return {k:"sc_pick",mode:"tap",sel:[".scsheet .sct"],t:"การ์ดแถวแรกคือที่ครูแนะนำ แตะการ์ดเพื่อดูว่าได้อะไร"};
  if(document.querySelector('[data-act="scequip"]:not([disabled])'))return {k:"sc_eq",mode:"tap",sel:['[data-act="scequip"]'],t:"กด<b>ติดการ์ดนี้</b> จ่ายค่าติดครั้งเดียว ถอดได้ฟรีทุกเมื่อ"};
  return {k:"sc_cash",mode:"area",sel:[".scsheet"],t:"ใบนี้เงินยังไม่พอ ลองแตะการ์ดระดับ <b>N</b> หรือ <b>R</b> ค่าติดถูกกว่า"};}
{const _s=gtStep;gtStep=function(){return _s()||scTutStep();};}
{const _e=ACT.scequip;if(_e)ACT.scequip=function(){const r=_e.apply(this,arguments);try{if(!G.scTutOff&&!gtDone("sc_done")&&Object.values(G.F).some(x=>(x.scards||[]).length)){gtMark("sc_on");render();}}catch(e){}return r;};}
{const _k=ACT.gtskip;ACT.gtskip=function(){if(gtCur&&/^sc_/.test(gtCur.k)){G.scTutOff=1;try{save();}catch(e){}document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};}

/* v1.91.516 (playtest: "have steps you just repeat, and make the player follow them one by one") — week 2 of a new camp walks the whole weekly
   loop with the ring: (camp activity) → train → take a fight → end the week. From week 3 only what is new gets a ring; the loop is the player's,
   with Kru Daeng's one line on the home page. */
function loopStep(){if(!gtOn()||typeof lean2!=="function"||!lean2()||G.week!==2||!gtDone("w2")||UI.scene||UI.montage||UI.ending||UI.creator||UI.fight)return null;
  const M=UI.modal,f=roster(G).find(x=>!x.injury&&!isAway(G,x.id)&&!trLocked(x)),tab=k=>`.tabs [data-act="tab"][data-v="${k}"]`;
  if(M&&M.type==="drill")return {k:"l_drill",mode:"tap",sel:['[data-act="dtap"]','[data-act="dskip"]'],t:document.querySelector('[data-act="dtap"]')?"กด<b>ต่อย!</b>ตอนเข็มเข้า<b>ช่องทอง</b> ยิ่งแม่นยิ่งเก่งขึ้นเยอะ":"ซ้อมเสร็จแล้ว กด<b>ตกลง</b>"};
  if(M&&M.type==="tpick"&&f){if(f.plan.preset!=="kick"&&!gtDone("l_kick")&&document.querySelector('.modal [data-act="preset"][data-v="kick"]:not([disabled])'))
      return {k:"l_kick",mode:"tap",sel:['.modal [data-act="preset"][data-v="kick"]'],t:"อยากเก่งด้านไหน กดด้านนั้น ลอง<b>เตะ</b> ค่าเตะจะขึ้นมากที่สุด"};
    return {k:"l_ok",mode:"tap",sel:['[data-act="tpickok"]'],t:"กด<b>ฝึกเอง</b> เล่นเกจได้โบนัสมากกว่า"};}
  if(M)return null;
  if(f){if(UI.tab!=="train")return {k:"l_train",mode:"tap",sel:[tab("train")],t:"ต่อไป<b>ซ้อม</b> ทำทุกสัปดาห์ เพื่อให้ไฟต์หน้าชนะง่ายขึ้น"};
    return {k:"l_lock",mode:"tap",sel:['main .tcard [data-act="tpick"]','main [data-act="tpick"]'],t:"กด<b>โปรแกรมฝึก</b>"};}
  const o=loopOffer();
  if(o){if(UI.tab!=="fights")return {k:"l_fights",mode:"tap",sel:[tab("fights")],t:"มีคนขอ<b>ชก</b>กับเรา ชนะได้ทั้งเงินและอันดับ"};
    return {k:"l_accept",mode:"tap",sel:[`[data-act="accept"][data-v="${o.id}"]`],t:o.hard?"คู่นี้แกร่งกว่านิด ซ้อมก่อนชกก็สู้ได้ กด<b>รับไฟต์</b>":"คู่นี้สู้ไหว ชนะได้เงิน กด<b>รับไฟต์</b>"};}
  return {k:"l_end",mode:"tap",sel:[".endweek"],t:"ครบแล้ว กดเพื่อไปสัปดาห์หน้า วนแบบนี้ทุกสัปดาห์: <b>กิจกรรม ซ้อม ชก</b>"};}
/* the easiest offer on the table; none is ringed when a fight is booked. v1.91.561: she is tired from her first bout in week 2, so today's odds could fall under 40% and the lesson
   skipped the fight altogether (about one new camp in five) — it is still ringed, with an honest line; a week of training brings her odds up */
function loopOffer(){if(G.bookings.some(b=>G.F[b.a]&&G.F[b.a].camp==="player"))return null;let best=null,r=-1;
  for(const o of G.offers||[]){if(o.status==="conflict"||!G.F[o.a]||!G.F[o.b]||G.F[o.a].injury)continue;let x=0;try{x=adviseCached(o.a,o.b,o.rounds||3).bestRate;}catch(e){}if(x>r){r=x;best=o;}}return best&&r>=.15?{id:best.id,hard:r<.4}:null;}
{const _s=gtStep;gtStep=function(){return _s()||loopStep();};}
{const _p=ACT.preset;if(_p)ACT.preset=function(d){if(gtOn()&&d&&d.v==="kick")gtMark("l_kick");return _p.apply(this,arguments);};}
