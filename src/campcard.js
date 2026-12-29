/* v1.92 (Man): the camp card — a Pokédex-style profile card of the camp, saved as a PNG to show off.
   The player picks the weather, whether the fighters line up and cheer, and the card's pixel pattern.
   The card is drawn into a 1080x1350 canvas (4:5, fits a social post); the preview <img> is the PNG itself,
   so a long press saves it even where the share sheet is missing. */
const CC_W=1120,CC_H=1560,CC_X=40,CC_Y=64,CC_BW=1040,CC_BH=1456; /* v1.91.578: a real card, 5:7, with a face and a back */
const xccOpen=()=>!!((typeof xmasOn==="function"&&xmasOn())||(typeof G!=="undefined"&&G&&G.flags&&G.flags.xcc));
/* bg top / bottom · pc the pattern's colours · m the metal of the frame, light to dark · pl the plates · foil: what shines when it turns */
const CC_GOLD=["#fff0a8","#e8b93a","#9a6414"],CC_SILV=["#ffffff","#b9c4d8","#5e6a86"],CC_BRZ=["#ffd9b0","#c98a4e","#6e3f1c"];
const CC_THEMES={
  dex:{name:"แดงโปเกเด็กซ์",bg:["#e23b4e","#8a1426"],pc:["#ff7a86","#b81f34"],pat:"half",m:CC_GOLD,pl:"#2a0a14",foil:"rainbow"},
  holo:{name:"โฮโลแกรม",bg:["#8fd8ff","#c79bff"],pc:["#ffffff","#ffd6f0"],pat:"holo",m:CC_SILV,pl:"#1b1640",foil:"rainbow"},
  gold:{name:"ทองแชมป์",bg:["#f2c545","#a86a10"],pc:["#ffe58a","#c98a1e"],pat:"diamond",m:CC_GOLD,pl:"#3a2008",foil:"gold"},
  thai:{name:"ลายไทย",bg:["#8f2130","#45101c"],pc:["#f2c14e","#c8872a"],pat:"yam",m:CC_GOLD,pl:"#2a0a12",foil:"gold"},
  lanna:{name:"ผ้าทอล้านนา",bg:["#2b2f78","#171a4a"],pc:["#f2c14e","#d8434e","#f6efe0","#4aa8a0"],pat:"lanna",m:CC_GOLD,pl:"#10123a",foil:"gold"},
  isan:{name:"ผ้าขาวม้าอีสาน",bg:["#c8283c","#a01c30"],pc:["#1f3f9a","#f6efe0","#f2c14e"],pat:"plaid",m:CC_BRZ,pl:"#2a0c18",foil:"rainbow"},
  sea:{name:"ทะเลใต้",bg:["#3fd0d8","#0f5f9a"],pc:["#c8fbff","#1f8fc0","#7be8ec"],pat:"waves",m:CC_SILV,pl:"#06294a",foil:"rainbow"},
  benja:{name:"เบญจรงค์",bg:["#0f6a4c","#063a2e"],pc:["#f2c14e","#e8505a","#f6efe0","#5ec8ff"],pat:"benja",m:CC_GOLD,pl:"#04261e",foil:"gold"},
  night:{name:"คืนดาว",bg:["#2a2470","#0b0a2a"],pc:["#fff6c8","#8ad7ff"],pat:"stars",m:CC_SILV,pl:"#0c0a28",foil:"star"},
  neon:{name:"นีออนเวทีใหญ่",bg:["#1a0a3a","#07041a"],pc:["#ff3fa8","#39e6ff"],pat:"grid",m:["#ffd0f0","#ff3fa8","#6a1a6a"],pl:"#0c0424",foil:"rainbow"},
  fire:{name:"ไฟนักสู้",bg:["#3a0a10","#1a0408"],pc:["#ff4a1c","#ff9a2a","#ffe36b"],pat:"fire",m:CC_GOLD,pl:"#1c0508",foil:"gold"},
  pink:{name:"ชมพูหวาน",bg:["#ffc4de","#e0709f"],pc:["#fff0f7","#ff8fbd","#ffd84a"],pat:"petal",m:["#fff6fa","#ffb0d0","#a03a70"],pl:"#5c1c40",foil:"rainbow"},
  jade:{name:"เขียวหยก",bg:["#4fc07a","#125a38"],pc:["#a8f0b8","#1f8a52"],pat:"bamboo",m:CC_GOLD,pl:"#08301e",foil:"rainbow"},
  glove:{name:"หนังนวมแดง",bg:["#b3202e","#6a0f1c"],pc:["#d8485a","#5a0a16","#f6efe0"],pat:"leather",m:CC_BRZ,pl:"#2a060c",foil:"none"},
  poster:{name:"ใบปิดมวยวินเทจ",bg:["#f6e6c0","#e0b878"],pc:["#d8442e","#1f5a6a"],pat:"rays",m:CC_BRZ,pl:"#3a1a12",foil:"none"},
  ny:{name:"พลุปีใหม่",bg:["#1c2a6a","#0a0f30"],pc:["#ffd23f","#ff5d9a","#5ec8ff","#ffffff"],pat:"burst",m:CC_GOLD,pl:"#080c28",foil:"star"},
  mono:{name:"ขาวดำย้อนยุค",bg:["#4a4a52","#1c1c22"],pc:["#e8e8e0","#2e2e36"],pat:"check",m:CC_SILV,pl:"#101014",foil:"none"},
  xmas:{name:"คริสต์มาส",bg:["#2a8a50","#0f4426"],pc:["#ffe58a","#e23b4e"],pat:"stars",m:CC_GOLD,pl:"#3a0a14",foil:"star",need:()=>typeof xmasRew==="function"&&xmasRew("theme")}, /* Christmas joy gauge reward */
  xsnow:{name:"หิมะคืนคริสต์มาส",bg:["#3a5aa0","#101d42"],pc:["#ffffff","#a8c8ff"],pat:"flake",m:CC_SILV,pl:"#0a1430",foil:"star",need:()=>xccOpen()}, /* Man (3 Dec 2026): open to everyone in the event, kept afterwards by anyone who played it */
  xknit:{name:"เสื้อไหมพรมแดง",bg:["#c8283c","#8a1426"],pc:["#f6efe4","#2f8a4f"],pat:"knit",m:CC_GOLD,pl:"#2a0a12",foil:"none",need:()=>xccOpen()},
};
const CC_MOODS=[["day","☀️ กลางวัน"],["sunset","🌇 เย็น"],["dawn","🌅 รุ่งเช้า"],["rain","🌧️ ฝนตก"],["night","🌙 กลางคืน"]];
/* v1.91.470 (Man, 15 Dec: "the card should catch that exact moment in the camp — there are funny moments"):
   the 📸 on the live camp copies its canvas as it is at that tap (speech bubbles, ghosts, whoever is mid-punch); the card uses that frame.
   The weather / line-up chips still make a posed card instead. Opened from elsewhere (settings, trophy room) there is no frame, so it stays posed. */
function ccSnapTake(){UI.ccSnap=null;try{const cv=document.querySelector(".camp-wrap canvas.campcv");if(!cv||!cv.width||!cv.isConnected||cv.getBoundingClientRect().height<10)return;
  const c=document.createElement("canvas");c.width=cv.width;c.height=cv.height;c.getContext("2d").drawImage(cv,0,0);UI.ccSnap={cv:c,id:Date.now()};const o=ccOpt();o.snap=1;o.side=UI.campBack?1:0;}catch(e){UI.ccSnap=null;}}
const ccOpt=()=>{UI.ccard=UI.ccard||{mood:"sunset",theme:"dex",side:0};return UI.ccard;};
const ccBack=()=>typeof cbOn==="function"&&typeof G!=="undefined"&&G&&cbOn(G); /* is there a yard behind yet? */
function campCardHTML(){const o=ccOpt();if(!CC_THEMES[o.theme])o.theme="dex";
  const chip=(act,v,lab,on,ttl)=>`<button class="ccchip${on?" on":""}" data-act="${act}" data-v="${v}" aria-pressed="${on}"${ttl?` title="${ttl}" aria-label="${ttl}"`:""}>${lab}</button>`;
  return `<h2>การ์ดอวดค่าย</h2>
   <div class="cc3" id="cc3" role="img" aria-label="การ์ดค่ายมวย ปัดเพื่อหมุน แตะเพื่อพลิก"><div class="ccwait">กำลังวาดการ์ด…</div></div>${o.ltr?xshowHTML():""}
   <div class="ccopts">
    <div class="ccrow">${ccBack()?`<span class="ccseg">${chip("ccside","0","หน้าค่าย",!o.side)}${chip("ccside","1","หลังค่าย",!!o.side)}</span>`:""}${UI.ccSnap?chip("ccsnap","1","📸",!!o.snap,"ภาพค่ายตอนที่กดถ่าย"):""}${CC_MOODS.map(([k,l])=>chip("ccmood",k,l.split(" ")[0],!o.snap&&o.mood===k,l.split(" ").slice(1).join(" "))).join("")}</div>
    <div class="ccthemes" id="ccthemes">${Object.entries(CC_THEMES).filter(([k,t])=>!t.need||t.need()).map(([k,t])=>`<button class="ccth${o.theme===k?" on":""}" data-act="cctheme" data-v="${k}" aria-pressed="${o.theme===k}" title="${t.name}" aria-label="${t.name}"><img src="${ccThumb(k)}" alt=""></button>`).join("")}</div></div>
   <button class="btn primary ccsave" data-act="showcaseSave">💾 บันทึกด้านที่เห็น</button>${o.ltr?"":xshowHTML()}`;} /* v1.91.539: ltr = opened from Kru Daeng's letter — the send question sits right under the card, no scrolling */
/* v1.91.469 (Man, 15 Dec: "send the camp card to Discord from the game — private, some players are shy"):
   the card goes to Coach Daeng only (a staff-only Discord room, never a public one) through the game server.
   First send gives ✦130 (same reward as the XCAMP code, never both); every sender is in the 5 Jan draw — winners get their prize in the game. */
const XSHOW_FROM=Date.UTC(2026,11,4,5),XSHOW_END=Date.UTC(2027,0,4,17);
/* v1.91.537 (24 Dec: test bots posted cards named after their test camps into the staff room): only a real player on the live site can send — no test links, local servers or automated browsers */
const xshowReal=()=>typeof TEST_HOST!=="undefined"&&!TEST_HOST&&!(typeof navigator!=="undefined"&&navigator.webdriver);
const xshowOn=()=>{const t=Date.now();return xshowReal()&&t>=XSHOW_FROM&&t<XSHOW_END&&typeof LB_URL!=="undefined";};
let xshowBusy=0;
function xshowHTML(){if(!xshowOn()||typeof G==="undefined"||!G)return "";const F=G.flags||{},o=ccOpt();
  if(o.ask){const t1="ส่งการ์ดนี้ให้ครูแดง?",t2="การ์ดจะไปถึงทีมงานคนเดียว ไม่โพสต์ในห้องสาธารณะ ไม่มีใครเห็นชื่อค่ายของคุณ",
      t3=F.xcamp?"เซฟนี้รับ ✦130 ไปแล้ว":"ส่งครั้งแรกได้เศษดาว ✦130 ทันที",t4="ทุกคนที่ส่งได้ลุ้น 3 รางวัลค่ายสวยประจำคริสต์มาส ผลออก 5 ม.ค. รับรางวัลในเกมเลย",
      no="ยังก่อน",go=xshowBusy?"กำลังส่ง…":"📮 ส่งเลย";
    return `<div class="ccsend-ask"><b>${t1}</b><p>${t2}</p><p>${t3} · ${t4}</p><div class="ccsend-row"><button class="btn ghost" data-act="xshowNo">${no}</button><button class="btn gold" data-act="xshowGo"${xshowBusy?" disabled":""}>${go}</button></div></div>`;}
  return `<button class="btn gold ccsend" data-act="xshowAsk">📮 ${F.xshow?"ส่งการ์ดใหม่ให้ครูแดง":"ส่งเข้ากิจกรรมอวดค่าย"}</button>
   <p class="meta center ccnote">${F.xshow?"ส่งแล้ว ✓ ลุ้นผล 5 ม.ค. · ส่งใหม่ได้ การ์ดล่าสุดเป็นตัวที่ใช้":"ส่งถึงครูแดงแบบส่วนตัว ไม่ต้องมี Discord · ลุ้นค่ายสวยประจำคริสต์มาส"}</p>`;}
async function xshowJPEG(){const im=await ccPNG(0);
  const c=document.createElement("canvas");c.width=1080;c.height=1350;const x=c.getContext("2d");x.fillStyle="#1b1631";x.fillRect(0,0,1080,1350);const w=1350*CC_W/CC_H;x.drawImage(im,(1080-w)/2,0,w,1350);
  for(const q of [.86,.76,.64]){const u=c.toDataURL("image/jpeg",q);if(u.length<1300000)return u;}return "";}
async function xshowSend(){if(xshowBusy||!G||!xshowOn())return;xshowBusy=1;render();
  let res=null;try{const img=await xshowJPEG();if(!img){xshowBusy=0;render();toast("รอให้การ์ดวาดเสร็จก่อนนะ แล้วกดส่งอีกครั้ง");return;}
    const name=(G.hof&&G.hof.name)||(G.player&&G.player.name)||"";
    const r=await fetch(LB_URL+"/show",{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({camp:hofId(G),name,img,week:G.week|0,ver:VERSION,lang:(window.LANG||"th")})});
    res={st:r.status,j:await r.json().catch(()=>({}))};}catch(e){res={st:0,j:{}};}
  xshowBusy=0;const o=ccOpt();
  if(res.st===200&&res.j.ok){G.flags=G.flags||{};const first=!G.flags.xcamp;G.flags.xshow=(G.flags.xshow||0)+1;o.ask=0;
    if(first){G.flags.xcamp=1;G.dust=(G.dust||0)+130;}save();AU.sfx("level");render();
    toast(first?"ครูแดงได้รับการ์ดค่ายแล้ว! ได้เศษดาว ✦ 130 · ลุ้นผล 5 ม.ค. นะ":"ครูแดงได้รับการ์ดใหม่แล้ว ใช้การ์ดนี้ลุ้นรางวัลนะ");
    return;}
  render();AU.sfx("miss");
  toast(res.st===429?"เพิ่งส่งไปไม่นาน ส่งการ์ดใหม่ได้อีกครั้งในอีกไม่กี่ชั่วโมงนะ":res.st===0?"ส่งไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง":"ครูแดงยังรับการ์ดไม่ได้ตอนนี้ ลองใหม่ทีหลังนะ");}
const ccWaitImg=im=>new Promise(r=>{if(!im||(im.complete&&im.naturalWidth)||im.complete)return r();im.addEventListener("load",r,{once:true});im.addEventListener("error",r,{once:true});setTimeout(r,2500);});
/* v1.92 (Man): the pill shows the relationship — heart level and the step on her ladder — not injuries */
function ccStatus(f){let lv=1,lab="";try{lv=heartLv(f).lv||1;}catch(e){}try{lab=relLabel(G,f,null,true)||"";}catch(e){}
  const lover=(G.lovers||[]).includes(f.id)||(G.romance&&G.romance===f.id);
  return [`♥${lv}${lab?" · "+lab:""}`,lover?"#e0569a":lv>=7?"#c8283c":lv>=4?"#d0601c":"#7a5a8a"];}
function ccPortrait(e){return new Promise(res=>{if(typeof MGRP==="undefined"||!G)return res(null);const L=G.avatar||{gender:(G.player&&G.player.gender)||"m"};let done=0;
  const go=()=>{if(done)return;const u=MGRP.url(L,e,go);if(!u)return;done=1;const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=u;};go();setTimeout(()=>{if(!done){done=1;res(null);}},4000);});}
/* the card is drawn on a transparent canvas, then cut out like a sticker: a white rim and a soft drop shadow around its outline */
/* v1.91.356 (Man: more players) — the card carries a QR to the game, tagged ?ref=card so shares can be counted */
const CC_QR="111111101100010011011111001111111|100000101101110010101111101000001|101110100011100001010010101011101|101110101011101110011000101011101|101110100100101001001010101011101|100000100010010000111110101000001|111111101010101010101010101111111|000000001000000001101001100000000|101101110111101001110100001001011|100110010001101010111001001101101|110100101001001011001011110111011|000010000110011000111000101101010|111111101111000000100011110111010|111100001100000011100000100101110|101111101100110111000110001110000|111011010010110010111111111011100|011100110011010100010111011011100|110000000011111101001001111011001|001111110010100111001000110110110|001000011011000110001010111010011|101000110111100100100101110001101|110101000110011101100001001000101|001000100000001010101001110100011|010101000101000010011001100101011|101110100010000101000001111110000|000000001110101101010001100011000|111111101110011000011011101010010|100000101100001010011111100011110|101110100101101101001111111110100|101110101110011001101101000100101|101110101100010000100010101101100|100000100001110111111000110111001|111111101110011111110100001010100",CC_LINK="manmercy.github.io/muay-thai-moe";

/* ---------- the drawing ---------- */
const ccKey=()=>{const o=ccOpt();return [o.mood,o.theme,o.side?1:0,o.snap&&UI.ccSnap?UI.ccSnap.id:0,G.week||0,campLevel(G)].join("|");};
/* the camp, front or back, as the live picture draws it with the chosen weather. The fighters stand in front of the picture, so the yard is drawn without them */
function ccScene(o,W,H,side,mood){if(side===(o.side?1:0)&&o.snap&&UI.ccSnap&&UI.ccSnap.cv){const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");x.imageSmoothingEnabled=false;x.drawImage(UI.ccSnap.cv,0,0,W,H);return Promise.resolve(c);}
  return new Promise(res=>{const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");let n=0;
  const step=()=>{const keep=[window.__campMood,window.__campSide,window.__campEmpty,window.__xsl],tk=window.__campTalk;window.__campTalk=false;window.__campMood=mood||o.mood;window.__campSide=side;window.__campEmpty=1;window.__xsl=.52; /* v1.91.318 (Man): a night camp card during the Christmas event always catches Santa's sleigh mid-sky */
    try{x.clearRect(0,0,W,H);for(let i=0;i<3;i++)drawCamp(x,G,61000+i*40);}finally{[window.__campMood,window.__campSide,window.__campEmpty,window.__xsl]=keep;window.__campTalk=tk;}
    if((mood||o.mood)==="night"){x.save();x.globalCompositeOperation="color-dodge";x.fillStyle="rgba(120,116,170,.42)";x.fillRect(0,0,W,H);x.restore();} /* a night that still reads on a small screen */
    if((c.__caOn&&(!side||c.__caBk))||++n>40||(typeof SETTINGS!=="undefined"&&SETTINGS.classicCamp))res(c);else setTimeout(step,80);};step();});}
/* the cloth of the card: every theme has its own weave, in blocks of u */
function ccPat(x,T,X,Y,W,H,u){const g=x.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,T.bg[0]);g.addColorStop(1,T.bg[1]);x.fillStyle=g;x.fillRect(X,Y,W,H);const nx=Math.ceil(W/u),ny=Math.ceil(H/u),P=T.pc,B=(i,j,c,w,h)=>{x.fillStyle=c;x.fillRect(X+i*u,Y+j*u,(w||1)*u,(h||1)*u);},r=mulberry32(7),A=a=>{x.globalAlpha=a;};x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();
  const tile=(rows,cols,al)=>{const tw=rows[0].length,th=rows.length;A(al||1);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const c=rows[j%th][i%tw];if(c!=="."){B(i,j,cols[+c]);}}};
  if(T.pat==="half"){for(let j=0;j<ny;j+=6)for(let i=(j/6%2)*3;i<nx;i+=6){const k=.6+2.1*(j/ny);A(.75);for(let q=-3;q<=3;q++){const hw=Math.sqrt(Math.max(0,k*k-q*q));if(hw>0)B(i-hw,j+q,P[1],hw*2,1);}}A(.18);for(let i=-ny;i<nx;i+=26)for(let j=0;j<ny;j++)B(i+j,j,P[0],9,1);}
  else if(T.pat==="holo"){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){A(.55);B(i,j,`hsl(${(i*5+j*7)%360},95%,78%)`);}A(.8);for(let q=0;q<90;q++){const i=r()*nx|0,j=r()*ny|0,k=r()<.25?3:1;B(i-k,j,"#fff",k*2+1,1);B(i,j-k,"#fff",1,k*2+1);}}
  else if(T.pat==="diamond"){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=Math.abs(i%16-8)+Math.abs(j%16-8);if(a===8){A(.9);B(i,j,P[0]);}else if(a===7||a===2){A(.6);B(i,j,P[1]);}else if(a<2){A(1);B(i,j,"#fffbe0");}}}
  else if(T.pat==="yam")tile(["........0.......","0......000.....0",".0....0.1.0...0.","..0..0.111.0.0..","...00.11011.0...","..0.0110001.10..",".0.01100000110.0","0.0.1100000110.0",".0.01100000110.0","..0.0110001.10..","...00.11011.0...","..0..0.111.0.0..",".0....0.1.0...0.","0......000.....0","........0.......","...............0"],P,.62);
  else if(T.pat==="lanna"){const Z=[[3,(i)=>P[0]],[1,()=>P[1]],[8,(i,j)=>Math.abs(i%16-8)===j||Math.abs(i%16-8)===j+3&&j<5?P[0]:null],[1,()=>P[1]],[2,(i)=>i%4<2?P[2]:null],[1,()=>P[0]],[10,(i,j)=>{const a=Math.abs(i%14-7)+Math.abs(j-4.5);return a<2?P[2]:a<4.2?P[1]:a<5.2?P[0]:null;}],[1,()=>P[0]],[2,(i)=>(i+2)%4<2?P[3]:null],[5,()=>null]];let j=0;A(.82);while(j<ny)for(const [h,f] of Z)for(let q=0;q<h;q++,j++)for(let i=0;i<nx;i++){const c=f(i,q);if(c)B(i,j,c);}}
  else if(T.pat==="plaid"){const S=[[0,6,P[0],.75],[8,2,P[1],.8],[12,1,P[2],.9],[16,8,P[0],.45],[26,2,P[1],.8]];for(const [a,w,c,al] of S){A(al);for(let i=a;i<nx;i+=32)B(i,0,c,w,ny);A(al*.75);for(let j=a;j<ny;j+=32)B(0,j,c,nx,w);}A(.12);for(let j=0;j<ny;j+=2)B(0,j,"#000",nx,1);}
  else if(T.pat==="waves"){for(let j=-1;j<ny/5+2;j++)for(let i=-1;i<nx/14+2;i++){const cx=i*14+(j%2)*7,cy=j*5+10;for(const [R,c,a] of [[7,P[1],.9],[6,P[0],.75],[4.6,P[1],.9],[3.4,P[2],.7],[1.8,P[1],.9]]){A(a);for(let q=-R;q<=0;q++){const hw=Math.sqrt(Math.max(0,R*R-q*q));B(cx-hw,cy+q,c,hw*2,1);}}}const w=x.createLinearGradient(0,Y,0,Y+H);w.addColorStop(0,"rgba(255,255,255,.25)");w.addColorStop(1,"rgba(6,30,70,.45)");A(1);x.fillStyle=w;x.fillRect(X,Y,W,H);}
  else if(T.pat==="benja"){tile(["0.....................0.","...........0............","..........000...........",".........01110..........","........0111110.........",".....00.0112110.00......","....0110.01110.0110.....","....01110.000.01110.....",".....0111022201110......","......00.02320.00.......",".....0111022201110......","....01110.000.01110.....","....0110.01110.0110.....",".....00.0112110.00......","........0111110.........",".........01110..........","..........000...........","...........0............","0.....................0.","........................","........................",".3...................3..","333.................333.",".3...................3.."],P,.8);}
  else if(T.pat==="stars"){for(let q=0;q<230;q++){const i=r()*nx|0,j=r()*ny|0,k=r();A(.35+r()*.6);if(k<.12){B(i-2,j,P[0],5,1);B(i,j-2,P[0],1,5);B(i-1,j-1,P[0],3,3);}else if(k<.3){B(i-1,j,P[1],3,1);B(i,j-1,P[1],1,3);}else B(i,j,"#fff");}A(.13);for(let j=0;j<ny;j++)B(nx*.7-j*.45+Math.sin(j/9)*4,j,"#cbb8ff",26,1);}
  else if(T.pat==="grid"){A(.55);const hz=ny*.44;for(let q=0;q<16;q++){const j=hz+Math.pow(q/15,2.1)*(ny-hz);B(0,j,P[0],nx,1);}for(let q=-14;q<=14;q++)for(let j=hz|0;j<ny;j++){const d=(j-hz)/(ny-hz);B(nx/2+q*(2+d*16),j,P[0],1,1);}A(.5);for(let q=0;q<46;q++){const i=r()*nx,h=6+r()*28;B(i,hz-h,q%2?P[1]:P[0],2+r()*5,1);B(i,hz-h,"rgba(57,230,255,.16)",3+r()*6,h);}A(.8);for(let q=0;q<60;q++)B(r()*nx|0,r()*hz*.7|0,q%3?"#fff":P[1]);}
  else if(T.pat==="fire"){for(let i=0;i<nx;i++){const h=.34*ny+Math.sin(i/5)*8+Math.sin(i/2.3+1)*5+Math.sin(i/11+2)*12+r()*5;for(const [k,c] of [[1,P[0]],[.7,P[1]],[.4,P[2]]]){A(.92);B(i,ny-h*k,c,1,h*k);}}A(.9);for(let q=0;q<90;q++)B(r()*nx|0,r()*ny*.7|0,P[q%3],1,1);A(.14);for(let q=0;q<9;q++){const a=q/9*6.283;for(let d=0;d<ny*.7;d+=1)B(nx/2+Math.cos(a)*d,ny*.3+Math.sin(a)*d,P[1],1+d*.12,1);}}
  else if(T.pat==="petal"){for(let q=0;q<70;q++){const i=r()*nx|0,j=r()*ny|0;A(.55+r()*.4);if(q%3===0){for(const [a,b] of [[0,-2],[2,0],[1,2],[-1,2],[-2,0]])B(i+a-1,j+b-1,P[0],3,2);B(i,j,P[2],1,1);}else{B(i,j,q%2?P[0]:P[1],3,1);B(i+1,j+1,q%2?P[0]:P[1],3,1);}}}
  else if(T.pat==="bamboo"){for(let q=0;q<11;q++){const i=q*nx/10-4+r()*4,w=3+(r()*3|0);A(.5);B(i,0,P[1],w,ny);A(.6);B(i,0,P[0],1,ny);for(let j=r()*20|0;j<ny;j+=18+r()*8|0){A(.9);B(i-1,j,P[0],w+2,1);A(.5);B(i-1,j+1,"#0a3a22",w+2,1);if(r()<.6){A(.75);for(let k=0;k<7;k++)B(i+w+k*1.6,j-k*.7,k%2?P[0]:P[1],3,1);}}}}
  else if(T.pat==="leather"){A(.32);for(let q=0;q<2600;q++)B(r()*nx|0,r()*ny|0,q%2?P[0]:P[1]);A(.2);for(let j=0;j<ny;j++){const d=Math.abs(j-ny*.2)/ny;B(nx*.1,j,"#fff",nx*Math.max(0,.3-d),1);}A(.95);for(let j=8;j<ny-8;j+=5){B(7,j,P[2],1,3);B(nx-8,j,P[2],1,3);}for(let i=8;i<nx-8;i+=5){B(i,7,P[2],3,1);B(i,ny-8,P[2],3,1);}}
  else if(T.pat==="rays"){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=Math.atan2(j-ny*.36,i-nx/2),k=((a/6.283*28)%1+1)%1;if(k<.5){A(.92);B(i,j,P[0]);}}A(.28);for(let j=0;j<ny;j+=3)for(let i=j%2;i<nx;i+=3)B(i,j,"#7a3a1a");}
  else if(T.pat==="burst"){for(let q=0;q<13;q++){const cx=r()*nx,cy=r()*ny,R=8+r()*15,c=P[q%4];for(let k=0;k<20;k++){const a=k/20*6.283;for(let d=R*.25;d<R;d+=2){A(.25+.7*d/R);B(cx+Math.cos(a)*d,cy+Math.sin(a)*d+d*d*.01,d>R*.8?"#fff":c);}}}A(.7);for(let q=0;q<90;q++)B(r()*nx|0,r()*ny|0,P[q%4]);}
  else if(T.pat==="check"){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(((i/6|0)+(j/6|0))%2){A(.2+.5*(j/ny));B(i,j,P[0]);}}
  else if(T.pat==="flake"){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=(i+(Math.floor(j/16)%2)*8)%16-8,b=j%16-8,p=Math.abs(a),q=Math.abs(b);if((a===0&&q<=5)||(b===0&&p<=5)||(p===q&&p<=3)||(p===1&&q===4)||(q===1&&p===4)){A(.6);B(i,j,P[0]);}else if(p===8&&q===8){A(.7);B(i,j,P[1]);}}}
  else if(T.pat==="knit"){A(.9);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j%26,z=i%12;let c=null;if(k===2||k===22)c=i%4<2?P[0]:null;else if(k>=5&&k<=18){const a=Math.abs(z-6),b=k-5;if(b<3&&a<=b||b>=3&&b<6&&a<=b-1||b>=6&&b<10&&a<=b-3)c=P[1];else if(b>=10&&b<12&&a<=1)c=P[0];}else if(k===24)c=P[0];if(c)B(i,j,c);}A(.13);for(let j=0;j<ny;j++)for(let i=j%2;i<nx;i+=2)B(i,j,"#000");}
  x.restore();x.globalAlpha=1;}
const CC_TH={};function ccThumb(k){if(CC_TH[k])return CC_TH[k];try{const T=CC_THEMES[k],c=document.createElement("canvas");c.width=80;c.height=112;const x=c.getContext("2d");x.fillStyle=T.m[2];x.fillRect(0,0,80,112);x.fillStyle=T.m[1];x.fillRect(2,2,76,108);x.fillStyle=T.m[0];x.fillRect(2,2,76,2);x.save();x.beginPath();x.rect(6,6,68,100);x.clip();x.scale(.42,.42);ccPat(x,T,14,14,164,240,6);x.restore();x.fillStyle=T.pl;x.fillRect(11,12,58,12);x.fillStyle=T.m[1];x.fillRect(11,24,58,2);x.fillRect(11,30,58,34);x.fillStyle="#6fc0ff";x.fillRect(13,32,54,18);x.fillStyle="#5ea432";x.fillRect(13,50,54,12);x.fillStyle=T.pl;x.fillRect(11,84,58,14);return CC_TH[k]=c.toDataURL();}catch(e){return "";}}
const CC_ST=["....11....","....11....","...1111...","1111111111",".11111111.","..111111..","..111111..",".1111.111.",".11.....1.","1.........","1........."];
/* both faces of the card, each in two sheets: what lies flat and what stands off the paper; and where the foil goes */
async function campCardFaces(o){const T=CC_THEMES[o.theme]||CC_THEMES.dex;try{if(document.fonts&&document.fonts.ready)await document.fonts.ready;}catch(e){}
  const R=roster(G).slice().sort((a,b)=>(b.lvl||0)-(a.lvl||0)).slice(0,6),pets=(G.pets||[]).slice(0,6),two=ccBack(),s0=two&&o.side?1:0;await Promise.all(R.map(f=>ccWaitImg(sheetFor(f))));
  const [sc0,sc1,face]=await Promise.all([ccScene(o,960,540,s0),ccScene(o,960,540,two?1-s0:0,two?null:o.mood==="night"?"day":"night"),ccPortrait("smile")]);
  const petIm=pets.map(p=>{const i=new Image();try{i.src=petIcon(p.k);}catch(e){}return i;});await Promise.all(petIm.map(ccWaitImg));
  const LVR={national:0,region:1,province:2,district:3,local:4,gen:5},HG=[];try{for(const t of trophyItems()){if(t.kind==="cert")continue;const k=t.kind+"|"+t.title+"|"+(t.pal&&t.pal.b)+"|"+(t.pal&&t.pal.c);let g=HG.find(z=>z.k===k);if(!g)HG.push(g={k,t,n:0});g.n++;}}catch(e){}HG.sort((a,b)=>(LVR[a.t.lv]??9)-(LVR[b.t.lv]??9)||b.n-a.n);
  const X0=CC_X,Y0=CC_Y,M=T.m,name=(G.player&&G.player.name)||"ผู้จัดการ",yr=Math.max(1,G.season||1),lv=campLevel(G);
  const sheet=()=>{const c=document.createElement("canvas");c.width=CC_W;c.height=CC_H;const x=c.getContext("2d");const B=(X,Y,w,h,col)=>{x.fillStyle=col;x.fillRect(Math.round(X),Math.round(Y),Math.round(w),Math.round(h));};
    const box=(X,Y,w,h,fill,u)=>{u=u||6;x.fillStyle=fill;x.fillRect(X+u,Y,w-2*u,h);x.fillRect(X,Y+u,w,h-2*u);};
    /* a plate: dark, held by a metal edge that catches light on top */
    const plate=(X,Y,w,h,al,u)=>{u=u||8;box(X-6,Y-6,w+12,h+12,"rgba(0,0,0,.35)",u);box(X-4,Y-4,w+8,h+8,M[2],u);box(X-2,Y-2,w+4,h+4,M[1],u);B(X+u,Y-4,w-2*u,3,M[0]);x.globalAlpha=al||1;box(X+2,Y+2,w-4,h-4,T.pl,u);x.globalAlpha=1;};
    const FONT=(px,w)=>`${w||700} ${px}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;
    const txt=(s,X,Y,px,col,al,w,mw,ol)=>{x.font=FONT(px,w);if(mw){const m=x.measureText(s).width;if(m>mw){px=Math.floor(px*mw/m);x.font=FONT(px,w);}}x.textAlign=al||"left";x.textBaseline="alphabetic";if(ol){x.lineJoin="round";x.strokeStyle=ol;x.lineWidth=px*.2;x.strokeText(s,X,Y);}x.fillStyle=col;x.fillText(s,X,Y);};
    const disc=(cx,cy,r,col)=>{for(let dy=-r;dy<=r;dy+=4){const hw=Math.round(Math.sqrt(Math.max(0,r*r-dy*dy))/4)*4;B(cx-hw,cy+dy,hw*2,4,col);}};return {c,x,B,box,plate,FONT,txt,disc};};
  const mask=document.createElement("canvas");mask.width=CC_W/4;mask.height=CC_H/4;const mk=mask.getContext("2d");mk.fillStyle="#fff";
  /* the paper: metal frame, cloth, ornaments in the corners */
  const paper=q=>{const {x,B,box}=q;box(X0,Y0,CC_BW,CC_BH,"#120c22",28);box(X0+5,Y0+5,CC_BW-10,CC_BH-10,M[2],26);box(X0+10,Y0+10,CC_BW-20,CC_BH-20,M[1],24);B(X0+36,Y0+10,CC_BW-72,5,M[0]);B(X0+10,Y0+36,5,CC_BH-72,M[0]);B(X0+36,Y0+CC_BH-16,CC_BW-72,6,M[2]);B(X0+CC_BW-16,Y0+36,6,CC_BH-72,M[2]);
    x.save();x.beginPath();x.rect(X0+26,Y0+26,CC_BW-52,CC_BH-52);x.clip();ccPat(x,T,X0+26,Y0+26,CC_BW-52,CC_BH-52,8);x.restore();x.strokeStyle="#120c22";x.lineWidth=4;x.strokeRect(X0+26,Y0+26,CC_BW-52,CC_BH-52);
    for(let i=0;i<14;i++){const a=X0+70+i*(CC_BW-140)/13;B(a-3,Y0+16,6,5,M[2]);B(a-3,Y0+CC_BH-22,6,5,M[0]);}
    for(const [sx,sy] of [[0,0],[1,0],[0,1],[1,1]]){const P=(a,b,w,h,col)=>B(sx?X0+CC_BW-a-w:X0+a,sy?Y0+CC_BH-b-h:Y0+b,w,h,col);for(const [d,col] of [[0,"#120c22"],[4,M[2]],[8,M[1]]]){P(18+d,18+d,86-d*2,30-d*2,col);P(18+d,18+d,30-d*2,86-d*2,col);P(44,44,22-d,22-d,col);}P(26,26,66,4,M[0]);P(26,26,4,66,M[0]);P(50,50,8,8,"#fff");}};
  const pic=(q,sc,Y)=>{const {x,B,box}=q;box(X0+30,Y-10,CC_BW-60,560,"#120c22",8);box(X0+33,Y-7,CC_BW-66,554,M[1],8);B(X0+42,Y-7,CC_BW-84,3,M[0]);x.imageSmoothingEnabled=false;x.drawImage(sc,X0+40,Y,960,540);x.strokeStyle="rgba(18,12,34,.9)";x.lineWidth=4;x.strokeRect(X0+40,Y,960,540);};
  const cx0=X0+CC_BW/2;
  /* ---- the face ---- */
  const F=sheet(),P=sheet(),HY=Y0+52,SY=HY+150;paper(F);
  F.plate(X0+150,HY,CC_BW-196,116,.94);F.txt(`ค่ายมวยของ ${name}`,X0+230,HY+64,54,"#ffffff","left",700,540);F.txt("SIRICHAI MUAY THAI",X0+232,HY+98,25,M[0],"left",700,350);
  {const s=lv>5?lv:5,k=lv>5?3:4;for(let i=0;i<Math.min(s,10);i++){const X=X0+CC_BW-72-(Math.min(s,10)-i)*(k*11),Y=HY+72;CC_ST.slice(0,9).forEach((r,j)=>[...r].forEach((b,a)=>{if(b==="1")F.B(X+a*k,Y+j*k,k,k,i<lv?j<3?"#fffbe0":M[1]:"rgba(255,255,255,.16)");}));}F.txt((window.LANG==="en"?"YEAR ":"ปีที่ ")+yr,X0+CC_BW-72,HY+48,34,M[0],"right",700);}
  pic(F,sc0,SY);
  /* the crest with the camp's level, standing off the card */
  {const cx=X0+108,cy=HY+56,k=16;P.disc(cx,cy,96,"#120c22");P.disc(cx,cy,88,M[2]);P.disc(cx,cy,82,M[1]);P.disc(cx-6,cy-8,72,M[0]);P.disc(cx,cy,72,T.pl);for(let i=0;i<16;i++){const a=i/16*6.283;P.B(cx+Math.cos(a)*77-4,cy+Math.sin(a)*77-4,8,8,i%2?"#fff":M[2]);}const s=String(lv),w=csTW(s,k);P.x.save();csText(P.x,s,cx-w/2,cy-18,k,M[2]);csText(P.x,s,cx-w/2,cy-24,k,M[1]);P.x.beginPath();P.x.rect(cx-80,cy-24,160,k*2);P.x.clip();csText(P.x,s,cx-w/2,cy-24,k,M[0]);P.x.restore();csText(P.x,"LV",cx-csTW("LV",6)/2,cy-58,6,"#fff");}
  /* the fighters: a line across the front, taller than the picture's edge */
  const FY=SY+540+276,n=R.length;if(n){
    const x=F.x;for(let j=0;j<5;j++){x.fillStyle=`rgba(0,0,0,${.12})`;x.beginPath();x.ellipse(cx0,FY-4,CC_BW*.45-j*24,34-j*5,0,0,7);x.fill();}
    const ord=R.map((f,i)=>({f,i,s:(i%2?-1:1)*Math.ceil(i/2)})),gap=Math.min(180,(CC_BW-370)/Math.max(1,n-1)),off=n%2?0:-gap/2;ord.sort((a,b)=>Math.abs(b.s)-Math.abs(a.s));
    for(const {f,s} of ord){const X=cx0+s*gap+(n%2?0:-off),y=FY-Math.abs(s)*12,sh=sheetFor(f),kk=(sh.naturalWidth||sh.width||512)/512,hh=kk>=2?384:384,t=document.createElement("canvas");t.width=460;t.height=430;const z=t.getContext("2d");z.imageSmoothingEnabled=kk>=2;z.imageSmoothingQuality="high";try{drawFrame(z,sh,ROW.win,Math.abs(s)%2?1:2,230,400,hh,s>0);}catch(e){}
      const o2=document.createElement("canvas");o2.width=460;o2.height=430;const w=o2.getContext("2d");w.drawImage(t,0,0);w.globalCompositeOperation="source-in";w.fillStyle="#fff";w.fillRect(0,0,460,430);for(let a=0;a<16;a++)P.x.drawImage(o2,X-230+Math.cos(a/16*6.283)*6,y-400+Math.sin(a/16*6.283)*6);P.x.drawImage(t,X-230,y-400);}
    /* names on a ribbon */
    const RW=Math.min(CC_BW-84,n*170+30),ry=FY+6;P.plate(cx0-RW/2,ry,RW,62,1,8);R.map((f,i)=>({f,s:(i%2?-1:1)*Math.ceil(i/2)})).sort((a,b)=>a.s-b.s).forEach(({f},i)=>{const X=cx0-RW/2+15+(RW-30)*(i+.5)/n,w=(RW-30)/n-10;P.txt(f.name,X,ry+30,27,"#fff","center",700,w);P.txt("Lv."+(f.lvl||1),X,ry+53,20,M[0],"center",700,w);});}
  /* trophies in a lit case, numbers, and the way to the game */
  const TY=FY+104,QW=176,LW=CC_BW-84-QW-22,LX=X0+42;F.plate(LX,TY,LW,142,.95);{const g=F.x.createLinearGradient(0,TY,0,TY+142);g.addColorStop(0,"rgba(255,230,160,.30)");g.addColorStop(1,"rgba(255,230,160,0)");F.x.fillStyle=g;F.x.fillRect(LX+8,TY+4,LW-16,120);const sh=TY+112;F.B(LX+10,sh,LW-20,10,M[1]);F.B(LX+10,sh,LW-20,3,M[0]);F.B(LX+10,sh+10,LW-20,5,M[2]);
    const wd=g=>Math.max(...(TROPHY_PX[g.t.kind]||[""]).map(r=>r.length));let ps=6,tot=()=>HG.reduce((a,g)=>a+wd(g)*ps+26,0);if(tot()>LW-60)ps=5;if(tot()>LW-60)ps=4;let list=HG.slice(),more=0;while(list.length&&list.reduce((a,g)=>a+wd(g)*ps+26,0)>LW-110)more+=list.pop().n;let xx=LX+LW/2-list.reduce((a,g)=>a+wd(g)*ps+26,-26)/2-(more?30:0);
    if(!list.length)F.txt("รอถ้วยใบแรก",LX+LW/2,TY+74,28,"rgba(255,255,255,.6)","center",700);
    for(const g of list){const rows=TROPHY_PX[g.t.kind];if(!rows)continue;const w=wd(g)*ps,h=rows.length*ps;rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!==".")F.B(xx+i*ps,sh-h+j*ps,ps,ps,g.t.pal[ch]||"#fff");}));if(g.n>1){F.txt("×"+g.n,xx+w+4,sh-h+16,24,"#fff","center",700,60,"#120c22");}xx+=w+26;}if(more)F.txt("+"+more,xx+8,sh-16,32,M[0],"left",700);}
  {const y=TY+162,st=[["ชื่อเสียง",(G.rep||0).toFixed(0)],["นักเรียน",students(G)],["เกียรติยศ",(G.honors||[]).length]],w=(LW-2*16)/3;st.forEach(([l,v],i)=>{const X=LX+i*(w+16);F.plate(X,y,w,84,.95);F.txt(String(v),X+w-18,y+58,46,"#fff","right",700,w*.45);F.txt(l,X+18,y+54,26,M[0],"left",700,w*.5);});}
  {const X=X0+CC_BW-42-QW;F.plate(X,TY,QW,246,.95);const Q=CC_QR.split("|"),qs=4,qw=33*4,qx=X+(QW-qw)/2,qy=TY+22;F.B(qx-12,qy-12,qw+24,qw+24,"#fff");Q.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==="1")F.B(qx+i*qs,qy+j*qs,qs,qs,"#141020");}));F.txt("สแกนเล่นฟรี",X+QW/2,TY+196,25,"#fff","center",700,QW-16);F.txt("Muay Thai Moe",X+QW/2,TY+224,18,M[0],"center",700,QW-16);}
  if(typeof xmasOn==="function"&&xmasOn())F.txt("#MuayThaiMoeXmas",cx0,Y0+CC_BH-34,20,"#fff","center",700,500,"#120c22"); /* Man (3 Dec 2026): the event hashtag rides on shared cards */
  /* ---- the back ---- */
  const K=sheet(),L=sheet();paper(K);const BY=Y0+66;K.plate(X0+42,BY,CC_BW-84,150,.94);K.txt(name,X0+330,BY+66,56,"#fff","left",700,390);K.txt(window.LANG==="en"?"CAMP MANAGER":"ผู้จัดการค่าย",X0+332,BY+100,26,M[0],"left",700,380);K.txt("manmercy.github.io/muay-thai-moe",X0+332,BY+130,20,"rgba(255,255,255,.75)","left",600,400);
  if(face){const fw=290,fh=fw*face.naturalHeight/face.naturalWidth,sh=face.naturalHeight*.52;L.x.save();L.x.beginPath();L.x.rect(0,0,CC_W,BY+148);L.x.clip();L.x.imageSmoothingEnabled=true;L.x.imageSmoothingQuality="high";L.x.drawImage(face,0,0,face.naturalWidth,sh,X0+44,BY+150-fh*.52,fw,fh*.52);L.x.restore();}
  else if(G.avatar&&typeof CHIBI!=="undefined"){try{const ch=CHIBI.canvasFor(G.avatar,{dy:0}),sc=6;L.x.imageSmoothingEnabled=false;L.x.drawImage(ch,X0+190-ch.width*sc/2,BY+146-ch.height*sc,ch.width*sc,ch.height*sc);}catch(e){}}
  ccGlove(L,T,X0+CC_BW-140,BY+62,yr);
  const BS=BY+178;pic(K,sc1,BS);
  {const y0=BS+566,nr=Math.max(1,Math.ceil(n/2)),rh=Math.min(134,Math.floor((Y0+CC_BH-74-y0-12-(pets.length?176:0))/nr)),cw=(CC_BW-84-20)/2;K.plate(X0+42,y0,CC_BW-84,nr*rh+12,.95);R.forEach((f,i)=>{const X=X0+52+(i%2)*(cw+4),y=y0+6+Math.floor(i/2)*rh;K.x.save();K.x.beginPath();K.x.rect(X,y+2,118,rh-4);K.x.clip();K.x.imageSmoothingEnabled=true;K.x.imageSmoothingQuality="high";try{drawFrame(K.x,sheetFor(f),ROW.idle,1,X+60,y+rh+34,168,false);}catch(e){}K.x.restore();
      const r=f.rec||{w:0,l:0,d:0};const my=(rh-104)/2;K.txt(f.name,X+126,y+38+my,32,"#fff","left",700,cw-260);K.txt(`${r.w}-${r.l}`,X+cw-24,y+38+my,28,M[0],"right",700,110);K.txt("Lv."+(f.lvl||1),X+126,y+70+my,24,M[0],"left",700,90);const [st,sc]=ccStatus(f);K.x.font=K.FONT(19);const tw=Math.min(cw-240,K.x.measureText(st).width+22);K.box(X+196,y+48+my,tw,30,sc,4);K.txt(st,X+196+tw/2,y+70+my,19,"#fff","center",700,tw-12);});
    const py=y0+nr*rh+40,ph=Y0+CC_BH-52-py;if(pets.length&&ph>96){const h=Math.min(140,ph);K.plate(X0+42,py,CC_BW-84,h,.95);const slot=(CC_BW-104)/pets.length;pets.forEach((p,i)=>{const X=X0+52+slot*(i+.5),fy=py+h-46;let d=false;try{K.x.imageSmoothingEnabled=true;d=typeof petHub==="function"&&petHub(K.x,p.k,X,fy,1,0,false,p.k==="otter"?3.6:2.4);}catch(e){}if(!d){try{K.x.imageSmoothingEnabled=false;K.x.drawImage(petIm[i],X-34,fy-52,68,52);}catch(e){}}K.txt(p.name||"",X,py+h-14,24,"#fff","center",700,slot-20);});}}
  /* Man (3 Dec 2026): the 3 winners of the Discord camp-decorating contest get a title ribbon */
  if(G.flags&&G.flags.xbest){const rt="🏆 ค่ายสวยประจำคริสต์มาส 2026";P.x.font=P.FONT(30,700);const rw=Math.min(CC_BW-60,P.x.measureText(rt).width+80);P.plate(cx0-rw/2,Y0-34,rw,56,1);P.txt(rt,cx0,Y0+5,30,CC_GOLD[0],"center",700,rw-40);}
  /* the foil: frame and cloth in full, plates and picture only a breath */
  mk.fillRect((X0+6)/4,(Y0+6)/4,(CC_BW-12)/4,(CC_BH-12)/4);const cut=(X,Y,w,h,a)=>{mk.clearRect(X/4,Y/4,w/4,h/4);mk.globalAlpha=a;mk.fillRect(X/4,Y/4,w/4,h/4);mk.globalAlpha=1;};const mB=document.createElement("canvas");mB.width=mask.width;mB.height=mask.height;const m2=mB.getContext("2d");m2.drawImage(mask,0,0);
  cut(X0+40,SY,960,540,.16);cut(X0+150,HY,CC_BW-196,116,.12);cut(LX,TY,LW,142,.16);cut(LX,TY+162,LW,84,.16);cut(X0+CC_BW-42-QW,TY,QW,244,0);
  {const c2=(X,Y,w,h,a)=>{m2.clearRect(X/4,Y/4,w/4,h/4);m2.globalAlpha=a;m2.fillStyle="#fff";m2.fillRect(X/4,Y/4,w/4,h/4);m2.globalAlpha=1;};c2(X0+40,BS,960,540,.16);c2(X0+42,BY,CC_BW-84,150,.12);c2(X0+42,BS+566,CC_BW-84,Y0+CC_BH-60-BS-566,.1);}
  return {T,f:[F.c,P.c],b:[K.c,L.c],mf:mask,mb:mB};}
/* the year badge: an upright pixel glove that gets grander every year played (1..10) */
function ccGlove(q,TT,bx,by,yr){const {x,B,box,txt,disc}=q,T={acc:TT.m[1],line:"#120c22"},tier=Math.min(10,yr);
  const GT=[null,
    {b:"#f4f4f4",h:"#ffffff",s:"#b8b8c4",c:"#c8283c",l:"#ffffff",ring:T.acc,in:"#8a6a9a"},
    {b:"#2c5fb3",h:"#6a9ae0",s:"#1d3f80",c:"#f4f4f4",l:"#2c5fb3",ring:T.acc,in:"#f4ead8"},
    {b:"#c8283c",h:"#f06a78",s:"#8a1426",c:"#f4f4f4",l:"#c8283c",ring:T.acc,in:"#f4ead8"},
    {b:"#2a2a30",h:"#5a5a66",s:"#121216",c:"#c8283c",l:"#f4f4f4",ring:"#c8ccd8",in:"#e8e0d0"},
    {b:"#e2b02a",h:"#fff0a0",s:"#a87a10",c:"#f4f4f4",l:"#c8283c",ring:"#c8ccd8",in:"#3a2a6a"},
    {b:"#e2b02a",h:"#fff0a0",s:"#a87a10",c:"#2c5fb3",l:"#c8283c",ring:"#c8ccd8",in:"#3a2a6a",flag:1},
    {b:"#c8283c",h:"#ff8a96",s:"#8a1426",c:"#e2b02a",l:"#fff0a0",ring:"#f2c14e",in:"#2a1440",rays:1},
    {b:"#7a3fc0",h:"#c89af0",s:"#3e1a70",c:"#e2b02a",l:"#fff0a0",ring:"#f2c14e",in:"#120a2a",rays:1,stars:1},
    {b:"#e2b02a",h:"#fffad0",s:"#b8801a",c:"#c8283c",l:"#fff0a0",ring:"#f2c14e",in:"#2a0a10",rays:1,stars:1,fire:1},
    {b:"#bfefff",h:"#ffffff",s:"#5ab0f0",c:"#e2b02a",l:"#c8283c",ring:"rainbow",in:"#140a30",rays:1,stars:1,fire:1,crown:1}][tier];
  if(GT.ring==="rainbow"){["#e8434f","#f0a04b","#f2c14e","#4fb06a","#5ab0f0","#7a3fc0"].forEach((col,i)=>disc(bx,by,104-i*2,col));}else{disc(bx,by,104,T.line);disc(bx,by,96,TT.m[2]);disc(bx,by,92,GT.ring);}
  disc(bx,by,80,T.line);disc(bx,by,74,GT.in);
  if(GT.rays)for(let k=0;k<12;k++){const a=k/12*Math.PI*2;for(let r=18;r<70;r+=6){if((r/6+k)%2)continue;B(Math.round((bx+Math.cos(a)*r)/4)*4-2,Math.round((by+Math.sin(a)*r)/4)*4-2,6,6,k%2?"rgba(255,240,160,.55)":"rgba(255,255,255,.4)");}}
  if(GT.fire){const fl=[[-40,40,26],[-24,46,40],[-8,50,48],[8,50,44],[24,46,38],[40,40,24]];fl.forEach(([dx,dy,h])=>{B(bx+dx-8,by+dy-h,16,h,"#ff7b2a");B(bx+dx-5,by+dy-h+10,10,h-10,"#ffd34a");B(bx+dx-2,by+dy-h+20,4,Math.max(4,h-22),"#fff0a0");});}
  if(GT.stars)for(let k=0;k<10;k++){const sx=bx-60+((k*37)%120),sy=by-60+((k*53)%120);if(Math.hypot(sx-bx,sy-by)<66)B(sx,sy,4,4,"#ffffff");}
  const GLOVE=["....oooooo....","..oohhbbbboo..",".ohhbbbbbbbbo.",".ohbbbbbbbbbso","ohbbbbbbbbbbso","ohbbbbbbbbbbso","obbbbbbbbbbbso","obbbbbbbbbbsso","oooobbbbbbbsso","ohhhobbbbbbsso","ohbbbobbbbbsso","obbbbobbbbsso.",".obbbbbbbbsso.","..ossbbbbsso..","..occcccccco..","..oclcclcclo..","..occcccccco..","..oooooooooo.."];
  {const ps=7,gx=bx-49,gy=by-66;GLOVE.forEach((row,j)=>[...row].forEach((ch,i)=>{let col={o:"#1b1230",b:GT.b,h:GT.h,s:GT.s,c:GT.c,l:GT.l}[ch];if(GT.flag&&ch==="c")col=["#c8283c","#f4f4f4","#2c5fb3"][(j-14)%3]||col;if(col)B(gx+i*ps,gy+j*ps,ps,ps,col);}));}
  if(GT.crown){const cx0=bx-24,cy0=by-72;[[0,12,8,16],[10,0,8,28],[20,8,8,20],[30,0,8,28],[40,12,8,16]].forEach(([dx,dy,w,h])=>B(cx0+dx,cy0+dy,w,h,"#1b1230"));[[2,14,4,14],[12,2,4,26],[22,10,4,18],[32,2,4,26],[42,14,4,14]].forEach(([dx,dy,w,h])=>B(cx0+dx,cy0+dy,w,h,"#f2c14e"));B(cx0,cy0+26,48,8,"#1b1230");B(cx0+2,cy0+28,44,4,"#ffd34a");}
  box(bx-62,by+80,124,40,T.line,4);txt((window.LANG==="en"?"YEAR ":"ปีที่ ")+yr,bx,by+109,24,"#ffffff","center",700);}
/* one face as a picture to keep: foil frozen at a pretty angle, cut out like a sticker with a white rim and a soft shadow */
function ccFlat(D,back){const [a,b]=back?D.b:D.f,m=back?D.mb:D.mf,W=CC_W,H=CC_H,mk=()=>{const c=document.createElement("canvas");c.width=W;c.height=H;return c;},cv=mk(),x=cv.getContext("2d");x.drawImage(a,0,0);
  if(D.T.foil!=="none"){const f=mk(),z=f.getContext("2d");z.imageSmoothingEnabled=false;z.drawImage(m,0,0,W,H);z.globalCompositeOperation="source-in";const g=z.createLinearGradient(0,0,W,H*.8),C=D.T.foil==="gold"?["rgba(255,250,210,0)","rgba(255,240,170,.75)","rgba(255,250,210,0)","rgba(255,226,130,.6)","rgba(255,250,210,0)"]:["rgba(255,90,120,.4)","rgba(255,226,90,.55)","rgba(110,240,150,.4)","rgba(90,200,255,.55)","rgba(200,130,255,.45)"];C.forEach((c,i)=>g.addColorStop(i/4,c));z.fillStyle=g;z.fillRect(0,0,W,H);x.globalCompositeOperation="overlay";x.drawImage(f,0,0);x.globalCompositeOperation="source-over";}
  x.drawImage(b,0,0);const out=mk(),y=out.getContext("2d"),tint=col=>{const t=mk(),z=t.getContext("2d");z.drawImage(cv,0,0);z.globalCompositeOperation="source-in";z.fillStyle=col;z.fillRect(0,0,W,H);return t;},sh=tint("rgba(20,10,30,.35)"),wh=tint("#ffffff");
  for(let k=0;k<16;k++)y.drawImage(sh,Math.cos(k/16*6.283)*14+6,Math.sin(k/16*6.283)*14+12);for(let k=0;k<24;k++)y.drawImage(wh,Math.cos(k/24*6.283)*12,Math.sin(k/24*6.283)*12);y.drawImage(cv,0,0);return out;}

/* ---------- the card in the hand: drag to turn, tap to flip ---------- */
const CC3={key:"",D:null,busy:0,ry:-200,rx:0,vy:0,to:0,drag:null,on:0,el:null,t0:0};
const ccSide=()=>Math.abs(Math.round(CC3.to/180))%2;
function campCardMount(){const el=document.getElementById("cc3");if(!el){CC3.el=null;return;}if(typeof G==="undefined"||!G)return;const key=ccKey();
  {const s=document.getElementById("ccthemes"),o=s&&s.querySelector(".on");if(s&&o){if(CC3.sx!=null)s.scrollLeft=CC3.sx;s.onscroll=()=>{CC3.sx=s.scrollLeft;};if(CC3.th!==key.split("|")[1]){CC3.th=key.split("|")[1];s.scrollLeft=CC3.sx=Math.max(0,o.offsetLeft-s.clientWidth/2+o.offsetWidth/2);}}}
  if(CC3.D&&!el.querySelector(".cc3-card"))ccBuild(el);
  if(key===CC3.key||CC3.busy)return;CC3.busy=1;campCardFaces(ccOpt()).then(D=>{CC3.busy=0;CC3.D=D;CC3.key=key;const e=document.getElementById("cc3");if(e)ccBuild(e);if(ccKey()!==key)campCardMount();}).catch(e=>{CC3.busy=0;console.error(e);});}
function ccBuild(el){const D=CC3.D,first=!CC3.el;el.innerHTML='<div class="cc3-card"></div>';const card=el.firstChild,div=(c,p)=>{const e=document.createElement("div");e.className=c;(p||card).appendChild(e);return e;};card.style.setProperty("--m1",D.T.m[1]);card.style.setProperty("--m2",D.T.m[2]);
  for(let i=0;i<4;i++){const e=div("cc3-edge");e.style.transform=`translateZ(${(i-1.5)*2.2}px)`;}
  for(const [s,k] of [["f",D.f],["b",D.b]]){const g=div("cc3-"+s),base=div("cc3-base",g);base.appendChild(k[0]);if(D.T.foil!=="none"){const f=div("cc3-foil "+D.T.foil,base),u=`url(${(s==="f"?D.mf:D.mb).toDataURL()})`;f.style.webkitMaskImage=u;f.style.maskImage=u;}div("cc3-glare",base);const p=div("cc3-pop",g);p.appendChild(k[1]);}
  if(D.T.foil!=="none")for(let i=0;i<7;i++){const s=div("cc3-tw");s.style.cssText=`left:${[8,90,16,84,50,6,93][i]}%;top:${[14,24,62,70,8,88,48][i]}%;animation-delay:${i*.47}s`;}
  el.classList.add("ok");CC3.el=el;if(first){const RM=typeof JUICE_RM==="function"&&JUICE_RM();CC3.to=0;CC3.ry=RM?0:-250;CC3.rx=RM?0:14;CC3.vy=0;CC3.drag=null;CC3.t0=performance.now();if(!RM)AU.sfx("whup");}
  el.onpointerdown=e=>{CC3.drag={x:e.clientX,y:e.clientY,ry:CC3.ry,rx:CC3.rx,t:performance.now(),lx:e.clientX,m:0};CC3.vy=0;try{el.setPointerCapture(e.pointerId);}catch(_){}};
  el.onpointermove=e=>{const q=CC3.drag;if(!q)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;q.m=Math.max(q.m,Math.hypot(dx,dy));CC3.ry=q.ry+dx*.75;CC3.rx=Math.max(-28,Math.min(28,q.rx-dy*.22));CC3.vy=(e.clientX-q.lx)*.75;q.lx=e.clientX;};
  el.onpointerup=el.onpointercancel=()=>{const q=CC3.drag;if(!q)return;CC3.drag=null;if(q.m<7){ccFlip();return;}CC3.to=Math.round((CC3.ry+CC3.vy*9)/180)*180;};
  if(!CC3.on){CC3.on=1;requestAnimationFrame(ccTick);}}
function ccFlip(){CC3.to=Math.round(CC3.to/180)*180+180;AU.sfx("whup");buzz(8);}
function ccTick(t){const el=CC3.el;if(!el||!el.isConnected){CC3.on=0;if(!document.getElementById("cc3"))CC3.el=null;return;}const card=el.firstChild,RM=typeof JUICE_RM==="function"&&JUICE_RM();
  if(!CC3.drag){if(RM){CC3.ry=CC3.to;CC3.rx=0;}else{const sw=Math.sin(t/1500)*9,sx=Math.cos(t/1900)*5;CC3.vy=(CC3.vy+(CC3.to+sw-CC3.ry)*.018)*.86;CC3.ry+=CC3.vy;CC3.rx+=(sx-CC3.rx)*.06;}}
  if(card&&card.className==="cc3-card"){const s=Math.sin(CC3.ry*Math.PI/180),c=Math.cos(CC3.ry*Math.PI/180),lift=Math.abs(s)*26;card.style.transform=`translateZ(${-lift}px) rotateX(${CC3.rx.toFixed(2)}deg) rotateY(${CC3.ry.toFixed(2)}deg)`;const st=card.style;st.setProperty("--fx",(50+s*90+CC3.rx*2).toFixed(1)+"%");st.setProperty("--fy",(50-CC3.rx*4).toFixed(1)+"%");st.setProperty("--gx",(50-s*70*(c<0?-1:1)).toFixed(1)+"%");st.setProperty("--gy",(34+CC3.rx*2.2).toFixed(1)+"%");st.setProperty("--fa",(.3+Math.min(.34,Math.abs(s)*.6)).toFixed(2));}
  requestAnimationFrame(ccTick);}
async function ccPNG(back){let D=CC3.D;if(!D||CC3.key!==ccKey())D=await campCardFaces(ccOpt());return ccFlat(D,back);}
async function campCardSave(){const back=ccSide(),url=(await ccPNG(back)).toDataURL("image/png");
  const fn=`muay-thai-moe-camp-y${G.season||1}${back?"-back":""}.png`;
  try{const blob=await (await fetch(url)).blob(),file=new File([blob],fn,{type:"image/png"});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"ค่ายมวยศิริชัย",text:"มาดูค่ายมวยของฉัน เล่นฟรีบนเว็บ https://manmercy.github.io/muay-thai-moe/?ref=share"});return;}
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);toast("บันทึกการ์ดค่ายแล้ว");}
  catch(e){if(e&&e.name==="AbortError")return;const el=document.getElementById("cc3");if(el){CC3.el=null;el.innerHTML=`<img class="cc3-flat" alt="" src="${url}">`;}toast("เครื่องนี้บันทึกตรง ๆ ไม่ได้ กดค้างที่รูปการ์ดแล้วเลือกบันทึกรูปได้เลย");}}
