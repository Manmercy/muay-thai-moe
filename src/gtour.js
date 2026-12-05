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
    if(U.stage==="pre"){if(!gtDone("f_cmp"))return {k:"f_cmp",mode:"info",sel:[".pcmp"],t:"แถบ<b>แดง</b>คือกะทิ แถบ<b>ฟ้า</b>คือคู่ชก ยาวกว่าแปลว่าเก่งกว่าด้านนั้น ป้าย<b>อ่อนกว่า</b>แปลว่าคู่นี้ไม่ยาก"};
      return {k:"f_go",mode:"tap",sel:['[data-act="fstart"]'],t:"พร้อมแล้ว กด<b>ขึ้นชก!</b>"};}
    if(U.stage==="playing"){if(!gtDone("f_bar"))return {k:"f_bar",mode:"info",sel:[".fside.a"],t:"หลอด<b>เขียว</b>คือเลือด หลอด<b>ทอง</b>คือแรง แรงหมดจะออกอาวุธช้าลง เลือดหมดคือแพ้น็อก"};
      if(!gtDone("f_sk")&&document.querySelector(".fctl2"))return {k:"f_sk",mode:"info",sel:[".fctl2"],t:"ปุ่ม<b>สกิล</b>จะขึ้นตรงนี้เมื่อได้สกิลจากการเลเวลอัป ใช้ได้ยกละ 1 ครั้ง ตอนนี้ดูกะทิชกได้เลย"};
      return null;}
    if(U.stage==="corner"&&!gtDone("f_corner")){const C=U.care;
      if(C&&C.mode!=="off"&&!C.auto&&!C.done&&document.querySelector(".care"))return {k:"f_care",mode:"area",sel:[".care"],t:"<b>พักยก!</b> ดูแลกะทิตามที่บอกในกรอบ ทำได้ดีได้แรงคืน"};
      if(!U.pick)return {k:"f_pick",mode:"area",sel:[".opts"],t:"เลือก<b>คำสั่งยกถัดไป</b> เช่น บุกเพิ่มแรงกดดัน หรือป้องกันเก็บคะแนน"};
      return {k:"f_cgo",mode:"tap",sel:['[data-act="cgo"]'],t:"กด<b>เริ่มยก 2</b> ยกต่อไปกะทิจะชกตามคำสั่งนี้"};}
    return null;}
  /* first level-up: ring one "+" so the skill page isn't a wall */
  if(UI.modal&&UI.modal.type==="levelup"&&!gtDone("lv")&&document.querySelector('.modal [data-act="learn"]:not([disabled])'))
    return {k:"lv",mode:"tap",sel:['.modal [data-act="learn"]:not([disabled])'],t:"ได้<b>แต้มสกิล</b>แล้ว! กด<b>+</b>อัปท่าแรก ท่าที่อัปแล้วใช้ตอนชกได้ ที่เหลือเก็บไว้อัปทีหลังได้"};
  if(G.week===1){const k=G.F.kati;if(!k||k.camp!=="player")return null;
    if(UI.modal&&UI.modal.type==="drill")return {k:"w1_drill",mode:"tap",sel:['[data-act="dtap"]','[data-act="dskip"]'],t:document.querySelector('[data-act="dtap"]')?"มินิเกมซ้อม: กด<b>ต่อย!</b>ให้ครบ 3 ที":"ซ้อมเสร็จแล้ว กด<b>ตกลง</b>"};
    if(UI.modal&&UI.modal.type==="endwarn")return {k:"w1_endgo",mode:"tap",sel:['[data-act="endgo"]'],t:"กิจกรรมค่ายไว้เรียนสัปดาห์หน้า กด<b>จบสัปดาห์เลย</b>"};
    if(UI.modal)return null;
    if(!trLocked(k)){if(UI.tab!=="train")return {k:"w1_train",mode:"tap",sel:['.tabs [data-act="tab"][data-v="train"]'],t:"มาดูกะทิซ้อมก่อน แตะแท็บ<b>ฝึก</b>"};
      return {k:"w1_lock",mode:"tap",sel:['main .tcard [data-act="tlock"]','main [data-act="tlock"]'],t:"โปรแกรม<b>สมดุล</b>ใช้ได้เลย กด<b>ยืนยันโปรแกรม</b>"};}
    const o=(G.offers||[]).find(x=>x.first);
    if(o&&!G.bookings.some(b=>b.id===GT_BOUT)){if(UI.tab!=="fights")return {k:"w1_fights",mode:"tap",sel:['.tabs [data-act="tab"][data-v="fights"]'],t:"งานวัดมาชวนกะทิชกคืนนี้ แตะแท็บ<b>ไฟต์</b>"};
      return {k:"w1_accept",mode:"tap",sel:[`[data-act="accept"][data-v="${o.id}"]`],t:"ไฟต์โชว์ไม่นับอันดับ คู่ชกอ่อนกว่า กด<b>รับไฟต์</b>"};}
    return {k:"w1_end",mode:"tap",sel:[".endweek"],t:"พร้อมแล้ว กด<b>จบสัปดาห์</b> ไปชกที่งานวัดกัน!"};}
  if(G.week===2&&!gtDone("w2")){if(UI.modal&&UI.modal.type==="campacts"){gtMark("w2");return null;}if(UI.modal||G.campUsed)return null;
    if(UI.tab!=="home")return {k:"w2_home",mode:"tap",sel:['.tabs [data-act="tab"][data-v="home"]'],t:"สัปดาห์นี้มีของใหม่ แตะแท็บ<b>หน้าค่าย</b>"};
    return {k:"w2_act",mode:"tap",sel:[".campact"],t:"เลือก<b>กิจกรรมค่าย</b>ได้สัปดาห์ละ 1 อย่าง สอนคลาสได้เงิน มินิเกมได้ค่าพลัง"};}
  if(G.week===3&&!gtDone("w3")){if(UI.modal&&UI.modal.type==="hang"){gtMark("w3");return null;}if(UI.modal)return null;
    if(UI.tab!=="people")return {k:"w3_people",mode:"tap",sel:['.tabs [data-act="tab"][data-v="people"]'],t:"ใช้เวลาว่างกับนักมวยบ้าง แตะแท็บ<b>ตัวละคร</b>"};
    return {k:"w3_hang",mode:"tap",sel:['[data-act="hang"]'],t:"ชวน<b>กะทิ</b>ไปเที่ยว ยิ่งสนิท ยิ่งสู้ไม่ถอย"};}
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
    <div class="gt-ft"><button class="btn sm ghost" data-act="gtskip">ข้ามการสอน</button>${st.mode==="info"?`<button class="btn sm primary" data-act="gtnext" data-v="${st.k}">ต่อไป ▸</button>`:`<span class="gt-hint">${st.mode==="area"?"ทำในกรอบที่สว่าง":"แตะปุ่มที่กระพริบ"}</span>`}</div></div>`;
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
