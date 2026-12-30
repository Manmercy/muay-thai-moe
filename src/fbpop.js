/* v1.91.567 (Man 28 Dec: "a popup that takes feedback, so people can send it from inside the game"). Same post box as the one in Settings (ONL.send → our private Discord room);
   here it takes two taps: a face, what it is about, and words only if she feels like it. v1.91.601 (Man 30 Dec: "a feedback popup every week"): asks by itself once every seven days on this device, after two weeks played in one sitting, on a quiet camp page.
   Any time else: "ส่งความเห็น" in the camp menu. */
const FB_MOOD=[["heart","สนุกมาก"],["s_smile","โอเคเลย"],["sweat","ยังเฉย ๆ"],["dizzy","ติดปัญหา"]],FB_TAG=["ไฟต์","การฝึก","เนื้อเรื่อง","ตัวละคร","ศึกสี่ภาค","มินิเกม","หน้าจอ","บั๊ก"],FB_NO=[0,1,2,3,6,7,4,5]; /* FB_NO: the topic numbers in the stats stay as they were before the two new ones came in */
/* what this device was last asked, and when; storage that cannot be read means never ask */
const POP_DAY=864e5,popAt=(k,t)=>{try{if(t)localStorage.setItem(k,String(Math.round(t)));return +localStorage.getItem(k)||0;}catch(e){return Infinity;}},thDay=t=>Math.floor((t+7*36e5)/POP_DAY);
const fbLast=()=>{let t=popAt("mtm_fbwk");if(!t){let old="";try{old=localStorage.getItem("mtm_fbpop")||"";}catch(e){}if(old)t=popAt("mtm_fbwk",Date.now()-4*POP_DAY);}return t;}; /* she was asked in the last patch: three more days first */
const fbNew=()=>({m:-1,t:[],x:"",st:""});
function fbPopHTML(){const f=UI.fbp=UI.fbp||fbNew();
  if(f.st==="ok")return `<div class="wnew wn2 fbp"><div class="wn2h"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"ส่งแล้ว"}</span><h2>ขอบคุณมากค่ะ</h2></div></div><p class="wn2l">รินจดลงสมุดแล้ว ทีมงานอ่านทุกข้อความเลยนะคะ</p></div><div class="mfoot"><button class="btn primary" data-act="fbpclose">เล่นต่อ ▸</button></div>`;
  return `<div class="wnew wn2 fbp"><div class="wn2h"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${"สมุดความเห็นของริน"}</span><h2>อาทิตย์นี้เล่นแล้วเป็นไงบ้างคะ</h2></div></div>
    <div class="fbp-m" role="group" aria-label="ความรู้สึก">${FB_MOOD.map(([ic,n],i)=>`<button data-act="fbpm" data-v="${i}" aria-pressed="${f.m===i}">${PIC(ic)}<b>${n}</b></button>`).join("")}</div>
    <h3>เรื่องไหน (เลือกได้หลายอย่าง)</h3><div class="fbp-t">${FB_TAG.map((n,i)=>`<button data-act="fbpt" data-v="${i}" aria-pressed="${f.t.includes(i)}">${n}</button>`).join("")}</div>
    <textarea id="fbptext" maxlength="420" rows="3" placeholder="อยากให้เพิ่มหรือแก้อะไร (ไม่พิมพ์ก็ได้)" aria-label="ความเห็นถึงทีมงาน">${esc(f.x)}</textarea>
    <p class="wn2f">ส่งแค่ข้อความ เวอร์ชัน สัปดาห์ ภาษา และชนิดเครื่อง ไม่มีชื่อผู้เล่น</p></div>
    <div class="mfoot"><button class="btn ghost" data-act="fbpclose">ไว้ก่อน</button><button class="btn primary" data-act="fbpsend" ${f.m<0&&!f.x.trim()||f.st==="go"?"disabled":""}>${f.st==="go"?"กำลังส่ง…":"ส่งให้ริน"}</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.fbpop=fbPopHTML;
const fbOpen=()=>{UI.fbp=fbNew();UI.modal={type:"fbpop"};render();};
if(typeof ACT!=="undefined"){Object.assign(ACT,{fbpopen:()=>fbOpen(),
  fbpm:d=>{const f=UI.fbp;if(!f)return;f.m=f.m===+d.v?-1:+d.v;render();},
  fbpt:d=>{const f=UI.fbp,i=+d.v;if(!f)return;f.t=f.t.includes(i)?f.t.filter(x=>x!==i):[...f.t,i];render();},
  fbpclose:()=>{UI.fbp=null;UI.modal=null;render();},
  fbpsend:async()=>{const f=UI.fbp;if(!f||f.st)return;const x=f.x.trim();if(f.m<0&&!x)return;f.st="go";render();
    const r=await ONL.send(`${f.m>=0?`[${FB_MOOD[f.m][1]}] `:""}${f.t.map(i=>"#"+FB_TAG[i]).join(" ")}${x?`\n${x}`:""}`.trim());
    if(UI.fbp!==f)return;f.st=r==="ok"?"ok":"";if(r==="ok"){try{window.MTM_STATS&&MTM_STATS.track("feedback_sent",{mood:f.m,topics:f.t.map(i=>FB_NO[i]).join(","),text:!!x});AU.sfx&&AU.sfx("level");}catch(e){}}else toast(r==="slow"?"ส่งถี่ไปหน่อย รอสักครู่แล้วค่อยส่งอีกครั้งนะคะ":"ส่งไม่สำเร็จ ข้อความยังอยู่ ลองกดส่งอีกครั้งนะคะ");render();}});}
if(typeof document!=="undefined"){document.addEventListener("input",e=>{const f=UI.fbp;if(!f||!e.target||e.target.id!=="fbptext")return;f.x=e.target.value;const b=document.querySelector('[data-act="fbpsend"]');if(b)b.disabled=f.m<0&&!f.x.trim();});}
/* v1.91.601 (Man 30 Dec: "the last one or two days before the prizes, ask people to send their camp card from inside the game"): the show-off event takes cards until XSHOW_END (campcard.js), the draw is the day after.
   In its last two days a camp that has not sent one is asked once a day; the picture is her own camp right now and one tap sends it. A later event only needs new XSHOW dates */
const XLC_DAYS=2,xlcLeft=()=>thDay(XSHOW_END-1)-thDay(Date.now()),xlcOn=()=>!!G&&!G.casual&&!G.trial&&!G.demo&&xshowOn()&&xlcLeft()<XLC_DAYS&&!(G.flags&&G.flags.xshow);
function xlcHTML(){const S=UI.xlc=UI.xlc||{},F=G.flags||{},done=!!F.xshow,pic=`<div class="xlc-pic">${S.url?`<img src="${S.url}" alt="การ์ดค่ายของคุณ">`:""}</div>`;
  if(done)return `<div class="wnew wn2 xlcp"><div class="wn2h"><img src="${faceSrc("coach")}" alt=""><div><span>${"กิจกรรมอวดค่าย"}</span><h2>ครูได้รับการ์ดแล้ว</h2></div></div>${pic}<p class="wn2l">5 ม.ค. มาหมุนรายชื่อดูผลด้วยกันในเกม</p></div><div class="mfoot"><button class="btn primary" data-act="xlcclose">เล่นต่อ ▸</button></div>`;
  return `<div class="wnew wn2 xlcp"><div class="wn2h"><img src="${faceSrc("coach")}" alt=""><div><span>${"กิจกรรมอวดค่าย"}</span><h2>${xlcLeft()<1?"วันนี้ส่งได้วันสุดท้าย!":"พรุ่งนี้วันสุดท้ายแล้ว!"}</h2></div></div>${pic}
    <p class="wn2l">ส่งการ์ดค่ายใบนี้ ลุ้น 3 รางวัล ผลออก 5 ม.ค.${F.xcamp?"":`<br>${"ส่งแล้วรับ ✦130 ทันที"}`}</p>${xshowNameHTML()}</div>
    <div class="mfoot"><button class="btn ghost" data-act="xlcclose">ไว้ก่อน</button><button class="btn" data-act="xlcedit">แต่งการ์ด</button><button class="btn primary" data-act="xlcsend" ${xshowBusy||!S.url?"disabled":""}>${xshowBusy?"กำลังส่ง…":"ส่งเลย"}</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.xlast=xlcHTML;
const popT=(n,o)=>{try{window.MTM_STATS&&MTM_STATS.track(n,o||{});}catch(e){}};
function xlcOpen(){ccSnapTake();const S=UI.xlc={};UI.modal={type:"xlast"};render();popT("xcard_last_open",{left:xlcLeft()});
  ccPNG(0).then(im=>{const c=document.createElement("canvas");c.width=420;c.height=Math.round(420*im.height/im.width);c.getContext("2d").drawImage(im,0,0,c.width,c.height);S.url=c.toDataURL("image/png");if(UI.xlc===S&&UI.modal&&UI.modal.type==="xlast")render();}).catch(()=>{});}
if(typeof ACT!=="undefined")Object.assign(ACT,{xlcclose:()=>{popT("xcard_last",{how:G.flags&&G.flags.xshow?"sent":"later"});UI.xlc=null;UI.modal=null;render();},
  xlcedit:()=>{popT("xcard_last",{how:"edit"});UI.xlc=null;UI.modal=null;ACT.showcase({});},
  xlcsend:async()=>{if(xshowBusy)return;await xshowSend();if(G.flags&&G.flags.xshow)popT("xcard_last",{how:"send"});}});
/* v1.91.605: a camp that sent its card while the button still said "nobody sees your camp's name" is asked once whether the wheel may show it. Yes sends the card again with the name; no changes nothing */
let xnqW=0;const xnqOn=()=>!!G&&!G.casual&&!!(G.flags&&G.flags.xshow&&!G.flags.xshowQ)&&xshowOn()&&Date.now()>xnqW;
const xnqHTML=()=>`<div class="wnew wn2 xnq"><div class="wn2h"><img src="${faceSrc("coach")}" alt=""><div><span>${"กิจกรรมอวดค่าย"}</span><h2>โชว์ชื่อค่ายในวงล้อไหม</h2></div></div>
    <div class="xd-reel one"><i class="xd-a l"></i><span class="xd-r">${esc((G.hof&&G.hof.name)||(G.player&&G.player.name)||"")}</span><i class="xd-a r"></i></div>
    <p class="wn2l">5 ม.ค. ครูจะหมุนรายชื่อให้ทุกค่ายดูในเกม<br>ไม่โชว์ก็ยังได้ลุ้นเหมือนเดิม</p></div>
    <div class="mfoot"><button class="btn ghost" data-act="xnqno">ไม่โชว์</button><button class="btn primary" data-act="xnqyes" ${xshowBusy?"disabled":""}>${xshowBusy?"กำลังส่ง…":"โชว์ชื่อ"}</button></div>`;
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.xname=xnqHTML;
if(typeof ACT!=="undefined")Object.assign(ACT,{xnqno:()=>{G.flags.xhide=1;save();popT("xcard_name",{show:0});UI.modal=null;AU.sfx("ui");render();},
  xnqyes:async()=>{if(xshowBusy)return;const g=G,n=G.flags.xshow;G.flags.xhide=0;await xshowSend();if(G!==g)return;const ok=G.flags.xshow>n;if(!ok){G.flags.xshowQ=0;xnqW=Date.now()+36e5;}save();popT("xcard_name",{show:1,ok});if(UI.modal&&UI.modal.type==="xname")UI.modal=null;render();}});
/* v1.91.610 (Man 30 Dec: what would players pay for — a story episode, or real things?): one question, one tap, asked once on this device, until the end of January. It says plainly that nothing is on sale.
   All three cost the same, so the answer is about the thing and not the price. The pictures are the girl this camp is closest to */
const WTB_KEY="mtm_want",WTB_END=Date.UTC(2027,0,31,17),wtbGirl=()=>["kati","mali","rin","ploy","fah"].reduce((a,id)=>G.F[id]&&(G.F[id].bond||0)>(G.F[a]&&G.F[a].bond||0)?id:a,"kati"),
  wtbImg=(f,w)=>`<img src="${ASSET}${f}.webp" alt="" style="width:${w}%;left:${50-w*((STANDFIT[f]||[])[2]||.5)}%">`;
function wtbHTML(){const S=UI.wtb=UI.wtb||{id:wtbGirl(),at:Date.now(),pk:""},f=G.F[S.id],on=S.pk,
    T=[["story","ตอนพิเศษ","เรื่องและชุดใหม่",`<i class="wtb-bg" style="background-image:url(${ASSET}bg_loy_night.webp)"></i>${wtbImg(S.id+"_casual",150)}<i class="wtb-pl"></i>`],
       ["card","การ์ดจริง","ส่งถึงบ้าน",`<span class="wtb-cd">${wtbImg(S.id+"_fight_happy",165)}<b>${esc(f.name)}</b><i></i></span>`],
       ["key","พวงกุญแจ","ส่งถึงบ้าน",`<span class="wtb-ky"><i class="r"></i>${S.key?`<img class="c" src="${S.key}" alt="">`:""}</span>`]];
  return `<div class="wnew wn2 wtb${on?" done":""}"><div class="wn2h"><img src="${faceSrc(S.id,"happy")}" alt=""><div><span>${"ทีมงานขอถามข้อเดียว"}</span><h2>อยากได้อันไหน</h2></div></div>
    <p class="wn2l">ถ้าทำขาย จะราคาเท่ากันหมด ราว ฿99<br>ตอนนี้แค่ถาม ยังไม่ขายจริง</p>
    <div class="wtb-r">${T.map(([k,n,x,p])=>`<button class="wtb-t k-${k}${on===k?" on":""}" data-act="wtbpick" data-v="${k}" ${on?"disabled":""}><span class="wtb-p">${p}</span><b>${n}</b><small>${x}</small></button>`).join("")}</div></div>
    <div class="mfoot"><button class="btn ghost${on==="no"?" on":""}" data-act="wtbpick" data-v="no" ${on?"disabled":""}>${on?"จดไว้แล้ว ขอบคุณนะ":"ยังไม่อยากได้"}</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.want=wtbHTML;
/* the keyring is her first standing frame; the faint dust around some sheets would turn into a white box under the outline, so it is wiped first */
function wtbCut(S){const m=new Image();m.onload=()=>{try{const c=document.createElement("canvas"),x=c.getContext("2d");c.width=c.height=128;x.drawImage(m,0,0,128,128,0,0,128,128);const d=x.getImageData(0,0,128,128),a=d.data;for(let i=3;i<a.length;i+=4)a[i]=a[i]<110?0:255;x.putImageData(d,0,0);S.key=c.toDataURL();if(UI.wtb===S&&UI.modal&&UI.modal.type==="want")render();}catch(e){}};m.src=`${ASSET}${S.id}_sheet.webp`;}
const wtbOpen=()=>{UI.wtb=null;UI.modal={type:"want"};render();if(UI.wtb)wtbCut(UI.wtb);popT("want_open",{girl:UI.wtb&&UI.wtb.id});};
if(typeof ACT!=="undefined")ACT.wtbpick=d=>{const S=UI.wtb,t=S?Date.now()-S.at:0;if(!S||S.pk||t<700)return; /* a tap that was meant for the camp page does not count */
  S.pk=d.v;popT("want_pick",{pick:d.v,girl:S.id,price:99,s:Math.round(t/1000)});AU.sfx&&AU.sfx(d.v==="no"?"ui":"level");render();
  setTimeout(()=>{if(UI.wtb!==S)return;UI.wtb=null;if(UI.modal&&UI.modal.type==="want"){UI.modal=null;render();}},1500);};
/* the two that open by themselves share one watch: only on a quiet camp page, and never both on the same day */
let popSit=null;
const popQuiet=()=>!(typeof G==="undefined"||!G||G.ended||G.trial||G.demo||UI.modal||UI.scene||UI.fight||UI.montage||UI.creator||UI.chat||UI.title||UI.ending||UI.replay||UI.tab!=="home"||typeof onStage==="function"&&onStage()||(G.newsSeen&&G.newsSeen!==PATCH.id));
function fbTick(){if(!popQuiet())return;
  const w=gameWeek(G),now=Date.now();if(!popSit||popSit.s!==UI.slot||w<popSit.w)popSit={s:UI.slot,w};
  if(xnqOn()&&ccSnapReady()){ccSnapTake();G.flags.xshowQ=1;save();UI.modal={type:"xname"};render();popT("xcard_name_open");return;}
  if(w>=4&&xlcOn()&&ccSnapReady()&&thDay(popAt("mtm_xlast"))!==thDay(now)){if(popAt("mtm_xlast",now)===Infinity)return;xlcOpen();return;}
  const td=k=>thDay(popAt(k))===thDay(now);if(td("mtm_xlast"))return;
  if(w>=8&&w>popSit.w&&!G.casual&&now<WTB_END&&!td("mtm_fbwk")&&!popAt(WTB_KEY)){if(popAt(WTB_KEY,now)!==Infinity)wtbOpen();return;}
  if(w<6||w<popSit.w+2||now-fbLast()<7*POP_DAY||td(WTB_KEY))return;if(popAt("mtm_fbwk",now)===Infinity)return;fbOpen();popT("feedback_open",{from:"weekly"});}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{if(document.visibilityState==="visible")fbTick();}catch(e){}},5000);
if(typeof homeHTML==="function"){const _h=homeHTML;window.homeHTML=homeHTML=function(){return _h.apply(this,arguments).replace(/(<div class="cmenu" role="menu">)/,m=>m+`<button class="btn sm" data-act="fbpopen">${PIC("envo")} ส่งความเห็น</button>`);};}
