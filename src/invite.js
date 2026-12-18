/* v1.91.468 (Man, 15 Dec: "invite codes are interesting" → outfits with an effect, no new art):
   every save has a 6-letter invite code and a link. A friend who opens the link and starts a new story camp gets the lavender
   "best friends" outfit at once, and so does the inviter. The server counts a friend only after 4 weeks of play:
   1 friend = 90 star shards (3 pulls), 3 = the sky-blue dotted "our gang" outfit, 5 = the silver "starlight" outfit and a title.
   The outfits are re-dyes of each girl's own kit (pixel sprites only, like the Songkran outfit) with a small pixel effect.
   Only the code and the new camp's random id go to the server. The game runs the same when the server is down. */
const INV_AB="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",INV_RE=/^[A-HJ-NP-Z2-9]{6}$/,INV_WK=4,INV_SHARDS=90;
const INV_URL=()=>typeof LB_URL!=="undefined"?LB_URL:"https://mtm-online.muaythaimoe.workers.dev";
const INV_GAME="https://manmercy.github.io/muay-thai-moe/";
const INV_TITLE="เจ้าของค่ายมือทอง";
const invP=G=>(G&&G.inv&&G.inv.p)||0,invN=G=>(G&&G.inv&&G.inv.n)||0;
/* the three outfits: re-dyes like the Songkran one, each with its own pixel effect */
if(typeof OUTFITS!=="undefined")Object.assign(OUTFITS,{
  pal:{name:"ชุดเพื่อนซี้สีม่วงลาเวนเดอร์",h:.76,s:.55,lm:1.25,sw:"#b79cf0",fx:"heart",hint:"ชวนเพื่อนมาเล่น หรือเข้าเกมผ่านลิงก์ของเพื่อน",need:G=>!!G.invBy||invP(G)>=1},
  gang:{name:"ชุดแก๊งค่ายเราสีฟ้าคราม",h:.55,s:.75,lm:1.1,sw:"#3fb4e8",fx:"spark",hint:"ชวนเพื่อนที่เล่นถึงสัปดาห์ที่ 4 ได้ 3 คน",need:G=>invN(G)>=3},
  star:{name:"ชุดสายรุ้งประกายดาว",h:.62,s:.62,lm:1.32,rb:1,sw:"linear-gradient(90deg,#ff9ccf,#ffd27a,#9be89b,#7fd0ff,#b99cff)",fx:"star",hint:"ชวนเพื่อนที่เล่นถึงสัปดาห์ที่ 4 ได้ 5 คน",need:G=>invN(G)>=5}});
/* pixel effects, drawn inside drawFrame's transform (origin = the feet, up is negative y, h = sprite height) */
const INV_HEART=[".X.X.","XXXXX","XXXXX",".XXX.","..X.."];
function invPix(ctx,rows,x,y,p,col){ctx.fillStyle=col;for(let r=0;r<rows.length;r++)for(let c=0;c<rows[r].length;c++)if(rows[r][c]==="X")ctx.fillRect(Math.round(x+(c-rows[r].length/2)*p),Math.round(y+(r-rows.length/2)*p),p,p);}
function outfitFx(ctx,kind,h,cx,front){if(front===undefined)front=1; /* front=0: drawn behind the sprite, 1: in front */
  if(!front&&kind!=="spark"&&kind!=="ember")return;const rm=typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t=rm?600:(typeof performance!=="undefined"?performance.now():Date.now()),p=Math.max(1,Math.round(h/46)),seed=Math.abs(Math.round(cx||0))%97;
  ctx.save();ctx.globalAlpha*=1;
  if(kind==="heart"){ /* small lavender and pink hearts float up from the shoulders */
    for(let i=0;i<3;i++){const per=2100,ph=((t+i*per/3+seed*37)%per)/per,x=(i-1)*h*.2+Math.sin(ph*6.3+i)*h*.04,y=-h*(.55+ph*.45);
      ctx.globalAlpha=Math.sin(ph*Math.PI)*.9;invPix(ctx,INV_HEART,x,y,p,i===1?"#ff9ccf":"#c9a3ff");}}
  else if(kind==="spark"){ /* our gang: thin sky-blue aura rings rise around her legs — the far half behind her, the near half faint in front */
    if(!front){ctx.globalAlpha=.28+.08*Math.sin(t/300);ctx.fillStyle="#5fd3ff";ctx.beginPath();ctx.ellipse(0,0,h*.26,h*.05,0,0,Math.PI*2);ctx.fill();}
    ctx.globalCompositeOperation="lighter";
    for(let i=0;i<2;i++){const per=1700,ph=((t+i*per/2+seed*53)%per)/per,y=-ph*h*.38,rx=h*(.26-ph*.05),ry=h*.045*(1-ph*.3);
      ctx.globalAlpha=(1-ph)*(front?.35:.85);ctx.strokeStyle="#6fdcff";ctx.lineWidth=p;ctx.beginPath();ctx.ellipse(0,y,rx,ry,0,front?0:Math.PI,front?Math.PI:Math.PI*2);ctx.stroke();}
    if(front)for(let i=0;i<5;i++){ /* soap-bubble pixels drift up and wobble */
      const per=2600,ph=((t+i*per/5+seed*17)%per)/per,x=Math.round((((i*41+seed)%9)/8-.5)*h*.62+Math.sin(ph*9+i)*h*.03),y=Math.round(-h*(.08+ph*.9)),r=Math.max(2,Math.round(p*(1.6+(i%3)*.7)));
      if(Math.abs(x)<h*.1&&y<-h*.25)continue;ctx.globalAlpha=Math.sin(ph*Math.PI)*.85;ctx.strokeStyle="#bff3ff";ctx.lineWidth=Math.max(1,p*.6);ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle="rgba(120,215,255,.18)";ctx.fill();ctx.fillStyle="#ffffff";ctx.fillRect(x-r*.45,y-r*.55,Math.max(1,p*.7),Math.max(1,p*.7));}
    if(front)for(let i=0;i<4;i++){const per=1700,ph=((t+i*per/4+seed*31)%per)/per,ang=i*1.57+ph*2.2,x=Math.round(Math.cos(ang)*h*.26),y=Math.round(-h*(.05+ph*.55));
      if(Math.abs(x)<h*.12)continue;ctx.globalAlpha=Math.sin(ph*Math.PI)*.9;ctx.fillStyle="#bff3ff";ctx.fillRect(x-p/2,y-p/2,p,p);}
    ctx.globalCompositeOperation="source-over";}
  else if(kind==="ember"){ /* v1.91.494 ladder outfits: warm embers drift up from her feet, a low fire glow */
    if(!front){ctx.globalAlpha=.3+.1*Math.sin(t/260);ctx.fillStyle="#ff7a2c";ctx.beginPath();ctx.ellipse(0,0,h*.24,h*.045,0,0,Math.PI*2);ctx.fill();}
    else{ctx.globalCompositeOperation="lighter";for(let i=0;i<7;i++){const per=1500,ph=((t+i*per/7+seed*23)%per)/per,x=Math.round((((i*29+seed)%11)/10-.5)*h*.5+Math.sin(ph*7+i)*h*.04),y=Math.round(-h*(.02+ph*.7));
      if(Math.abs(x)<h*.1&&y<-h*.3)continue;ctx.globalAlpha=(1-ph)*.95;ctx.fillStyle=i%3?"#ffb347":"#ff6a1a";ctx.fillRect(x,y,p*(ph<.5?2:1),p*(ph<.5?2:1));}ctx.globalCompositeOperation="source-over";}}
  else if(kind==="star"){ /* starlight: soft glowing ✦ sparkles bloom and fade around her, fine star dust drifts up, a pale halo at her feet */
    ctx.globalCompositeOperation="lighter";
    const S=[[-.26,-.8],[.24,-.66],[-.2,-.4],[.28,-.3],[.04,-1.0],[-.32,-.16],[.14,-.9],[.3,-.08]];
    S.forEach(([sx,sy],i)=>{const per=1900,ph=((t+i*per/S.length*1.7+seed*41)%per)/per;if(ph>.62)return;const a=Math.sin(ph/.62*Math.PI),x=Math.round(sx*h),y=Math.round(sy*h);
      const g=ctx.createRadialGradient(x,y,0,x,y,h*.07*a+1);g.addColorStop(0,"rgba(255,250,235,"+(.5*a)+")");g.addColorStop(1,"rgba(255,250,235,0)");ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(x-h*.08,y-h*.08,h*.16,h*.16);
      const r=Math.max(1,Math.round(a*3.4));const RB=["#ffb3d9","#ffd59a","#fff3a6","#b5f2b5","#a6e1ff","#cdb6ff"],rc=RB[(i+Math.floor(t/1900))%RB.length];ctx.globalAlpha=a;ctx.fillStyle="#fffaf0";ctx.fillRect(x-p,y-p,p*2,p*2);
      for(let k=1;k<=r;k++){const w=k<r?p:Math.max(1,p>>1);ctx.fillStyle=k<2?"#fffaf0":rc;ctx.fillRect(x-w/2,y-p-k*p,w,p);ctx.fillRect(x-w/2,y+p+(k-1)*p,w,p);ctx.fillRect(x-p-k*p,y-w/2,p,w);ctx.fillRect(x+p+(k-1)*p,y-w/2,p,w);}
      if(a>.7){ctx.globalAlpha=a*.6;ctx.fillStyle="#ffffff";[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([dx,dy])=>ctx.fillRect(x+dx*p*2-p/2,y+dy*p*2-p/2,p,p));}});
    for(let i=0;i<7;i++){const per=2600,ph=((t+i*per/7+seed*29)%per)/per,x=Math.round((((i*53+seed)%13)/12-.5)*h*.6+Math.sin(ph*6+i)*h*.03),y=Math.round(-h*(.05+ph*.95));
      ctx.globalAlpha=Math.sin(ph*Math.PI)*.8;ctx.fillStyle=["#ffb3d9","#ffd59a","#fff3a6","#b5f2b5","#a6e1ff","#cdb6ff"][i%6];ctx.fillRect(x,y,p,p);}
    ctx.globalCompositeOperation="source-over";
    const hg=ctx.createLinearGradient(-h*.28,0,h*.28,0),sh=(t/2400)%1;["#ff9ccf","#ffd27a","#fff08a","#9be89b","#7fd0ff","#b99cff"].forEach((c,j)=>hg.addColorStop(((j/5)+sh)%1,c));
    ctx.globalAlpha=.3+.08*Math.sin(t/420);ctx.save();ctx.scale(1,.18);ctx.fillStyle=hg;ctx.beginPath();ctx.arc(0,0,h*.28,0,Math.PI*2);ctx.fill();ctx.restore();}
  ctx.restore();}
/* this save's own code (made once, kept in the save); every code made on this device is remembered so a player can't invite herself */
function invMine(){try{return JSON.parse(localStorage.getItem("mtm_invmine")||"[]");}catch(e){return [];}}
function invCode(G){G.inv=G.inv||{};if(!INV_RE.test(G.inv.code||"")){let s="";for(let i=0;i<6;i++)s+=INV_AB[Math.floor(Math.random()*INV_AB.length)];G.inv.code=s;}
  try{const m=invMine();if(!m.includes(G.inv.code)){m.push(G.inv.code);localStorage.setItem("mtm_invmine",JSON.stringify(m.slice(-20)));}}catch(e){}return G.inv.code;}
const invLink=G=>INV_GAME+"?inv="+invCode(G)+"&ref=invite";
/* a friend's link: remember the code until she starts a new story camp */
(()=>{try{if(typeof location==="undefined")return;const u=new URL(location.href),c=(u.searchParams.get("inv")||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(INV_RE.test(c)&&!invMine().includes(c))localStorage.setItem("mtm_invin",c);}catch(e){}})();
const invLive=()=>typeof lbLive==="function"?lbLive():!!(typeof ONL!=="undefined"&&ONL.live);
async function invPost(b){if(!invLive())return false;try{const r=await fetch(INV_URL()+"/inv",{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(b)});return r.ok;}catch(e){return false;}}
/* new story camp: if it came through a friend's link, tie it to that code and hand out the outfit */
function invOnNew(G){if(!G||G.casual)return;let c=null;try{c=localStorage.getItem("mtm_invin");}catch(e){}
  if(!c||!INV_RE.test(c)||invMine().includes(c))return;G.invBy=c;G.invHello=0;try{localStorage.removeItem("mtm_invin");}catch(e){}
  if(typeof hofId==="function")hofId(G);invCode(G);invPost({code:c,camp:G.hofId,own:G.inv.code});try{save();}catch(e){}}
if(typeof ACT!=="undefined"&&typeof ACT.startGame==="function"){const o=ACT.startGame;ACT.startGame=function(){const r=o.apply(this,arguments);try{invOnNew(G);}catch(e){}return r;};}
/* the friend's camp reached week 4 (checked at the end of each week; retried until the server answers) */
function invWeekCheck(G){if(!G||!G.invBy||G.invOk||G.casual||typeof gameWeek!=="function"||gameWeek(G)<=INV_WK)return;if(G.invTry&&Date.now()-G.invTry<60000)return;G.invTry=Date.now();
  if(typeof hofId==="function")hofId(G);invPost({code:G.invBy,camp:G.hofId,done:1}).then(ok=>{if(ok){G.invOk=1;try{save();}catch(e){}}});}
if(typeof endWeek==="function"){const ow=endWeek;window.endWeek=endWeek=function(){const r=ow.apply(this,arguments);try{invWeekCheck(G);}catch(e){}return r;};}
/* the inviter: fetch the count, then hand out what was reached (shards once; the outfits unlock by themselves) */
let invBusy=false;
function invRefresh(G,quiet){if(!G||!G.inv||!INV_RE.test(G.inv.code||"")||invBusy||!invLive())return;invBusy=true;
  try{fetch(INV_URL()+"/inv?code="+G.inv.code).then(r=>r.ok?r.json():null).then(j=>{invBusy=false;if(!j||!j.ok)return;
    const before={p:invP(G),n:invN(G)};G.inv.p=Math.max(before.p,j.p|0);G.inv.n=Math.max(before.n,j.n|0);G.inv.at=Date.now();
    const got=[];if(G.inv.p>=1&&before.p<1&&!G.invBy)got.push(OUTFITS.pal.name);
    if(G.inv.n>=1&&!G.inv.d1){G.inv.d1=1;G.dust=(G.dust||0)+INV_SHARDS;got.push(`✦ ${INV_SHARDS} เศษดาว`);}
    if(G.inv.n>=3&&before.n<3)got.push(OUTFITS.gang.name);if(G.inv.n>=5&&before.n<5)got.push(OUTFITS.star.name+` · ฉายา “${INV_TITLE}”`);
    if(got.length){toast("🎁 รางวัลชวนเพื่อน: "+got.join(" · "));try{AU.sfx&&AU.sfx("level");}catch(e){}}
    try{save();}catch(e){}if(UI.modal&&UI.modal.type==="invite"||got.length)render();}).catch(()=>{invBusy=false;});}catch(e){invBusy=false;}}
/* a quiet check every 10 minutes once the player has shared her link */
if(typeof setInterval!=="undefined")setInterval(()=>{try{if(typeof G!=="undefined"&&G&&G.inv&&G.inv.sh&&(!G.inv.at||Date.now()-G.inv.at>600000))invRefresh(G,true);}catch(e){}},60000);
/* the welcome window for a friend who came in through a link: once, on the camp screen, not over a scene or the first quiet weeks' guides */
function invHelloTick(){if(typeof G==="undefined"||!G||!G.invBy||G.invHello||G.ended||UI.scene||UI.modal||UI.fight||UI.montage||UI.creator||UI.chat)return;
  if(typeof obOpen==="function"&&!obOpen("news"))return;G.invHello=1;try{save();}catch(e){}UI.modal={type:"invite",hello:1};render();}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{invHelloTick();}catch(e){}},4000);
const invTitle=G=>invN(G)>=5?INV_TITLE:"";
function invShareText(G){return `มาเปิดค่ายมวยไทยด้วยกัน! เกม Muay Thai Moe เล่นฟรีบนเว็บ กดลิงก์นี้แล้วเริ่มเกมใหม่ ได้ชุดเพื่อนซี้ให้สาว ๆ ในค่ายทันที (โค้ด ${invCode(G)})`;}
/* the panel (Settings → invite a friend) */
function inviteHTML(){if(!G)return "";const m=UI.modal||{};
  if(m.hello)return `<div class="invh"><span class="pill gold">ของขวัญจากเพื่อน</span><h2>เพื่อนชวนคุณมาที่ค่ายนี้ 🎁</h2>
    <p>ได้ <b>${esc(OUTFITS.pal.name)}</b> ให้ทุกคนในค่ายแล้ว เปลี่ยนชุดได้ที่หน้าตัวละคร แท็บชุด</p>
    <div class="invpv">${["kati","mali","rin"].filter(id=>G.F[id]).map(id=>`<canvas width="96" height="96" data-sprite="${id}" data-outfit="pal" data-mode="guard"></canvas>`).join("")}</div>
    <p class="meta">เล่นถึงสัปดาห์ที่ ${INV_WK} แล้วเพื่อนของคุณจะได้รางวัลด้วย · คุณเองก็มีโค้ดชวนเพื่อนได้ในหน้าตั้งค่า</p></div>
    <div class="mfoot"><button class="btn gold" data-act="invwearall">ใส่ชุดนี้ให้ทุกคน</button><button class="btn primary" data-act="closeModal">เยี่ยม!</button></div>`;
  const code=invCode(G),n=invN(G),p=invP(G),link=invLink(G);
  const step=(need,label,got,detail,id)=>`<li class="${got?"got":""}"><span class="invn">${need}</span><span class="invt"><b>${label}</b><small>${detail}</small></span>${id?`<canvas width="64" height="64" data-sprite="kati" data-outfit="${id}" data-mode="guard"${got?"":` data-sil="1"`}></canvas>`:`<span class="invic">${got?"✓":"✦"}</span>`}</li>`;
  return `<div class="inv"><h2>🎁 ชวนเพื่อนมาเปิดค่าย</h2>
    <p class="meta">ส่งลิงก์ให้เพื่อน เมื่อเพื่อนกดแล้วเริ่มเกมใหม่ ทั้งคุณและเพื่อนได้ชุดเพื่อนซี้ทันที · เพื่อนเล่นถึงสัปดาห์ที่ ${INV_WK} จะนับเป็น 1 คน</p>
    <div class="invcode"><span>โค้ดของคุณ</span><b>${code}</b></div>
    <div class="invlink"><input id="invlink" readonly value="${esc(link)}" aria-label="ลิงก์ชวนเพื่อน"><button class="btn sm primary" data-act="invcopy">คัดลอก</button>${typeof navigator!=="undefined"&&navigator.share?`<button class="btn sm gold" data-act="invshare">แชร์</button>`:""}</div>
    <div class="invcnt"><span>เพื่อนที่เข้ามาแล้ว <b>${p}</b> คน</span><span>เล่นถึงสัปดาห์ที่ ${INV_WK} แล้ว <b>${n}</b> คน</span><button class="btn sm ghost" data-act="invcheck">ดูยอดล่าสุด</button></div>
    <ol class="invl">${step("1","ชุดเพื่อนซี้สีม่วงลาเวนเดอร์",p>=1||!!G.invBy,"เมื่อเพื่อนคนแรกกดลิงก์แล้วเริ่มเกม · มีหัวใจลอยรอบตัว","pal")}
      ${step("1",`✦ ${INV_SHARDS} เศษดาว`,!!G.inv.d1,"เพื่อน 1 คนเล่นถึงสัปดาห์ที่ "+INV_WK+" · สุ่มการ์ดได้ 3 ครั้ง","")}
      ${step("3","ชุดแก๊งค่ายเราสีฟ้าคราม",n>=3,"เพื่อน 3 คน · วงแสงกับฟองสีฟ้าลอยรอบตัว","gang")}
      ${step("5","ชุดสายรุ้งประกายดาว + ฉายา",n>=5,`เพื่อน 5 คน · ประกายสีรุ้งรอบตัว · ฉายา “${INV_TITLE}”`,"star")}</ol>
    ${invLive()?"":`<p class="meta">ตอนนี้ยังต่อเซิร์ฟเวอร์ไม่ได้ ยอดจะอัปเดตเมื่อเล่นบนเว็บของเกม</p>`}</div>`;}
function inviteRowHTML(){if(typeof G==="undefined"||!G||G.casual)return "";const n=invN(G),p=invP(G);
  return `<div class="set"><span><b>ชวนเพื่อน</b><small>${p?`เพื่อนเข้ามาแล้ว ${p} คน · เล่นถึงสัปดาห์ที่ ${INV_WK} แล้ว ${n} คน`:"เพื่อนเข้ามาเล่น ได้ชุดพิเศษมีเอฟเฟกต์ทั้งคุณและเพื่อน"}${invTitle(G)?` · ฉายา “${INV_TITLE}”`:""}</small></span><button class="btn sm gold" data-act="invopen">🎁 ชวนเพื่อน</button></div>`;}
async function invCopy(text){try{await navigator.clipboard.writeText(text);return true;}catch(e){}
  try{const el=document.getElementById("invlink");if(el){el.select();return document.execCommand("copy");}}catch(e){}return false;}
if(typeof ACT!=="undefined"){
  ACT.invopen=()=>{if(!G||G.casual)return;invCode(G);UI.modal={type:"invite"};invRefresh(G);render();};
  ACT.invcheck=()=>{if(!G)return;G.inv.at=0;invRefresh(G);toast("กำลังดูยอดล่าสุด…");};
  ACT.invcopy=async()=>{if(!G)return;const ok=await invCopy(invShareText(G)+"\n"+invLink(G));G.inv.sh=1;try{save();}catch(e){}toast(ok?"คัดลอกข้อความและลิงก์แล้ว ส่งให้เพื่อนได้เลย":"คัดลอกไม่ได้ กดค้างที่ลิงก์เพื่อคัดลอกเองนะครับ");};
  ACT.invshare=async()=>{if(!G)return;G.inv.sh=1;try{save();}catch(e){}try{await navigator.share({title:"Muay Thai Moe",text:invShareText(G),url:invLink(G)});}catch(e){}};
  ACT.invwearall=()=>{if(!G)return;let n=0;for(const x of Object.values(G.F))if(x.camp==="player"&&x.canon&&typeof KIT_MASK!=="undefined"&&KIT_MASK[x.id]&&outfitOk(G,x,"pal")){x.outfit="pal";n++;}
    try{save();}catch(e){}UI.modal=null;toast(n?`ใส่ชุดเพื่อนซี้ให้ ${n} คนแล้ว`:"ยังไม่มีใครในค่ายใส่ชุดนี้ได้");render();};}
if(typeof module!=="undefined")module.exports={invCode,INV_RE,outfitFx};
