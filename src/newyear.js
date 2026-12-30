/* ================= v1.91.613 (Man, 30 Dec 2026, 22:51 and 23:10): "New Year gift codes on Discord, seven days, seven things — an outfit with an effect, a special present with a scene for each girl, money, stars, a card" =================
   One code a day from 1 to 7 January, posted in the Discord code room (tools/discord-promo.js); every one of them works until the 15th, so whoever joins late finds a pile waiting. Once per save.
   It comes back by itself every January: the code carries the year. The words are only lightly hidden (the repository is public); a code does nothing before its own day. */
const HN_END=15,HN_W="U1RBUiBBTkdQQU8gR0lGVCBDQVJEIENBS0UgTFVDS1kgRklSRQ==",
 HN=[null,{n:"✦ 120",ic:"sp_dust"},{n:"฿15,000",ic:"env"},{n:"ของพิเศษ",ic:"g_giftbox"},{n:"การ์ด R",ic:"packet"},{n:"เค้กทั้งค่าย",ic:"g_khanom"},{n:"การ์ด SR",ic:"packet"},{n:"ชุดพลุ",ic:"g_shorts"}];
/* days are counted in Thailand, where the codes are posted. HN_NOW only for looking at another day on a test page */
const hnTh=()=>new Date((typeof evTest==="function"&&evTest()&&window.HN_NOW||Date.now())+7*36e5);
const hnYr=()=>{const d=hnTh();return d.getUTCFullYear()+(d.getUTCMonth()===11?1:0);};
/* 0 = the day before, 1–15 = January, -1 = not now */
const hnDay=()=>{const d=hnTh(),m=d.getUTCMonth(),n=d.getUTCDate();return m===11&&n===31?0:m===0&&n<=HN_END?n:-1;};
const hnCan=G=>!!G&&!G.casual&&!G.trial&&!G.demo&&!G.ended;
const hnOf=G=>{const y=hnYr();if(!G.hny||G.hny.y!==y)G.hny={y,g:{}};return G.hny;};
const hnGot=G=>Object.keys(hnOf(G).g).length;
const hnT=(n,o)=>{try{window.MTM_STATS&&MTM_STATS.track(n,Object.assign({day:hnDay(),got:G?hnGot(G):0},o||{}));}catch(e){}};
/* ---------- the outfit: midnight blue with gold, small fireworks go up beside her; in the ring her blows burst like them ---------- */
Object.assign(OUTFITS,{fw:{name:"ชุดพลุปีใหม่",h:.64,s:.78,lm:.72,sw:"#2b3f9e",fx:"f_fw",hint:"โค้ดของขวัญปีใหม่วันที่ 7 ใน Discord",need:G=>!!(G.flags&&G.flags.fwOut)}});
LOOK_GROUPS[1][1].push("fw");LOOK_FEST.push("fw");FEST.fw={am:["glint","lamp"],mv:"rise",hit:["glint","lamp"],c1:"#ffd34a",c2:"#ff7ab8"};
/* the outfits won by inviting friends, on the ladder, in the tower and in the shadow-battle shop were never listed on the outfit page: anything without a group goes to the prizes */
{const L=LOOK_GROUPS.flatMap(g=>g[1]);LOOK_GROUPS[2][1].push(...Object.keys(OUTFITS).filter(k=>!L.includes(k)));}
const HN_FWC=["#ffd34a","#ff7ab8","#7fd8ff","#9bf08a","#ffffff"];
{const _o=outfitFx;window.outfitFx=outfitFx=function(x,kind,h,cx,front){if(kind!=="f_fw")return _o.apply(this,arguments);if(!front||ffCalm()||x.canvas.dataset&&x.canvas.dataset.sil)return;
 const t=performance.now(),p=Math.max(1,Math.round(h/64)),sd=Math.abs(Math.round(cx||0))%97,per=2300,sq=(X,Y,z,c)=>{x.fillStyle=c;x.fillRect(Math.round(X-z/2),Math.round(Y-z/2),z,z);};
 for(let i=0;i<2;i++){const T=t+i*per/2+sd*41,k=Math.floor(T/per),ph=(T%per)/per,sg=(i+k)%2?1:-1,X=sg*h*(.3+.08*sxR(k+i*5+sd)),Y=-h*(.66+.14*sxR(k*3+i+sd)),c=HN_FWC[(k+i*2)%HN_FWC.length];
  if(ph<.3){const q=ph/.3,y=Y*(.15+.85*q);x.globalAlpha=.95;sq(X,y,p*1.6,"#fff4c0");x.globalAlpha=.5;sq(X,y+p*3,p,"#ffb347");x.globalAlpha=.25;sq(X,y+p*6,p,"#ffb347");}
  else{const q=(ph-.3)/.7,R=h*.17*(1-Math.pow(1-q,3)),g=q*q*h*.05;x.globalAlpha=Math.max(0,1-q*q);if(q<.1)sq(X,Y,p*4,"#fff");
   for(let j=0;j<10;j++){const a=j*.6283+k;sq(X+Math.cos(a)*R,Y+Math.sin(a)*R+g,q<.6?p*1.7:p,j%2?c:"#fff6cf");if(q<.72)sq(X+Math.cos(a+.3)*R*.55,Y+Math.sin(a+.3)*R*.55+g*.6,p,c);}}}
 x.globalAlpha=1;};}
/* ---------- a code ---------- */
function hnRedeem(y,w){const i=atob(HN_W).split(" ").indexOf(w)+1,d=hnDay(),bad=(t,why)=>{AU.sfx("miss");toast(t);hnT("ny7_code",{code:i,ok:0,why});};
 if(!hnCan(G))return bad("ใช้โค้ดนี้ได้ในค่ายหลักของคุณ","mode");if(!i||y>hnYr())return bad("ไม่พบโค้ดนี้ ลองเช็กตัวสะกดอีกครั้ง","word");
 if(d<0||y<hnYr())return bad("โค้ดนี้หมดอายุแล้ว","over");if(d<i)return bad(`โค้ดนี้เปิดวันที่ ${i} ม.ค.`,"early");
 const H=hnOf(G);if(H.g[i]){hnOpen("again");return bad("เซฟนี้ใช้โค้ดนี้ไปแล้ว","used");}
 H.g[i]=1;const R={d:i};
 if(i===1)G.dust=(G.dust||0)+120;else if(i===2)G.cash+=15000;else if(i===3)H.pick=1;
 else if(i===4||i===6){const c=dailyCard(G,i===4?"R":"SR");if(c)R.c=c;else{R.dust=i===4?60:150;G.dust=(G.dust||0)+R.dust;}}
 else if(i===5)for(const f of roster(G)){f.fatigue=0;f.morale=clamp((f.morale||0)+10,0,100);add(G,f.id,"bond",2);}
 else if(i===7)(G.flags=G.flags||{}).fwOut=1;
 save();hnT("ny7_code",{code:i,ok:1});AU.sfx(i>=6?"cgopen3":"cgopen");UI.modal={type:"ny7",res:R};}
{const _r=redeemCode;window.redeemCode=redeemCode=function(raw){const m=/^HNY(\d{4})([A-Z]+)$/.exec(String(raw||"").toUpperCase().replace(/[\s-]+/g,""));if(!m||!G)return _r.apply(this,arguments);hnRedeem(+m[1],m[2]);};}
/* ---------- the window: seven boxes, a place for the code, the way to Discord ---------- */
function hnOpen(from){if(!hnCan(G))return;UI.modal={type:"ny7",auto:from==="auto"?1:0};hnT("ny7_open",{from});}
const hnGirls=()=>["kati","mali","rin","ploy","fah","prod_B","pailin","baibua","tabtim","alicia","chaba"].filter(id=>HN_SAY[id]&&G.F[id]&&(G.F[id].camp==="player"||G.F[id].met&&(G.F[id].bond||0)>0));
function hnResHTML(R){const p=x=>`<div class="hn-res" role="status">${x}</div>`,d=R.d;
 if(d===1)return p(`${PIC("sp_dust")}<b>✦ +120</b>`);if(d===2)return p(`${PIC("env")}<b>+฿15,000</b>`);
 if(R.c){const C=CARDS[R.c.id];return p(`<span class="hn-cd r${C.r}"><img src="${cardFaceSrc(C)}" alt=""></span><b>${esc(C.t)}</b><em>${C.r}${R.c.isNew?" · ใหม่":""}</em>`);}
 if(R.dust)return p(`${PIC("sp_dust")}<b>✦ +${R.dust}</b>`);
 if(d===5)return p(`${PIC("g_khanom")}<b>ทุกคนหายล้า</b><em>กำลังใจ +10 · สนิทขึ้น</em>`);
 if(d===7)return p(`<span class="hn-w">${roster(G).filter(f=>f.canon&&KIT_MASK[f.id]).slice(0,3).map(f=>invWear(f.id,"fw",84)).join("")}</span><button class="btn gold sm" data-act="ny7wear">ใส่ให้ทุกคน</button>`);return "";}
function ny7HTML(){const m=UI.modal||{},H=hnOf(G),d=hnDay(),n=hnGot(G),R=m.res,left=HN_END-d,
  box=i=>{const o=H.g[i],s=o?"open":i<=d?"now":"soon";return `<li class="hnb ${s}${R&&R.d===i?" just":""}${i===7?" big":""}">${i===7?`<span class="hnp">${invWear("kati","fw",72,o||i<=d?undefined:false)}</span>`:PIC(o||i===3?HN[i].ic:i%2?"g_giftbox":"g_giftbox2")}<b>${HN[i].n}</b><small>${o?"ได้แล้ว":i<=d?"เปิดแล้ว":`${i} ม.ค.`}</small></li>`;};
 const pick=H.pick?`<h3>ให้ของฝากใครดี</h3><div class="hn-g">${hnGirls().map(id=>`<button data-act="ny7give" data-id="${id}"><img src="${faceSrc(id,"happy")}" alt=""><b>${esc(G.F[id].name)}</b></button>`).join("")}</div>`:"";
 return `<div class="wnew wn2 hny"><div class="wn2h ny" style="background-image:url(${ASSET}bg_newyear.webp)"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${d<1?"เริ่มพรุ่งนี้":n>=7?"ครบแล้ว!":left?`ใช้โค้ดได้อีก ${left} วัน`:"วันสุดท้ายแล้ว"}</span><h2>ปีใหม่ 7 วัน 7 ของขวัญ</h2></div></div>
  ${R&&R.d!==3?hnResHTML(R):""}${pick||`<ol class="hn7">${[1,2,3,4,5,6,7].map(box).join("")}</ol>${n<7&&d>0?`<div class="hn-in"><input id="hncode" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ใส่โค้ดจาก Discord" aria-label="โค้ด"><button class="btn gold" data-act="ny7use">เปิดกล่อง</button></div>`:""}${n<7&&!R?`<a class="hn-dc" href="${GATE.url}" target="_blank" rel="noopener" data-act="ny7dc">${d<1?"เข้า Discord รอโค้ดแรก ▸":"ไปเอาโค้ดใน Discord ▸"}</a>`:""}`}</div>
  ${typeof evpFoot==="function"?evpFoot("ny7",m.auto):`<div class="mfoot"><button class="btn" data-act="closeModal">ปิด</button></div>`}`;}
UPG_MODAL.ny7=ny7HTML;
/* ---------- day three: a calendar made by hand, with one day circled in red. What the day is for is up to the player; what she does with it is up to her ---------- */
const HN_SAY={
 kati:[["happy","ว้าว ทำเองเหรอคะ! …เอ๊ะ วันที่วงไว้ไม่มีไฟต์นี่คะ หนูจำตารางได้หมดเลย"],
  ["\"วันหยุดของเธอ ห้ามซ้อม\"",["flustered","หยุดทั้งวันเลยเหรอคะ …แล้วหนูต้องทำอะไร"],"เธอคิดอยู่นานกว่าตอนวางแผนชกเสียอีก",["happy","งั้นหนูจะนอนดูการ์ตูนทั้งเช้า แล้วไปกินหมูกระทะ! ผู้จัดการห้ามหนีไปทำงานนะคะ"]],
  ["\"วันไปเที่ยวด้วยกัน\"",["flustered","ไปเที่ยว! …หนูต้องใส่รองเท้าอะไรคะ หนูมีแต่รองเท้าวิ่ง"],["happy","ไม่เป็นไรค่ะ วิ่งไปเที่ยวก็ได้!"]],
  "เธอวงเพิ่มอีกวันข้าง ๆ กัน แล้วไม่ยอมบอกว่าวันอะไร"],
 mali:[["happy","สวยจังเลยค่ะ! วันที่วงไว้ มะลิต้องเตรียมกับข้าวกี่คนคะ"],
  ["\"วันนั้นห้ามเธอเข้าครัว\"",["pout","ห้าม!? แล้วใครจะทำกับข้าวคะ"],"คุณชี้ที่ตัวเอง",["happy","งั้นมะลิขอวงวันถัดไปด้วยนะคะ …เผื่อต้องต้มข้าวต้มให้ทั้งค่าย"]],
  ["\"วันไปกินร้านที่เธออยากไป\"",["flustered","ร้านไหนก็ได้จริงเหรอคะ มะลิจดไว้สิบสี่ร้าน"],["happy","เริ่มจากร้านที่แพงที่สุดก่อนเลย …ล้อเล่นค่ะ~ ร้านที่สองก็ได้"]],
  "เธอเปิดดูวันนั้นอีกสามรอบ แล้วเอาแม่เหล็กรูปขนมครกติดปฏิทินไว้ที่ตู้เย็น"],
 rin:[["happy","ขอบคุณค่ะ …แต่ข้อมูลไม่ครบนะคะ วงกลมนี้ไม่มีคำอธิบาย"],
  ["\"เว้นว่างไว้ให้เธอ\"",["flustered","ว่าง …หมายถึงไม่มีตารางเลยเหรอคะ ทั้งวัน"],"เธอหยิบดินสอขึ้นมา แล้ววางลง",["happy","งั้นฉันจะใช้วันนั้นตื่นสายค่ะ ขออนุมัติเก้าโมง"]],
  ["\"วันเล่นบอร์ดเกมกัน\"",["happy","กี่เกมคะ ฉันต้องรู้เวลาเฉลี่ยต่อเกม"],["flustered","…ไม่ค่ะ ไม่ต้องบอก เล่นจนง่วงก็พอ"]],
  "ในช่องวันนั้น เธอเขียนตัวเล็กมากว่า \"ว่าง (ยืนยันแล้ว)\""],
 ploy:[["happy","ทำเองเหรอ เส้นเบี้ยวนะ …แต่ใช้ได้ วันที่วงไว้ไม่มีชื่อคู่ชกนี่ วงให้ใคร"],
  ["\"วันที่ไม่ต้องเก่งก็ได้\"",["flustered","…วันเดียวเองเหรอ"],["happy","ล้อเล่น วันเดียวก็ยากแล้ว จะลองดู"]],
  ["\"วันวิ่งตอนเช้าด้วยกัน\"",["happy","ตีห้านะ ไม่ใช่ตีห้าครึ่ง"],["flustered","ถ้าคุณตื่นไม่ไหว …เดี๋ยวรอ"]],
  "เธอม้วนปฏิทินเก็บอย่างระวัง แล้วใช้หนังยางมัดผมของตัวเองรัดไว้"],
 fah:[["happy","เฮ้ย ทำเองดิ! วงแดงนี่วันอะไร วันเกิดนายเหรอ"],
  ["\"วันที่ฟ้าได้ครองรีโมตทั้งวัน\"",["flustered","ทั้งวัน!? …เดี๋ยว ๆ นายเซ็นชื่อก่อน ฟ้าไม่ไว้ใจคำพูดลอย ๆ"],"คุณเซ็น เธอถ่ายรูปไว้เป็นหลักฐานสามมุม",["happy","กะทิเสร็จแน่ ละครฟ้าสิบสองชั่วโมงรวด!"]],
  ["\"วันขี่รถเล่นไปไหนก็ได้\"",["happy","ไปไหนก็ได้เหรอ งั้นไปจนน้ำมันหมด"],["flustered","…ล้อเล่น นายอย่าลืมใส่หมวกกันน็อกแล้วกัน ฟ้าเป็นห่วง …รถ"]],
  "เธอแปะสติกเกอร์สายฟ้าทับวงกลม แล้วยักคิ้วให้คุณ"],
 prod_B:[["happy","กระดาษหนาดีนะ ลงสีน้ำได้ …วันที่วงไว้ ฉันต้องไปที่ไหน"],
  ["\"วันที่แสงสวย ไปถ่ายรูปกัน\"",["flustered","คุณรู้ได้ไงว่าวันนั้นแสงจะสวย"],"คุณบอกว่าเดา",["happy","…งั้นฉันจะเก็บฟิล์มไว้หนึ่งม้วน"]],
  ["\"วันที่เธอได้เป็นที่หนึ่ง\"",["flustered","ที่หนึ่งของอะไร"],"คุณตอบว่า ของวันนั้น",["happy","…ฉันไม่เคยได้เลยนะ จำไว้ด้วยว่าคุณพูด"]],
  "เธอระบายสีน้ำจาง ๆ ลงในวงกลม เป็นสีที่คุณเรียกชื่อไม่ถูก"],
 pailin:[["happy","ขอบคุณ …แต่เดือนกุมภาคุณตีเส้นเกินมาหนึ่งช่องนะ ฉันนับแล้ว"],
  ["\"วันที่เกินมา ให้เธอ\"",["flustered","ให้ …วันที่ไม่มีอยู่จริงน่ะเหรอ"],["happy","ก็ดี วันแบบนั้นไม่มีใครตามงานฉันได้"]],
  ["\"งั้นเดี๋ยวลบให้\"",["pout","อย่า"],"เธอดึงปฏิทินกลับไปเร็วกว่าตอนชก",["flustered","…ฉันตรวจแล้ว ถือว่าผ่าน"]],
  "ในช่องที่เกินมา เธอเขียนด้วยปากกาดำว่า \"ห้ามโทรมาเรื่องงาน\""],
 baibua:[["happy","งามแต๊ ๆ เจ้า! …อุ๊ย หนูจับแรงไป มุมพับแล้ว ขอโทษเจ้า"],
  ["\"วันที่วงไว้ ห้ามพูดขอโทษ\"",["flustered","ทั้งวันเลยกา! ขอโ— …อุ๊บ"],"เธอเอามือปิดปากตัวเอง",["happy","หนูจะลองเจ้า …ถ้าหลุด ผู้จัดการอย่าดุหนูเน้อ"]],
  ["\"วันนอนตื่นสาย\"",["flustered","หนูบ่เคยเลยเจ้า ตื่นตีสี่จนไก่ยังงง"],["happy","ถ้าหนูตื่นก่อน หนูจะนอนเงียบ ๆ รอเจ้า"]],
  "เธอลูบมุมที่พับจนเรียบ แล้วเอาไปวางไว้ใต้หมอน ทับให้อีกคืน"],
 tabtim:[["happy","โอ้ย งามหลาย! วงแดงนี่มื้ออีหยัง พี่ผู้จัดการ"],
  ["\"วันกินฟรี ไม่จำกัดจาน\"",["flustered","…พี่เว้าอีกเทื่อแหน่ ข้อยย่านฟังผิด"],["happy","ข้อยสิเอาหม้อมาเองเลยเด้อ!"]],
  ["\"วันไปตลาดเช้าด้วยกัน\"",["happy","ไปเด้อ! ข้อยสิสอนพี่ต่อราคา"],["happy","พี่ยืนทำหน้าเศร้า ๆ ไว้ ที่เหลือข้อยเอง"]],
  "เธอหัวเราะเสียงดังจนไก่ข้างบ้านขันตอบ"],
 alicia:[["happy","Handmade! …คุณตัดกระดาษเบี้ยวนะคะ ฉันชอบค่ะ แล้ววงแดงนี่ถ่ายอะไรคะ ต้องเตรียมชุดไหม"],
  ["\"วันนั้นไม่มีกล้อง\"",["flustered","ไม่มีกล้อง …แล้วฉันต้องยิ้มตอนไหนคะ"],"คุณบอกว่า ตอนที่อยากยิ้ม",["happy","…งั้นตอนนี้เลยแล้วกันค่ะ"]],
  ["\"วันที่เธอเป็นผู้กำกับ\"",["happy","จริงเหรอคะ! คุณเล่นเป็นต้นไม้นะ"],["flustered","…ต้นไม้ที่ยืนใกล้ ๆ ฉันค่ะ"]],
  "เธอถ่ายรูปปฏิทินไว้หนึ่งใบ แล้วไม่ได้โพสต์"],
 chaba:[["happy","…ทำเอง? วงแดงนี่ วันอะไร"],
  ["\"วันที่พูดกี่คำก็ได้\"",["flustered","…เปลืองคำ"],["happy","แต่เก็บไว้ก่อน วันนั้นชบาจะเล่าเรื่องทะเล ยาวนะ"]],
  ["\"วันไปทะเลกัน\"",["happy","ไป"],"เธอตอบเร็วกว่าทุกครั้งที่คุณเคยถาม",["flustered","…ชบาสอนผูกเงื่อนให้ด้วย"]],
  "เธอผูกเชือกเส้นเล็กไว้ที่มุมปฏิทิน เป็นเงื่อนที่พายุก็ไม่หลุด"]};
function hnScene(id){const S=HN_SAY[id],f=G.F[id],H=hnOf(G);if(!S||!H.pick)return;delete H.pick;H.to=id;const b0=(f.bond||0)+(f.bondX||0);add(G,id,"bond",16);const up=Math.round(((f.bond||0)+(f.bondX||0)-b0)*2)/2;save();
 const L=x=>typeof x==="string"?{n:"nar",t:x}:{n:id,f:x[0],l:"casual",t:x[1]},C=(x,i)=>({t:x[0],fx:()=>hnT("ny7_gift",{girl:id,pick:i}),then:x.slice(1).map(L)});UI.modal=null;AU.startMusic("date");
 playScene([{n:"nar",t:"คุณยื่นปฏิทินปีใหม่ที่ทำเองให้เธอ มีวันหนึ่งถูกวงไว้ด้วยปากกาแดง"},L(S[0]),{choice:[C(S[1],1),C(S[2],2)]},L(S[3]),{n:"nar",t:up>0?`ความสนิทกับ${f.name} +${up}`:`${f.name}ดีใจมาก`}],
  ()=>{AU.startMusic("hub");render();},{bg:f.camp==="player"?"gym":id==="prod_B"?"river_dawn":"cafe",look:"casual"});}
Object.assign(ACT,{ny7:d=>{hnOpen(d&&d.v||"settings");render();},
 ny7use:()=>{const el=document.getElementById("hncode"),v=el&&el.value||"";if(!v.trim()){toast("พิมพ์โค้ดในช่องก่อน แล้วค่อยกดใช้โค้ด");return;}redeemCode(v);render();},
 ny7dc:()=>hnT("discord_open",{from:"ny7"}),
 ny7give:d=>hnScene(d.id),
 ny7wear:()=>{let n=0;for(const x of Object.values(G.F))if(x.camp==="player"&&x.canon&&KIT_MASK[x.id]){x.outfit="fw";n++;}hnT("ny7_wear",{n});save();UI.modal=null;AU.sfx("level");render();}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="hncode"){e.preventDefault();ACT.ny7use();}});
/* in Settings, on the page for codes, while it lasts */
{const _c=codeContentHTML;codeContentHTML=function(){const h=_c.apply(this,arguments);return hnDay()<0||!hnCan(G)?h:`<div class="set"><span><b>ปีใหม่ 7 วัน 7 ของขวัญ</b><small>ได้แล้ว ${hnGot(G)}/7</small></span><button class="btn sm gold" data-act="ny7">เปิด</button></div>${h}`;};}
/* ---------- v1.91.614 (Man, 31 Dec 2026, 00:01: "a Happy New Year popup too, in the game and on Discord"): the camp at midnight. 1–3 January, once a year on this device; whoever is on the camp page when the clock turns sees it right then.
   A tap on the sky lets off a firework there. The line is from the one she is closest to */
const HY_SAY={kati:["happy","ปีใหม่นี้หนูขอพรข้อเดียวค่ะ ขอให้ทุกคนอยู่กันครบแบบนี้"],mali:["happy","สวัสดีปีใหม่ค่ะ! มะลิเก็บขนมไว้ให้ผู้จัดการสองชิ้นนะคะ~"],rin:["happy","ปีที่แล้วคุณทำได้ดีกว่าที่ฉันคำนวณไว้ ปีนี้ฉันเผื่อตัวเลขให้แล้วค่ะ"],
 ploy:["flustered","วันเกิดฉันวันที่ 1 มกรานะ …ไม่ได้บอกใครหรอก บอกแค่คุณ"],fah:["happy","สวัสดีปีใหม่! ตอนพลุขึ้น ฟ้าไม่ได้ปิดหูนะ …แค่ยืนใกล้นายเฉย ๆ"]};
const hyTeam=()=>["kati","mali","rin","ploy","fah"].filter(id=>G.F[id]&&G.F[id].camp==="player"),hyWho=()=>hyTeam().reduce((a,id)=>((G.F[id].bond||0)+(G.F[id].bondX||0))>((G.F[a].bond||0)+(G.F[a].bondX||0))?id:a,"kati");
const hySeen=y=>{try{if(y)localStorage.setItem("mtm_hny",String(y));return +localStorage.getItem("mtm_hny")||0;}catch(e){return Infinity;}};
const hyDue=()=>{const d=hnDay();return d>=1&&d<=3&&hnCan(G)&&hySeen()<hnYr();};
FXN.hypop=(D,t)=>{SV.o(D,t,"sine",420,.05,.01,.2,900);SV.n(D,t+.2,"lowpass",1400,.7,.22,.09);SV.n(D,t+.26,"highpass",5200,.6,.05,.4);[86,91,95].forEach((m,i)=>SV.bell(D,t+.24+i*.06,m,.025));};
function hyHTML(){const w=hyWho(),y=hnYr()+(CUR_LANG==="th"?543:0),T=hyTeam().slice(0,5),sky=`style="background-image:url(${ASSET}bg_newyear.webp)"`;return `<div class="hyb"><div class="hy-p" data-act="hytap" role="button" tabindex="0" aria-label="จุดพลุ" ${sky}><canvas class="hy-fw" width="180" height="110"></canvas><div class="hy-h"><h2>สวัสดีปีใหม่ ${y}</h2><i>แตะท้องฟ้า จุดพลุ</i></div>
   <div class="hy-r">${T.map(id=>`<canvas width="150" height="150" data-sprite="${id}" data-mode="win" data-live="1" aria-hidden="true"></canvas>`).join("")}</div></div>
  <div class="hy-s"><img src="${faceSrc(w,HY_SAY[w][0])}" alt=""><p><b>${esc(G.F[w].name)}</b>${HY_SAY[w][1]}</p></div></div>
  <div class="hy-f"><button class="btn" data-act="hyclose" data-v="gifts">${PIC("g_giftbox")}7 ของขวัญ</button>${wrOK(G)&&!wrSeen()?`<button class="btn primary" data-act="hyclose" data-v="recap">ย้อนดูปีของเรา ▸</button>`:`<button class="btn primary" data-act="hyclose" data-v="ok">สุขสันต์ปีใหม่!</button>`}</div>`;}
UPG_MODAL.hnyear=hyHTML;
let hyL=[],hyRaf=0,hyN=0;
const hyFire=(x,y)=>{hyL.push({x,y,t:performance.now(),c:HN_FWC[Math.floor(Math.random()*HN_FWC.length)],r:15+Math.random()*13,k:Math.random()*6});if(hyL.length>9)hyL.shift();};
/* squares only, on a small sheet that is shown large — the same grain as the pixel sprites */
function hyDraw(){const c=document.querySelector(".hy-fw");if(!c){hyRaf=0;hyL=[];return;}hyRaf=requestAnimationFrame(hyDraw);const t=performance.now(),x=c.getContext("2d"),W=c.width,H=c.height,sq=(X,Y,z,f)=>{x.fillStyle=f;x.fillRect(Math.round(X),Math.round(Y),z,z);};
 if(!hyL.length||t-hyL[hyL.length-1].t>(JUICE_RM()?1e9:900)&&hyL.length<5)hyFire(W*(.1+.8*Math.random()),H*(.12+.34*Math.random()));
 x.clearRect(0,0,W,H);hyL=hyL.filter(f=>t-f.t<1900||JUICE_RM()&&hyL.length<4);
 for(const f of hyL){const e=JUICE_RM()?900:t-f.t;if(e<380){const q=e/380,Y=H*.8+(f.y-H*.8)*(1-Math.pow(1-q,2));x.globalAlpha=1;sq(f.x,Y,2,"#fff4c0");x.globalAlpha=.5;sq(f.x,Y+4,1,"#ffb347");sq(f.x,Y+7,1,"#ffb347");continue;}
  const q=(e-380)/1500;if(q>1)continue;const R=f.r*(1-Math.pow(1-q,3)),g=q*q*9;x.globalAlpha=1-q*q;if(q<.06){sq(f.x-2,f.y-2,5,"#fff");}
  for(let i=0;i<16;i++){const a=i*.3927+f.k;sq(f.x+Math.cos(a)*R,f.y+Math.sin(a)*R+g,q<.55?2:1,i%2?f.c:"#fff6cf");if(q<.7)sq(f.x+Math.cos(a+.2)*R*.58,f.y+Math.sin(a+.2)*R*.58+g*.6,1,f.c);}}
 x.globalAlpha=1;}
function hyOpen(from){hySeen(hnYr());hyN=0;hyL=[];UI.modal={type:"hnyear"};hnT("hny_open",{from});AU.sfx("hypop");render();}
Object.assign(ACT,{hytap:(d,e)=>{const c=document.querySelector(".hy-fw");if(!c)return;const q=c.getBoundingClientRect(),X=e&&e.clientX?(e.clientX-q.left)/q.width:Math.random(),Y=e&&e.clientY?(e.clientY-q.top)/q.height:.3;hyN++;hyFire(X*c.width,Math.min(.62,Math.max(.08,Y))*c.height);AU.sfx("hypop");if(typeof buzz==="function")buzz(8);},
 hyclose:d=>{hnT("hny_close",{how:d.v,taps:hyN});if(d.v==="gifts")hnOpen("hny");else UI.modal=null;if(d.v==="recap"){wrOpen("hny");return;}render();}});
{const _r=render;render=function(){const r=_r.apply(this,arguments);if(!hyRaf&&UI.modal&&UI.modal.type==="hnyear")hyRaf=requestAnimationFrame(hyDraw);return r;};}
/* the night camp is fetched first, so the sky is there when the window opens */
let hyBg=null;
setInterval(()=>{try{if(document.visibilityState==="visible"&&typeof G!=="undefined"&&G&&hyDue()&&popQuiet()&&document.querySelector(".camp-wrap")){if(!hyBg){hyBg=new Image();hyBg.src=ASSET+"bg_newyear.webp";hyBg.t0=Date.now();return;}if(!hyBg.complete&&Date.now()-hyBg.t0<8000)return;evpDone=1;hyOpen("auto");}}catch(e){}},1500);
