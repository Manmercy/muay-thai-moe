/* v1.91.556 (Man 26 Dec): Ploy's duel. A camp that did not beat Ploy in year 1 used to wait a whole year for the next provincial final.
   From year 2 she writes every four weeks: any fighter, three rounds, off the league table. One win ends Arc 1.
   A loss costs at most a week on the bench and no ranking, her words warm up with every loss, and she stops growing until she is beaten. */
const PD_GAP=4,PD_FROM=2,PD_LAST=45,PD_PRIZE=5000,PD_FEE=1500;
const pdS=G=>{const F=G.flags=G.flags||{};return F.pd=F.pd||{l:0,next:0};};
const pdOn=G=>!!(typeof upgOn==="function"&&upgOn()&&G&&G.F&&!G.casual&&(G.season||1)>=2&&typeof ployRival==="function"&&ployRival(G)&&!ployBeaten(G)&&!saArc1Won(G));
const pdHold=G=>pdOn(G); /* engine.js asks this before Ploy trains, levels up or catches up */
const pdBk=G=>(G.bookings||[]).find(b=>b.pd&&b.week>=G.week);
const pdMail=G=>(G.mail||[]).find(m=>m.kind==="pduel"&&!m.done&&!m.expired);
const pdReady=G=>pdOn(G)&&!G.F.ploy.injury&&!pdBk(G)&&G.week>=PD_FROM&&G.week<=PD_LAST;
const pdLetter=n=>[
  {t:"ดวลกันนอกตาราง",b:"เรื่องของเรายังไม่จบ\n\nมาเจอกันที่เวทีอำเภอ สามยก ไม่มีเข็มขัด ไม่มีอันดับ ส่งใครมาก็ได้\n\nถ้ายังล้มฉันไม่ได้ ก็อย่าเพิ่งพูดถึงเวทีที่ใหญ่กว่านี้"},
  {t:"อีกรอบ",b:"ครั้งก่อนฉันยังไม่ทันเหนื่อยเลย\n\nถ้ายังอยากลอง ฉันอยู่ที่เดิม"},
  {t:"รอบที่สาม",b:"คนอื่นแพ้ฉันครั้งเดียวก็หายไปเลย มีแต่พวกคุณที่กลับมา\n\nฉันนั่งดูเทปไฟต์ก่อนซ้ำด้วย มีจังหวะหนึ่งที่ฉันเกือบพลาด แต่ไม่บอกหรอกนะว่าจังหวะไหน"},
  {t:"ว่างไหม",b:"โค้ชถามว่าจะเสียเวลากับค่ายเล็ก ๆ ทำไม ฉันตอบไปว่าที่นั่นไม่มีใครกลัวฉัน\n\nมาเถอะ ฉันวอร์มรออยู่"},
  {t:"ที่เดิมนะ",b:"ฉันเริ่มนับวันรอรอบนี้แล้ว อย่าไปบอกใครล่ะ\n\nคราวนี้ล้มฉันให้ได้นะ"}][Math.min(4,Math.max(0,n|0))];
function pdWeekly(G){if(!G||G.casual||!G.mail)return;const now=gameWeek(G);
  if(!pdOn(G)){const m=pdMail(G);if(m)m.done=m.gone=true;return;}
  const S=pdS(G);if(!pdReady(G)||now<(S.next||0))return;
  /* v1.91.607: letters in a row nobody answered (a save from before the count that never went to a duel counts as two) */
  S.skip=S.sent==null?(G.seen&&G.seen.pd_first&&!S.l?2:0):S.bk?0:(S.skip||0)+1;S.sent=1;S.bk=0;
  G.mail=G.mail.filter(m=>m.kind!=="pduel");const L=pdLetter(S.l);S.next=now+PD_GAP;
  addMail(G,{kind:"pduel",from:"พลอย ค่ายพยัคฆ์ทอง",title:L.t,body:L.b,exp:G.week+PD_GAP-1});}
const pdWeek=(G,id)=>[1,2,3].map(d=>G.week+d).find(w=>w<=48&&!isBooked(G,id,w)&&!isBooked(G,"ploy",w)&&!(typeof regionBlock==="function"&&regionBlock(G,w)));
const pdWhy=(G,f)=>f.injury?`บาดเจ็บ ${f.injury} สัปดาห์`:typeof isAway==="function"&&isAway(G,f.id)?"ไม่อยู่ค่าย":!pdWeek(G,f.id)?"ตารางชกเต็ม":"";
function pdBook(G,id){const f=G.F[id],m=pdMail(G);if(!f||!m||!pdReady(G)||pdWhy(G,f))return 0;const wk=pdWeek(G,id);
  G.bookings.push({id:`pd${absWeek(G)}_${id}`,a:id,b:"ploy",week:wk,tier:"special",tierName:"ดวลกับพลอย",rounds:3,win:PD_PRIZE,lose:PD_FEE,pd:1,bg:"bg_district.webp"});
  G.offers=(G.offers||[]).filter(o=>!(o.week===wk&&(o.a===id||o.b==="ploy")));m.done=true;m.fid=id;m.bwk=wk;const S=pdS(G);S.bk=1;S.skip=0;return wk;}
function pdRecord(G,b,res){if(!b||!b.pd)return;const S=pdS(G);if(res==="W"){S.won=absWeek(G);return;}S.l=(S.l||0)+1;if(typeof add==="function")add(G,"ploy","bond",2);}
function pdResultScene(G,b,win){const S=pdResultSteps(G,b,win);if(S)S.bg="district";return S;} /* same ring as the bout */
function pdResultSteps(G,b,win){if(!b||!b.pd)return null;const me=G.F[b.a],n=pdS(G).l||0,P=(f,t)=>({n:"ploy",f,l:"fight",t});
  if(win==="A")return [{n:"nar",t:"กรรมการชูมือมุมแดง พลอยนั่งพิงเชือก มองมือข้างนั้นอยู่นาน"},
    P("flustered","…ฉันแพ้แล้วจริง ๆ ด้วย"),
    P("happy",n?"เขียนจดหมายมาตั้งหลายฉบับ คุ้มแล้วล่ะ":"รอบเดียวเองเหรอ ฉันมองพวกคุณพลาดไปเยอะเลย"),
    {n:"coach",t:"จบเรื่องคาใจของจังหวัดนี้แล้ว ต่อไปคู่แข่งเราไม่ใช่คนเดียว แต่เป็นทั้งค่าย"}];
  const k=Math.min(4,n),tail={n:"nar",t:"(อันดับไม่เปลี่ยน · พลอยจะส่งจดหมายมาอีกทุก 4 สัปดาห์)"};
  if(win==="D")return [{n:"nar",t:"ผลเสมอ พลอยยืนอยู่กลางเวทีต่ออีกพักหนึ่ง เหมือนยังไม่อยากลง"},P("pout","เสมอไม่นับ เอาใหม่"),tail];
  return [...(k===1?[{n:"nar",t:"พลอยไหว้มุมแดง แล้วเดินไปที่บันไดเวทีโดยไม่หันกลับมา"},P("pout","ช้าไปครึ่งจังหวะ กลับไปแก้มา")]
    :k===2?[{n:"nar",t:"พลอยยืนรออยู่ข้างบันไดเวที มือยังไม่ได้แกะผ้าพัน"},P("pout","คราวนี้พวกคุณไม่หลบตาฉันแล้ว …ดี")]
    :k===3?[{n:"nar",t:`พลอยยื่นขวดน้ำให้${me.name}ก่อน แล้วค่อยเปิดขวดของตัวเอง`},P("happy","แพ้มาสามรอบยังยิ้มออก พวกคุณนี่แปลกดีนะ")]
    :[P("shy","เกือบแล้ว ฉันพูดจริงนะ"),P("happy","รอบหน้าฉันเว้นวันไว้ให้แล้ว ห้ามเบี้ยวล่ะ")]),tail];}
/* the letter: pick who goes, Kru Daeng's guess for the one picked (the same verdict as the fight-offer page) */
const pdRate=id=>{try{return adviseCached(id,"ploy",3).bestRate||0;}catch(e){return 0;}};
const pdBest=G=>roster(G).filter(f=>!pdWhy(G,f)).sort((a,b)=>effOvr(G,b)-effOvr(G,a)).slice(0,3).map(f=>[f,pdRate(f.id)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])[0];
const pdSel=G=>{const f=G.F[UI.pdSel];if(f&&f.camp==="player"&&!pdWhy(G,f))return f.id;const b=pdBest(G);return b?b.id:null;};
function pdPickHTML(m){if(m.done||m.expired||!pdReady(G))return "";const s=pdSel(G);let v=null;if(s)try{v=verdictOf(pdRate(s),G.F[s],G.F.ploy);}catch(e){}
  return `<p class="dmask">ส่งใครไปดวล?</p><div class="list">${roster(G).map(f=>{const w=pdWhy(G,f),on=f.id===s;
    return `<button class="dmpick ${on?"on":""}" data-act="pdsel" data-v="${f.id}" ${w?"disabled":""}>${faceImg(f,"sm")}<span><b>${esc(f.name)} Lv.${f.lvl}</b><small>${w||`ล้า ${Math.round(f.fatigue)} · กำลังใจ ${Math.round(f.morale)}`}</small></span><i>${on?"✓":""}</i></button>`;}).join("")}</div>${v?`<p class="pdnote">พลอย: <b>${v.t}</b></p>`:""}
    <p class="pdnote">ชนะครั้งเดียวก็จบ Arc 1 · แพ้ไม่เสียอันดับ พักไม่เกิน 1 สัปดาห์</p>`;}
function pdMailAct(m){if(m.done)return `<p class="meta center">${m.fid&&G.F[m.fid]?`ไปดวลแล้ว · ${G.F[m.fid].name} · สัปดาห์ ${m.bwk}`:m.gone?"จบเรื่องนี้แล้ว":"ไว้รอบหน้า"}</p>`;
  if(m.expired||!pdReady(G))return `<p class="meta center">หมดเวลาแล้ว</p>`;const s=pdSel(G);
  return `<button class="btn" data-act="pdno">ไว้รอบหน้า</button><button class="btn primary" data-act="pdgo" ${s?"":"disabled"}>${s?`ไปดวล · ${G.F[s].name} ▸`:"ยังไม่มีใครพร้อม"}</button>`;}
if(typeof ACT!=="undefined"){Object.assign(ACT,{
  pdsel:d=>{UI.pdSel=d.v;render();},
  pdno:()=>{const m=pdMail(G);if(m){m.done=true;m.declined=true;}UI.modal=null;save();render();},
  pdgo:()=>{const id=pdSel(G),wk=id&&pdBook(G,id);UI.modal=null;save();if(wk){AU.sfx("sign");toast(`${G.F[id].name} ดวลกับพลอย สัปดาห์ ${wk}`);}render();}});
  /* a plain function, not an arrow: "arguments" does not exist in an arrow, and the button did nothing since v1.91.556 */const go=ACT.arcgo;ACT.arcgo=function(d){if(d&&d.v==="pduel"){const m=pdMail(G);if(m&&pdReady(G)){ACT.mopen({v:m.id});return;}return go.call(ACT,{v:pdBk(G)?"fights":"home"});}return go.apply(ACT,arguments);};}
/* the first letter gets a short scene; the later ones just arrive */
if(typeof EVENTS!=="undefined")EVENTS.push({id:"pd_first",pri:3,look:"casual",bg:"camp",when:G=>pdOn(G)&&!!pdMail(G)&&pdReady(G),steps:[
  {n:"nar",t:"มีจดหมายเสียบอยู่ที่รั้วค่าย ลายมือเรียบร้อยเกินกว่าจะเป็นของคนแถวนี้"},
  {n:"coach",t:"ของพลอยนี่ เขาชวนดวลนอกตาราง ชนะครั้งเดียวก็พอ ไม่ต้องรอชิงแชมป์ปลายปี"},
  {n:"coach",t:"ยังไม่พร้อมก็ปล่อยผ่านได้ เดี๋ยวเขาก็เขียนมาอีก"}]});
/* v1.91.607 (Man 30 Dec): a camp of Lv.18-20 fighters sat in Arc 1 for eighteen weeks with Ploy's letters unread. After two unanswered ones Kru Daeng asks once, and the answer books the duel */
const pdAsk=G=>{const f=pdBest(G);if(!f)return [];const wk=pdWeek(G,f.id),nm=f.name;let c="gold";try{c=verdictOf(pdRate(f.id),f,G.F.ploy).c;}catch(e){}
  return [{n:"nar",t:"ครูแดงเอาจดหมายของพลอยมาเรียงบนเสื่อทีละฉบับ ไม่มีฉบับไหนมีคนตอบเลย"},
    {n:"coach",t:"ดูสิ ฉบับหลัง ๆ เขากดปากกาแรงขึ้นเรื่อย ๆ นะ"},
    {n:"coach",t:"ล้มพลอยได้ครั้งเดียว เรื่องของค่ายก็ไปต่อ ไม่ต้องรอชิงแชมป์ปลายปี"},
    c==="green"?{n:"coach",t:`${nm}ไปได้เลยตอนนี้ ครูว่าไหว`}:c==="gold"?{n:"coach",t:`${nm}พอลุ้นได้ ถ้าไปตอนนี้`}:{n:"coach",t:`${nm}ใกล้เคียงสุดแล้ว แต่ยังยากอยู่ แพ้ก็ไม่เสียอันดับ`},
    {choice:[{t:`ไปดวล · ${nm}`,fx:G2=>{pdBook(G2,f.id);},then:[{n:"coach",t:"ดี เดี๋ยวครูเขียนตอบให้เอง"},{n:"nar",t:"ครูแดงเขียนอยู่สิบนาที ไม่มีใครในค่ายอ่านออกสักคำ แต่พลอยน่าจะเดาได้"},{n:"nar",t:`${nm} ดวลกับพลอย สัปดาห์ ${wk}`}]},
      {t:"ขอเตรียมตัวก่อน",then:[{n:"coach",t:"ได้ จดหมายอยู่ในตู้นั่นแหละ อยากส่งคนอื่นก็เลือกจากในนั้น"}]}]}];};
if(typeof EVENTS!=="undefined")EVENTS.push({id:"pd_ask",pri:4,look:"casual",bg:"camp",when:G=>pdOn(G)&&!!pdMail(G)&&pdReady(G)&&(pdS(G).skip||0)>=2&&roster(G).some(f=>!pdWhy(G,f)),steps:[{inject:G=>pdAsk(G)}]});
/* the map tells the truth: from year 2 the provincial road is a side road and Ploy's letter is the way on */
if(typeof STORY_ARCS!=="undefined"){const N=STORY_ARCS[0].nodes,late=G=>!!G&&(G.season||1)>=2,cur=()=>typeof G!=="undefined"?G:null;
  for(const x of N)if(["qual_result","ploy_river","district_mid","semi_result","final_result"].includes(x.ev))Object.defineProperty(x,"opt",{configurable:true,enumerable:true,get(){try{const g=cur();return late(g)&&!x.done(g)&&(pdOn(g)||saArc1Won(g));}catch(e){return false;}}});
  const P=N.find(x=>x.ev==="night_final");for(const x of N)if(x.ev==="final_result"||x.ev==="semi_result")x.own=1; /* never ticked for a camp that did not get there */
  if(P){const h=P.hint;Object.defineProperty(P,"hint",{configurable:true,enumerable:true,get(){const g=cur();return pdOn(g)?"พลอยส่งจดหมายชวนดวลทุก 4 สัปดาห์ ชนะครั้งเดียวก็จบ Arc 1":h;}});
    Object.defineProperty(P,"go",{configurable:true,enumerable:true,get(){return pdOn(cur())?"pduel":"fights";}});}}
if(typeof module!=="undefined")module.exports={};
