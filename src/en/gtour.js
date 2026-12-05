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
    if(U.stage==="pre"){if(!gtDone("f_cmp"))return {k:"f_cmp",mode:"info",sel:[".pcmp"],t:"The <b>red</b> bars are Kati, the <b>blue</b> bars her opponent. Longer means stronger at that. <b>Weaker</b> means this one isn't hard."};
      return {k:"f_go",mode:"tap",sel:['[data-act="fstart"]'],t:"Ready. Press <b>Fight!</b>"};}
    if(U.stage==="playing"){if(!gtDone("f_bar"))return {k:"f_bar",mode:"info",sel:[".fside.a"],t:"The <b>green</b> bar is health, the <b>gold</b> bar is stamina. Low stamina slows her strikes; no health means a knockout loss."};
      if(!gtDone("f_sk")&&document.querySelector(".fctl2"))return {k:"f_sk",mode:"info",sel:[".fctl2"],t:"<b>Skill</b> buttons show up here once she learns skills by levelling up. One per round. For now, just watch Kati fight."};
      return null;}
    if(U.stage==="corner"&&!gtDone("f_corner")){const C=U.care;
      if(C&&C.mode!=="off"&&!C.auto&&!C.done&&document.querySelector(".care"))return {k:"f_care",mode:"area",sel:[".care"],t:"<b>Break!</b> Look after Kati as the box says. Do it well and she gets stamina back."};
      if(!U.pick)return {k:"f_pick",mode:"area",sel:[".opts"],t:"Pick an <b>order for the next round</b>, like pressing forward or defending for points."};
      return {k:"f_cgo",mode:"tap",sel:['[data-act="cgo"]'],t:"Press <b>Start round 2</b>. Kati will fight the next round your way."};}
    return null;}
  /* first level-up: ring one "+" so the skill page isn't a wall */
  if(UI.modal&&UI.modal.type==="levelup"&&!gtDone("lv")&&document.querySelector('.modal [data-act="learn"]:not([disabled])'))
    return {k:"lv",mode:"tap",sel:['.modal [data-act="learn"]:not([disabled])'],t:"<b>Skill points</b>! Press <b>+</b> to learn a first move. Learned moves can be used in fights; save the rest for later."};
  if(G.week===1){const k=G.F.kati;if(!k||k.camp!=="player")return null;
    if(UI.modal&&UI.modal.type==="drill")return {k:"w1_drill",mode:"tap",sel:['[data-act="dtap"]','[data-act="dskip"]'],t:document.querySelector('[data-act="dtap"]')?"Training minigame: press <b>Punch!</b> three times.":"Training done. Press <b>OK</b>."};
    if(UI.modal&&UI.modal.type==="endwarn")return {k:"w1_endgo",mode:"tap",sel:['[data-act="endgo"]'],t:"Camp activities come next week. Press <b>End week now</b>."};
    if(UI.modal)return null;
    if(!trLocked(k)){if(UI.tab!=="train")return {k:"w1_train",mode:"tap",sel:['.tabs [data-act="tab"][data-v="train"]'],t:"Let's watch Kati train first. Tap the <b>Train</b> tab."};
      return {k:"w1_lock",mode:"tap",sel:['main .tcard [data-act="tlock"]','main [data-act="tlock"]'],t:"The <b>Balanced</b> program is fine. Press <b>Confirm program</b>."};}
    const o=(G.offers||[]).find(x=>x.first);
    if(o&&!G.bookings.some(b=>b.id===GT_BOUT)){if(UI.tab!=="fights")return {k:"w1_fights",mode:"tap",sel:['.tabs [data-act="tab"][data-v="fights"]'],t:"The temple fair wants Kati to fight tonight. Tap the <b>Fights</b> tab."};
      return {k:"w1_accept",mode:"tap",sel:[`[data-act="accept"][data-v="${o.id}"]`],t:"A show bout, not ranked, against a weaker opponent. Press <b>Accept</b>."};}
    return {k:"w1_end",mode:"tap",sel:[".endweek"],t:"All set. Press <b>End week</b> and let's fight at the temple fair!"};}
  if(G.week===2&&!gtDone("w2")){if(UI.modal&&UI.modal.type==="campacts"){gtMark("w2");return null;}if(UI.modal||G.campUsed)return null;
    if(UI.tab!=="home")return {k:"w2_home",mode:"tap",sel:['.tabs [data-act="tab"][data-v="home"]'],t:"Something new this week. Tap the <b>Camp</b> tab."};
    return {k:"w2_act",mode:"tap",sel:[".campact"],t:"Pick one <b>camp activity</b> a week. Classes earn money, minigames earn stats."};}
  if(G.week===3&&!gtDone("w3")){if(UI.modal&&UI.modal.type==="hang"){gtMark("w3");return null;}if(UI.modal)return null;
    if(UI.tab!=="people")return {k:"w3_people",mode:"tap",sel:['.tabs [data-act="tab"][data-v="people"]'],t:"Spend some free time with your fighters. Tap the <b>People</b> tab."};
    return {k:"w3_hang",mode:"tap",sel:['[data-act="hang"]'],t:"Take <b>Kati</b> out somewhere. The closer you are, the harder she fights."};}
  return null;}
let gtCur=null;
function gtFind(st){for(const s of st.sel)for(const e of document.querySelectorAll(s)){const r=e.getBoundingClientRect();if(r.width>0&&r.height>0)return e;}return null;}
function gtPaint(){document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;const st=gtStep();if(!st)return;const el=gtFind(st);if(!el)return;gtCur=st;
  const sc=el.closest(".pxscroll,.mbody,.modal,main");const r0=el.getBoundingClientRect();
  if(sc&&(r0.bottom>innerHeight-170||r0.top<60)){try{el.scrollIntoView({block:"center"});}catch(e){}}
  const r=el.getBoundingClientRect(),pad=6,L=Math.max(0,r.left-pad),T=Math.max(0,r.top-pad),W=Math.min(innerWidth,r.right+pad)-L,H=Math.min(innerHeight,r.bottom+pad)-T;
  const ov=document.createElement("div");ov.className="gt-ov";const below=T+H/2<innerHeight/2;
  const blk=(s)=>`<div class="gt-b" style="${s}"></div>`;
  ov.innerHTML=blk(`left:0;top:0;width:100%;height:${T}px`)+blk(`left:0;top:${T+H}px;width:100%;bottom:0`)+blk(`left:0;top:${T}px;width:${L}px;height:${H}px`)+blk(`left:${L+W}px;top:${T}px;right:0;height:${H}px`)
   +`<div class="gt-ring ${st.mode}" style="left:${L}px;top:${T}px;width:${W}px;height:${H}px"></div>${st.mode==="info"?`<div class="gt-b clear" style="left:${L}px;top:${T}px;width:${W}px;height:${H}px"></div>`:""}
   <div class="gt-box px" style="${below?`top:${Math.min(innerHeight-150,T+H+12)}px`:`bottom:${Math.min(innerHeight-150,innerHeight-T+12)}px`}"><img src="${faceSrc("coach")}" alt=""><p>${st.t}</p>
    <div class="gt-ft"><button class="btn sm ghost" data-act="gtskip">Skip tutorial</button>${st.mode==="info"?`<button class="btn sm primary" data-act="gtnext" data-v="${st.k}">Next ▸</button>`:`<span class="gt-hint">${st.mode==="area"?"Use the lit-up area":"Tap the glowing button"}</span>`}</div></div>`;
  document.body.appendChild(ov);
  /* screens that slide or scale in move the button after the first paint — measure again once they settle */
  if(!gtPaint.again){gtPaint.again=1;setTimeout(()=>{gtPaint.again=0;if(gtCur&&gtCur.k===st.k)gtPaint.again=2,gtPaint(),gtPaint.again=0;},550);}}
/* the fight clock waits while an explanation is on screen */
function gtHold(){const st=gtCur;return !!(st&&st.mode==="info"&&UI.fight&&UI.fight.stage==="playing");}
Object.assign(ACT,{gtnext:d=>{gtMark(d.v);try{save();}catch(e){}render();},
  gtskip:()=>{G.gtOff=1;try{save();}catch(e){}document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();}});
{const _ln=ACT.learn;if(_ln)ACT.learn=function(){if(gtOn())gtMark("lv");return _ln.apply(this,arguments);};}
{const _cg=ACT.cgo;ACT.cgo=function(){if(gtOn()&&UI.fight&&UI.fight.b&&UI.fight.b.id===GT_BOUT&&UI.fight.pick)gtMark("f_corner");return _cg.apply(this,arguments);};}
{const _t=tick;tick=function(){const U=UI.fight;if(U&&U.stage==="playing"&&gtHold()){clearTimeout(U.timer);U.timer=setTimeout(tick,250);return;}return _t.apply(this,arguments);};}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{gtPaint();}catch(e){}return r;};}
if(typeof window!=="undefined"){addEventListener("resize",()=>{if(gtCur)gtPaint();});addEventListener("scroll",()=>{if(gtCur&&!gtPaint.again){gtPaint.again=2;requestAnimationFrame(()=>{gtPaint();gtPaint.again=0;});}},true);
  /* keys can't jump past a ringed button: only Enter on a "ต่อไป" step goes through */
  document.addEventListener("keydown",e=>{if(!gtCur)return;if(e.key==="Enter"&&gtCur.mode==="info"){e.preventDefault();e.stopImmediatePropagation();ACT.gtnext({v:gtCur.k});return;}if(e.key!=="Tab"){e.preventDefault();e.stopImmediatePropagation();}},true);}

/* v1.91.336 (Man): after Nang Tani's first dream, walk the player through merit-making, then (later) through her spirit house.
   Only for camps that meet her from now on (G.ghTut, set when the wake scene ends) · "ข้ามการสอน" turns this lesson off on its own. */
function ghTutStep(){if(typeof G==="undefined"||!G||!G.ghTut||G.ghTutOff||!G.gh||!G.gh.on||UI.scene||UI.montage||UI.ending||UI.creator||UI.fight)return null;
  const S=G.gh,M=UI.modal,home='.tabs [data-act="tab"][data-v="home"]';
  const open=(k,t1,t2)=>{if(M)return null;if(UI.tab!=="home")return {k:k+"_home",mode:"tap",sel:[home],t:t1};return {k:k+"_act",mode:"tap",sel:[".campact"],t:t2};};
  if(!gtDone("gh_t9")){
    if(M&&M.type==="campacts"){
      if(M.pick)return M.pick==="merit"&&!gtDone("gh_did")?{k:"gh_ok",mode:"tap",sel:['[data-act="campok"]'],t:"กด<b>ยืนยัน</b> พรุ่งนี้เช้าทั้งค่ายไปตักบาตรด้วยกัน"}:null;
      if(!gtDone("gh_bar")&&document.querySelector(".ghbar"))return {k:"gh_bar",mode:"info",sel:[".ghbar"],t:"นี่คือ<b>บุญค่าย 🪷</b> ยิ่งสูง นางตานียิ่งใจเย็น<br>ต่ำกว่า <b>50</b> บุญจะลดลงสัปดาห์ละ 1 · ต่ำกว่า <b>25</b> ผีมาหลอกบ่อยและดุขึ้น"};
      if(!gtDone("gh_did")&&!G.campUsed)return {k:"gh_pick",mode:"tap",sel:['[data-act="campick"][data-v="merit"]:not([disabled])'],t:"เริ่มง่าย ๆ กด<b>ทำบุญตักบาตรเช้า</b> ฿300 · บุญค่าย <b>+6</b> ทำได้ทุกสัปดาห์"};
      return null;}
    if(!gtDone("gh_did")&&!G.campUsed&&G.cash>=300)return open("gh","นางตานีมาเข้าฝันแล้ว ต้องรีบทำบุญ! แตะแท็บ<b>หน้าค่าย</b>","งานบุญทุกอย่างอยู่ใน<b>กิจกรรมค่าย</b> แตะเปิดเลย");
    if(M)return null;if(UI.tab!=="home")return {k:"gh_home2",mode:"tap",sel:[home],t:"อีกนิดเดียว แตะแท็บ<b>หน้าค่าย</b>"};
    if(!gtDone("gh_t1"))return {k:"gh_t1",mode:"info",sel:[".campact"],t:(gtDone("gh_did")?"เยี่ยม! บุญค่าย +6 แล้ว<br>":"สัปดาห์นี้ใช้กิจกรรมค่ายไปแล้ว ตักบาตรได้สัปดาห์หน้า<br>")+"บุญเพิ่มได้อีกหลายทางในกิจกรรมค่าย: <b>ไหว้ครู</b> +10 · <b>เลี้ยงพระที่ค่าย</b> +16 · <b>ทอดผ้าป่า</b> +12<br>งานตามฤดู <b>กฐิน</b> (หลังออกพรรษา) +30 · <b>บวชเณร</b> (เมษายน) +24 จะโผล่เองเมื่อถึงเวลา"};
    if(!gtDone("gh_t2"))return {k:"gh_t2",mode:"info",sel:[".campact"],t:"เป้าหมายระยะยาวคือ<b>ศาลนางตานี 🏮</b><br>ปีนี้: รักษาบุญค่ายให้สูง ผีจะมาน้อยลง นักมวยไม่ค่อยไข้<br>ปีหน้า: หลังออกพรรษา ถ้าบุญค่ายถึง <b>50</b> หลวงพ่อจะมาแนะนำเรื่องศาล แล้วเกมจะพาทำทีละขั้น"};
    return {k:"gh_t9",mode:"info",sel:[".campact"],t:"ถ้าโดนหลอกในฝัน นักมวยต้องชกกับผี <b>แพ้แล้วเป็นไข้หนึ่งสัปดาห์</b> · จ้าง<b>หมอผี</b>ไล่ได้ แต่ไม่รับประกันผล<br>อ่านซ้ำได้ที่ปุ่ม<b>บุญค่ายคืออะไร?</b> ในกิจกรรมค่าย หรือ<b>คู่มือเกม</b>"};}
  /* the shrine quest, step by step: teak from Phrae (sq 2) → Tani's test in a dream (sq 3) → build it (sq 4) */
  if(!S.shrine&&(S.sq===2||S.sq===4)){const k=S.sq===2?"gh_w":"gh_s",act=S.sq===2?"gh_wood":"gh_shrine";if(gtDone(k))return null;
    if(M&&M.type==="campacts"){if(M.pick)return null;return {k,mode:"info",sel:[`[data-act="campick"][data-v="${act}"]`],t:S.sq===2?"เควสต์ศาลขั้นที่ 2: <b>สั่งไม้สักจากแพร่</b> ฿15,000<br>สั่งแล้ว สัปดาห์ถัดไปนางตานีจะมาทดสอบในฝัน ตอบถูก <b>2 ข้อขึ้นไป</b>ถึงจะผ่าน":"ผ่านบททดสอบแล้ว! <b>ตั้งศาลนางตานี</b> ฿60,000 (ครั้งเดียว)<br>ผีเลิกหลอก · นักมวยหายล้าเร็วขึ้นทุกสัปดาห์ · นางตานีกระซิบเลขเด็ดตอนครูแดงชวนซื้อหวย<br>"+(G.cash>=60000?"เงินพอแล้ว กดตั้งศาลได้เลย":"เก็บเงินให้พอแล้วกลับมากดตรงนี้")};}
    return open(k,"เรื่องศาลนางตานีเดินต่อแล้ว แตะแท็บ<b>หน้าค่าย</b>","ขั้นต่อไปอยู่ใน<b>กิจกรรมค่าย</b> แตะเปิดดู");}
  /* the shrine stands: show the offering once, next time the list is open */
  if(S.shrine&&!gtDone("gh_o")&&M&&M.type==="campacts"&&!M.pick&&document.querySelector('[data-act="campick"][data-v="gh_offer"]'))
    return {k:"gh_o",mode:"info",sel:['[data-act="campick"][data-v="gh_offer"]'],t:"<b>ถวายของที่ศาล</b> ฿300 · บุญค่าย +4<br>ถวายบ่อย ๆ นางตานีอารมณ์ดี คอยดูแลนักมวยให้"};
  return null;}
{const _s=gtStep;gtStep=function(){return _s()||ghTutStep();};}
{const _d=doCampAction;doCampAction=function(G2,k){const r=_d(G2,k);try{if(k==="merit"&&G2.ghTut)gtMark("gh_did");}catch(e){}return r;};}
{const _k=ACT.gtskip;ACT.gtskip=function(){if(gtCur&&/^gh_/.test(gtCur.k)){G.ghTutOff=1;try{save();}catch(e){}document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};}
