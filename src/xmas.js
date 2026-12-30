// ================= MUAY THAI MOE — Christmas event 2026 "ซานต้าค่ายศิริชัย" =================
/* v1.91.288 (Man): a Christmas event like Loy Krathong — a code brings a letter from the village school; the camp plays Santa
   for the kids' party (story scenes in the Christmas outfits), a gift-handing mini-game with three endings, a walk under the
   city lights with one girl, and a seasonal gacha machine. Event and machine run 20 Dec – 4 Jan; the code works any time.
   Cast: the five heroines + Kru Daeng in every save; Baiyok (once she is free), Pailin (once met) and Nang Tani (shrine built) join. */
const XMAS_FEST={get from(){return xmasYr()+"-12-04";},get to(){return (xmasYr()+1)+"-01-04";}}; /* v1.91.526 (Man): every real year */ /* Man (3 Dec 2026): opens 4 Dec, the day of release; the round-up still waits for 25 Dec */
/* Man (3 Dec 2026): the event opens at noon on 4 Dec, together with Coach Daeng's announcement */
const xmasBeforeNoon=()=>todayStr()===XMAS_FEST.from&&new Date().getHours()<12;
function xmasOn(){if(liveEvOff())return false;const t=todayStr();return evTest()||(t>=XMAS_FEST.from&&t<=XMAS_FEST.to&&!xmasBeforeNoon());}
/* v1.91.573 (Man, 28 Dec): "Christmas has passed, take the Santa hat off" — Kru Daeng wears it from the opening day to 25 Dec each year; the event itself still runs to 4 Jan */
function santaOn(){return xmasOn()&&todayStr()<=xmasYr()+"-12-25";}
function xmasSoon(){return !liveEvOff()&&!evTest()&&(todayStr()<XMAS_FEST.from||xmasBeforeNoon());}
const xmasOf=G=>G&&G.ev&&G.ev.xmas;
const XMAS_GIRLS=["kati","mali","rin","ploy","fah"];
/* art: <id>_xmas[_fl|_pout].webp (+ _face) — Baiyok uses npc_baiyok_xmas, Kru Daeng coach_xmas (one picture) */
function xmasArt(id,mood){const suf=["flustered","surprised"].includes(mood)?"_fl":["pout","angry","sad"].includes(mood)?"_pout":"";
  if(id==="coach")return "coach_xmas";if(id==="tani")return "npc_tani_xmas"; /* her N/R cards showed a missing picture in the box and album */if(id==="prod_B")return "npc_baiyok_xmas"+suf;
  if(XMAS_GIRLS.includes(id)||id==="pailin")return id+"_xmas"+suf;return null;}
const xmasBy=G=>!!(G&&G.F&&G.F.prod_B&&G.F.prod_B.met); /* v1.91.304 (Man): Baiyok joins the Christmas party (and the walk) once you have met her, not only after she leaves Golden Tiger */
const xmasPl=G=>!!(G.F.pailin&&G.F.pailin.met);
const xmasTani=G=>!!(G&&G.gh&&G.gh.shrine); /* ghSt lives inside ghost.js, so read the save directly */
/* the Christmas look in the profile once the tier-2 ending gave the outfits away */
const xmasDressed=id=>{const L=typeof G!=="undefined"&&xmasOf(G);return !!(L&&((L.dress&&(XMAS_GIRLS.includes(id)||(id==="prod_B"&&xmasBy(G))||(id==="pailin"&&xmasPl(G))))||(L.dp&&L.dp[id])));};
/* v1.91.326 (Man: "the outfit came in and nothing showed a dot") — newly unlocked looks wait with a dot on the People tab, her card and her “ชุด” tab */
const xmasNewLook=ids=>{G.newLook=G.newLook||{};for(const id of ids)if(G.F[id])G.newLook[id]=1;};
const XW_NEED=3;

/* ---------- code + letter ---------- */
const xmasInvite=G=>addMail(G,{kind:"event",ev:"xmas",from:"ครูนุช · โรงเรียนบ้านดอยหอม",title:"ขอยืมซานต้าหนึ่งค่ายค่ะ",
    body:"เรียนผู้จัดการค่ายศิริชัย วันที่ 24 นี้โรงเรียนจัดปาร์ตี้คริสต์มาสให้เด็ก ๆ ทุกปีค่ะ ปีนี้ซานต้าคนเดิมของเรา (ภารโรงลุงจันทร์) ปวดหลัง ใส่ชุดแล้วก้มแจกของไม่ไหว เด็ก ป.1 – ป.6 สี่สิบกว่าคนเขียนจดหมายขอของขวัญไว้แล้ว ของที่ชาวบ้านบริจาคก็ห่อไว้ครบ ขาดแต่คนแจก เด็กหลายคนดูน้อง ๆ ค่ายศิริชัยชกทางทีวีชุมชน ถ้าพาน้อง ๆ มาเป็นซานต้าได้ เด็ก ๆ คงดีใจมากค่ะ ปล. ชุดซานต้าทางโรงเรียนเตรียมไว้ให้แล้ว แต่ขนาดผู้ใหญ่มีชุดเดียวนะคะ"});
function xmasRedeem(){if(!xmasOn()&&xmasSoon()){toast("โค้ดนี้เปิดใช้วันที่ 4 ธ.ค. เที่ยงตรง ติดตามประกาศที่เพจและ Discord นะ");return;}
  if(xmasOf(G)){toast("เซฟนี้ใช้โค้ดนี้ไปแล้ว ดูจดหมายในกล่องจดหมายได้เลย");return;}
  G.ev=G.ev||{};G.ev.xmas={best:0,tier:0,runs:0,day:"",intro:0,walk:{},dress:0,tani:0,yr:xmasYr()};
  xmasInvite(G);
  save();AU.sfx("level");toast("ได้รับจดหมายจากโรงเรียนบ้านดอยหอม! ดูที่กล่องจดหมาย");}
/* v1.91.526 (Man): next December the same save starts a new round — the joy gauge, its rewards and the finale can be earned again and Kru Nuch writes again; best scores, medals, outfits, hat, theme and cards stay */
function xmasYear(G){const L=xmasOf(G);if(!L||G.casual||!xmasOn())return;const y=xmasYr();if((L.yr||2026)>=y)return;L.yr=y;L.pts=0;L.fin=0;L.xw=[];L.xdec=0;L.grun=null;L.gdays=0;
  if(L.rew)for(const k of Object.keys(L.rew))if(/^t\d+$/.test(k))delete L.rew[k];
  if(G.flags){delete G.flags.xpop;delete G.flags.xpopN;}G.mail=(G.mail||[]).filter(m=>!["xmas","xtum","xrem"].includes(m.ev));xmasInvite(G);}
const xmasReady=G=>{const L=xmasOf(G);return !!L&&xmasPlay()&&L.day!==todayStr();}; /* = the first round of the day (fills the joy meter) */
/* v1.91.319 (Man): the gift game can be played again and again, like the Loy Krathong gauntlet — only the first round of the day fills the joy meter and gives the daily dust */
const xmasCan=G=>!!xmasOf(G)&&xmasPlay(); /* v1.91.580: all year (oldev.js) */
function xmasMailAct(m){const L=xmasOf(G);if(!L)return "";const T=XMAS_TIERS[L.tier-1];
  const play=!xmasPlay()?`<p class="meta center">${xmasSoon()?"งานคริสต์มาสเริ่ม 4 ธ.ค.":"งานคริสต์มาสปีนี้จบแล้ว ขอบคุณที่มาช่วยนะคะ"}</p>`
    :`<button class="btn primary" data-act="evxmas">${!L.runs?"ไปโรงเรียนบ้านดอยหอม":xmasReady(G)?"ไปช่วยแจกของขวัญอีกรอบ":"แจกของอีกรอบ"}</button>`;
  const ends=XMAS_TIERS.filter((t,i)=>L.tier>i).map((t,i)=>`<button class="btn sm" data-act="xmasend" data-v="${i+1}">ฉากจบ · ${t.n}</button>`).join("");
  const ex=xmasPlay()&&L.runs>0?`<div class="xmex">${!xgangOpen()?`<button class="btn" disabled>🔒 ล้อมจับซานต้าปลอม · ${xgNeed()}</button>`:`<button class="btn red" data-act="xgopen">${L.grun&&!L.grun.done?`🎅 ล้อมจับซานต้าปลอม · ไฟต์ที่ ${L.grun.k+1}/9 (ชกต่อ)`:"🎅 ล้อมจับซานต้าปลอม · ประตูท่าแพ"}</button>`}
    <button class="btn gold" data-act="xtumopen" ${xtumReady(G)?"":"disabled"}>${xtumReady(G)?`🦌 ไล่จับ${xthief(L).name}`:"จับกวางปลอมแล้ววันนี้ (พรุ่งนี้มาอีก)"}</button></div>`:"";
  return `${L.runs?`<p class="meta center">คะแนนดีที่สุด <b class="goldt num">${L.best}</b>${T?` · ${T.n}`:""}</p>`:""}${play}${ex}
   ${L.intro?`<div class="evrep"><button class="btn sm" data-act="xmasintro">ดูฉากเปิดอีกครั้ง</button>${ends}${L.party?`<button class="btn sm" data-act="xmasparty">ปาร์ตี้คืนวันที่ 24</button>`:""}${L.tier>=1?`<button class="btn sm gold" data-act="xmaswalkopen">🎄 เดินดูไฟในเมือง</button>`:""}</div>`:""}`;}

/* ---------- story ---------- */
const XL=(n,f,t,l="xmas")=>({n,f,l,t});
const XN=(t,bg)=>bg?{n:"nar",bg,t}:{n:"nar",t};
const XC=t=>({n:"coach",l:"xmas",t});
const XNPC=(who,t,img)=>img?{n:"npc",who,img,t}:{n:"npc",who,t};
function xmasGuests(G){return XMAS_GIRLS.filter(id=>!inCamp(G,id)).map(id=>G.F[id]&&G.F[id].name).filter(Boolean);}
function xmasIntro(G){const g=xmasGuests(G);const A=[
  XN("เช้าวันที่ 24 ธันวาคม กล่องจากโรงเรียนบ้านดอยหอมมาถึงค่ายตั้งแต่เช้า ในกล่องมีชุดซานต้าผู้ใหญ่หนึ่งชุด หมวกแดงหนึ่งใบ และหนวดขาวปลอมหนึ่งอัน","camp_day"),
  ...(g.length?[XN(`${g.join(" ")} ได้ยินจากป้าแต๋วว่าค่ายศิริชัยจะไปเป็นซานต้า เลยแวะมาช่วยด้วย`)]:[]),
  XL("fah","happy","ชุดเดียว! งั้นแข่งกัน! ใครชนะได้เป็นซานต้า!","casual"),
  XL("rin","happy","ชุดนี้รอบอก 120 เซนติเมตร คนที่นี่ที่ใส่พอดีมีคนเดียว","casual"),
  XN("ทุกคนหันไปมองครูแดงพร้อมกัน"),
  {n:"coach",t:"ไม่เอาเว้ย! ข้าเป็นครูมวย ไม่ใช่ลุงแจกขนม!"},
  XL("mali","happy","แต่ครูคะ ซานต้าตัวใหญ่ หน้าดุ ผมขาว… ตรงสเปกทุกข้อเลยนะคะ~","casual"),
  XL("kati","happy","เด็ก ๆ สี่สิบกว่าคนรอซานต้าอยู่นะคะครู ถ้าไม่มีใครไป ปาร์ตี้ปีนี้ก็ไม่มีซานต้าเลยนะ","casual"),
  XN("ครูแดงเงียบไปนาน"),
  {n:"coach",t:"…ใส่แค่ชั่วโมงเดียวนะเว้ย ใครถ่ายรูปลงเฟซ ข้าให้วิ่งรอบดอยสิบรอบ"},
  XL("ploy","happy","…แล้วพวกเราใส่อะไร","casual"),
  XN("ป้าแต๋วโผล่มาหน้าค่าย หอบถุงใบใหญ่มาสามถุง"),
  XNPC("ป้าแต๋ว","ไปโรงเรียนใส่ชุดเดิมนี่แหละลูก ไปช่วยครูแดงแจกของ! ส่วนในถุงนี่ชุดคริสต์มาสร้านเช่าชุดหลานป้า เก็บไว้ใส่ปาร์ตี้ที่ค่ายคืนนี้ ห้ามแอบเปิดดูก่อนนะ!"),
  XL("mali","flustered","…ถุงมันเล็กจังเลยนะคะป้า สำหรับชุดตั้งหกชุด","casual")];
  if(xmasBy(G))A.push(XN("ใบหยกนั่งห่อของขวัญอยู่หน้าค่ายตั้งแต่ไก่โห่ ป้าแต๋วลากมาช่วย"),
    {n:"prod_B",f:"happy",t:"ฉันห่อไปแล้ว 47 ชิ้น เฉลี่ยชิ้นละ 2 นาที 10 วินาที"},
    {n:"prod_B",f:"flustered",t:"…ยายไม่เคยจัดคริสต์มาส ฉันเลยไม่รู้ว่าต้องทำหน้ายังไง แต่จดไว้แล้วว่าวันนี้คือวันที่ 24"});
  if(xmasPl(G))A.push(XN("รถตู้สีดำของเวกเตอร์จอดหน้าค่าย ไพลินลงมาพร้อมลังกระดาษสองลัง"),
    {n:"pailin",f:"happy",t:"สปอนเซอร์ของเวกเตอร์บริจาคของเล่นมาสองลังค่ะ ฉันมาส่งเฉย ๆ"},
    {n:"pailin",f:"flustered",t:"…ป้าแต๋วบอกว่าคืนนี้มีปาร์ตี้ ฉันไม่ได้ตั้งใจจะอยู่ต่อนะคะ พลอย อย่ามองแบบนั้น"});
  return A;}
/* v1.91.288 (Man): no Santa outfits in front of the kids — the girls go to the school in their own clothes (only Kru Daeng wears the school's Santa suit);
   the Christmas outfits come out at the camp party that night (xmasParty), the city walk and the event bouts */
function xmasOpening(after){playScene(xmasIntro(G),()=>playScene(xmasSchool(),after,{bg:"xmas_school",look:"casual"}),{bg:"camp_day",look:"casual"});}
function xmasParty(G){const S=[XN("คืนนั้นที่ค่าย ป้าแต๋วตั้งเตาหมูกระทะกลางลาน ไฟกะพริบพันรอบเสาเวทีทุกต้น","camp_night"),
  XNPC("ป้าแต๋ว","เอ้า! เปิดถุงได้แล้วลูก ไปเปลี่ยนเร็ว ๆ หมูจะไหม้แล้ว!"),
  XN("สิบนาทีต่อมา ทุกคนออกมาในชุดคริสต์มาส"),
  XL("fah","happy","ชุดนี้! สีแดงแบบนี้! ฟ้าเกิดมาเพื่อชุดนี้!"),
  XL("rin","flustered","มีเขากวางแถมมาด้วย… ป้าแต๋วบอกว่ากวางเรนเดียร์ต้องนำทาง ฉันไม่แน่ใจว่าเป็นคำชมหรือเปล่า"),
  XL("ploy","pout","…กระโปรงสั้นกว่าที่พี่คิด ถุงเล็กแบบนั้นก็สมควรแล้ว"),
  XL("mali","happy","มะลิได้ผ้าคลุมมีฮู้ดด้วยค่ะ~ เหมือนหนูน้อยหมวกแดง เวอร์ชันคริสต์มาส!"),
  XL("kati","flustered","ผู้จัดการคะ… อย่ามองนานสิคะ หนูไม่เคยใส่อะไรสั้นขนาดนี้เลย"),
  XC("…ข้ายังไม่ได้ถอดชุดซานต้าเลยเว้ย ใส่มาทั้งวันแล้ว ถอดไม่ทันหรอก")];
  if(xmasBy(G))S.push({n:"prod_B",f:"flustered",l:"xmas",t:"ป้าแต๋วบอกว่ามีชุดเหลืออีกตัว ฉันใส่แล้ว …ไม่รู้ว่าต้องทำหน้ายังไงอีกแล้ว"});
  if(xmasPl(G))S.push({n:"pailin",f:"flustered",l:"xmas",t:"ฉันไม่ได้ตั้งใจจะอยู่ต่อ แต่ป้าแต๋วล็อกประตูรถตู้ไว้ค่ะ …ชุดนี้ก็ป้าบังคับ"});
  S.push(XNPC("ป้าแต๋ว","สวยกันทุกคน! เอ้า ยกแก้ว ซานต้าค่ายศิริชัย!"));return S;}
const xmasSchool=()=>[XN("หอประชุมโรงเรียนบ้านดอยหอมประดับไฟกะพริบกับต้นคริสต์มาสที่ทำจากกิ่งสน เด็ก ๆ สี่สิบกว่าคนนั่งรอกันบนพื้น","xmas_school"),
  XN("ครูแดงในชุดซานต้าของโรงเรียนเดินเข้าห้อง สาว ๆ ค่ายศิริชัยถือถุงของขวัญเดินตามหลัง เด็กแถวหน้าเงียบไปทั้งแถว แล้วร้องไห้หนึ่งคน"),
  XC("…โฮ่ โฮ่ โฮ่ ข้า… เอ้ย ซานต้ามาแล้วเว้ย"),
  XNPC("ครูนุช","เด็ก ๆ เขียนของที่อยากได้ใส่การ์ดไว้แล้วนะคะ เรียกทีละคน ดูการ์ดแล้วหยิบกล่องให้ตรง ของไม่เหมือนกันสักชิ้นเลยค่ะ ระวังสลับกันนะคะ"),
  XL("rin","happy","สี่สิบสองคน ของสี่สิบสองชิ้น เวลาก่อนพักเที่ยงหนึ่งชั่วโมง …ทำได้","casual")];
const xmasAgain=()=>[XN("ครูนุชโทรมาอีกรอบ โรงเรียนสาขาบนดอยก็อยากให้ซานต้าค่ายศิริชัยไปแจกของขวัญด้วย","xmas_school"),
  XC("โฮ่ โฮ่ โฮ่… ข้าเริ่มชินแล้วนะเว้ย อย่าบอกใคร")];
const XMAS_TIERS=[{n:"ครบทุกมือ",min:250,dust:20,re:5},{n:"เพลงจากเด็ก ๆ",min:600,dust:40,re:10},{n:"นวมคู่แรก",min:900,dust:60,re:15}];
const xmasTierOf=sc=>XMAS_TIERS.reduce((t,T,i)=>sc>=T.min?i+1:t,0);
/* v1.91.326 (Man: "this time it's all confusing — what did I get?") — every step names its prize up front, and the result card lists what this round gave */
const XT_REW=["🚶 เปิดเดินดูไฟในเมืองกับสาว ๆ","🎄 ชุดคริสต์มาสของสาว ๆ (ชุดชกบนเวที + ภาพในฉาก)","🎁 สุ่มตู้คริสต์มาสฟรี 1 ครั้ง"];
function xmasGain(sc){const L=xmasOf(G);if(!L)return null;const k=xmasTierOf(sc),was=L.tier||0,fresh=L.day!==todayStr(),it=[];let dust=0;
  if(k>was){for(let i=was;i<k;i++){dust+=XMAS_TIERS[i].dust;if(XT_REW[i])it.push(XT_REW[i]);}}else if(k)dust=fresh?XMAS_TIERS[k-1].re:0;
  return {k,was,dust,it,fresh,next:XMAS_TIERS[k]||null};}
const XMAS_END=[
  ()=>[XN("ของขวัญชิ้นสุดท้ายถึงมือเด็กพอดีตอนกริ่งพักเที่ยงดัง มีสลับกันบ้างสองสามชิ้น แต่เด็ก ๆ แลกกันเองจนครบ","xmas_school"),
    XN("หนวดขาวของครูแดงหลุดตกพื้น เด็กทั้งห้องหัวเราะลั่น"),
    XC("…ไม่มีใครเห็นนะเว้ย ไม่มีใครเห็น"),
    XNPC("ครูนุช","ขอบคุณมากนะคะ ปีหน้ามาอีกนะคะ ลุงจันทร์บอกว่าจะเกษียณจากการเป็นซานต้าแล้ว")],
  ()=>[XN("ก่อนกลับ เด็ก ป.2 ทั้งห้องลุกขึ้นยืน ร้องเพลงจิงเกิลเบลล์ภาษาเหนือที่ครูนุชแปลงเอง ผิดคีย์ทั้งเพลง แต่ไม่มีใครอยากให้หยุด"),
    XL("fah","flustered","…ฟ้าไม่ได้ร้องไห้ ฝุ่นเข้าตา ฝุ่นจากหนวดครูแดง","casual"),
    XNPC("ป้าแต๋ว","(โทรมาตอนขากลับ) ชุดคริสต์มาสที่ใส่ปาร์ตี้ หลานป้าบอกว่ายกให้เลยจ้ะ เก็บไว้ใส่ถ่ายรูปช่วงปีใหม่ ใส่ขึ้นชกก็ยังได้!")],
  ()=>[XN("เด็กผู้ชายตัวเล็กคนหนึ่งยังนั่งอยู่หลังห้อง การ์ดของเขาเขียนด้วยดินสอว่า \"อยากได้นวมมวย จะได้ชกเก่งแบบพี่ ๆ ค่ายศิริชัย\""),
    XN("นวมมวยในกองของขวัญมีคู่เดียว และถูกแจกให้เด็กอีกคนไปแล้ว"),
    XL("kati","happy","(หยิบนวมคู่ซ้อมของตัวเองออกจากกระเป๋า) อันนี้ของหนูเองค่ะ ใช้มาสามปีแล้ว …เดี๋ยวนะ ทุกคนเซ็นชื่อใส่ด้วย!","casual"),
    XN("ทุกคนเซ็นชื่อบนนวม ครูแดงเซ็นตัวใหญ่ที่สุด"),
    XC("ไอ้หนู โตขึ้นมาซ้อมที่ค่ายข้า ไม่เก็บค่าเรียนเว้ย"),
    XN("เด็กคนนั้นกอดนวมไว้แน่น พูดอะไรไม่ออก แล้ววิ่งไปบอกแม่ที่ยืนรออยู่หน้าประตู"),
    XL("rin","flustered","ฉันคำนวณผิดไปข้อหนึ่ง วันนี้ไม่ได้นับเป็นงาน","casual")]];
const XMAS_SHORT=["แจกครบทุกมือ เด็ก ๆ วิ่งกลับห้องพร้อมกล่องของขวัญ","เด็ก ๆ ร้องเพลงส่งซานต้าค่ายศิริชัยอีกรอบ ผิดคีย์เหมือนเดิม","ของขวัญตรงใจทุกคน ครูนุชยกมือไหว้ขอบคุณจนลืมเวลาพักเที่ยง"];
/* the walk under the city lights — one girl, two lines */
const XMAS_WALK={kati:[["happy","หนูยังไม่เคยมาดูไฟคริสต์มาสในเมืองเลยค่ะ นึกว่าเป็นงานของคนเมือง …แต่สวยนะคะ"],["flustered","ผู้จัดการคะ ปีหน้า… มาอีกได้ไหมคะ ไม่ต้องแต่งซานต้าก็ได้"]],
  mali:[["happy","ต้นคริสต์มาสใหญ่กว่าบ้านมะลิอีกค่ะ~ ถ่ายรูปให้หน่อย ให้เห็นทั้งต้นนะ"],["flustered","…ไม่ต้องเห็นทั้งต้นก็ได้ ขอแค่ผู้จัดการอยู่ในรูปด้วย"]],
  rin:[["happy","ไฟประดับถนนเส้นนี้ประมาณสามหมื่นดวง ฉันนับไม่หมดเพราะมีคนเดินบัง"],["flustered","…คือฉันนับไม่หมดเพราะมองแต่คุณ นั่นเป็นข้อผิดพลาดของวิธีเก็บข้อมูล ไม่ใช่อย่างอื่น"]],
  ploy:[["happy","ที่โคราชไม่มีถนนไฟแบบนี้ …พี่ไม่ชินกับที่คนเยอะ"],["flustered","แต่ถ้าเดินข้างคุณ พี่ก็ไม่ได้ดูคนอื่น"]],
  fah:[["pout","เย็นจะตาย! ทำไมชุดซานต้าไม่มีแขนยาว!"],["flustered","…งั้นขอยืมแขนคุณแทนแขนเสื้อ ห้ามบ่น"]],
  prod_B:[["happy","ฉันนับคนที่ยิ้มบนถนนเส้นนี้ได้สองร้อยสิบคน"],["flustered","…สองร้อยสิบเอ็ด ฉันลืมนับตัวเอง"]],
  pailin:[["happy","วันนี้ฉันไม่ได้เปิดแท็บเล็ตเลยค่ะ ครั้งแรกในรอบปี"],["flustered","ข้อมูลของวันนี้ ฉันจะจำเอาเองนะคะ"]]};
/* v1.91.329 (Man): Baiyok and Pailin walk the lights (and cheer, give a finale gift) only once their relationship is open — met alone is not enough. An outfit already earned keeps her. */
const xmasRel=(G,id)=>!!(G.F[id]&&G.F[id].met&&((typeof xlOn==="function"&&xlOn(G,id))||inCamp(G,id)||((xmasOf(G)||{}).dp||{})[id]));
const xmasWalkers=G=>[...XMAS_GIRLS.filter(id=>G.F[id]&&(G.F[id].met||inCamp(G,id))), /* v1.91.303 (Man): only girls you have met walk with you (and cheer in the gift game) */...["prod_B","pailin"].filter(id=>xmasRel(G,id))];
/* v1.91.319 (Man): "after the walk, what then? so little story, and it drops you on the home screen" — each walk is now a short scene with a choice of where to go (everyone has a favourite spot), the first walk with each girl gives closeness + ✦30, walking with everyone gives a free Christmas pull, and the walk ends back on the event page */
const XW_SPOTS=[["tree","🎄 ต้นคริสต์มาสยักษ์หน้าห้าง"],["cocoa","☕ ร้านโกโก้ร้อนริมคูเมือง"],["bridge","🌉 สะพานนวรัฐ ดูไฟสะท้อนน้ำปิง"]];
const XW_FAV={kati:"cocoa",mali:"tree",rin:"bridge",ploy:"bridge",fah:"cocoa",prod_B:"tree",pailin:"bridge"};
const XW_RE={
 kati:{tree:[["happy","ต้นสูงเท่าหลังคาค่ายสองชั้นเลยค่ะ! หนูขอยืนตรงนี้แป๊บนึงนะคะ อยากจำไว้"]],
  cocoa:[["happy","อุ่นจังค่ะ… หนูไม่ค่อยได้นั่งเฉย ๆ แบบนี้เลย ปกติเวลานี้ต้องวิ่งรอบค่ายแล้ว"],["flustered","วันนี้ขอนั่งต่ออีกนิดได้ไหมคะ ผู้จัดการ"]],
  bridge:[["happy","ไฟสะท้อนน้ำปิงเป็นสาย ๆ เลยค่ะ เหมือนเชือกกระโดดสีทอง …หนูคิดเรื่องซ้อมอีกแล้ว ขอโทษค่ะ"]]},
 mali:{tree:[["happy","ถ่ายให้มะลิหน่อยค่า~ มุมนี้ ๆ ย่อเข่านิดนึง… โอ๊ย ผู้จัดการถ่ายหัวมะลิขาดอีกแล้ว!"],["flustered","…แต่ใบที่เบลอ ๆ ใบนี้ มะลิชอบที่สุดเลยนะ"]],
  cocoa:[["happy","โกโก้ใส่มาร์ชเมลโลว์ห้าก้อนค่า~ มะลินับแล้ว ของผู้จัดการได้สี่ ไม่ยุติธรรม!"]],
  bridge:[["flustered","ลมแม่น้ำเย็นจัง… ขอเดินชิดอีกนิดได้ไหมค้า~ แค่กันลมเฉย ๆ"]]},
 rin:{tree:[["happy","ลูกบอลบนต้นนี้มีสามสี สีแดงมากกว่าสีทองสิบสองลูก …ฉันชอบที่มันไม่เท่ากัน"]],
  cocoa:[["happy","แก้วละหกสิบห้าบาท คิดจากต้นทุนแล้วแพงไปสามเท่า …แต่ฉันจะสั่งแก้วที่สอง"]],
  bridge:[["happy","ไฟบนสะพานกับไฟในน้ำ นับได้เท่ากันพอดี ฉันชอบอะไรที่สมดุลแบบนี้"],["flustered","…เรายืนตรงนี้สองคน เงาในน้ำก็สองคนเหมือนกัน"]]},
 ploy:{tree:[["happy","คนถ่ายรูปเยอะไป พี่ยืนหลบมุมนี้ก็พอ …ตรงนี้เห็นต้นไม้ครึ่งเดียว แต่เห็นคุณเต็ม ๆ"]],
  cocoa:[["happy","พี่ไม่กินหวาน …แก้วนี้ของคุณ พี่ขอจิบเดียวพอ"]],
  bridge:[["happy","ตรงนี้เงียบดี ได้ยินแต่เสียงน้ำ"],["flustered","ที่โคราชพี่ชอบไปนั่งริมลำตะคอง …ตรงนี้คล้ายกัน แต่มีคนนั่งข้าง ๆ"]]},
 fah:{tree:[["happy","ฟ้าจะปีนขึ้นไปแตะดาวบนยอด! …ล้อเล่น ยามมองมาแล้ว ไปเร็ว ๆ!"]],
  cocoa:[["happy","ร้อน! ร้อน! แต่อร่อย! ฟ้าขอแก้วใหญ่สุด ผู้จัดการจ่ายนะ!"],["flustered","…มือเย็นมะ? เอามาจับแก้วด้วยกันก็ได้ ฟ้าไม่ได้ใจดีหรอก แค่แก้วมันใหญ่"]],
  bridge:[["pout","ลมแม่น้ำ! หนาวกว่าเดิมอีก! ทำไมพามาตรงนี้!"]]},
 prod_B:{tree:[["happy","ไฟบนต้นนี้กะพริบรอบละเจ็ดวินาที ฉันนับไปสามสิบรอบแล้ว"],["flustered","…ปกติฉันนับเพราะใจไม่นิ่ง คืนนี้นับเพราะไม่อยากให้มันจบ"]],
  cocoa:[["happy","ยายชงโกโก้ใส่เกลือนิดนึงทุกปีใหม่ ร้านนี้ไม่ใส่ …แต่ดื่มกับคุณก็อร่อยพอกัน"]],
  bridge:[["happy","ราวสะพานมีเสาสี่สิบแปดต้น ฉันจะนับขากลับด้วย ถ้าคุณไม่รีบ"]]},
 pailin:{tree:[["happy","ต้นสูงประมาณสิบสองเมตร ฉันกะด้วยตาค่ะ ไม่ได้วัด …วันนี้ขอใช้ความรู้สึกบ้าง"]],
  cocoa:[["happy","พลอยชอบแบบไม่หวาน ฉันชอบหวานสุด ๆ ค่ะ อย่าไปบอกใครนะคะ"]],
  bridge:[["happy","น้ำปิงคืนนี้ไหลช้ากว่าปกติ หรือฉันเดินช้าลงเองก็ไม่รู้ค่ะ"],["flustered","ไม่ต้องตอบนะคะ ฉันรู้คำตอบแล้ว"]]}};
const XW_DUST=30,XW_BOND=4,XW_FAVB=3;
function xmasWalkScene(id){const L=xmasOf(G),first=!(L&&L.walk[id]),W=XMAS_WALK[id],nm=G.F[id]?G.F[id].name:"";
  const pick=sp=>({t:XW_SPOTS.find(x=>x[0]===sp)[1],fx:G=>{const L=xmasOf(G);if(!L)return;const fav=XW_FAV[id]===sp;if(first){add(G,id,"bond",XW_BOND+(fav?XW_FAVB:0));G.dust=(G.dust||0)+XW_DUST;}else if(fav&&!(L.wfav||{})[id]){L.wfav=L.wfav||{};L.wfav[id]=1;add(G,id,"bond",XW_FAVB);}L.walk[id]=1;save();},
    then:[...XW_RE[id][sp].map(([f,t])=>({n:id,f,l:"xmas",t})),{n:id,f:W[1][0],l:"xmas",t:W[1][1]},
      ...(XW_FAV[id]===sp?[{n:"nar",t:"ดูเหมือนตรงนี้จะเป็นที่โปรดของ"+nm}]:[]),
      ...(first?[{n:"nar",t:"ความสนิทกับ"+nm+" เพิ่มขึ้น · ได้เศษดาว ✦ "+XW_DUST}]:[])]});
  return [XN("ค่ำวันนั้น ถนนในตัวเมืองเชียงใหม่ประดับไฟทั้งสาย ลมหนาวพัดมาจากดอย","xmas_lights"),{n:id,f:W[0][0],l:"xmas",t:W[0][1]},
    {n:"nar",t:"จะพา"+nm+"ไปไหนดี?"},{choice:XW_SPOTS.map(([k])=>pick(k))}];}
const xmasTaniScene=()=>[XN("กลางดึก ที่ศาลข้างกอกล้วย มีหมวกซานต้าสีแดงวางอยู่บนศาล ไม่มีใครจำได้ว่าเอามาวาง","night"),
  XNPC("นางตานี","ข้าได้ยินเด็ก ๆ ร้องเพลงมาถึงที่นี่… ปีหน้า ข้าขอการ์ดใบหนึ่งได้ไหม ข้าไม่เคยมีใครเขียนจดหมายขอของจากข้าเลย","tani_xmas"),
  XN("เช้าวันรุ่งขึ้น กล้วยหน้าศาลสุกพร้อมกันทั้งเครือ")];
/* v1.91.326 (Man): no shrine yet? she still drops by once in the festival — a stranger under the banana leaves for a new camp,
   a few shy words for a camp that has met her (the shrine scene above still plays later if the shrine goes up in time) */
const xmasTaniPeek=G=>G.gh&&G.gh.on?[XN("กลางดึก มีหมวกซานต้าสีแดงห้อยอยู่ที่ก้านกล้วยข้างค่าย ไม่มีใครจำได้ว่าเอามาแขวน","night"),
  XNPC("นางตานี","เด็กพวกนั้นร้องเพลงเสียงดังมาถึงนี่… ข้าไม่ได้มาแอบฟังนะ แค่ผ่านมา","tani_xmas"),
  XNPC("นางตานี","หมวกนี่ใครทิ้งไว้ก็ไม่รู้ ข้าลองใส่ดูเฉย ๆ …อย่ามองนานสิ","tani_xmas"),
  XN("ลมหนาวพัดผ่าน ใบกล้วยไหว แล้วตรงนั้นก็ว่างเปล่า เหลือแต่กลิ่นธูปจาง ๆ ถ้ามีศาลให้นาง คงได้คุยกันนานกว่านี้")]
 :[XN("คืนนั้นตอนเดินกลับเข้าค่าย ได้ยินเสียงกระดิ่งเบา ๆ ดังมาจากกอกล้วยหลังค่าย","night"),
  XN("ใต้ใบกล้วยมีหญิงสาวผมยาวสวมหมวกซานต้ายืนอยู่ นางมองมาทางนี้แล้วยิ้ม"),
  XNPC("หญิงสาวที่กอกล้วย","เพลงของเด็ก ๆ วันนี้เพราะดีนะ… ฝากขอบใจพวกเขาด้วย","tani_xmas"),
  XN("พอกะพริบตา ตรงนั้นเหลือแค่หมวกสีแดงห้อยอยู่กับก้านกล้วย"),
  {n:"coach",l:"xmas",t:"เอ็งยืนมองกอกล้วยทำไม? …ตอนกลางคืนเลี่ยงตรงนั้นไว้หน่อยก็ดี"}];

/* ---------- mini-game: hand each kid the gift on their card ---------- */
const XG_ITEMS=[["🧸","ตุ๊กตาหมี"],["🚗","รถบังคับ"],["🥊","นวมมวย"],["🖍","สีเทียน"],["⚽","ลูกบอล"],["📚","หนังสือนิทาน"],["🪁","ว่าว"],["🎸","กีตาร์ของเล่น"],["🦖","ไดโนเสาร์"]];
const XG_KIDS=["น้องต้นข้าว ป.1","น้องแพรวา ป.2","น้องบอส ป.3","น้องใบเตย ป.1","น้องกาย ป.4","น้องมุก ป.2","น้องเก่ง ป.5","น้องน้ำหวาน ป.3","น้องปัน ป.6","น้องโอบอุ่น ป.1","น้องเจได ป.4","น้องข้าวหอม ป.2","น้องไอติม ป.3","น้องภูผา ป.5"];
const XG_CHEER={kati:"เก่งมากค่ะ! อีกนิดเดียว!",mali:"น้องยิ้มแล้ว~ ต่อเลย ๆ!",rin:"อัตราตรงใจตอนนี้สูงมาก รักษาไว้",ploy:"…ดี ต่อไป",fah:"คอมโบ! ฟ้าบอกแล้วว่าเราเก่ง!",prod_B:"ฉันนับไว้ ตรงติดกันแล้ว",pailin:"ข้อมูลดีมากค่ะ"};
const XG={st:null,
  start(done,o){const L=xmasOf(G);this.st={hard:!!(o&&o.hard),t0:0,left:60,score:0,combo:0,best:0,served:0,miss:0,kid:null,done,over:false,cheer:null,cheerT:0,tick:null};
    let el=document.getElementById("xmg");if(!el){el=document.createElement("div");el.id="xmg";el.className="xmg";document.body.appendChild(el);}
    el.onclick=e=>{const b=e.target.closest("[data-xg]");if(!b)return;const v=b.dataset.xg;if(v==="go")this.begin();else if(v==="end")this.finish();else this.pick(+v);};
    this.draw();try{AU.startMusic&&AU.startMusic("xmas");}catch(e){}},
  begin(){const S=this.st;S.t0=performance.now();S.phase="live";this.next();S.tick=setInterval(()=>this.step(),100);this.draw();},
  boxesFor(t){return this.st&&this.st.hard?6:t<20?3:t<40?4:5;}, /* Man (3 Dec 2026): easier — five boxes at the end, kids wait longer, picture wishes until 45 s, tiers 250/600/900 */
  next(){const S=this.st,el=performance.now()-S.t0,t=el/1000,n=this.boxesFor(t),want=Math.floor(Math.random()*XG_ITEMS.length);
    const pool=XG_ITEMS.map((_,i)=>i).filter(i=>i!==want).sort(()=>Math.random()-.5).slice(0,n-1);pool.splice(Math.floor(Math.random()*n),0,want);
    S.kid={name:XG_KIDS[Math.floor(Math.random()*XG_KIDS.length)],want,boxes:pool,text:S.hard||t>=45,pat:S.hard?Math.max(2,3.4-t*.025):Math.max(3.6,6.5-t*.04),born:performance.now(),mood:""};},
  step(){const S=this.st;if(!S||S.over)return;const now=performance.now();S.left=Math.max(0,60-(now-S.t0)/1000);
    if(S.kid&&(now-S.kid.born)/1000>S.kid.pat){S.miss++;S.combo=0;AU.sfx("miss");this.next();}
    if(S.cheer&&now>S.cheerT)S.cheer=null;
    if(S.left<=0){this.end();return;}this.tick();},
  /* every 100 ms only the clock and the kid's patience bar change — the rest is rebuilt when the kid, score or cheer changes,
     so the enter animations play once instead of restarting ten times a second */
  tick(){const S=this.st,el=document.getElementById("xmg");if(!S||!el)return;const key=(S.kid?S.kid.born+S.kid.mood:"")+"|"+S.score+"|"+(S.cheer?S.cheerT:"");
    if(key!==S.key){S.key=key;this.draw();return;}const K=S.kid;
    const c=el.querySelector(".xmg-clock");if(c)c.textContent="⏱ "+Math.ceil(S.left);
    const b=el.querySelector(".xmg-pat");if(b&&K)b.style.setProperty("--v",Math.round(Math.max(0,1-(performance.now()-K.born)/1000/K.pat)*100)+"%");},
  pick(i){const S=this.st;if(!S||S.over||!S.kid)return;const K=S.kid,now=performance.now();
    if(K.boxes[i]===K.want){const pf=Math.max(0,1-(now-K.born)/1000/K.pat);S.combo++;S.best=Math.max(S.best,S.combo);S.served++;
      S.score+=10+Math.min(S.combo,S.hard?20:10)*2+Math.floor(pf*10);AU.sfx(S.combo%5===0?"level":"ui");
      if(S.combo%5===0){const C=xmasWalkers(G).filter(id=>XG_CHEER[id]);const id=C[Math.floor(Math.random()*C.length)]||"kati";S.cheer={id,t:XG_CHEER[id]};S.cheerT=now+1800;}
      this.next();}
    else{S.combo=0;S.score=Math.max(0,S.score-(S.hard?15:5));K.born-=1000;AU.sfx("miss");K.mood="wrong";setTimeout(()=>{if(S.kid===K)K.mood="";},300);}
    this.draw();},
  end(){const S=this.st;S.over=true;clearInterval(S.tick);S.kid=null;this.draw();},
  finish(){const S=this.st;const el=document.getElementById("xmg");if(el)el.remove();this.st=null;try{AU.startMusic("hub");}catch(e){}if(S&&S.done)S.done(S);},
  draw(){const S=this.st,el=document.getElementById("xmg");if(!S||!el)return;
    if(!S.phase&&S.hard){el.innerHTML=xhIntroHTML();return;}
    if(S.over&&S.hard){el.innerHTML=xhOverHTML(S);return;}
    if(!S.phase){el.innerHTML=`<div class="xmg-card px"><h2>🎁 แจกของขวัญ</h2><p>เด็ก ๆ จะเดินมาทีละคนพร้อมการ์ดของที่อยากได้ แตะกล่องที่ตรงกับการ์ดให้ไวที่สุด</p>
      <ul class="xmg-rules"><li>ตรงติดกันได้คอมโบ คะแนนพุ่ง</li><li>เด็กรอได้ไม่นาน ช้าไปจะงอนแล้วเดินไป</li><li>ช่วงท้ายการ์ดเป็นตัวหนังสือ ต้องอ่านเอง</li><li>60 วินาที</li></ul>
      <div class="xmg-tiers">${XMAS_TIERS.map((t,i)=>{const got=((xmasOf(G)||{}).tier||0)>i;return `<div class="${got?"got":""}"><b>${t.min}+ · ${t.n}</b><span>${got?`ได้แล้ว ✓ · เล่นซ้ำวันใหม่ ✦${t.re}`:`✦${t.dust}${XT_REW[i]?" · "+XT_REW[i]:""}`}</span></div>`;}).join("")}</div>
      <button class="btn primary big" data-xg="go">เริ่มแจก! ▸</button></div>`;return;}
    if(S.over){const k=xmasTierOf(S.score),T=XMAS_TIERS[k-1];
      el.innerHTML=`<div class="xmg-card px"><h2>${T?`🎄 ${T.n}`:"ยังแจกไม่ครบ…"}</h2><p class="xmg-big num">${S.score}</p>
       <p class="meta">แจกตรงใจ ${S.served} คน · คอมโบสูงสุด ${S.best} · เด็กงอน ${S.miss} คน</p>${T?"":`<p class="meta">ต้องได้ ${XMAS_TIERS[0].min} คะแนนขึ้นไป · รอบนี้ไม่นับ ลองใหม่ได้เลย</p>`}
       ${(()=>{const R=xmasGain(S.score);if(!R||!T)return "";const got=[...(R.dust?[`✦ เศษดาว ${R.dust}`]:[]),...R.it];
         return `<div class="xmg-rew"><b>ได้รับ</b>${got.length?got.map(x=>`<div>${x}</div>`).join(""):`<div class="meta">${R.fresh?"—":"วันนี้รับเศษดาวไปแล้ว พรุ่งนี้มาแจกใหม่ได้อีก"}</div>`}
          ${R.next?`<small>อีก ${R.next.min-S.score} คะแนน ถึงขั้น “${R.next.n}” → ${XT_REW[R.k]||"✦"+R.next.dust}</small>`:""}</div>`;})()}
       <button class="btn primary big" data-xg="end">ไปต่อ ▸</button></div>`;return;}
    const K=S.kid,fr=K?Math.max(0,1-(performance.now()-K.born)/1000/K.pat):0,[ic,nm]=K?XG_ITEMS[K.want]:["",""];
    S.key=(K?K.born+K.mood:"")+"|"+S.score+"|"+(S.cheer?S.cheerT:"");
    el.innerHTML=`<div class="xmg-top"><span class="num xmg-clock">⏱ ${Math.ceil(S.left)}</span><b class="num">${S.score}</b><span class="xmg-combo${S.combo>=5?" hot":""}">คอมโบ ×${S.combo}</span></div>
     ${K?`<div class="xmg-kid ${K.mood}"><small>${esc(K.name)}</small><div class="xmg-wish">${K.text?`<b class="xmg-txt">${nm}</b>`:`<span class="xmg-ic">${ic}</span><b>${nm}</b>`}</div><i class="xmg-pat" style="--v:${Math.round(fr*100)}%"></i></div>`:""}
     ${S.cheer?`<div class="xmg-cheer"><img src="${faceSrc(S.cheer.id,"happy","casual")}" alt=""><span>${esc(S.cheer.t)}</span></div>`:""}
     <div class="xmg-boxes n${K?K.boxes.length:0}">${K?K.boxes.map((b,i)=>`<button data-xg="${i}" aria-label="${XG_ITEMS[b][1]}"><span class="xmg-bow"></span><span class="xmg-ic">${XG_ITEMS[b][0]}</span></button>`).join(""):""}</div>`;}};

/* ---------- flow ---------- */
function xmasRun(){const L=xmasOf(G);if(!L||!xmasCan(G))return;UI.modal=null;
  const go=()=>XG.start(S=>xmasResult(S));
  if(!L.intro)xmasOpening(()=>{L.intro=1;save();go();});
  else playScene(xmasAgain(),go,{bg:"xmas_school",look:"casual"});}
function xmasResult(S){const L=xmasOf(G);if(!L)return;const k=xmasTierOf(S.score);
  if(!k){render();toast("ยังแจกไม่ครบ ลองใหม่ได้เลย รอบนี้ไม่นับ");return;}
  const gw=xgangOpen(),fresh=L.day!==todayStr();if(fresh)L.gdays=xgDays(L)+1;L.runs++;L.day=todayStr();L.best=Math.max(L.best,S.score);if(fresh)xpAdd(G,Math.min(300,Math.floor(S.score/10)),"แจกของขวัญ");const was=L.tier;let dust=0;const msg=[];
  if(k>was){for(let i=was;i<k;i++)dust+=XMAS_TIERS[i].dust;L.tier=k;
    if(k>=3&&was<3){G.xmasFree=(G.xmasFree||0)+1;msg.push("สุ่มตู้คริสต์มาสฟรี 1 ครั้ง");}}
  else dust=fresh?XMAS_TIERS[k-1].re:0;
  if(Math.max(k,L.tier||0)>=2&&!L.dress){L.dress=1;L.dressNew=1;msg.push("ชุดคริสต์มาส");xmasNewLook(xmasWalkers(G).filter(id=>!(L.dp||{})[id]));}
  if(!gw&&xgangOpen())msg.push("🎅 ล้อมจับซานต้าปลอมเปิดแล้ว!");
  G.dust=(G.dust||0)+dust;save();
  const tail0=()=>{if(!gw&&xgangOpen())toast("🎅 ล้อมจับซานต้าปลอมเปิดแล้ว!");
    if(xmasTani(G)&&!L.tani){L.tani=1;save();playScene(xmasTaniScene(),rest,{bg:"night",look:"xmas"});return;}
    if(!xmasTani(G)&&!L.taniPeek&&L.runs>=2){L.taniPeek=1;save();playScene(xmasTaniPeek(G),rest,{bg:"night",look:"xmas"});return;}
    rest();};
  const rest=()=>{
    if(L.dressNew){L.dressNew=0;save();UI.modal={type:"xdress",next:k>=3};render();return;}
    if(k>=3){UI.modal={type:"xmaswalk"};}render();};
  const tail=()=>{if(!L.party){L.party=1;save();playScene(xmasParty(G),tail0,{bg:"camp_night",look:"xmas"});}else tail0();};
  if(k>was){const steps=[];for(let i=Math.max(0,was);i<k;i++)steps.push(...XMAS_END[i]());playScene(steps,tail,{bg:"xmas_school",look:"casual"});}
  else playScene([XN(XMAS_SHORT[k-1],"xmas_school")],tail,{bg:"xmas_school",look:"casual"});}
function xmasWalkHTML(){const L=xmasOf(G);if(!L)return "";const W=xmasWalkers(G);
  const left=W.filter(id=>!L.walk[id]).length;
  return `<h2>🎄 เดินดูไฟในเมือง</h2><p class="meta">ค่ำนี้ถนนในตัวเมืองประดับไฟทั้งสาย ชวนใครไปเดินด้วยดี?</p>
   <ul class="xwrew"><li>💗 เดินครั้งแรกกับแต่ละคน: ความสนิทเพิ่ม + ✦ ${XW_DUST}</li><li>📍 แต่ละคนมีที่โปรด พาไปถูกที่สนิทกันเพิ่มอีก</li><li>🎄 เดินครบทุกคน: สุ่มตู้คริสต์มาสฟรี 1 ครั้ง${L.wall?" · ได้แล้ว ✓":left?` · เหลืออีก ${left} คน`:""}</li></ul>
   ${L.dress?"":`<p class="xwdp">🎄 เดินครบ ${XW_NEED} วัน (วันละครั้ง) กับใคร ได้ชุดคริสต์มาสของคนนั้น</p>`}
   <div class="xmw">${W.map(id=>{const n=Math.min(XW_NEED,(L.wn||{})[id]||0),dd=xmasDressed(id),tdy=(L.wd||{})[id]===todayStr();
     return `<button class="px" data-act="xmaswalk" data-v="${id}">${`<img src="${faceSrc(id,"happy","xmas")}" alt="">`}<b>${esc(G.F[id].name)}</b>${L.dress?(L.walk[id]?'<small class="meta">เดินด้วยแล้ว</small>':""):dd?'<small class="goldt">ได้ชุดแล้ว ✓</small>':`<small class="${tdy?"meta":"goldt"}">เดต ${n}/${XW_NEED}${tdy?" · วันนี้เดินแล้ว":""}</small>`}</button>`;}).join("")}</div>`;}
/* v1.91.318 (Man): unlocking the girls' Christmas outfits gets its own popup that says where to change them (a toast was easy to miss) */
function xDressHTML(){const L=xmasOf(G);if(!L)return "";const one=UI.modal&&UI.modal.one,ids=one?[one]:xmasWalkers(G).slice(0,7);
  if(one){const f=G.F[one],ring=LOY_SP.includes(one);return `<h2>🎄 ได้ชุดคริสต์มาสของ${esc(f.name)}แล้ว!</h2><div class="xdr"><img src="${faceSrc(one,"happy","xmas")}" alt="${esc(f.name)}"></div>
   <p>เดินดูไฟด้วยกันครบ ${XW_NEED} วัน</p><ul class="xwrew">${ring?`<li>🥊 <b>ชุดชกบนเวที</b> · โปรไฟล์${esc(f.name)} › แท็บ “ชุด” › ชุดซานต้าคริสต์มาส${f.camp==="player"?"":` <small class="meta">(ใส่ได้เมื่ออยู่ในค่าย)</small>`}</li>`:""}
    <li>🖼 <b>ภาพในฉากและโปรไฟล์</b> · ปุ่ม “คริสต์มาส” ใต้รูปในโปรไฟล์</li></ul>
   <div class="row"><button class="btn primary" data-act="xdressall" data-v="${one}">ใส่เลย</button><button class="btn ghost" data-act="xdressok">ไว้ทีหลัง</button></div>`;}
  const go=ids.find(id=>G.F[id].camp==="player"&&LOY_SP.includes(id))||ids.find(id=>G.F[id].camp==="player")||ids[0];
  return `<h2>🎄 ได้ชุดคริสต์มาสของสาว ๆ แล้ว!</h2><div class="xdr">${ids.map(id=>`<img src="${faceSrc(id,"happy","xmas")}" alt="${esc(G.F[id].name)}">`).join("")}</div>
   <p>ปลดให้ทุกคนพร้อมกันในครั้งเดียว ใส่ได้สองแบบ</p>
   <ul class="xwrew"><li>🥊 <b>ชุดชกบนเวที</b> · ตัวละคร › แตะนักมวย › แท็บ “ชุด” › ชุดซานต้าคริสต์มาส <small class="meta">(กาติ มะลิ ริน พลอย ฟ้า ที่อยู่ในค่าย)</small></li>
    <li>🖼 <b>ภาพในฉากและโปรไฟล์</b> · ปุ่ม “คริสต์มาส” ใต้รูปในโปรไฟล์</li></ul>
   <div class="row"><button class="btn primary" data-act="xdressall">ให้ทุกคนใส่เลย</button><button class="btn" data-act="xdressgo" data-v="${go}">เลือกทีละคน</button><button class="btn ghost" data-act="xdressok">ไว้ทีหลัง</button></div>`;}
Object.assign(ACT,{
  evxmas:()=>xmasRun(),
  xdressgo:d=>{const id=d.v,f=G.F[id];UI.tab="people";ACT.fighter({id,v:f&&f.camp==="player"&&f.canon&&KIT_MASK[id]?"look":undefined});ACT.plook({v:"xmas"});},
  xdressall:d=>{let n=0;for(const id of (d&&d.v?[d.v]:xmasWalkers(G))){const f=G.F[id];if(!f||!xmasDressed(id))continue;let did=0;
      if(f.camp==="player"&&LOY_SP.includes(id)&&outfitOk(G,f,"xmas")){f.outfit="xmas";did=1;}
      if(f.canon||(f.camp==="player"&&CHAMP_IDS.includes(id))||id==="prod_B"||id==="pailin"){G.pLook=G.pLook||{};G.pLook[id]="xmas";did=1;}if(id==="prod_B"||id==="pailin"){xlOutOf(id);G.xlOut[id]="xmas";}if(did&&G.newLook)delete G.newLook[id];n+=did;}
    save();toast(`🎄 ใส่ชุดคริสต์มาสแล้ว ${n} คน · เปลี่ยนกลับได้ที่โปรไฟล์`);ACT.xdressok();},
  xdressok:()=>{const M=UI.modal||{},nx=M.next;UI.modal=nx?{type:"xmaswalk"}:null;if(M.one){xopenHub();return;}render();},
  xmasintro:()=>{UI.modal=null;xmasOpening(()=>render());},
  xmasend:d=>{const k=+d.v;UI.modal=null;const steps=[];for(let i=0;i<k;i++)steps.push(...XMAS_END[i]());playScene(steps,()=>render(),{bg:"xmas_school",look:"casual"});},
  xmasparty:()=>{UI.modal=null;playScene(xmasParty(G),()=>render(),{bg:"camp_night",look:"xmas"});},
  xmaswalkopen:()=>{UI.modal={type:"xmaswalk"};render();},
  xmaswalk:d=>{const L=xmasOf(G);if(!L||!XMAS_WALK[d.v]||!G.F[d.v])return;UI.modal=null;playScene(xmasWalkScene(d.v),()=>{
    {const id=d.v,td=todayStr();L.wd=L.wd||{};L.wn=L.wn||{};if(L.wd[id]!==td){L.wd[id]=td;L.wn[id]=(L.wn[id]||0)+1;}
     if(!xmasDressed(id)&&L.wn[id]>=XW_NEED){L.dp=L.dp||{};L.dp[id]=1;xmasNewLook([id]);save();UI.modal={type:"xdress",one:id};render();return;}save();}
    if(!L.wall&&xmasWalkers(G).every(id=>L.walk[id])){L.wall=1;G.xmasFree=(G.xmasFree||0)+1;save();toast("🎄 เดินดูไฟครบทุกคนแล้ว! ได้สุ่มตู้คริสต์มาสฟรี 1 ครั้ง");}
    xopenHub();},{bg:"xmas_lights",look:"xmas"});}});

/* ---------- the Christmas gacha machine (xg:1) — 20 Dec – 4 Jan, cards stay in the album for good ---------- */
const XG_COST=30,XG_PITY=10,XG_HINT="ได้จากตู้คริสต์มาส (ช่วงเทศกาล 4 ธ.ค. – 4 ม.ค.)";
const XT=(n,f,t)=>({n,f,l:"xmas",t}),XNa=t=>({n:"nar",t}),XB=(f,t)=>({n:"prod_B",f,l:"xmas",t}),XPl=(f,t)=>({n:"pailin",f,l:"xmas",t});
Object.assign(CARDS,{
 xg_kati_r:{c:"kati",r:"R",xg:1,t:"ห่อแบบพันมือ",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ปาร์ตี้คืนนั้นมีจับฉลากแลกของขวัญ กะทิห่อของของตัวเองเสร็จก่อนใคร กระดาษห่อพันรอบกล่องเป็นชั้น ๆ แน่นเปรี๊ยะ"),
  XT("kati","happy","หนูพันแบบพันมือก่อนชกค่ะ สามรอบข้อมือ สองรอบสันหมัด ไขว้ตรงกลาง ไม่หลุดแน่นอน!"),
  XNa("สิบนาทีต่อมา ครูแดงที่จับได้กล่องนั้นพยายามแกะด้วยฟัน"),
  XT("kati","flustered","…ผู้จัดการคะ ช่วยหาคัตเตอร์ให้ครูหน่อยค่ะ แน่นไปนิดนึง")]},
 xg_mali_r:{c:"mali",r:"R",xg:1,t:"จิงเกิลเบลล์ลูกทุ่ง",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ลำโพงบลูทูธของป้าแต๋วเปิดเพลงจิงเกิลเบลล์ มะลิยืนฟังสองท่อน แล้วคว้าไมค์คาราโอเกะ"),
  XT("mali","happy","ท่อนนี้ต้องลากเสียงแบบลูกทุ่งค่ะ~ จิ๊งเกิ้ลเบ๊ลล์ จิ๊งเกิ้ลเบ๊ลล์ เอ้อเอิงเงย~"),
  XNa("ทั้งค่ายร้องตาม ป้าแต๋วหัวเราะจนต้องนั่งลงข้างเตาหมูกระทะ"),
  XT("mali","flustered","ผู้จัดการคะ ถ้ามีคนอัดคลิปไว้ ช่วยบอกเขาว่าอย่าส่งให้แม่มะลินะคะ แม่จะเอาไปลงกลุ่มไลน์หมู่บ้าน")]},
 xg_rin_r:{c:"rin",r:"R",xg:1,t:"ซานต้าต้องเป็นทีม",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ปาร์ตี้ใกล้เลิก รินนั่งคิดเลขอยู่บนโต๊ะที่เหลือแต่เศษกระดาษห่อของ เขากวางเรนเดียร์บนหัวสั่นทุกครั้งที่เธอกดเครื่องคิดเลข"),
  XT("rin","happy","เด็กทั่วโลกราวสองพันล้านคน คืนเดียว ซานต้าต้องแจกของสองหมื่นกว่าชิ้นต่อวินาที"),
  XT("rin","happy","สรุปได้ข้อเดียว ซานต้าคนเดียวทำไม่ได้ ต้องเป็นทีม"),
  XT("rin","flustered","…เหมือนค่ายเรา ไม่ได้หมายความว่าซึ้งนะ เป็นข้อสรุปทางคณิตศาสตร์")]},
 xg_ploy_r:{c:"ploy",r:"R",xg:1,t:"หมวกกับเปียสองข้าง",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("หมวกซานต้าของพลอยหลุดทุกครั้งที่เธอก้มคีบหมู เพราะเปียสองข้างหนักกว่าหมวก"),
  XT("ploy","pout","…หมวกนี่ไม่ได้ทำมาสำหรับคนผมยาว"),
  XNa("ป้าแต๋วเดินมาข้างหลัง หยิบกิ๊บสีแดงสองตัวจากกระเป๋าเสื้อ ติดหมวกเข้ากับเปียทั้งสองข้าง"),
  XT("ploy","flustered","…ขอบคุณค่ะป้า แม่ที่โคราชก็เคยติดให้แบบนี้")]},
 xg_fah_r:{c:"fah",r:"R",xg:1,t:"ซานต้าเตะสูง",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("มีคนท้าให้ซานต้าโชว์ท่ามวยกลางปาร์ตี้ ฟ้าลุกขึ้นทันที"),
  XT("fah","happy","ดูดี ๆ นะ! เตะก้านคอฉบับซานต้า!"),
  XNa("หมวกซานต้าของฟ้าลอยขึ้นไปติดยอดต้นสนหน้าค่ายพอดี เหมือนจงใจ ทั้งค่ายปรบมือ"),
  XT("fah","flustered","…ตั้งใจ! ฟ้าตั้งใจเตะหมวกขึ้นไปอยู่ข้างดาว! ใครบอกว่าพลาดโดนศอก!")]},
 xg_coach_r:{c:"coach",r:"R",xg:1,face:"coach_xmas_face",t:"หนวดสำรอง",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("กลับถึงค่ายตอนค่ำ ครูแดงถอดชุดซานต้าพับใส่กล่อง แต่หนวดขาวปลอมไม่ได้อยู่ในกล่อง"),
  {n:"coach",t:"หนวดเหรอ ข้าทิ้งไปแล้ว ใครจะเก็บของบ้า ๆ แบบนั้น"},
  XNa("ตอนครูแดงล้วงหาไฟแช็กจุดยากันยุง ขนสีขาวปุยหนึ่งกระจุกโผล่ออกมาจากกระเป๋าเสื้อ"),
  {n:"coach",t:"…เผื่อปีหน้าเว้ย ลุงจันทร์หลังยังไม่หาย ไม่ใช่ข้าชอบนะ"}]},
 xg_kati_sr:{c:"kati",r:"SR",xg:1,t:"ถุงแดงใต้เตียง",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("ก่อนปาร์ตี้ คุณเดินผ่านห้องกะทิ ประตูแง้มอยู่ ถุงผ้าสีแดงใบใหญ่โผล่ออกมาจากหีบไม้ใต้เตียง"),
  XT("kati","flustered","อ๊ะ! ผู้จัดการ! อย่าเพิ่งดูค่ะ! …ก็ได้ เข้ามาเถอะ แต่ห้ามบอกใครนะ"),
  XT("kati","happy","หนูเก็บเงินรางวัลไฟต์ไว้นิดหน่อยทุกเดือน ซื้อของขวัญให้ทุกคนในค่ายค่ะ ถุงมือไหมพรมให้พี่พลอย อันนี้หนูถักเอง สมุดเล่มใหม่ให้ริน ผ้าพันมือสีชมพูให้ฟ้า…"),
  XT("kati","flustered","แล้วก็หมวกซานต้าใบนี้ หนูเย็บเองค่ะ ให้ครูแดง เพราะชุดของโรงเรียนต้องคืน …แต่เย็บเบี้ยวไปข้างนึง"),
  {choice:[{t:"\"เบี้ยวแบบนี้แหละ ครูชอบแน่\"",fx:G=>add(G,"kati","bond",3),then:[XT("kati","happy","จริงเหรอคะ! งั้นหนูจะไม่เลาะแก้แล้ว ให้ครูรู้ว่าทำเองจริง ๆ")]},
   {t:"ช่วยกะทิห่อของที่เหลือ",fx:G=>add(G,"kati","bond",2),then:[XNa("คุณกับกะทินั่งห่อของบนพื้นห้องจนเกือบสองทุ่ม เธอพันริบบิ้นแน่นจนต้องใช้กรรไกรตัดทุกเส้น")]}]},
  XT("kati","flustered","…ส่วนของผู้จัดการอยู่ก้นถุงค่ะ ห้ามคลำหานะ!")]},
 xg_mali_sr:{c:"mali",r:"SR",xg:1,t:"นกกระดาษหนึ่งพันตัว",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ดึกแล้ว ปาร์ตี้เลิกไปนาน มะลิยังนั่งขัดสมาธิอยู่บนเสื่อหน้าค่าย พับนกกระดาษตัวแล้วตัวเล่า"),
  XT("mali","happy","ที่โรงเรียนวันนี้ มะลิสอนน้อง ๆ พับนกค่ะ พับเพลินจนหยุดไม่ได้เลย~"),
  XT("mali","pout","ตอนเด็ก ๆ แม่บอกว่าพับครบพันตัวจะได้หนึ่งคำอธิษฐาน แต่มะลิไม่เคยพับครบสักที ต้องช่วยแม่ร้อยมาลัยไปขายก่อนทุกที"),
  {choice:[{t:"นั่งลงช่วยมะลิพับ",fx:G=>add(G,"mali","bond",3),then:[XNa("คุณพับนกเบี้ยว ๆ ได้สามสิบตัว มะลิเก็บทุกตัวใส่โถเดียวกับของเธอ ไม่คัดทิ้งเลยสักตัว")]},
   {t:"ถามว่าปีนี้จะอธิษฐานอะไร",fx:G=>add(G,"mali","bond",2),then:[XT("mali","flustered","ความลับค่ะ~ บอกได้แค่ว่าเกี่ยวกับบ้านหลังใหม่ของแม่ที่ไชยา …กับอีกข้อนึง ห้ามถาม")]}]},
  XT("mali","flustered","ผู้จัดการคะ คืนนี้มะลิได้ของขวัญมากกว่าใครอีกนะ ไม่รู้ทำไม")]},
 xg_rin_sr:{c:"rin",r:"SR",xg:1,t:"การ์ดที่ไม่ได้คำนวณ",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ตอนทุกคนแย่งหมูกระทะกัน รินยืนอยู่ใต้ไฟกะพริบตรงมุมค่าย กอดการ์ดทำมือใบหนึ่งไว้แนบอก"),
  XT("rin","flustered","…เมื่อกลางวันน้อง ๆ ที่โรงเรียนทำการ์ดให้ครูแดง ฉันลองทำตาม ผลออกมาไม่สมมาตร ไม่ควรมีใครเห็น"),
  XT("rin","happy","แต่ตามสถิติ คนที่ได้รับการ์ดทำมือจะเก็บไว้นานกว่าการ์ดสำเร็จรูปราวสามเท่า ฉันเลย… ทำมาให้คุณ"),
  {choice:[{t:"เปิดอ่านต่อหน้ารินเลย",fx:G=>add(G,"rin","bond",3),then:[XNa("ข้างในเขียนตัวบรรจงว่า \"ขอบคุณที่ไม่เคยถามว่าทำไมฉันคิดเลขตลอดเวลา\" รินหันหน้าหนีจนเขากวางบนหัวสั่น")]},
   {t:"เก็บไว้เปิดคนเดียวทีหลัง",fx:G=>add(G,"rin","bond",2),then:[XT("rin","happy","…ทางเลือกที่ถูกต้อง ฉันจะได้ไม่ต้องอยู่ดูหน้าคุณตอนอ่าน")]}]},
  XT("rin","flustered","การ์ดใบนี้ฉันจะไม่บันทึกในตารางงาน")]},
 xg_ploy_sr:{c:"ploy",r:"SR",xg:1,t:"คริสต์มาสที่โคราช",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("พลอยยืนดูต้นคริสต์มาสหน้าห้างอยู่นาน มือถือแก้วโกโก้ร้อนที่ยังไม่ได้ดื่ม"),
  XT("ploy","happy","ที่โคราช บ้านพี่ไม่เคยมีต้นคริสต์มาส มีแต่ไฟกะพริบสายเดียวที่แม่พันรอบเสาบ้าน"),
  XT("ploy","pout","ปีที่พี่ไพลินไปกรุงเทพ ไฟสายนั้นเสียไปครึ่งหนึ่ง ไม่มีใครซ่อม"),
  {choice:[{t:"ซื้อไฟกะพริบหนึ่งสายให้พลอย",fx:G=>add(G,"ploy","bond",3),then:[XT("ploy","flustered","…พี่จะพันรอบเสาหน้าห้องพี่ ไม่ต้องมีต้นก็ได้")]},
   {t:"ชวนพลอยยืนดูต้นนี้ต่ออีกหน่อย",fx:G=>add(G,"ploy","bond",2),then:[XNa("พลอยดื่มโกโก้จนหมดแก้วโดยไม่พูดอะไร แต่ยืนใกล้คุณขึ้นอีกครึ่งก้าว")]}]},
  XT("ploy","flustered","ปีนี้ไฟของพี่ไม่ได้เสียแล้ว")]},
 xg_fah_sr:{c:"fah",r:"SR",xg:1,t:"ดาวบนยอดต้นสน",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ก่อนปาร์ตี้เริ่ม ต้นสนต้นเล็กหน้าค่ายมีไฟพันรอบแล้ว ขาดแต่ดาวบนยอด ฟ้าถือดาวกระดาษทองยืนเท้าสะเอว"),
  XT("fah","happy","บันไดไม้แค่นี้ ไม่ต้องมีใครจับ! ฟ้าขึ้นเอง! ต้นไม้สูงแค่นี้ เตะยังถึง!"),
  XNa("ฟ้าขึ้นไปถึงขั้นบนสุด บันไดไม้ก็เริ่มเอนไปทางเดียวกับฟ้า"),
  {choice:[{t:"ยืนจับบันไดไว้ข้างล่าง",fx:G=>add(G,"fah","bond",3),then:[XT("fah","flustered","จับให้แน่นนะ! ถ้าฟ้าตก นายต้องรับ! …ไม่ใช่ว่าอยากให้รับนะ!")]},
   {t:"ยกฟ้าขึ้นให้วางดาวจากพื้น",fx:G=>add(G,"fah","bond",2),then:[XT("fah","flustered","ฮะ!? เดี๋ยว! …ก็ได้ วางแล้ว! ปล่อยลงได้แล้ว! เดี๋ยวนี้!")]}]},
  XT("fah","happy","ดาวบนยอดคือฟ้า ไฟรอบต้นคือคนอื่น ๆ ยุติธรรมดี!")]},
 xg_by_sr:{c:"prod_B",r:"SR",xg:1,xlg:1,t:"วันที่ 24 ในสมุด",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("ใบหยกนั่งอยู่บันไดหน้าค่าย เปิดสมุดเล่มที่สิบสาม หน้าวันที่ 24 ธันวาคมยังว่าง"),
  XB("happy","ฉันจดทุกวันว่าซ้อมอะไร กี่ครั้ง วันนี้ฉันไม่ได้ซ้อม ฉันไม่รู้ว่าจะจดอะไร"),
  XB("flustered","ยายเคยบอกว่าวันไหนไม่มีอะไรให้นับ วันนั้นให้นับคนที่ยิ้มให้"),
  {choice:[{t:"\"งั้นนับวันนี้ดูสิ\"",fx:G=>add(G,"prod_B","bond",3),then:[XB("happy","สี่สิบสองคน บวกครูนุช บวกป้าแต๋ว บวกคนในค่าย …บวกคุณ")]},
   {t:"เขียนลงในสมุดให้เธอหนึ่งบรรทัด",fx:G=>add(G,"prod_B","bond",2),then:[XNa("คุณเขียนว่า \"วันนี้ใบหยกเป็นซานต้า\" ใบหยกอ่านแล้วไม่ลบ")]}]},
  XB("flustered","…หน้านี้ฉันจะไม่ฉีกทิ้ง")]},
 xg_pl_sr:{c:"pailin",r:"SR",xg:1,xlg:1,t:"ของขวัญที่ไม่มีข้อมูล",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("ไพลินยื่นกล่องเล็ก ๆ ห่อกระดาษสีเงินให้คุณ ใต้โบเขียนชื่อพลอยด้วยลายมือตัวเล็กมาก"),
  XPl("happy","ฝากให้พลอยหน่อยค่ะ อย่าบอกว่าใครให้"),
  XPl("flustered","ข้างในเป็นไฟกะพริบสายหนึ่ง แบบเดียวกับที่แม่เคยพันเสาบ้านที่โคราช …ฉันหาแบบเดิมไม่เจอ ข้อมูลในเน็ตไม่มี"),
  {choice:[{t:"\"ให้เองดีกว่านะ\"",fx:G=>add(G,"pailin","bond",3),then:[XPl("flustered","…ปีหน้าค่ะ ปีนี้ขอแค่ให้มันไปถึงก่อน")]},
   {t:"รับกล่องไว้เงียบ ๆ",fx:G=>add(G,"pailin","bond",2),then:[XNa("ไพลินพยักหน้าครั้งเดียว แล้วเดินกลับไปขึ้นรถตู้สีดำโดยไม่หันมา")]}]},
  XPl("happy","สุขสันต์วันคริสต์มาสค่ะ ผู้จัดการค่ายศิริชัย")]},
 xg_team_ssr:{c:"kati",r:"SSR",xg:1,t:"ซานต้าค่ายศิริชัย",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("คืนส่งท้ายปี ทุกคนนั่งล้อมวงหมูกระทะหน้าค่ายอีกรอบ ข้าง ๆ มีกล่องฉลากสีแดงหนึ่งใบ"),
  {n:"coach",l:"xmas",t:"จับฉลากแลกของขวัญ ใครได้ของไม่ถูกใจห้ามบ่นเว้ย ข้าซื้องบร้อยห้าสิบ"},
  XT("fah","happy","ฟ้าได้ของครูแดง! …ผ้าพันมือสองม้วน ครูคะ นี่ของซ้อม ไม่ใช่ของขวัญ!"),
  XT("rin","happy","ฉันได้ของมะลิ ดอกมะลิแห้งในขวดแก้ว ติดป้ายว่า \"กลิ่นค่ายเรา\" …ได้คะแนนเต็ม"),
  XT("ploy","flustered","…ของกะทิ ถุงมือไหมพรมถักเอง นิ้วโป้งข้างซ้ายยาวกว่าข้างขวานิดหน่อย พี่จะใส่ทุกวัน"),
  XT("mali","happy","มะลิได้ของริน! สมุดตารางซ้อม… แต่ข้างในเขียนว่า \"วันหยุด\" ทุกหน้าวันอาทิตย์ค่ะ~"),
  XT("kati","flustered","ส่วนหนูได้ของผู้จัดการค่ะ… หนูจะไม่บอกว่าเป็นอะไร หนูจะเก็บไว้"),
  {n:"coach",l:"xmas",t:"เอ้า ชิดกันหน่อย ข้าถ่ายให้ …ไม่ต้องให้ข้าเข้ารูปหรอก หน้าข้าทำกล้องพัง"},
  XNa("แฟลชกล้องโทรศัพท์ของครูแดงสว่างวาบ รูปหมู่รูปแรกในชุดซานต้าของสาว ๆ ค่ายศิริชัย ทุกคนชูสองนิ้ว ยกเว้นพลอยที่ชูครึ่งนิ้ว")]}});
Object.assign(CARD_ART,{xg_kati_sr:{f:"sr_xg_kati",at:1},xg_mali_sr:{f:"sr_xg_mali",at:1},xg_rin_sr:{f:"sr_xg_rin",at:1},xg_ploy_sr:{f:"sr_xg_ploy",at:1},xg_fah_sr:{f:"sr_xg_fah",at:2},
 xg_by_sr:{f:"sr_xg_by",at:1},xg_pl_sr:{f:"sr_xg_pl",at:1},xg_team_ssr:{f:"ssr_xg_team",at:8}});
const xmasPool=G=>Object.keys(CARDS).filter(k=>CARDS[k].xg&&cardOpen(G,k));
function xmasPull(G){const free=(G.xmasFree||0)>0;if((!xmasOn()&&!(free&&xmasPlay()))||(!free&&(G.dust||0)<XG_COST))return null;if(free)G.xmasFree--;else G.dust-=XG_COST;
  G.xgPity=(G.xgPity||0)+1;G.xgPulls=(G.xgPulls||0)+1;G.cards=G.cards||{};const pool=xmasPool(G),by=r=>pool.filter(k=>CARDS[k].r===r);
  const x=srand(G,(G.xgPity*191+G.xgPulls*13)|0),pity=G.xgPity>=XG_PITY;let r=pity?"SSR":gbRoll("xmas",x);if(r==="SSR")G.xgPity=0;
  let L=by(r);if(pity){const nw=L.filter(k=>!G.cards[k]);if(nw.length)L=nw;}if(!L.length)L=by("R");if(!L.length)L=by("N");const id=L[Math.floor(srand(G,G.xgPulls*97+7)*L.length)];
  const o=G.cards[id];let res;if(!o){G.cards[id]={n:1,lv:1,wk:absWeek(G),seen:false};res={id,isNew:true};}else{o.n=(o.n||1)+1;o.spare=(o.spare||0)+1;res={id,spare:o.spare,canUp:(o.lv||1)<3};}
  res.xmas=1;return res;}
function xmasGachaHTML(){const all=xmasPool(G).length;if(xmasSoon())return `<div class="gacha loyg xmg-box soon"><span><b class="goldt">ตู้คริสต์มาส</b> <small>เปิด 4 ธ.ค. ถึง 4 ม.ค. · การ์ดชุดคริสต์มาส ${all} ใบ · เก็บเศษดาวรอไว้ได้เลย</small></span><button class="btn sm" disabled aria-disabled="true">🔒 เปิด 4 ธ.ค.</button></div>`;
  if(!xmasOn())return "";const own=xmasPool(G).filter(k=>(G.cards||{})[k]).length,free=G.xmasFree||0;
  return `<div class="gacha loyg xmg-box"><span><b class="goldt">ตู้คริสต์มาส</b> <small>เปิดถึง 4 ม.ค. เท่านั้น · การ์ดชุดคริสต์มาส ${own}/${all} ใบ · การันตี SSR อีก ${Math.max(1,XG_PITY-(G.xgPity||0))} ครั้ง${free?` · สุ่มฟรี ${free} ครั้ง`:""}</small></span><button class="btn sm gold" data-act="gopen" data-v="xmas">🎄 ตู้คริสต์มาส ${free?"ฟรี":XG_COST+"✦"}</button></div>`;}

/* ---------- v1.91.288 (Man): the Christmas Day brawl with the Gold Helmet's fake Santas + Tum the reindeer thief ----------
   Both open once the school party is done (L.runs>0). The fake Santas: three bouts in a row from 25 Dec (once a real day),
   one girl per bout, lose and the night ends. Tum: one 2-round bout once a real day for the whole festival. No injuries (ev bouts). */
const xgangFrom=()=>xmasYr()+"-12-25";
/* v1.91.319 (Man): the round-up opens after three days of handing out gifts (the 25th was too late — everyone is busy that day); the 25th still opens it for everyone */
const xgDays=L=>L?(L.gdays!=null?L.gdays:(L.runs||0)):0,xgL=()=>typeof G!=="undefined"&&G?xmasOf(G):null;
/* v1.91.319 (Man): with the gift game replayable, the round-up opens once the gifts reach the top step ("นวมคู่แรก") on at least the second day of handing out gifts — keeps a reason to come back tomorrow; the 25th opens it for everyone */
/* v1.91.474 (Man, 15 Dec): PostHog showed 13 of 17 players hand out gifts on one day only, so the round-up never opened for them — reaching the top step is enough now */
const XG_DAYS=1,xgDaysLeft=()=>Math.max(0,XG_DAYS-xgDays(xgL()));
const xgangOpen=()=>!liveEvOff()&&(evTest()||(((xgL()||{}).tier||0)>=3&&xgDaysLeft()<=0)||todayStr()>=xgangFrom());
const xgNeed=()=>((xgL()||{}).tier||0)>=3?"พรุ่งนี้มาแจกของอีกวัน":"แจกของถึงขั้น “{t}”".replace("{t}",XMAS_TIERS[2].n);
const xgangReady=G=>{const L=xmasOf(G);return !!L&&L.runs>0&&xmasPlay()&&xgangOpen();};
const xgangHot=G=>{const L=xmasOf(G);return xgangReady(G)&&L.gday!==todayStr()&&!(L.grun&&!L.grun.done);};
const xtumReady=G=>{const L=xmasOf(G);return !!L&&L.runs>0&&xmasOn()&&L.tday!==todayStr();};
const xmasHot=G=>{const L=xmasOf(G);if(!L)return false;const t=todayStr();if(L.day===t||L.gday===t)return false; /* Man: the letter stops glowing once you have played something today */return xmasReady(G)||xgangHot(G);};
/* a bout left half-way (app closed mid-fight) never reaches its callback — sweep any leftover event foes before building new ones */
const xmasSweep=G=>{for(const k of Object.keys(G.F))if(/^q_evx/.test(k))delete G.F[k];};
function xmasFoe(G,f,kind,mul,name,sprite,id,lv,tint){const K=QK[kind],target=Math.max(6,thiefBase(G,f)*mul),t=Math.min(19.5,target),rng=mulberry32((G.seed^0x5a7a)+absWeek(G)*31+lv*7);const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);
  const o=baseFighter(id,{name,full:name,div:"X",camp:"quest",color:K.color,potential:t+2,a});o.vet=Math.min(12,Math.max(0,target-ovr(a)));
  o.nlsk=QSK.gang.slice(0,lv);o.sprite=sprite;if(tint!=null)o.tintHue=tint;o.kind=kind;o.grp="gang";o.lvl=campLv(G)+lv;o.fatigue=0;o.morale=70;G.F[id]=o;return id;}
const xmasPool2=()=>{const R=roster(G).filter(f=>!f.injury);return R.length?R:roster(G);};
const xSay=(id,f,t)=>G.F[id]&&G.F[id].canon?{n:id,f,l:"xmas",t}:{n:"nar",t:`${G.F[id]?G.F[id].name:""}ก้าวขึ้นเวที`};
/* the gang */
/* v1.91.288 (Man): the gang has been beaten before, so they don't call anyone out — they try to blend into the crowd and slip away,
   get spotted and cornered by the old city wall, and only then fight their way out. No ring: the bouts happen on the square itself.
   Man: run it like the Loy Krathong gauntlet he liked — nine helmets in Santa suits, three girls, three bouts each in a row,
   health and stamina only partly back between bouts, the next girl steps in when one falls; score tiers bronze / silver / gold (gold needs the boss). */
const XLAD=["gang1","gang1","gang2","gang2","gang3","gang3","gang4","gang6","gang5"];
const XSANTA={gang1:"ซานต้าปลอม หมวกแดง",gang2:"ซานต้าปลอม แจ็กเก็ตดำ",gang3:"ซานต้าปลอม หมวกดำแดง",gang4:"ซานต้าหมวกเงิน",gang6:"ซานต้าหมวกทองดำ",gang5:"เสี่ยหมวกทองคำ (ซานต้าทองคำ)"};
const XG_TAUNT={gang1:"ผมแค่ซานต้าธรรมดา! …ไม่เชื่อเหรอ ก็ได้ จะจับก็ต้องจับให้ได้ก่อน!",gang2:"แจ็กเก็ตหนังใต้ชุดซานต้ามันร้อนจะแย่อยู่แล้ว อย่าให้ต้องถอดนะเว้ย!",
 gang3:"รองหัวหน้าอย่างฉันไม่เคยวิ่งหนี! …เมื่อกี้แค่เดินเร็ว",gang4:"หมวกเงินใต้หมวกซานต้า ขัดมาทั้งคืนเพื่อคืนนี้ ห้ามมีรอยหมัด",
 gang6:"จะไปถึงตัวเสี่ยต้องผ่านมือขวาก่อน ชุดซานต้าไม่ได้ทำให้ฉันใจดีขึ้นหรอก"};
const XG_BOSS_IN=[{n:"nar",t:"ลูกน้องหมดแรงนั่งกองกับพื้นอิฐ เสี่ยหมวกทองคำกระชากเคราปลอมโยนทิ้ง กอดกล่องบริจาคไว้ใต้รักแร้แน่น"},
 {n:"npc",who:"เสี่ยหมวกทองคำ",img:"gang5_xmas",t:"ปีที่แล้วข้าแพ้ค่ายแกที่ริมน้ำ! คืนนี้ข้าไม่ยอมเสียกล่องให้อีกแล้ว!"}];
const XG_TIERS=[["gold","ทอง",1200,60,5000],["silver","เงิน",800,40,2000],["bronze","ทองแดง",400,20,0]];
const xgTier=(sc,boss)=>{for(const T of XG_TIERS)if(sc>=T[2]&&(T[0]!=="gold"||boss))return T;return null;};
const XGANG_REPLY={kati:"เงินนั้นของเด็ก ๆ ที่โรงเรียนค่ะ! คืนมาเดี๋ยวนี้!",mali:"ซานต้าที่ไหนเก็บเงินเด็กคะ~ มะลิจะส่งของขวัญเป็นศอกให้นะ",
 rin:"กล่องไม่มีเลขทะเบียนมูลนิธิ ไม่มีใบเสร็จ ผิดกฎหมายสามข้อ หนีไม่ทันแล้ว",ploy:"…ทางนั้นตัน ไม่ต้องวิ่ง",fah:"หนีอีกแล้วเหรอ! ฟ้าจะเตะหนวดหลุดให้ดูกลางลานเลย!",
 prod_B:"ฉันนับเงินที่พวกนายเก็บไปแล้ว สามหมื่นสองพันสี่ร้อยบาท ฉันจะเอาคืนให้ครบ",pailin:"ข้อมูลบอกว่าซานต้าของจริงไม่ใส่หมวกกันน็อกค่ะ"};
const XGANG_IN=[{n:"nar",bg:"xmas_gate",t:"คืนวันเสาร์ ลานหน้าประตูท่าแพแน่นไปด้วยคนมาเดินดูไฟ ซานต้าหลายคนเดินถือกล่องบริจาคสีแดง ป้ายบนกล่องเขียนว่า \"ช่วยเด็กโรงเรียนบ้านดอยหอม\""},
 {n:"npc",who:"ป้าแต๋ว",t:"เดี๋ยวนะ… โรงเรียนบ้านดอยหอม? ครูนุชไม่เห็นบอกว่ามีคนมาเรี่ยไรให้"},
 {n:"rin",f:"pout",l:"xmas",t:"หมวกซานต้าคนตรงกลางนูนผิดรูป ข้างใต้เป็นทรงกลมแข็ง ๆ …สีทอง"},
 {n:"nar",t:"ซานต้าคนนั้นหันมาเห็นพวกคุณพอดี แล้วรีบหันหลังกลับ ดึงหมวกลงปิดตา กระซิบกับซานต้าข้าง ๆ"},
 {n:"npc",who:"ซานต้าปลอม",img:"gang5_xmas",t:"(เสียงเบา) ค่ายศิริชัย…! แยกย้าย เนียน ๆ ไว้ เดินช้า ๆ อย่าวิ่ง ทำตัวเป็นซานต้าธรรมดา โฮ่… โฮ่…"},
 {n:"nar",t:"แก๊งซานต้าค่อย ๆ แยกตัวเข้าฝูงคน กล่องบริจาคกอดไว้แน่น แต่ทางออกทุกทางถูกฝูงคนดูไฟบัง พวกมันถอยไปจนชิดกำแพงเมือง"},
 {n:"npc",who:"ซานต้าหมวกทองดำ",img:"gang4_xmas",t:"เสี่ย! ข้างหลังเป็นกำแพง! หนีไม่ได้แล้ว!"},
 {n:"npc",who:"เสี่ยหมวกทองคำ",img:"gang5_xmas",t:"…ก็ได้! ไหน ๆ ก็ถูกจับได้แล้ว! ลุยทีละคน ใครฝ่าออกไปได้ หอบกล่องหนีไปให้หมด!"},
 {n:"coach",l:"xmas",t:"คนมุงเป็นวงแล้วเว้ย ไม่ต้องมีเวทีหรอก ส่งไปสามคน คนละสามตัว ใครหมดแรงคนต่อไปรับช่วง"}];
/* later nights: the gang tries a new disguise each time, gets spotted again */
const XGANG_RE=[["ซานต้าปลอมย้ายไปเรี่ยไรอีกมุมของลาน คราวนี้ใส่แว่นดำทับหมวกซานต้า","ข้าไม่ใช่เสี่ย! ข้าคือซานต้าแว่นดำ! …เอ้ย มันจำได้อีกแล้ว! ล้อมไว้!"],
 ["กล่องบริจาคของซานต้าปลอมเปลี่ยนป้ายเป็น \"ช่วยแมวจรท่าแพ\" แต่คนถือยังใส่หมวกกันน็อกใต้หมวกซานต้า","แมวก็ต้องกินข้าวนะเว้ย! …อย่ามองแบบนั้น! ลุย!"],
 ["แก๊งซานต้าปลอมกลับมาอีก คราวนี้แต่งเป็นกวางเรนเดียร์ทั้งแก๊ง","ไอ้ตุ่มบอกว่าชุดกวางเนียนที่สุดแล้ว! …ไอ้ตุ่มโกหกข้า!"],
 ["ปีใหม่แล้ว ซานต้าปลอมเปลี่ยนเป็นชุดเทพเจ้าโชคลาภ กล่องเดิม ทาสีทองใหม่","ข้าเปลี่ยนชุดแล้ว! เปลี่ยนเทศกาลแล้ว! ทำไมยังจำได้วะ!"]];
const xgangIntro=L=>{if(!L.gtry)return XGANG_IN;const R=XGANG_RE[(L.gtry-1)%XGANG_RE.length];
  return [{n:"nar",bg:"xmas_gate",t:R[0]},{n:"npc",who:"เสี่ยหมวกทองคำ",img:"gang5_xmas",t:R[1]},{n:"coach",l:"xmas",t:"สามคนเหมือนเดิมเว้ย ไป"}];};
const XGANG_WIN=[{n:"nar",bg:"xmas_gate",t:"เสี่ยหมวกทองคำล้มลงกับพื้นอิฐ หนวดปลอมปลิวไปติดต้นคริสต์มาส คนมุงรอบลานปรบมือลั่น"},
 {n:"npc",who:"เสี่ยหมวกทองคำ",img:"gang5_xmas",t:"กล่องบริจาค… เอาไป! เอาไปให้หมด! แต่หมวกข้าไม่ให้!"},
 {n:"npc",who:"ป้าแต๋ว",t:"ป้าโทรบอกครูนุชแล้ว! เงินทั้งหมดจะเอาไปซื้อรองเท้านักเรียนให้เด็ก ๆ ทั้งโรงเรียนเลยลูก!"},
 {n:"coach",l:"xmas",t:"…โฮ่ โฮ่ โฮ่ ปีนี้ซานต้าค่ายศิริชัยแจกของสองรอบเว้ย"}];
const XGANG_LOSE=[{n:"nar",bg:"xmas_gate",t:"แก๊งซานต้าปลอมฝ่าวงคนมุงออกไปได้ หอบกล่องบริจาคหายเข้าซอยข้างกำแพง"},
 {n:"npc",who:"ป้าแต๋ว",t:"ไม่เป็นไรลูก เงินยังไม่พอค่าหมวกมันหรอก เดี๋ยวมันต้องวนกลับมาเรี่ยไรที่ลานนี้อีกแน่ ป้าจะไปดักกับหนู"}];
function xgangHTML(){const L=xmasOf(G);if(!L)return "";const R=L.grun;
  const head=`<h2>🎅 ล้อมจับซานต้าปลอม · ประตูท่าแพ</h2><p class="meta">สามคน คนละสามไฟต์ติด พลังไม่ฟื้นเต็มระหว่างไฟต์ แพ้เมื่อไหร่คนถัดไปขึ้นแทน · ไฟต์สุดท้ายคือเสี่ยหมวกทองคำ (3 ยก) · ไม่บาดเจ็บ · ทุกคนชกในชุดซานต้า</p>`;
  const ladder=cur=>`<div class="gl">${XLAD.map((k,i)=>{const lg=R&&R.log[i];const st=lg?(lg.res==="W"?"ok":lg.res==="D"?"dr":"ng"):R&&i===cur?"now":"";
    return `<div class="glr ${st}"><canvas width="40" height="40" data-qsprite="${QK[k].sprite}_xmas"></canvas><span><b>${i+1}. ${esc(XSANTA[k])}</b><small>${lg?lg.txt:R&&(R.done||i<cur)?"ข้าม (คนก่อนหน้าแพ้)":i===8?"บอส · 3 ยก":"2 ยก"}</small></span><i>${lg?(lg.res==="W"?"+"+lg.pts:lg.res==="D"?"+"+lg.pts:"✕"):""}</i></div>`;}).join("")}</div>`;
  if(!R){const pool=xmasPool2(),P=L.gpick||[],need=Math.min(3,pool.length);
    return head+`<p><b>เลือกลำดับนักมวย</b> <small class="meta">(${P.length}/${need}) แตะเรียงคนขึ้นก่อน–หลัง</small></p><div class="gpick">${pool.map(f=>{const i=P.indexOf(f.id);
      return `<button class="gpk ${i>=0?"on":""}" data-act="xgpick" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>Lv.${f.lvl}</small></span>${i>=0?`<i>${i+1}</i>`:""}</button>`;}).join("")}</div>
      ${pool.length<3?`<p class="meta">ค่ายมีนักมวยไม่ถึงสามคน คนที่มีจะได้ขึ้นซ้ำ (พลังเต็มทุกรอบที่ขึ้นใหม่)</p>`:""}
      <div class="center endbtns"><button class="btn primary" data-act="xgstart" ${P.length<need?"disabled":""}>เริ่มล้อมจับ</button><button class="btn" data-act="closeModal">ไว้ก่อน</button></div>
      <p class="meta">รางวัลครั้งแรกของแต่ละระดับ: ทองแดง ${XG_TIERS[2][2]}+ เศษดาว ✦ ${XG_TIERS[2][3]} · เงิน ${XG_TIERS[1][2]}+ เศษดาว ✦ ${XG_TIERS[1][3]} + ${fmt(XG_TIERS[1][4])} · ทอง ${XG_TIERS[0][2]}+ และล้มเสี่ยได้ เศษดาว ✦ ${XG_TIERS[0][3]} + ${fmt(XG_TIERS[0][4])}${L.gbest?` · ดีที่สุด ${L.gbest}`:""}</p>${ladder(-1)}`;}
  if(R.done){const T=xgTier(R.score,R.boss);return head+`<div class="gres2"><p class="meta">คะแนนรวม</p><p class="gsc num">${R.score}</p>${T?`<span class="pill gold">ระดับ${T[1]}</span>`:`<span class="pill">ยังไม่ถึงระดับรางวัล (ทองแดง ${XG_TIERS[2][2]})</span>`}
    ${(R.got||[]).length?`<ul class="glist">${R.got.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}<p class="meta">ดีที่สุด ${L.gbest||0} · ระดับทองต้องได้ ${XG_TIERS[0][2]}+ และล้มเสี่ยหมวกทองคำ</p></div>
    <div class="center endbtns"><button class="btn primary" data-act="xgretry">ล้อมจับอีกรอบ</button><button class="btn" data-act="closeModal">ปิด</button></div>${ladder(-1)}`;}
  const f=G.F[R.order[R.slot]];
  return head+`<div class="gnow"><p class="meta">คะแนน <b class="goldt num">${R.score}</b> · คนที่ ${R.slot+1}/3 · ไฟต์ที่ ${R.k+1}/9</p>
    <div class="gcur">${faceImg(f)}<span><b>${esc(f.name)}</b><small>พลัง ${Math.round(R.hp)} · แรง ${Math.round(R.sta)}</small><div class="meter"><i style="--v:${clamp(R.hp,0,100)}%;--bc:${R.hp>50?"var(--green)":R.hp>25?"var(--warn)":"var(--red)"}"></i></div></span></div></div>
    <div class="center endbtns"><button class="btn primary" data-act="xgfight">ขึ้นชกไฟต์ที่ ${R.k+1}</button><button class="btn" data-act="xgquit">ยอมจบ (เก็บคะแนนที่ได้)</button></div>${ladder(R.k)}`;}
/* lines between bouts: the corner story on the first bout, each helmet's first taunt, the hand-over when the next girl steps in, the boss's own entrance */
function xgBanter(L,R,f){const S=[],kind=XLAD[R.k];R.seenK=R.seenK||{};
  if(R.k===0&&R.j===0&&!R.intro){R.intro=1;S.push(...xgangIntro(L));L.gtry=(L.gtry||0)+1;}
  if(R.slot>0&&R.j===0){const pid=R.order[R.slot-1],p=G.F[pid];if(p&&pid!==f.id){const prev=R.log[R.k-1],lost=!prev||prev.res==="L";
    S.push(LOY_OUT[pid]?{n:pid,f:lost?"sad":"happy",l:"xmas",t:LOY_OUT[pid][lost?0:1]}:{n:"nar",t:`${p.name}ถอยออกจากวง แตะมือส่งต่อ`});
    S.push(LOY_IN[f.id]?{n:f.id,f:"angry",l:"xmas",t:LOY_IN[f.id]}:{n:"nar",t:`${f.name}ก้าวเข้ากลางวงแทน`});}}
  if(!R.seenK[kind]){R.seenK[kind]=1;
    if(kind==="gang5"){S.push(...XG_BOSS_IN);S.push(XGANG_REPLY[f.id]?xSay(f.id,"angry",XGANG_REPLY[f.id]):{n:"nar",t:`${f.name}ไม่ตอบ แค่ยกการ์ดขึ้น`});}
    else S.push({n:"npc",who:XSANTA[kind],img:QK[kind].sprite+"_xmas",t:XG_TAUNT[kind]});}
  return S;}
function xgFoe(R,f){const kind=XLAD[R.k],id=evGang(G,R.k,f),o=G.F[id];o.sprite=QK[kind].sprite+"_xmas";o.name=o.full=XSANTA[kind];return id;}
function xgNextSlot(L,R){R.slot++;R.j=0;R.k=R.slot*3;R.hp=100;R.sta=100;if(R.slot>=3||R.k>=9)xgFinish(L,R);}
function xgFinish(L,R){R.done=true;if(L.gpd!==todayStr()){L.gpd=todayStr();xpAdd(G,Math.min(250,Math.floor(R.score/6)),"ล้อมจับซานต้าปลอม");} /* joy points once a day; replays stay free */L.gruns=(L.gruns||0)+1;L.gbest=Math.max(L.gbest||0,R.score);R.got=[];L.gtiers=L.gtiers||{};
  const T=xgTier(R.score,R.boss);
  if(T){for(const X of XG_TIERS.slice(XG_TIERS.indexOf(T)))if(!L.gtiers[X[0]]){L.gtiers[X[0]]=1;G.dust=(G.dust||0)+X[3];G.cash+=X[4];G.rep+=X[0]==="gold"?1:.3;
      R.got.push(`ระดับ${X[1]}ครั้งแรก: เศษดาว ✦ +${X[3]}${X[4]?` · เงิน +${fmt(X[4])}`:""}`);
      {const d=XG_MED_DEC[X[0]];if(d&&xUnlockDec(d[0],d[1]))R.got.push(`🏮 ของแต่งค่าย “${CAMP_DECOR[d[0]].items[d[1]].name}”`);}}
    if(!R.got.length&&L.gdd!==todayStr()){L.gdd=todayStr();G.dust=(G.dust||0)+5;R.got.push("ล้อมจับรอบแรกของวัน: เศษดาว ✦ +5");}}
  if(R.boss)L.gwin=(L.gwin||0)+1;
  for(let i=0;i<9;i++)delete G.F["q_evloy_"+i];save();
  const sc=R.boss?XGANG_WIN:XGANG_LOSE;R.endSeen=0;
  playScene(R.boss&&L.gwin>1?[sc[0],sc[sc.length-1]]:sc,()=>{UI.modal={type:"xmasgang"};render();},{bg:"xmas_gate",look:"xmas"});}
function xgAfter(){const L=xmasOf(G),R=L&&L.grun,F=LASTF;if(!R||!F){UI.modal={type:"xmasgang"};render();return;}
  const r=F.result,res=r.win==="D"?"D":r.win==="A"?"W":"L",rds=R.k===8?3:2;let pts=0,txt="";
  if(res==="W"){pts=100+(/KO|น็อก/.test(r.type||"")?60:0)+Math.max(0,rds-F.round)*30+Math.round(Math.max(0,F.A.hp)*.6);txt=/KO|น็อก/.test(r.type||"")?`ชนะน็อก ยก ${F.round}`:"ชนะคะแนน";if(R.k===8)R.boss=1;}
  else if(res==="D"){pts=30;txt="เสมอ";}else txt=/KO|น็อก/.test(r.type||"")?`แพ้น็อก ยก ${F.round}`:"แพ้คะแนน";
  R.log[R.k]={res,pts,txt};R.score+=pts;const f=G.F[R.order[R.slot]];if(f&&f.camp==="player")gainXP(G,f,res==="W"?12:4);
  if(res==="L")xgNextSlot(L,R);
  else{R.hp=Math.min(100,Math.max(0,F.A.hp)+20);R.sta=Math.min(100,Math.max(0,F.A.sta)+20);R.j++;R.k++;if(R.k>=9)xgFinish(L,R);else if(R.j>=3)xgNextSlot(L,R);}
  save();if(!R.done){UI.modal={type:"xmasgang"};render();}}
/* Tum (green balaclava) and his little brother Tuy (red balaclava, the tougher one — same as Loy Krathong) take turns: one reindeer a night, Man's portraits and sprites */
const XTUM={name:"ไอ้ตุ่ม กวางเรนเดียร์",img:"thief_xmas",sprite:"thief_xmas",
 pre:[{n:"nar",bg:"camp_night",t:"กลางดึก มีเสียงกระดิ่งดังกรุ๊งกริ๊งหลังค่าย เงาตัวอะไรมีเขาสองข้างกำลังลากถุงของขวัญสีแดงออกไปทางรั้ว"},
  {n:"npc",who:"ป้าแต๋ว",t:"ไอ้ตุ่ม!! ลอยกระทงงมเหรียญยังไม่พอ คริสต์มาสแต่งเป็นกวางมาขโมยของขวัญอีก!"},
  {n:"npc",who:"ไอ้ตุ่ม กวางเรนเดียร์",img:"thief_xmas",t:"ซานต้ามีกวางลากเลื่อนใช่ไหมล่ะ! ข้าก็เป็นกวาง ข้าก็ลากของไปได้สิ! อยากได้คืนก็ตามมา!"}],
 re:[["ไอ้ตุ่มกลับมาอีกแล้ว คราวนี้ผูกกระดิ่งไว้ที่คอเพิ่มอีกสามลูก","ข้าเป็นกวางนำทางเว้ย! กระดิ่งนี่ไว้บอกทาง ไม่ได้บอกว่าข้ามา!"],
  ["ไอ้ตุ่มยืนอยู่หน้าค่าย ถือป้ายกระดาษเขียนว่า \"กวางรับฝากของขวัญ\"","ข้ามาช่วยขนไปส่งให้ต่างหาก! ซานต้าคนไหนก็ต้องมีกวางทั้งนั้น!"],
  ["ไอ้ตุ่มทาจมูกแดงใหม่ด้วยลิปสติกของใครก็ไม่รู้","คืนนี้ข้าคือรูดอล์ฟ! กวางจมูกแดงตัวจริงต้องได้ของขวัญชิ้นใหญ่ที่สุด!"],
  ["ไอ้ตุ่มมาในชุดกวางที่ซักแล้ว หอมกลิ่นน้ำยาปรับผ้านุ่ม","ป้าแต๋วจ้างข้าล้างจาน ข้าก็ล้าง! แต่ล้างเสร็จแล้วกะว่าจะเอาถุงไปด้วย!"]],
 win:[{n:"nar",bg:"camp_night",t:"ไอ้ตุ่มล้มก้นจ้ำเบ้า เขากวางเอียงไปข้างหนึ่ง ถุงของขวัญกลิ้งคืนมา"},
  {n:"npc",who:"ไอ้ตุ่ม กวางเรนเดียร์",img:"thief_xmas",t:"…ข้าแค่อยากได้ของขวัญบ้าง ไม่เคยมีใครให้ข้าเลยสักปี"},
  {n:"npc",who:"ป้าแต๋ว",t:"เอ้า! งั้นคืนนี้มานั่งล้อมวงหมูกระทะกับพวกเราก่อน พรุ่งนี้มาช่วยป้าล้างจานที่ร้าน แล้วหางานทำเป็นหลักเป็นแหล่งซะ!"}],
 lose:[{n:"nar",bg:"camp_night",t:"ไอ้ตุ่มกระโดดข้ามรั้ว ถุงขาดกลางทาง ของขวัญร่วงกระจายตามซอย"},
  {n:"npc",who:"ไอ้ตุ่ม กวางเรนเดียร์",img:"thief_xmas",t:"เฮ้ย! ของข้า!! …พรุ่งนี้มาใหม่!"},{n:"npc",who:"ป้าแต๋ว",t:"เก็บคืนมาได้เกือบครบแล้วลูก ไม่เป็นไร"}]};
const XTUY={name:"ไอ้ตุ๋ย กวางเรนเดียร์",img:"thief2_xmas",sprite:"thief2_xmas",
 pre:[{n:"nar",bg:"camp_night",t:"คืนนี้กระดิ่งหลังค่ายดังอีกแล้ว แต่กวางตัวนี้คลุมหน้าด้วยไหมพรมสีแดง ยืนเอานิ้วจุ๊ปากอยู่บนกองของขวัญ"},
  {n:"npc",who:"ป้าแต๋ว",t:"ไอ้ตุ๋ย น้องไอ้ตุ่ม! พี่มันโดนจับทุกคืน เลยส่งน้องมาแทนอีกแล้ว!"},
  {n:"npc",who:"ไอ้ตุ๋ย กวางเรนเดียร์",img:"thief2_xmas",t:"ชู่ว… พี่ตุ่มมันอ่อน กวางตัวจริงต้องเงียบแบบข้า ใครแน่ก็ตามมาเอาคืนสิ!"}],
 re:[["ไอ้ตุ๋ยกลับมา คราวนี้ถือถุงผ้าสีเขียวใบใหญ่กว่าพี่มันสองเท่า","ถุงพี่ตุ่มมันเล็ก ข้าเลยเอาใบใหญ่มา ขนรอบเดียวจบ!"],
  ["ไอ้ตุ๋ยแอบย่องเข้ามาทางหลังคา กระดิ่งที่คอห่อผ้าไว้ไม่ให้ดัง","รอบนี้ไม่มีเสียงกระดิ่งแล้ว! …ทำไมรู้ตัวอีกวะ! อ๋อ เขากวางมันติดสายไฟ"],
  ["ไอ้ตุ๋ยมาพร้อมพี่ตุ่ม แต่พี่ตุ่มยืนล้างจานอยู่ที่ร้านป้าแต๋วไม่ยอมมาด้วย","พี่ตุ่มเลิกแล้ว! ได้หมูกระทะจานเดียวใจอ่อน! ข้าไม่ใจอ่อนหรอก!"]],
 win:[{n:"nar",bg:"camp_night",t:"ไอ้ตุ๋ยล้มหงาย หมวกไหมพรมสีแดงเลื่อนลงมาปิดตา ถุงของขวัญหลุดมือกลิ้งคืนมา"},
  {n:"npc",who:"ไอ้ตุ๋ย กวางเรนเดียร์",img:"thief2_xmas",t:"…ก็ได้ ๆ ข้ายอม แต่ขอหมูกระทะแบบพี่ตุ่มด้วยได้ไหม"},
  {n:"npc",who:"ป้าแต๋ว",t:"มาทั้งพี่ทั้งน้อง! พรุ่งนี้ไปล้างจานด้วยกันสองคนเลย!"}],
 lose:[{n:"nar",bg:"camp_night",t:"ไอ้ตุ๋ยเหยียบกำแพงกระโดดข้ามรั้วไปเงียบ ๆ ถุงของขวัญหายไปด้วยครึ่งถุง"},
  {n:"npc",who:"ไอ้ตุ๋ย กวางเรนเดียร์",img:"thief2_xmas",t:"ชู่ว… บอกแล้วว่าข้าไม่เหมือนพี่!"},{n:"npc",who:"ป้าแต๋ว",t:"ไม่เป็นไรลูก ป้าเห็นมันวิ่งไปทางตลาด พรุ่งนี้ป้าไปทวงเอง"}]};
XTUM.line={kati:"ถุงนั้นหนูห่อเองทุกชิ้นนะคะ! วางลงเดี๋ยวนี้!",mali:"กวางที่ไหนจมูกแดงเพราะดื่มเหล้าคะ~ คืนถุงมาเลย",rin:"กวางเรนเดียร์จริงวิ่งได้ 80 กิโลเมตรต่อชั่วโมง นายไม่ถึงสิบ ไม่ต้องหนี",
  ploy:"…ถอดเขาออกก่อน เดี๋ยวหัก",fah:"กวางปลอม! ฟ้าจะไล่เตะจนเขาหลุด!",prod_B:"ถุงนั้นมีของ 14 ชิ้น ฉันห่อเอง วางลง",pailin:"กล้องหน้าค่ายบันทึกไว้หมดแล้วค่ะ"};
XTUY.line=XTUM.line;
/* nights go Tum, Tuy, Tum, Tuy… — the first visit of each plays the full set-up, later ones a new excuse */
const xthief=L=>(L.tumC||0)%2?XTUY:XTUM;
const xtumPre=L=>{const T=xthief(L),n=Math.floor((L.tumC||0)/2);if(!n)return T.pre;const R=T.re[(n-1)%T.re.length];
  return [{n:"nar",bg:"camp_night",t:R[0]},{n:"npc",who:T.name,img:T.img,t:R[1]}];};
function xtumHTML(){const L=xmasOf(G),T=L?xthief(L):XTUM,tuy=T===XTUY;return `<h2>🦌 ไล่จับ${T.name.split(" ")[0]} กวางเรนเดียร์</h2><p class="meta">ไฟต์ 2 ยก ไม่บาดเจ็บ · ชนะได้ EXP เงิน และเศษดาว ✦ (แพ้ก็ได้เศษดาวปลอบใจ) · เก่งขึ้นตามนักมวยที่ส่งไป${tuy?" · ไอ้ตุ๋ยเก่งกว่าพี่มันนิดหน่อย":""} · ไอ้ตุ่มกับไอ้ตุ๋ยผลัดกันมาคืนละคน วันละครั้ง</p>
  <div class="gpick">${xmasPool2().map(f=>`<button class="gpk" data-act="xtumgo" data-v="${f.id}">${faceImg(f)}<span><b>${esc(f.name)}</b><small>Lv.${f.lvl}</small></span></button>`).join("")}</div>
  <div class="center endbtns"><button class="btn" data-act="closeModal">ไว้ก่อน</button></div>${L&&L.tumN?`<p class="meta">จับกวางปลอมได้แล้ว ${L.tumN} ครั้ง</p>`:""}`;}
function xtumGo(fid){const L=xmasOf(G);const f=G.F[fid];if(!L||!f||!xtumReady(G))return;UI.modal=null;xmasSweep(G);const T=xthief(L),tuy=T===XTUY,P0=xtumPre(L);L.tumC=(L.tumC||0)+1;L.tday=todayStr();save();
  const pre=[...P0,T.line[fid]?xSay(fid,"angry",T.line[fid]):{n:"nar",t:`${f.name}วิ่งตามออกไปทางรั้ว`}];
  playScene(pre,()=>{const qid=xmasFoe(G,f,"gang1",tuy?THIEF_SCALE.mt:THIEF_SCALE.m,T.name,T.sprite,"q_evxtum",tuy?2:1);
    openFight2({id:"bxtum",a:fid,b:qid,week:G.week,tier:"evxmas",rounds:2,ev:1,xev:1,bg:"bg_camp_night.webp"},()=>{const F=LASTF,win=F&&F.result&&F.result.win==="A";delete G.F[qid];
      const yr=G.season||1,xp=win?30+10*yr+(tuy?10:0):10,du=win?(tuy?7:5):1,cash=win?(tuy?500:300):0;if(f.camp==="player")gainXP(G,f,xp);G.dust=(G.dust||0)+du;G.cash+=cash;if(win)L.tumN=(L.tumN||0)+1;(G.mail||[]).forEach(m=>{if(m.ev==="xtum"&&!m.done)m.done=true;});xpAdd(G,win?60:20,"ไล่จับกวางปลอม");save();
      const rw=[cash?`เงิน +${fmt(cash)}`:"",f.camp==="player"?`${f.name} EXP +${xp}`:"",`เศษดาว ✦ +${du}`].filter(Boolean).join(" · ");
      playScene([...(win?T.win:T.lose),{n:"nar",t:(win?`จับกวางปลอมได้แล้ว ${L.tumN} ครั้ง · `:"")+rw}],()=>{AU.startMusic("hub");UI.tab="home";render();},{bg:"camp_night",look:"xmas"});});},{bg:"camp_night",look:"xmas"});}
Object.assign(ACT,{
  xgopen:()=>{const L=xmasOf(G);if(!L||!xgangReady(G))return;for(const k of ["gang1","gang2","gang3","gangsilver","gang4","gang5"])img(k+"_xmas_sheet.webp");if(!L.grun||L.grun.done){L.grun=null;L.gpick=[];}UI.modal={type:"xmasgang"};render();},
  xgpick:d=>{const L=xmasOf(G);if(!L)return;const P=L.gpick=L.gpick||[];const i=P.indexOf(d.v);if(i>=0)P.splice(i,1);else if(P.length<Math.min(3,xmasPool2().length))P.push(d.v);render();},
  xgstart:()=>{const L=xmasOf(G);if(!L||!xgangReady(G))return;const P=(L.gpick||[]).filter(id=>G.F[id]);if(!P.length)return;xmasSweep(G);
    L.grun={order:[0,1,2].map(i=>P[i%P.length]),slot:0,j:0,k:0,hp:100,sta:100,score:0,log:[],boss:0};L.gday=todayStr();save();ACT.xgfight();},
  xgfight:()=>{const L=xmasOf(G),R=L&&L.grun;if(!R||R.done)return;const f=G.F[R.order[R.slot]];const qid=xgFoe(R,f);
    const bk={id:"bxg"+R.k,a:f.id,b:qid,week:G.week,tier:"evxmas",rounds:R.k===8?3:2,ev:1,xev:1,carry:{hp:R.hp,sta:R.sta},bg:"bg_xmas_gate.webp"};
    UI.modal=null;const go=()=>openFight2(bk,xgAfter),S=xgBanter(L,R,f);save();if(S.length)playScene(S,go,{bg:"xmas_gate",look:"xmas"});else go();},
  xgquit:()=>{const L=xmasOf(G),R=L&&L.grun;if(!R||R.done)return;xgFinish(L,R);},
  xgretry:()=>{const L=xmasOf(G);if(!L)return;L.grun=null;L.gpick=[];render();},
  xtumopen:()=>{if(!xtumReady(G))return;for(const k of ["thief_xmas","thief2_xmas"])img(k+"_sheet.webp");UI.modal={type:"xmastum"};render();},
  xtumgo:d=>xtumGo(d.v)});
/* v1.91.288 (Man): seven more Christmas cards — 21 in the machine */
const XC2=(n,f,t)=>({n,f,l:"casual",t});
Object.assign(CARDS,{
 xg_by_r:{c:"prod_B",r:"R",xg:1,xlg:1,t:"นับหมูกระทะ",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ใบหยกนั่งข้างเตาหมูกระทะ ถือตะเกียบคีบหมูทีละชิ้น วางลงกระทะเป็นแถวตรงเป๊ะ"),
  XB("happy","สิบสองชิ้นต่อหนึ่งรอบ สุกพร้อมกัน แจกได้คนละสองชิ้นพอดี"),
  XNa("ฟ้าคว้าไปสามชิ้นรวด ใบหยกมองหน้าฟ้านาน"),
  XB("flustered","…ฉันจดไว้แล้ว ฟ้าติดหมูฉันหนึ่งชิ้น")]},
 xg_pl_r:{c:"pailin",r:"R",xg:1,xlg:1,t:"ข้อมูลหมวกซานต้า",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ไพลินยืนห่างจากวงปาร์ตี้สามก้าวพอดี ถือแก้วน้ำอัดลมไว้ไม่ดื่ม"),
  XPl("happy","ฉันไม่ได้มาปาร์ตี้ค่ะ ฉันมาเก็บข้อมูลว่าค่ายนี้ทำไมผลงานดีขึ้นทุกเดือน"),
  XNa("พลอยเดินมาครอบหมวกซานต้าใส่หัวพี่สาวโดยไม่พูดอะไร แล้วเดินกลับไปที่เตา"),
  XPl("flustered","…ข้อมูลข้อแรก คนที่นี่ไม่ถามก่อนทำ")]},
 xg_mali_school:{c:"mali",r:"SR",xg:1,ci:"mali_casual",face:"mali_casual_face",t:"สอนน้องพับนก",hint:XG_HINT,bg:"xmas_school",need:()=>false,steps:[
  XNa("แจกของขวัญเสร็จเร็วกว่ากำหนดครึ่งชั่วโมง ครูนุชยื่นกระดาษสีมาให้ปึกใหญ่ \"ช่วยเล่นกับเด็ก ๆ ต่ออีกนิดได้ไหมคะ\""),
  XC2("mali","happy","พับนกกระดาษกันไหมจ๊ะ~ พี่มะลิพับเก่งที่สุดในค่ายเลยนะ!"),
  {n:"npc",who:"น้องมุก ป.2",t:"พี่คะ ทำไมนกของหนูหัวทิ่มลงดินคะ"},
  XC2("mali","flustered","อ๊ะ… นกของน้องกำลังก้มหาหนอนจ้ะ! เป็นนกที่ขยันที่สุดในห้องเลย"),
  {choice:[{t:"ช่วยพับนกให้เด็กที่ยังพับไม่เป็น",fx:G=>add(G,"mali","bond",3),then:[XNa("นกของคุณหัวทิ่มทุกตัว เด็ก ๆ ตั้งชื่อให้ว่า \"นกของซานต้าตัวโต\" มะลิหัวเราะจนต้องปาดน้ำตา")]},
   {t:"ถ่ายรูปมะลิกับเด็ก ๆ ไว้",fx:G=>add(G,"mali","bond",2),then:[XNa("ในรูป มะลินั่งอยู่กลางวงเด็ก ๆ มือเต็มไปด้วยกระดาษสี ยิ้มกว้างกว่าตอนชนะไฟต์ไหน ๆ")]}]},
  XC2("mali","happy","ผู้จัดการคะ ปีหน้ามะลิขอมาสอนพับนกอีกนะ ไม่ต้องแจกของก็ได้~")]},
 xg_kati_sr2:{c:"kati",r:"SR",xg:1,t:"หมัดคืนวันคริสต์มาส",hint:XG_HINT,bg:"xmas_gate",need:()=>false,steps:[
  XNa("ลานหน้าประตูท่าแพ คนดูไฟหยุดเดินแล้วมุงกันเป็นวงกลม กลางวงคือกะทิในชุดซานต้า กับแก๊งซานต้าปลอมที่จนมุมอยู่หน้ากำแพงเมือง"),
  XT("kati","flustered","ผู้จัดการคะ… คนมุงเยอะกว่าไฟต์ไหน ๆ ที่หนูเคยขึ้นเลย ไม่มีเวที ไม่มีกรรมการ แล้วหนูก็ใส่ชุดนี้อยู่"),
  XT("kati","happy","แต่ไม่เป็นไรค่ะ เงินในกล่องพวกนั้นเป็นของเด็ก ๆ ที่เราไปแจกของเมื่อวาน หนูจะเอาคืนให้ได้"),
  {choice:[{t:"\"พื้นอิฐก็ชกได้ เหมือนเดิม\"",fx:G=>add(G,"kati","bond",3),then:[XT("kati","happy","ค่ะ! เหมือนเดิม! …ยกเว้นกระโปรง หนูจะไม่เตะสูงนะคะ")]},
   {t:"พันมือให้กะทิเอง",fx:G=>add(G,"kati","bond",2),then:[XNa("คุณพันมือให้กะทิสามรอบข้อมือ สองรอบสันหมัด ไขว้ตรงกลาง แบบที่เธอสอนทุกคนในค่าย เธอกำหมัดดูแล้วพยักหน้า")]}]},
  XT("kati","happy","สุขสันต์วันคริสต์มาสค่ะ ซานต้าปลอมทุกคน! วางกล่องลงก่อนนะคะ!")]},
 xg_rin_sr2:{c:"rin",r:"SR",xg:1,t:"กล่องบริจาคไม่มีใบเสร็จ",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("หลังล้อมจับซานต้าปลอมได้ รินหอบกล่องบริจาคสีแดงไปนั่งนับบนม้านั่งริมคูเมือง เครื่องคิดเลขในมืออีกข้าง"),
  XT("rin","happy","สามหมื่นสองพันสี่ร้อยบาท กับกระดุมอีกสามเม็ด และสลากกินแบ่งที่ถูกรางวัลเลขท้ายสองตัว"),
  XT("rin","pout","คนบริจาคหยอดกระดุมลงกล่องการกุศล …มนุษย์เป็นข้อมูลที่คาดเดายากที่สุด"),
  {choice:[{t:"ช่วยรินนับรอบสอง",fx:G=>add(G,"rin","bond",3),then:[XT("rin","flustered","…ตรงกัน ปกติฉันไม่เชื่อใครนับนอกจากตัวเอง แต่ครั้งนี้ตรงกัน")]},
   {t:"ซื้อโกโก้ร้อนมาให้",fx:G=>add(G,"rin","bond",2),then:[XNa("รินวางเครื่องคิดเลขลงเป็นครั้งแรกตั้งแต่ศึกจบ ถือแก้วด้วยสองมือ")]}]},
  XT("rin","flustered","สลากใบนั้นฉันจะเอาไปขึ้นเงินให้โรงเรียน ไม่ได้อยากรู้ว่าถูกกี่บาทหรอกนะ")]},
 xg_ploy_sr2:{c:"ploy",r:"SR",xg:1,t:"เขากวางข้างหนึ่ง",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("คืนที่จับไอ้ตุ่มได้ พลอยนั่งบนบันไดหน้าค่าย ในมือมีเขากวางผ้าที่หักไปข้างหนึ่ง"),
  XT("ploy","happy","มันวิ่งหนีจนเขาหลุด …พี่เก็บไว้ให้ ไม่มีใครควรเสียของในคืนคริสต์มาส แม้แต่โจร"),
  XNa("ข้าง ๆ พลอยมีจานข้าวเหนียวหมูปิ้งวางไว้หนึ่งจาน ยังไม่มีใครแตะ"),
  {choice:[{t:"\"จานนั้นของไอ้ตุ่มเหรอ\"",fx:G=>add(G,"ploy","bond",3),then:[XT("ploy","flustered","…มันบอกว่าไม่มีใครให้ของขวัญมันเลย พี่ไม่ได้ใจอ่อน พี่แค่ทำข้าวเหลือ")]},
   {t:"นั่งลงข้างพลอยเงียบ ๆ",fx:G=>add(G,"ploy","bond",2),then:[XNa("ตอนตีหนึ่ง จานข้าวเหนียวหายไปจากบันได เขากวางที่วางไว้ข้างจานก็หายไปด้วย")]}]},
  XT("ploy","happy","ปีหน้ามันคงมาอีก …พี่จะทำเผื่อ")]},
 xg_fah_sr2:{c:"fah",r:"SR",xg:1,t:"ซานต้าวิ่งไล่กวาง",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("ไอ้ตุ่มในชุดกวางเรนเดียร์วิ่งลากถุงของขวัญลัดเลาะไปตามถนนไฟริมคูเมือง ฟ้าวิ่งตามมาติด ๆ ในชุดซานต้า"),
  XT("fah","happy","หยุดนะ! ซานต้าวิ่งไล่กวางของตัวเองไม่มีในนิทานเรื่องไหนหรอก แต่คืนนี้มี!"),
  XNa("สามซอยต่อมา ไอ้ตุ่มหมดแรงนั่งพิงเสาไฟ ฟ้าคว้าถุงคืน แล้ววิ่งต่อไปอีกห้าสิบเมตรเพราะหยุดไม่ทัน"),
  {choice:[{t:"ตะโกนบอกฟ้าว่าเลยไปแล้ว",fx:G=>add(G,"fah","bond",3),then:[XT("fah","flustered","ตั้งใจ! ฟ้าตั้งใจวิ่งวอร์มดาวน์! …อย่าหัวเราะ!")]},
   {t:"วิ่งตามไปช่วยแบกถุง",fx:G=>add(G,"fah","bond",2),then:[XT("fah","happy","ไม่ต้อง! ฟ้าแบกได้! …ก็ได้ ข้างละครึ่ง ห้ามบอกใครว่าฟ้าเหนื่อย")]}]},
  XT("fah","happy","ปีหน้าให้ฟ้าเป็นกวางนะ! วิ่งเร็วกว่าไอ้ตุ่มเยอะ!")]}});
Object.assign(CARD_ART,{xg_mali_school:{f:"sr_xg_mali_school",at:1},xg_kati_sr2:{f:"sr_xg_kati2",at:1},xg_rin_sr2:{f:"sr_xg_rin2",at:1},xg_ploy_sr2:{f:"sr_xg_ploy2",at:1},xg_fah_sr2:{f:"sr_xg_fah2",at:1}});
/* v1.91.288 (Man): a proper rarity pyramid — N 19 · R 14 · SR 13 · SSR 1 — and Nang Tani's own Christmas cards: in the machine once you have met her (gh:1), not only after the shrine — the machine is only open for the festival */
const XTN=(t,img="tani_xmas")=>({n:"npc",who:"นางตานี",img,t});
Object.assign(CARDS,{
 xg_kati_n1:{c:"kati",r:"N",xg:1,t:"ริบบิ้นเกินมา",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ห่อของเสร็จแล้วยังเหลือริบบิ้นแดงอีกม้วน กะทิผูกโบไว้ที่นวมซ้อมทั้งสองข้าง"),
  XT("kati","happy","สวยไหมคะ! นวมคริสต์มาส! …ครูแดงบอกว่าต้องแกะก่อนซ้อม ไม่งั้นโบจะไปเข้าตาคู่ซ้อม")]},
 xg_kati_n2:{c:"kati",r:"N",xg:1,t:"ถุงเท้าข้างเตียง",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("กะทิแขวนถุงเท้าซ้อมวิ่งไว้ที่หัวเตียง \"ในหนังเขาทำแบบนี้ค่ะ ซานต้าจะได้รู้ว่าต้องใส่ตรงไหน\""),
  XT("kati","flustered","เช้ามามีลูกอมสองเม็ดกับกล้วยหนึ่งลูก …ไม่มีใครยอมรับเลยค่ะว่าใครใส่")]},
 xg_kati_n3:{c:"kati",r:"N",xg:1,face:"kati_casual_face",t:"กล่องสูงเกินหัว",hint:XG_HINT,bg:"xmas_school",need:()=>false,steps:[
  XNa("ที่โรงเรียน กะทิแบกกล่องของขวัญซ้อนกันห้าใบ สูงจนมองไม่เห็นทางเดิน"),
  {n:"kati",f:"flustered",l:"casual",t:"ผู้จัดการคะ บอกทางหน่อย! ซ้าย… ขวา… อ๊ะ นั่นเสาค่ะ ไม่ใช่ครูนุช!"}]},
 xg_mali_n1:{c:"mali",r:"N",xg:1,t:"มะลิบนหมวกซานต้า",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("มะลิเหน็บดอกมะลิสดไว้ที่ปุยขาวของหมวกซานต้า กลิ่นหอมลอยไปทั้งวง"),
  XT("mali","happy","ซานต้าไชยาต้องหอมแบบนี้ค่ะ~ หมวกแดงอย่างเดียวมันขาดอะไรไปนิดนึง")]},
 xg_mali_n2:{c:"mali",r:"N",xg:1,t:"คุกกี้รูปกวาง",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("มะลิอบคุกกี้รูปกวางเรนเดียร์ในเตาของป้าแต๋ว ออกมาหน้าตาเหมือนหมาข้างวัดทุกชิ้น"),
  XT("mali","pout","…เขากวางมันละลายค่ะ ไม่ใช่มะลิปั้นไม่เป็นนะ ชิมก่อนสิคะ รสชาติกวางแน่นอน~")]},
 xg_mali_n3:{c:"mali",r:"N",xg:1,t:"วิดีโอคอลไปไชยา",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("มะลิหมุนตัวโชว์ชุดซานต้าให้แม่ดูผ่านวิดีโอคอล น้อง ๆ สามคนเบียดกันเต็มจอ"),
  XT("mali","flustered","แม่ถามคำเดียวค่ะ \"หนาวไหมลูก\" …ที่ไชยาแม่ไม่เคยเห็นใครใส่กระโปรงสั้นเดินกลางหน้าหนาว")]},
 xg_rin_n1:{c:"rin",r:"N",xg:1,t:"งบร้อยห้าสิบ",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("รินเปิดตารางงบจับฉลากของขวัญ ทุกคนตั้งงบไว้ร้อยห้าสิบบาท"),
  XT("rin","pout","ครูแดงใช้ไปร้อยห้าสิบสามบาท เกินมาสามบาท …ฉันจะไม่ทวง แต่จะจดไว้")]},
 xg_rin_n2:{c:"rin",r:"N",xg:1,t:"เขากวางดันแว่น",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ที่คาดผมเขากวางของรินเลื่อนลงมาดันแว่นทุก ๆ สามนาที"),
  XT("rin","flustered","ฉันจับเวลาแล้ว สามนาทีสิบวินาที คงที่มาก …อย่างน้อยมันก็เป็นข้อมูลที่ดี")]},
 xg_rin_n3:{c:"rin",r:"N",xg:1,t:"ไฟกะพริบจับเวลา",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ไฟกะพริบรอบเวทีค่ายกะพริบเป็นจังหวะแปลก ๆ สามนาทีติด หนึ่งนาทีดับ"),
  XT("rin","happy","ฉันตั้งให้ตรงกับยกซ้อม ใครซ้อมเงาอยู่จะได้รู้ว่าพักเมื่อไหร่ …สวยด้วย มีประโยชน์ด้วย")]},
 xg_ploy_n1:{c:"ploy",r:"N",xg:1,t:"โกโก้แก้วเกิน",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("พลอยถือโกโก้ร้อนมาสองแก้ว ยื่นให้คุณหนึ่งแก้วโดยไม่มองหน้า"),
  XT("ploy","flustered","…ชงเกินมา ไม่ได้ชงเผื่อ ดื่มไปเถอะ")]},
 xg_ploy_n2:{c:"ploy",r:"N",xg:1,t:"มุมฉากเก้าสิบองศา",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ของขวัญที่พลอยห่อทุกกล่อง มุมกระดาษพับเป๊ะเหมือนใช้ไม้บรรทัด"),
  XT("ploy","happy","พันมือก็ต้องตึง ห่อของก็ต้องตึง …หลักเดียวกัน")]},
 xg_ploy_n3:{c:"ploy",r:"N",xg:1,t:"จิงเกิลเบลล์สำเนียงโคราช",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ตอนล้างจาน พลอยฮัมเพลงจิงเกิลเบลล์เบา ๆ แต่ทำนองท่อนท้ายกลายเป็นเพลงโคราชไปเฉยเลย"),
  XT("ploy","flustered","…แม่ร้องแบบนี้ พี่ก็ร้องแบบนี้ ไม่ต้องหัวเราะ")]},
 xg_fah_n1:{c:"fah",r:"N",xg:1,t:"พลุไฟเย็นยาวสุดแขน",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ฟ้าถือพลุไฟเย็นยื่นออกไปสุดแขน ตัวเอนหนีเป็นมุมสี่สิบห้าองศา"),
  XT("fah","flustered","ฟ้าไม่ได้กลัว! แค่อยากให้ประกายไฟมันสวยไกล ๆ! …ใกล้ไปก็ไม่สวยนะ!")]},
 xg_fah_n2:{c:"fah",r:"N",xg:1,t:"ลูกบอลประดับไม่ใช่เป้า",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ลูกบอลสีแดงบนต้นคริสต์มาสหายไปสามลูก ไปเจออยู่หลังกระสอบทราย"),
  {n:"coach",l:"xmas",t:"ฟ้า! ลูกบอลประดับต้นไม้ไม่ใช่เป้าซ้อมเตะเว้ย!"},XT("fah","happy","ก็มันห้อยอยู่ระดับก้านคอพอดีนี่ครู!")]},
 xg_fah_n3:{c:"fah",r:"N",xg:1,t:"ซานต้าขี่มอไซค์",hint:XG_HINT,bg:"xmas_lights",need:()=>false,steps:[
  XNa("น้ำแข็งหมดกลางปาร์ตี้ ฟ้าคว้ากุญแจมอไซค์ออกไปซื้อทั้งชุดซานต้า หมวกปลิวไปติดหลังคอ"),
  XT("fah","happy","ซานต้ายุคใหม่ไม่ใช้กวางแล้ว! ใช้เวฟร้อยสิบ!")]},
 xg_coach_n:{c:"coach",r:"N",xg:1,face:"coach_xmas_face",t:"ริงโทนจิงเกิลเบลล์",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("โทรศัพท์ของครูแดงดังกลางวงหมูกระทะ เสียงเรียกเข้าเป็นเพลงจิงเกิลเบลล์เวอร์ชันลูกทุ่ง"),
  {n:"coach",l:"xmas",t:"ใครเปลี่ยนริงโทนข้าวะ! …มะลิ! ข้าเปลี่ยนกลับไม่เป็นเว้ย!"}]},
 xg_by_n:{c:"prod_B",r:"N",xg:1,xlg:1,t:"กระดิ่งสามลูก",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ใบหยกยืนดูไอ้ตุ่มวิ่งหนีข้ามรั้ว พลางนับเสียงกระดิ่งที่คอมัน"),
  XB("happy","กระดิ่งสามลูก ดังสามครั้งต่อก้าว ฉันรู้ตำแหน่งเขาทุกก้าว …ไม่ต้องรีบตาม")]},
 xg_pl_n:{c:"pailin",r:"N",xg:1,xlg:1,t:"ข้อความตอนเที่ยงคืน",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("เที่ยงคืนวันที่ 24 ไพลินพิมพ์ข้อความยาวถึงพลอย แล้วลบทิ้งทั้งหมด"),
  XPl("flustered","…ส่งไปแค่จุดเดียว \".\" พลอยตอบกลับมาว่า \"เหมือนกัน\" ฉันไม่รู้ว่าเราสื่อสารกันได้ยังไง แต่ได้")]},
 xg_tani_n:{c:"tani",r:"N",xg:1,gh:1,face:"npc_tani_xmas_face",t:"กล้วยทั้งเครือ",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("เช้าวันคริสต์มาส กล้วยที่กอหลังค่ายสุกพร้อมกันทั้งเครือ มีโบสีแดงผูกไว้ที่ก้าน"),
  XTN("ของขวัญ …ข้าเห็นมนุษย์เขาผูกโบกัน ข้าก็ผูกบ้าง")]},
 xg_kati_r2:{c:"kati",r:"R",xg:1,t:"วิ่งรอบค่ายตอนสามทุ่ม",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ปาร์ตี้ยังไม่เลิก แต่กะทิหายไป คุณเจอเธอวิ่งรอบค่ายอยู่คนเดียวในชุดซานต้า"),
  XT("kati","flustered","หมูกระทะสามจาน… หนูต้องวิ่งให้หมดก่อนชั่งน้ำหนักวันจันทร์ค่ะ"),
  XNa("คุณวิ่งตามไปอีกสองรอบ กะทิหัวเราะจนต้องหยุดวิ่ง"),
  XT("kati","happy","ผู้จัดการกินไปสี่จานไม่ใช่เหรอคะ! งั้นต้องวิ่งมากกว่าหนูสองรอบนะ!")]},
 xg_mali_r2:{c:"mali",r:"R",xg:1,t:"หมูชิ้นแรก",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("มะลินั่งประจำเตาหมูกระทะ คีบหมูชิ้นแรกที่สุกพอดีวางลงจานคุณก่อนใคร"),
  XT("mali","happy","ชิ้นแรกต้องให้คนที่เหนื่อยที่สุดในค่ายค่ะ~"),
  XNa("ฟ้าทักว่าทำไมไม่ให้ครูแดง"),
  XT("mali","flustered","…ครูแดงได้ชิ้นที่สองค่ะ! ไม่ต้องคิดมาก กินไปเลย!")]},
 xg_rin_r2:{c:"rin",r:"R",xg:1,t:"เส้นทางซานต้าเชียงใหม่",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("รินกางแผนที่เชียงใหม่บนโต๊ะ ขีดเส้นปากกาแดงวนไปทั่วเมือง"),
  XT("rin","happy","ถ้าซานต้าส่งของทั้งเชียงใหม่ในคืนเดียว เส้นทางที่สั้นที่สุดคือเส้นนี้ เริ่มที่ค่ายเรา"),
  XNa("คุณถามว่าทำไมต้องเริ่มที่ค่าย"),
  XT("rin","flustered","…เพราะของขวัญที่สำคัญที่สุดอยู่ที่นี่ หมายถึงในเชิงโลจิสติกส์")]},
 xg_ploy_r2:{c:"ploy",r:"R",xg:1,face:"ploy_casual_face",t:"ถุงมือเช้าวันปีใหม่",hint:XG_HINT,bg:"camp_day",need:()=>false,steps:[
  {n:"nar",t:"เช้าวันปีใหม่ หมอกลงหนา พลอยออกมาวิ่งในชุดวอร์ม สวมถุงมือไหมพรมที่กะทิถักให้"},
  {n:"ploy",f:"happy",l:"casual",t:"นิ้วโป้งข้างซ้ายยาวไปนิด …แต่อุ่นที่สุดที่พี่เคยใส่"},
  {n:"nar",t:"กะทิแอบมองจากหน้าต่างห้อง แล้วรีบหลบไปตอนพลอยหันมา"},
  {n:"ploy",f:"flustered",l:"casual",t:"…เห็นแล้ว ไม่ต้องหลบ ขอบใจ"}]},
 xg_fah_r2:{c:"fah",r:"R",xg:1,t:"ขอยืมเขากวาง",hint:XG_HINT,bg:"camp_night",need:()=>false,steps:[
  XNa("ฟ้าเดินไปหารินพร้อมมือที่ยื่นออกมา"),
  XT("fah","happy","ขอยืมเขากวางหน่อย! คืนนี้ฟ้าจะแต่งเป็นกวางไปดักไอ้ตุ่ม กวางเจอกวางมันต้องงง!"),
  XT("rin","pout","ความน่าจะเป็นที่เขาจะงงต่ำมาก แต่ความน่าจะเป็นที่เธอจะทำเขาฉันหักสูงมาก"),
  XT("fah","flustered","…ฟ้าจะคืนแบบครบสองข้างนะ! ถ้าไอ้ตุ่มไม่ดึงไปก่อน!")]},
 xg_tani_r:{c:"tani",r:"R",xg:1,gh:1,face:"npc_tani_xmas_face",t:"เมอร์รี่… อะไรนะ",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("กลางดึก มีเสียงกระซิบซ้ำ ๆ ดังมาจากกอกล้วย"),
  XTN("เมอร์… เมอรี่… คริส… ข้าฝึกมาสามคืนแล้ว คำฝรั่งมันยาก"),
  XNa("คุณพูดให้ฟังช้า ๆ หนึ่งรอบ ใบกล้วยไหวเบา ๆ"),
  XTN("เมอร์รี่คริสต์มาส …ข้าพูดถูกไหม อย่าบอกใครนะว่าข้าฝึก")]},
 xg_tani_sr:{c:"tani",r:"SR",xg:1,gh:1,face:"npc_tani_xmas_face",t:"การ์ดใบแรกของนางตานี",hint:XG_HINT,bg:"night",need:()=>false,steps:[
  XNa("มะลิเขียนการ์ดใบเล็ก ๆ ไปวางไว้ที่กอกล้วยหลังค่าย \"นางตานีอยู่ตรงนี้มานาน คงไม่เคยมีใครเขียนการ์ดให้เลยค่ะ\""),
  XNa("ตกดึก ไฟกะพริบที่พันรอบต้นกล้วยสว่างขึ้นเองทีละดวง นางตานีนั่งอยู่ตรงโคนต้น ถือการ์ดไว้ในมือทั้งสองข้าง"),
  XTN("\"ขอบคุณที่ดูแลค่ายเรานะคะ ปีหน้าขอให้กล้วยสุกทุกเครือ\" …ลายมือมนุษย์คนนี้กลมเหมือนลูกกล้วย"),
  {choice:[{t:"\"ปีหน้าทุกคนจะเขียนให้คนละใบ\"",fx:G=>add(G,"mali","bond",1),then:[XTN("ทุกคนเลยเหรอ… งั้นข้าต้องหาที่เก็บ กาบกล้วยใบเดียวคงไม่พอ")]},
   {t:"ถามว่านางอยากได้อะไรเป็นของขวัญ",then:[XTN("ข้าได้แล้ว …เมื่อก่อนข้าอยู่ตรงนี้คนเดียว ตอนนี้มีคนเดินผ่านทุกวัน ทักข้าทุกวัน")]}]},
  XNa("เช้าวันรุ่งขึ้น การ์ดของมะลิหายไปจากกอกล้วย มีใบกล้วยพับเป็นรูปหัวใจวางอยู่แทนที่"),
  {n:"mali",f:"flustered",l:"xmas",t:"…ผู้จัดการคะ นางตานีตอบจดหมายมะลิค่ะ มะลิจะเก็บไว้ทั้งชีวิตเลย~"}]}});
Object.assign(CARD_ART,{xg_tani_sr:{f:"sr_xg_tani",at:1}});

/* ---------- v1.91.29x (Man, 3 Dec 2026): the Christmas letter opens as an event hub — banner and countdown, the three-step track, one card per activity, shortcuts, and the replays and the letter folded away ---------- */
const XH_REW=["✦ 20 · เดินดูไฟ","✦ 40 · ชุดคริสต์มาส","✦ 60 · สุ่มฟรี"];
function xmasDaysLeft(){const t=todayStr(),a=new Date(t+"T00:00:00"),b=new Date(XMAS_FEST.to+"T00:00:00");return Math.max(0,Math.round((b-a)/864e5)+1);}
/* v1.91.304 (Man): "I don't know what to do next" — a short what's-next list at the top of the hub; the walk button glows while someone is still waiting */
function xmasNextHTML(L,on){if(!on||!L.runs)return "";const R=[];const T=XMAS_TIERS[L.tier||0];
  if(xmasReady(G))R.push(`<li>🎁 วันนี้ไปแจกของที่โรงเรียนได้อีกรอบ<button class="btn sm primary xglow" data-act="evxmas">ไปแจกของ</button></li>`);
  const td=todayStr(),W=(L.tier||0)>=1?xmasWalkers(G).filter(id=>L.dress?!L.walk[id]:!xmasDressed(id)&&(L.wd||{})[id]!==td):[];
  if(W.length)R.push(`<li>${(L.dress?"🌃 ชวน {n} ไปเดินดูไฟในเมืองได้":"🌃 ชวน {n} ไปเดินดูไฟวันนี้ · เดินครบ 3 วันได้ชุดคริสต์มาสของคนนั้น").replace("{n}",W.map(id=>esc(G.F[id].name)).join(" · "))}<button class="btn sm gold xglow" data-act="xmaswalkopen">ชวนไปเดิน</button></li>`);
  if((G.xmasFree||0)>0)R.push(`<li>${"🎄 สุ่มตู้คริสต์มาสฟรีได้ {n} ครั้ง".replace("{n}",G.xmasFree)}<button class="btn sm gold xglow" data-act="gopen" data-v="xmas">ไปสุ่ม</button></li>`);
  if(T&&!xmasReady(G))R.push(`<li>${"อีก {n} คะแนนถึง “{t}” · แจกอีกรอบได้เลย".replace("{n}",Math.max(0,T.min-(L.best||0))).replace("{t}",T.n)}<button class="btn sm primary xglow" data-act="evxmas">ไปแจกของ</button></li>`);
  if(!xgangOpen())R.push(`<li class="meta">🎅 ล้อมจับซานต้าปลอม · ${xgNeed()}</li>`);
  if(!R.some(x=>x.includes("xglow")))R.unshift(`<li>✅ วันนี้เติมหลอดความสุขแล้ว · พรุ่งนี้มาแจกของรอบแรกของวันอีกนะ</li>`);
  return `<div class="px xhnext"><b>ต่อไปทำอะไรดี</b><ul>${R.join("")}</ul></div>`;}
function xmasHubHTML(m){const L=xmasOf(G);if(!L)return "";
  /* v1.91.326 (Man reached 900+ before the outfit reward existed and never got it): a save past the second step always holds the outfit */
  if((L.tier||0)>=2&&!L.dress){L.dress=1;xmasNewLook(xmasWalkers(G));save();setTimeout(()=>{UI.modal={type:"xdress"};render();},0);}
  else if(xfinDue(G))setTimeout(()=>xmasFinaleGo(),0);
  for(const [md,[slot,key]] of Object.entries(XG_MED_DEC))if((L.gtiers||{})[md]&&xUnlockDec(slot,key))save(); /* medals won before the decor came with them */m.read=true;const on=xmasPlay(),live=xmasOn(),soon=xmasSoon(),best=L.best||0,tier=L.tier||0,top=XMAS_TIERS[XMAS_TIERS.length-1].min;
  const pct=Math.min(100,best/top*100),nx=XMAS_TIERS[tier],dl=xmasDaysLeft();
  const ban=`<div class="xhban" style="background-image:linear-gradient(90deg,rgba(14,10,24,.92) 0%,rgba(14,10,24,.55) 55%,rgba(14,10,24,.15)),url(${ASSET+"bg_xmas_lights.webp"})">
    <div class="xhbt"><small>อีเวนต์คริสต์มาส</small><h2>ซานต้าค่ายศิริชัย</h2><span class="xhcd">${on&&!live?"เล่นได้ทั้งปี":on?(evTest()&&!(todayStr()>=XMAS_FEST.from)?"🎄 โหมดทดสอบ · ":(dl<=1?"🎄 วันสุดท้าย · ":`🎄 เหลืออีก ${dl} วัน · `))+"4 ธ.ค. – 4 ม.ค.":soon?"🎄 เริ่ม 4 ธ.ค.":"งานปีนี้จบแล้ว ขอบคุณที่มาช่วยนะคะ"}</span></div>
    <div class="xhfaces">${["fah","ploy","kati","mali","rin"].map(id=>`<img src="${ASSET}${id}_xmas_face.webp" alt="">`).join("")}</div></div>`;
  const track=tier>=XMAS_TIERS.length?`<div class="xhdone px">🎁 แจกของ: ครบ 3 ขั้นแล้ว ✓ · คะแนนดีที่สุด <b class="goldt num">${best.toLocaleString()}</b></div>`:`<div class="xhtrack"><div class="xhbar"><i style="width:${pct}%"></i>${XMAS_TIERS.map((T,i)=>`<span class="xhnode ${tier>i?"on":""}" style="left:${T.min/top*100}%"><b>${tier>i?"✓":i+1}</b></span>`).join("")}</div>
    <div class="xhsteps">${XMAS_TIERS.map((T,i)=>`<div class="${tier>i?"on":""}"><b>${T.n}</b><small>${T.min}+ · ${XH_REW[i]}</small></div>`).join("")}</div>
    <p class="meta">${best?`คะแนนดีที่สุด <b class="goldt num">${best}</b>`:"ยังไม่ได้แจกของ"}${nx?` · อีก <b class="num">${Math.max(0,nx.min-best)}</b> คะแนนถึง “${nx.n}”`:" · ครบทุกขั้นแล้ว!"}</p></div>`;
  const card=(img,title,desc,st,stc,btn)=>`<div class="xhact"><div class="xhimg" style="background-image:url(${ASSET}${img});${/^npc_/.test(img)?"background-position:center 12%":""}"></div><div class="xhbody"><b>${title}</b><small>${desc}</small><span class="xhst ${stc}">${st}</span>${btn}</div></div>`;
  const gOpen=xgangOpen(),gRun=L.grun&&!L.grun.done,med=XG_TIERS.slice().reverse().map(T=>`<i class="xmed ${T[0]} ${(L.gtiers||{})[T[0]]?"got":""}" title="${T[1]}"></i>`).join("");
  const acts0=on?`<div class="xhacts">
    ${card("bg_xmas_school.webp","🎁 แจกของขวัญที่โรงเรียน","มินิเกม 60 วินาที · เล่นซ้ำได้ไม่จำกัด · คะแนนดีที่สุดนับขั้นรางวัล · รอบแรกของวันเติมหลอดความสุข",xmasReady(G)?(L.runs?"พร้อมเล่น":"เริ่มที่นี่"):"เล่นซ้ำได้","go",`<button class="btn primary" data-act="evxmas">${!L.runs?"ไปโรงเรียนบ้านดอยหอม":"ไปแจกอีกรอบ"}</button>`)}
    ${card("bg_xmas_gate.webp","🎅 ล้อมจับซานต้าปลอม","ชก 9 ไฟต์ต่อเนื่องที่ประตูท่าแพ · เก็บเหรียญทองแดง เงิน ทอง",!L.runs?"แจกของครั้งแรกก่อน":!gOpen?`🔒 ${xgNeed()}`:gRun?`กำลังชก ${L.grun.k+1}/9`:`ดีที่สุด ${L.gbest||0}`,!L.runs||!gOpen?"lock":gRun?"go":"",`<div class="xmeds">${med}</div><button class="btn red" data-act="xgopen" ${xgangReady(G)?"":"disabled"}>${gRun?"ชกต่อ":"ล้อมจับ"}</button>`)}
   </div>${xpGaugeHTML(L)}`:"";
  const own=Object.keys(G.cards||{}).filter(k=>CARDS[k]&&CARDS[k].xg).length,all=xmasPool(G).length;
  const acts=on?xpGaugeHTML(L):"";
  const links0=`<div class="xhlinks">${on?`<button class="btn gold" data-act="gopen" data-v="xmas">🎄 ตู้คริสต์มาส${(G.xmasFree||0)>0?` · <b>สุ่มฟรี ${G.xmasFree}</b>`:""}</button>`:""}<button class="btn" data-act="album">🃏 การ์ดคริสต์มาส ${own}/${all}</button>${L.tier>=1&&on?`<button class="btn${xmasWalkers(G).some(id=>!L.walk[id])?" gold xglow":""}" data-act="xmaswalkopen">🌃 เดินดูไฟในเมือง</button>`:""}</div>`;
  const ends=XMAS_TIERS.filter((t,i)=>L.tier>i).map((t,i)=>`<button class="btn sm" data-act="xmasend" data-v="${i+1}">ฉากจบ · ${t.n}</button>`).join("");
  const reps=L.intro?`<details class="xhmore"><summary>ดูฉากย้อนหลัง</summary><div class="evrep"><button class="btn sm" data-act="xmasintro">ฉากเปิด</button>${ends}${L.party?`<button class="btn sm" data-act="xmasparty">ปาร์ตี้คืนวันที่ 24</button>`:""}${L.fin?`<button class="btn sm gold" data-act="xfinale">${xfinLb2()}</button>`:""}</div></details>`:"";
  const letter=m.gone?"":`<details class="xhmore" ${L.runs?"":"open"}><summary>จดหมายจาก${esc(m.from)}</summary><div class="letter px"><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p></div></details>`;
  return `<button class="btn sm ghost mback" data-act="mail">◂ ตู้จดหมาย</button><div class="xhub">${ban}${track}${acts}${xmasTodayHTML(L,on)}<div class="xhlinks"><button class="btn" data-act="album">🃏 การ์ดคริสต์มาส ${own}/${all}</button></div>${letter}${reps}${m.gone?"":`<div class="mdelrow">${mailDelRow(m)}</div>`}</div>`;}

/* ---------- v1.91.326 (Man: "a harder mode people can keep replaying, best scores, rare decor as the prize — only from this quest") ----------
   Opens once the gift game reaches its top step. Six boxes from the first kid, word cards only, kids wait about half as long,
   combo counts up to ×20, a wrong box costs 15. Prizes: the starlight decor set (taken off the shop — only earned here).
   Best five scores are kept on this device. */
const XH_DEC=[[1200,"bags","xstar"],[1700,"track","xstar"],[2200,"gate","xstar"],[2600,"ring","xstar"],[3000,"vehicle","xstar"],[3400,"tree","xbells"]];
const xhOn=G=>{const L=xmasOf(G);return !!L&&(L.tier||0)>=3&&xmasPlay();};
const xhGot=G=>XH_DEC.filter(([n,s,k])=>decorOwned(G,s,k)).length;
const xhName=([n,s,k])=>CAMP_DECOR[s].items[k].name;
function xhIntroHTML(){const L=xmasOf(G),hs=L.hs||[];
  return `<div class="xmg-card px xmg-hard"><h2>🔥 แจกของโหมดยาก</h2><p>เด็กรีบกว่าเดิม การ์ดเป็นตัวหนังสือตั้งแต่คนแรก กล่องหกใบตลอดเกม</p>
   <ul class="xmg-rules"><li>คอมโบนับได้ถึง ×20 · หยิบผิดเสีย 15 คะแนน</li><li>60 วินาที · เล่นซ้ำได้ไม่จำกัด</li></ul>
   <div class="xmg-tiers">${XH_DEC.map(d=>{const got=decorOwned(G,d[1],d[2]);return `<div class="${got?"got":""}"><b>${d[0].toLocaleString()}+</b><span>${got?"ได้แล้ว ✓ · ":"🏮 "}${esc(xhName(d))}</span></div>`;}).join("")}</div>
   ${hs.length?`<div class="xmg-hs"><b>คะแนนสูงสุดในเครื่องนี้</b>${hs.map((h,i)=>`<div><span>${i+1}.</span><b class="num">${h.s.toLocaleString()}</b><small>${h.d.slice(8)}/${h.d.slice(5,7)}</small></div>`).join("")}</div>`:""}
   <button class="btn primary big" data-xg="go">เริ่ม! ▸</button></div>`;}
function xhGain(sc){return XH_DEC.filter(([n,s,k])=>sc>=n&&!decorOwned(G,s,k));}
function xhOverHTML(S){const L=xmasOf(G),hs=(L.hs||[]).concat([{s:S.score,d:todayStr(),now:1}]).sort((a,b)=>b.s-a.s).slice(0,5),rank=hs.findIndex(h=>h.now)+1,g=xhGain(S.score),nx=XH_DEC.find(([n,s,k])=>!decorOwned(G,s,k)&&S.score<n);
  return `<div class="xmg-card px xmg-hard"><h2>${rank===1&&S.score>0?"🏆 สถิติใหม่!":"🔥 โหมดยาก"}</h2><p class="xmg-big num">${S.score.toLocaleString()}</p>
   <p class="meta">แจกตรงใจ ${S.served} คน · คอมโบสูงสุด ${S.best} · เด็กงอน ${S.miss} คน${rank?` · อันดับ ${rank} ในเครื่องนี้`:""}</p>
   <div class="xmg-rew"><b>ได้รับ</b>${g.length?g.map(d=>`<div>🏮 ${esc(xhName(d))} <small class="meta">(ของแต่งค่าย)</small></div>`).join(""):`<div class="meta">—</div>`}
    ${nx?`<small>อีก ${(nx[0]-S.score).toLocaleString()} คะแนน → ${esc(xhName(nx))}</small>`:xhGot(G)+g.length>=XH_DEC.length?`<small>ได้ของแต่งแสงดาวครบชุดแล้ว!</small>`:""}</div>
   <div class="xmg-hs"><b>คะแนนสูงสุดในเครื่องนี้</b>${hs.map((h,i)=>`<div class="${h.now?"now":""}"><span>${i+1}.</span><b class="num">${h.s.toLocaleString()}</b><small>${h.now?"รอบนี้":h.d.slice(8)+"/"+h.d.slice(5,7)}</small></div>`).join("")}</div>
   <button class="btn primary big" data-xg="end">ไปต่อ ▸</button></div>`;}
function xmasHard(){if(!xhOn(G))return;UI.modal=null;render();XG.start(S=>xmasHardResult(S),{hard:1});}
function xmasHardResult(S){const L=xmasOf(G);if(!L)return;L.hruns=(L.hruns||0)+1;L.hb=Math.max(L.hb||0,S.score);
  L.hs=(L.hs||[]).concat([{s:S.score,d:todayStr()}]).sort((a,b)=>b.s-a.s).slice(0,5);
  const g=xhGain(S.score);G.decorUnlocks=G.decorUnlocks||{};for(const [n,slot,key] of g){G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];if(!G.decorUnlocks[slot].includes(key))G.decorUnlocks[slot].push(key);}
  save();if(g.length){AU.sfx("gift");toast(`🏮 ได้ของแต่งค่าย: ${g.map(xhName).join(" · ")} · ใช้ได้ที่จัดการค่าย › ตกแต่ง`);}xopenHub();}
Object.assign(ACT,{xhard:()=>xmasHard(),xtumletter:()=>{const m=(G.mail||[]).find(x=>x.ev==="xtum"&&!x.done&&!x.expired);if(m){UI.modal={type:"letter",id:m.id};render();}}});

/* ---------- v1.91.326 (Man: "I don't know what to press") — the hub becomes one list of what can be done today:
   one button per thing, a dot on what is still waiting, finished things dimmed with when they come back, the gift-step track
   folds to one line once all three steps are done ---------- */
function xmasTomorrow(){const n=new Date(),m=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),h=Math.ceil((m-n)/36e5);return h<=1?"เล่นได้อีกครั้งในไม่ถึงชั่วโมง":`เล่นได้อีกครั้งพรุ่งนี้ (อีก ${h} ชม.)`;}
function xmasTodayHTML(L,on){if(!on)return "";const td=todayStr(),rows=[];
  const row=(o)=>rows.push(o);
  /* gifts */
  {const T=XMAS_TIERS[L.tier||0],ready=xmasReady(G);
   row({ic:"🎁",t:"แจกของขวัญที่โรงเรียน",s:!L.runs?"เริ่มอีเวนต์ที่นี่":ready?"รอบแรกของวันเติมหลอดความสุข"+(T?` · อีก ${Math.max(0,T.min-(L.best||0))} ถึง “${T.n}”`:""):T?`อีก ${Math.max(0,T.min-(L.best||0))} คะแนนถึง “${T.n}” · เล่นซ้ำได้`:"วันนี้เติมหลอดแล้ว · "+xmasTomorrow(),
     todo:!L.runs||ready||!!T,btn:`<button class="btn primary" data-act="evxmas">${!L.runs?"ไปโรงเรียน":"ไปแจกของ"}</button>`,cool:!ready&&!T&&L.runs});}
  if(!L.runs)return xmasRowsHTML(rows);
  if((L.pts||0)>=XP_MAX&&!L.fin)row({ic:"🎄",t:"คืนคริสต์มาส",s:xfinDue(G)?"หลอดความสุขเต็มแล้ว · ทุกคนเตรียมของขวัญไว้ให้ผู้จัดการ (มีชุดตลกคริสต์มาสด้วย)":"หลอดความสุขเต็มแล้ว · ทุกคนเตรียมอะไรไว้ให้ผู้จัดการ… 16 ธ.ค. กลับมาดูนะ",todo:xfinDue(G),cool:!xfinDue(G),btn:xfinDue(G)?`<button class="btn gold" data-act="xfinale">${xfinLb()}</button>`:""});
  /* hard mode */
  if(xhOn(G)){const g=xhGot(G),nx=XH_DEC.find(([n,s,k])=>!decorOwned(G,s,k));
   row({ic:"🔥",t:"แจกของโหมดยาก",s:`ดีที่สุด ${(L.hb||0).toLocaleString()} · ของแต่งแสงดาว ${g}/${XH_DEC.length}${nx?` · ต่อไป ${nx[0].toLocaleString()}+`:" · ครบชุด!"}`,todo:!!nx&&!L.hruns,btn:`<button class="btn" data-act="xhard">ท้าโหมดยาก</button>`,isNew:!L.hruns});}
  /* round-up */
  {const open=xgangOpen(),run=L.grun&&!L.grun.done,meds=XG_TIERS.slice().reverse().map(T=>`<i class="xmed ${T[0]} ${(L.gtiers||{})[T[0]]?"got":""}" title="${T[1]} ${T[2]}+"></i><small>${T[2]}</small>`).join(""),allMed=XG_TIERS.every(T=>(L.gtiers||{})[T[0]]),today=L.gday===td||L.gpd===td;
   row({ic:"🎅",t:"ล้อมจับซานต้าปลอม",s:!open?`🔒 ${xgNeed()}`:run?`กำลังชก ไฟต์ที่ ${L.grun.k+1}/9`:`<span class="xmeds">${meds}</span>`+(L.gbest?` · ดีที่สุด ${L.gbest}`:" · ชก 9 ไฟต์ เก็บคะแนนรับเหรียญ"),
     todo:open&&(run||!allMed||!today),isNew:open&&!L.gruns,lock:!open,btn:open?`<button class="btn red" data-act="xgopen">${run?"ชกต่อ":"ไปล้อมจับ"}</button>`:"",cool:open&&allMed&&today});}
  /* reindeer */
  /* v1.91.326 (Man: "how does catching the reindeer work? it should come by letter, like Loy Krathong") — the row only opens Aunt Taew's letter */
  if(xmasOn()){const mt=(G.mail||[]).find(m=>m.ev==="xtum"&&!m.done&&!m.expired),r=!!mt&&xtumReady(G);
   row({ic:"🦌",t:`จับ${xthief(L).name.split(" ")[0]}กวางปลอม`,s:r?"ป้าแต๋วส่งจดหมายมาแล้ว · ไฟต์สั้น 2 ยก ได้เงิน ✦ และแต้มความสุข":"กวางปลอมมาทางจดหมายจากป้าแต๋ว ทุก 2 วัน · รอจดหมายฉบับหน้า",todo:r,cool:!r,btn:r?`<button class="btn" data-act="xtumletter">เปิดจดหมาย</button>`:""});}
  /* walk */
  if((L.tier||0)>=1){const W=xmasWalkers(G),wait=L.dress?W.filter(id=>!L.walk[id]):W.filter(id=>!xmasDressed(id)&&(L.wd||{})[id]!==td);
   row({ic:"🌃",t:"เดินดูไฟในเมือง",s:wait.length?`รอเดินด้วย: ${wait.map(id=>esc(G.F[id].name)).join(" · ")}${L.dress?"":" · ครบ 3 วันได้ชุดของคนนั้น"}`:L.dress?"เดินครบทุกคนแล้ว · เดินซ้ำได้":"วันนี้เดินครบแล้ว · "+xmasTomorrow(),todo:wait.length>0,cool:!wait.length,btn:`<button class="btn" data-act="xmaswalkopen">ชวนไปเดิน</button>`});}
  /* machine */
  if(!xmasOn()){if((G.xmasFree||0)>0)row({ic:"🎰",t:"การ์ดคริสต์มาสฟรี",s:`เปิดได้อีก ${G.xmasFree} ใบ`,todo:true,btn:`<button class="btn" data-act="oevcard">เปิดการ์ด</button>`});}
  else{const fr=G.xmasFree||0;row({ic:"🎰",t:"ตู้คริสต์มาส",s:fr?`สุ่มฟรี ${fr} ครั้ง`:`ใช้เศษดาว ✦${XG_COST} ต่อครั้ง · มี ✦${G.dust||0}`,todo:fr>0,btn:`<button class="btn" data-act="gopen" data-v="xmas">ไปตู้</button>`});}
  return xmasRowsHTML(rows);}
function xmasRowsHTML(rows){const A=rows.filter(r=>r.todo),B=rows.filter(r=>!r.todo);let first=true;
  const one=r=>{const b=r.todo&&first&&r.btn?r.btn.replace(/class="btn( [a-z]+)?"/,'class="btn primary"'):r.btn;if(r.todo&&r.btn)first=false;
    return `<div class="xtd ${r.todo?"todo":"done"} ${r.lock?"lock":""}">${r.todo?'<i class="tdot2" aria-label="ยังไม่ได้ทำ"></i>':""}<span class="xtd-ic">${r.ic}</span><span class="xtd-b"><b>${r.t}${r.isNew?' <em class="xnew">ใหม่!</em>':""}</b><small>${r.s}</small></span>${b||""}</div>`;};
  return `<div class="px xtoday"><h3>🎄 วันนี้ทำอะไรได้</h3>${A.map(one).join("")}${B.length?`<div class="xtd-sep">ทำแล้ว / รอพรุ่งนี้</div>${B.map(one).join("")}`:""}</div>`;}

/* ---------- v1.91.326 (Man: "when the joy gauge is full, a special ending — a recap of the camp, and each girl gives the player a present her own way") ----------
   Plays on the night of the 25th (right away if the gauge fills later). Gifts come from whoever walks with you in the event (met girls),
   Nang Tani leaves bananas once she has woken. Reward: the holly frangipani tree (finale only) and closeness +3 with each giver. */
const xfinDay=()=>xmasYr()+"-12-16"; /* v1.91.483 (Man, 15 Dec: "people may be busy on Christmas Day") — the finale opens on 16 Dec */
const xfinDue=G=>{const L=xmasOf(G);return !!L&&!L.fin&&(L.pts||0)>=XP_MAX&&xmasPlay()&&(todayStr()>=xfinDay()||evTest());};
const XFIN_GIFT={kati:[["happy","ผ้าพันมือค่ะ หนูเย็บเอง ปักชื่อผู้จัดการไว้ตรงข้อมือด้วย"],["flustered","…ตัวหนังสือเบี้ยวนิดหน่อยนะคะ เข็มมันดื้อ"]],
 mali:[["happy","คุกกี้ขิงค่ะ~ มะลิอบตั้งแต่ตีห้า ชิ้นรูปผู้จัดการใหญ่ที่สุดเลย"],["happy","อย่ากินคนเดียวหมดนะคะ แบ่งครูแดงด้วย~"]],
 rin:[["happy","สมุดสถิติของค่ายทั้งปีค่ะ ทุกไฟต์ ทุกการตัดสินใจของคุณ"],["flustered","หน้าสุดท้ายฉันเขียนสรุปไว้… ไม่ต้องเปิดอ่านต่อหน้าฉันนะ"]],
 ploy:[["pout","(ยื่นกล่องมาโดยไม่หันหน้ามอง) …ถุงมือกันหนาว"],["flustered","เชียงใหม่หนาว เดี๋ยวป่วยแล้วไม่มีใครจัดตารางซ้อมให้ แค่นั้นแหละ"]],
 fah:[["happy","ของฟ้าใหญ่ที่สุด! ตุ๊กตาหมีสูงเท่าคน!"],["happy","ไม่รู้จะวางไว้ไหนก็วางห้องผู้จัดการนั่นแหละ ฟ้าจะได้มาเยี่ยมมันบ่อย ๆ"]],
 prod_B:[["happy","พวงกุญแจรูปนวม ฉันซื้อมาสองอัน"],["flustered","…อีกอันอยู่กับฉัน แค่นั้นแหละ ไม่ได้มีความหมายอะไร"]],
 pailin:[["happy","ปากกาค่ะ ฉันคำนวณแล้วว่าคุณทำปากกาหายเฉลี่ยเดือนละสองแท่ง"],["flustered","อันนี้มีสายคล้องคอ …ไม่ใช่เพราะห่วงนะคะ เป็นเรื่องประสิทธิภาพ"]]};
function xmasFinale(G){const L=xmasOf(G),W=xmasWalkers(G),med=XG_TIERS.slice().reverse().filter(T=>(L.gtiers||{})[T[0]]).map(T=>T[1]),walk=W.filter(id=>L.walk[id]).length,own=Object.keys(G.cards||{}).filter(k=>CARDS[k]&&CARDS[k].xg).length;
  const recap=[`🎁 ไปแจกของที่โรงเรียน ${L.runs||0} รอบ · คะแนนดีที่สุด ${(L.best||0).toLocaleString()}`,...(L.hb?[`🔥 โหมดยากดีที่สุด ${L.hb.toLocaleString()}`]:[]),
    ...(L.gruns?[`🎅 ล้อมจับซานต้าปลอม ${L.gruns} คืน${med.length?` · เหรียญ${med.join(" ")}`:""}`]:[]),...(L.tumC?[`🦌 จับกวางปลอมได้ ${L.tumC} ครั้ง`]:[]),...(walk?[`🌃 เดินดูไฟด้วยกัน ${walk} คน`]:[]),...(own?[`🃏 การ์ดคริสต์มาส ${own} ใบ`]:[])]; /* v1.91.483 (Man: "make it fun"): only what you did — no "0 times" lines */
  const S=[XN("คืนงานคริสต์มาสของค่าย ไฟประดับรอบค่ายกะพริบช้า ๆ ครูแดงเรียกทุกคนมานั่งล้อมโต๊ะกลางลาน","camp_night"),
   XC("ปีนี้ค่ายเราเป็นซานต้ากันทั้งเดือน ข้าจดไว้หมดแล้ว ฟังนะ"),{n:"nar",t:recap.join("\n")},
   XC("…ข้าไม่เคยเห็นค่ายไหนเหนื่อยกับเรื่องที่ไม่ได้เงินขนาดนี้มาก่อน แต่ข้าว่าคุ้มว่ะ"),
   XN("แล้วสาว ๆ ก็ค่อย ๆ หยิบกล่องที่ซ่อนไว้ใต้โต๊ะออกมา คนละกล่อง")];
  for(const id of W){const g=XFIN_GIFT[id];if(!g)continue;for(const [f,t] of g)S.push({n:id,f,l:"xmas",t});S.push(...(XFIN_TEASE[id]||[]).filter(x=>W.includes(x.n)).map(x=>({...x,l:"xmas"})));}
  if(G.gh&&G.gh.on){S.push(XN("ลมเย็นพัดผ่านกอกล้วย มีกล้วยน้ำว้าทั้งเครือวางอยู่ปลายโต๊ะ ไม่มีใครเห็นว่าใครเอามาวาง"));
    if(G.gh.shrine)S.push(XNPC("นางตานี","ของข้าไม่ต้องห่อ …สุขสันต์วันอะไรนั่นของพวกเจ้าด้วย","tani_xmas"));}
  S.push(...xfunReveal(G,W));
  S.push(XC("แล้วก็ของข้า… (ควักหมวกซานต้าใบเก่าออกมาจากเสื้อ) ข้าเย็บชื่อค่ายติดไว้ข้างหลัง ปีหน้าเอ็งใส่แทนข้า"),
   {choice:[{t:"ขอบคุณทุกคน ปีหน้ามาเป็นซานต้าด้วยกันอีกนะ",then:[XL(W.includes("fah")?"fah":W[0]||"kati","happy","สัญญาแล้วนะ! ใครผิดสัญญาต้องใส่หนวดครูแดง!")]},
    {t:"(กอดของขวัญไว้แน่น) …ไม่รู้จะพูดอะไรเลย",then:[XL(W.includes("mali")?"mali":W[0]||"kati","happy","ไม่ต้องพูดก็ได้ค่ะ~ หน้าผู้จัดการบอกหมดแล้ว")]},
    {t:"เดี๋ยวนะ ฉันยังไม่ได้เตรียมของขวัญให้ใครเลย!",nk:1,then:[XL(W.includes("kati")?"kati":W[0]||"kati","happy","ไม่ต้องหรอกค่ะ… ปีนี้ผู้จัดการให้พวกเรามาเยอะแล้ว")]}]},
   ...xfinPhoto(G,W),...xfinMoment(G,W),
   XN("ต้นลีลาวดีฮอลลี่ที่ทุกคนช่วยกันประดับ ถูกยกมาตั้งกลางลานค่ายตั้งแต่คืนนั้น"),
   XN(`🎄 ได้ของแต่งค่าย “${CAMP_DECOR[XFIN_DEC[0]].items[XFIN_DEC[1]].name}” · ความสนิทกับทุกคนที่มาให้ของขวัญ +3`));
  return S;}

/* ---------- v1.91.483 (Man, 15 Dec): "ชุดตลกคริสต์มาส" — Codex's comedy costumes (tree, snowman, reindeer, gift box, gingerbread, giant bell, penguin),
   to celebrate the friendship route and as a gentler alternative to the Santa dresses. A gift in the Christmas finale (gauge full) — the finale opens on 16 Dec;
   a letter from Kru Daeng tells every save about it, with a preview of the costumes. Worn from the "ชุด" button like the Santa outfit; portraits as the "ชุดตลก" look. */
const xfinLb=()=>"ดูฉากจบ",xfinLb2=()=>"คืนคริสต์มาส";
const XFUN_IDS=["kati","mali","rin","ploy","fah","prod_B","pailin"];
const xfunHave=G=>{try{const L=xmasOf(G);return !!(L&&L.fun);}catch(e){return false;}};
const xfunArt=id=>id==="prod_B"?"npc_baiyok_xfun":XFUN_IDS.includes(id)?id+"_xfun":null;
const xfunOk=(G,id)=>!!G&&xfunHave(G)&&XFUN_IDS.includes(id)&&!!G.F[id]&&(id!=="prod_B"||xmasBy(G))&&(id!=="pailin"||xmasPl(G));
const XFUN_LINE={kati:"ต้นคริสต์มาสค่ะ! …ดาวบนหัวเล็กไปหน่อย แต่หนูทรงตัวได้นะคะ ดูสิ ยืนขาเดียวได้ด้วย",
 mali:"ตุ๊กตาหิมะมะลิเองค่ะ~ เดินได้ทีละครึ่งก้าวเท่านั้น ใครก็ได้ช่วยจูงหน่อยค่ะ",
 rin:"…ชุดกวาง มะลิเลือกให้ค่ะ ฉันไม่ได้ยินยอม แต่ข้อมูลบอกว่าทุกคนในลานกำลังยิ้ม เลยยอมใส่",
 ploy:"กล่องของขวัญ ห้ามแกะ ห้ามเขย่า …แล้วก็ห้ามถ่ายรูปด้วย ฟ้า วางโทรศัพท์ลง",
 fah:"คุกกี้ขิง! กัดได้นะ …ล้อเล่น! ใครกัดฟ้าโดนต่อยจริง!",
 prod_B:"เพนกวิน เขาบอกว่าต้องเดินแบบนี้ ฉันฝึกมาสามวัน",
 pailin:"ระฆังค่ะ เดินหนึ่งก้าวดังสามครั้ง ฉันนับแล้ว …พลอย ห้ามหัวเราะ"};
function xfunReveal(G,W){const ids=XFUN_IDS.filter(id=>W.includes(id)&&G.F[id]);if(!ids.length)return [];const has=id=>ids.includes(id),lk=xfunHave(G)||true;
  const Y=(n,f,t)=>({n,f,l:"xfun",relook:true,t});const out=[{fx:()=>{try{if(UI.scene)UI.scene.cast=[];}catch(e){}}},XC("เดี๋ยวก่อน ยังไม่จบ ข้าให้พวกมันไปเปลี่ยนชุดมาแล้ว ปีนี้ข้าสั่งตัดเอง"),
   XN("ประตูหลังค่ายเปิดออก ทุกคนทยอยเดินออกมาทีละคน ในชุดที่ไม่มีใครในเชียงใหม่เคยเห็นมาก่อน")];
  if(has("kati"))out.push(Y("kati","happy",XFUN_LINE.kati));
  if(has("mali"))out.push(Y("mali","happy",XFUN_LINE.mali));
  if(has("kati")&&has("mali"))out.push(Y("mali","happy","พี่กะทิ จูงมะลิหน่อยค่ะ~"),Y("kati","flustered","หนูก็ยืนขาเดียวอยู่นะ! เดี๋ยว ๆ โอ๊ะ!"),XN("ต้นคริสต์มาสกับตุ๊กตาหิมะล้มกลิ้งไปด้วยกันกลางลาน ดาวบนหัวกะทิกระเด็นไปตกบนจานขนมครก"));
  if(has("rin"))out.push(Y("rin","pout",XFUN_LINE.rin));
  if(has("fah"))out.push(Y("fah","happy",XFUN_LINE.fah));
  if(has("rin")&&has("fah"))out.push(Y("fah","happy","ริน เขากวางสวยนะ ขอยืมแขวนเสื้อหน่อย"),Y("rin","pout","ห้ามแตะค่ะ มีกระดิ่ง ถ้าดังขึ้นมาฉันจะเสียสมาธิไปทั้งคืน"),XN("ฟ้าเขี่ยกระดิ่ง เสียงดังกรุ๊งกริ๊ง รินหันมามองช้า ๆ โดยไม่พูดอะไรสักคำ ฟ้าถอยไปสามก้าว"));
  if(has("ploy"))out.push(Y("ploy","pout",XFUN_LINE.ploy));
  if(has("pailin"))out.push(Y("pailin","happy",XFUN_LINE.pailin));
  if(has("ploy")&&has("pailin"))out.push(XN("พลอยในกล่องของขวัญหมุนตัวกลับมา มุมกล่องชนระฆังของไพลินดังเก๊ง"),Y("pailin","happy","สามครั้งพอดีค่ะ ใครแอบหลับตาคนแรก ฉันจำหน้าไว้แล้วนะคะ"),Y("ploy","flustered","…พี่ อย่านับ"));
  if(has("prod_B"))out.push(Y("prod_B","happy",XFUN_LINE.prod_B),XN("ใบหยกเดินเตาะแตะรอบโต๊ะหนึ่งรอบ หน้าตาเฉยทุกก้าว"+(has("fah")?" ฟ้าหัวเราะจนตกเก้าอี้":"")));
  out.push(XN("ทั้งลานค่ายหัวเราะจนน้ำตาไหล เด็กข้างค่ายวิ่งมาเกาะรั้วดู ครูแดงหัวเราะจนหนวดสั่น"),
   XC("เอาละ ใครตลกที่สุด ผู้จัดการตัดสิน คนชนะได้ขนมครกจานสุดท้าย"));
  const pick=["mali","fah","prod_B","rin","kati","ploy","pailin"].filter(has).slice(0,3);
  out.push({choice:[...pick.map(id=>({t:XFUN_VOTE[id][0],fx:G2=>add(G2,id,"bond",2),then:[Y(id,"happy",XFUN_VOTE[id][1])]})),
   {t:"ตลกเท่ากันหมด ขนมครกแบ่งกันคนละลูก",then:[XN("ทุกคนโห่ใส่คุณพร้อมกัน แล้วแย่งขนมครกจานสุดท้ายจนหมดในห้าวินาที"),XC("เอ็งนี่มันผู้จัดการจริง ๆ ว่ะ ไม่เคยเลือกใครสักคน")]}]},
   XC("ชุดพวกนี้ให้พวกมันใส่เล่นได้ทั้งปี จะใส่ซ้อม ใส่ชก ข้าไม่ว่า"),
   XN("🎁 ได้ “ชุดตลกคริสต์มาส” ของทุกคน · เปลี่ยนได้ที่ปุ่ม “ชุด” ในหน้าตัวละคร"));
  return out;}
const XFUN_VOTE={kati:["ต้นคริสต์มาสที่ล้มกลิ้ง","หนูชนะ! …เดี๋ยว ชนะเพราะตลกเหรอคะ ไม่ใช่เพราะสวยเหรอ"],
 mali:["ตุ๊กตาหิมะเดินครึ่งก้าว","เย้~ มะลิชนะ! รางวัลคือได้ถอดชุดก่อนใช่ไหมคะ ข้างในร้อนมากเลย"],
 rin:["กวางที่หน้านิ่งที่สุดในโลก","…ฉันขอคัดค้านผลนี้ค่ะ แต่ยอมรับว่าโหวตนั้นโปร่งใส"],
 ploy:["กล่องของขวัญที่ห้ามแกะ","…จำไว้นะ ปีหน้าจะใส่ชุดปกติ"],
 fah:["คุกกี้ขิงที่ขู่จะต่อยคนกัด","ฟ้าชนะ! คนตลกต้องเป็นฟ้าอยู่แล้ว! …เดี๋ยว นั่นชมรึเปล่า"],
 prod_B:["เพนกวินเดินรอบโต๊ะ","ที่หนึ่ง …ครั้งแรกในชีวิต ฉันจะเขียนไว้หลังรูปเลย"],
 pailin:["ระฆังที่นับเสียงตัวเอง","ฉันคำนวณผิดค่ะ นึกว่าตลกน้อยกว่าพลอยสามเปอร์เซ็นต์"]};
/* small teases during the gifts (only when both are there) */
const XFIN_TEASE={rin:[{n:"mali",f:"happy",t:"หน้าสุดท้ายเขียนว่าอะไรคะ พี่ริน"},{n:"rin",f:"flustered",t:"…หน้าว่างค่ะ ไม่มีอะไรเลย"}],
 fah:[{n:"ploy",f:"pout",t:"ฟ้า หมีตัวนั้นใหญ่กว่าเตียงผู้จัดการอีกนะ"},{n:"fah",f:"angry",t:"ก็ให้หมีนอนบนเตียง ผู้จัดการนอนพื้นไง ง่ายนิดเดียว!"}]};
/* after the hat: the whole camp in one photo, still in costume */
function xfinPhoto(G,W){const has=id=>W.includes(id)&&G.F[id];const lead=has("mali")?"mali":has("kati")?"kati":W[0];if(!lead)return [];
  return [XN("ก่อนแยกย้าย "+G.F[lead].name+"ตั้งโทรศัพท์ไว้บนกองฟาง ตั้งเวลาสิบวินาที ทุกคนยังอยู่ในชุดตลก"),
   {n:lead,f:"happy",l:"xfun",relook:true,t:lead==="mali"?"ทุกคนยิ้มนะคะ~ สาม สอง…":"ยิ้มค่ะทุกคน! สาม สอง…"},
   XN("แฟลชสว่างวาบ"+(has("pailin")?" พร้อมเสียงระฆังของไพลินดังสามครั้ง":"")+(has("prod_B")?" ใบหยกเป็นคนเดียวที่ไม่หลับตา":"")),
   ...(has("fah")?[{n:"fah",f:"angry",l:"xfun",relook:true,t:"ใครหลับตา! ถ่ายใหม่!"},XC("พอ ข้าเหนื่อยแล้ว รูปนี้แหละดีที่สุด")]:[XC("รูปนี้แหละดีที่สุด เอาไปใส่กรอบไว้ในยิม")])];}
/* the last moment of the night goes to the one closest to you: your love, your team, or your truest friend */
const XFIN_LOVE={kati:"ปีนี้หนูได้ของขวัญที่ดีที่สุดไปแล้วค่ะ …คือคุณยังอยู่ตรงนี้ ไม่ไปไหน",mali:"ต้นคริสต์มาสปีหน้า มะลิจะติดดาวดวงใหญ่ไว้ดวงเดียว เป็นของเราสองคน~",
 rin:"คืนนี้ฉันไม่ได้จดอะไรเลยค่ะ …อยากจำด้วยตัวเองบ้าง",ploy:"มือเย็นขนาดนี้ ใส่ถุงมือที่ให้ไปสิ …หรือจะให้จับไว้แทนก็ได้",fah:"ฟ้าไม่ชอบคริสต์มาสหรอก …แต่ปีนี้ชอบ เพราะอะไรก็รู้อยู่แล้ว ไม่ต้องให้พูด!"};
const XFIN_PACT={kati:"ปีนี้มีคนดับไฟยิมพร้อมหนูแล้ว …สัญญายังอยู่นะคะ ไปถึงฝั่งด้วยกัน",mali:"มาลัยข้อมือเหี่ยวหรือยังคะ ปีใหม่มะลิร้อยพวงใหม่ให้ ของขวัญจากครอบครัว~",
 rin:"ข้อตกลงของเรายังอยู่ค่ะ บอกความจริงกันเสมอ …ความจริงคือคืนนี้สนุกที่สุดของปี",ploy:"พรุ่งนี้ตีห้ายังวิ่งด้วยกันนะ วันคริสต์มาสก็ไม่หยุด",
 fah:"เพื่อนตาย! ปีหน้าก็ยังเป็นเพื่อนตายนะ ห้ามหายไปไหน",prod_B:"รูปเลข 1 ยังอยู่ในกระเป๋าฉัน คืนนี้ถ่ายเพิ่มอีกใบ เลข 2",
 pailin:"ฉันจับเวลาคืนนี้ด้วยนาฬิกาพ่อไว้ค่ะ สี่ชั่วโมงสิบสองนาที ไม่มีนาทีไหนเสียเปล่า"};
function xfinMoment(G,W){const lk=id=>xfunOk(G,id)||XFUN_IDS.includes(id)?"xfun":"xmas";
  const lov=typeof romFirst==="function"?romFirst(G):null;
  if(lov&&W.includes(lov)&&G.F[lov]){const f=G.F[lov];return [XN(`งานเลิกตอนเที่ยงคืน ${f.name}ดึงแขนเสื้อคุณ พาเดินออกมาหลังค่ายกันสองคน`,"xmas_lights"),
    XFIN_LOVE[lov]?{n:lov,f:"flustered",l:lk(lov),relook:true,t:XFIN_LOVE[lov]}:XN(`${f.name}เอนหัวพิงไหล่คุณ ไม่มีใครพูดอะไร`),XN("ไฟประดับทั้งค่ายกะพริบอยู่ไกล ๆ เหมือนตั้งใจไม่รบกวน")];}
  if(G.harem&&typeof hmList==="function"&&hmList(G).some(k=>W.includes(k))){const T=hmList(G).filter(k=>W.includes(k)&&G.F[k]);
    return [XN("งานเลิกตอนเที่ยงคืน ทีมผู้จัดการลากคุณขึ้นไปนั่งบนหลังคาค่าย เบียดกันห่มผ้าผืนเดียว","xmas_lights"),
     ...T.slice(0,2).map((k,i)=>({n:k,f:i?"flustered":"happy",l:lk(k),relook:true,t:i?"ใครดึงผ้าห่มไปหมด! …ช่างเถอะ ปีหน้าก็นั่งแบบนี้อีกนะ":"ปีนี้เป็นปีแรกที่คริสต์มาสหนาวแต่ไม่เหงาเลย"}))];}
  const sw=W.filter(k=>isPact(G,k)&&!isLovAny(G,k)&&G.F[k]&&XFIN_PACT[k]).sort((a,b)=>(G.F[b].bond||0)-(G.F[a].bond||0))[0];
  if(sw){const f=G.F[sw];return [XN(`ทุกคนแยกย้ายไปนอน เหลือ${f.name}นั่งเก็บจานอยู่กับคุณที่โต๊ะกลางลาน`),{n:sw,f:"happy",l:lk(sw),relook:true,t:XFIN_PACT[sw]},XN(`🤝 ${f.name}ชนแก้วโอวัลตินกับคุณ แล้วช่วยกันยกโต๊ะเข้าที่`)];}
  return [];}
/* the letter: every save, from the day the finale opens */
function xfunMail(G){if(!G||!G.flags||G.flags.xfunMail||todayStr()<xfinDay()||!xmasOn())return;G.flags.xfunMail=1;
  addMail(G,{kind:"event",ev:"xfun",from:"ครูแดง",title:"ของขวัญคริสต์มาสรออยู่ในฉากจบ",
    body:"ปีนี้ข้าสั่งตัดชุดตลก ๆ ให้ทุกคนในค่าย ต้นคริสต์มาส ตุ๊กตาหิมะ กวาง กล่องของขวัญ คุกกี้ขิง ระฆัง เพนกวิน ใส่ได้ทั้งตอนซ้อมและตอนชก เติมความสุขคริสต์มาสให้เต็มหลอด แล้วมาดูฉากคืนคริสต์มาสที่ค่าย ของขวัญรออยู่ตรงนั้น · ส่วนรูปปาร์ตี้ชุดตลกที่ข้าแอบถ่ายไว้ ข้าแนบมาในจดหมายนี้เลย เป็นการ์ดให้ทุกค่ายฟรี"});}
{const _f=thiefFix;thiefFix=function(G){_f(G);try{xfunMail(G);}catch(e){console.error("xfun mail",e);}};}
/* v1.91.539 (Man, 24 Dec: "an invitation letter with a button"): Kru Daeng asks every story save, once, to send its camp card — quietly in the mailbox, live site only.
   The button opens the card with the send question ready. Settled once sent; the letter leaves by itself when sending closes. */
function xcardMail(G){if(!G||G.casual||G.trial||!G.flags||G.flags.xcardMail||G.flags.xshow||!xshowOn()||!((G.season||1)>1||G.week>=3))return;G.flags.xcardMail=1;
  addMail(G,{kind:"event",ev:"xcard",from:"ครูแดง",title:"ขอครูดูค่ายหน่อย",
    body:"ผู้จัดการ คริสต์มาสปีนี้ครูอยากเห็นค่ายของทุกคน แต่งเสร็จหรือยังไม่เสร็จก็ส่งมาเถอะ เห็นแค่ทีมงาน ครูไม่เอาไปโพสต์ที่ไหน วันที่ 5 ม.ค. ครูจะสุ่ม 3 ค่าย รับรางวัลค่ายสวยประจำคริสต์มาสในเกมเลย"});}
{const _f=fixSave;fixSave=function(){const g=_f.apply(this,arguments);try{xcardMail(g||arguments[0]);}catch(e){console.error("xcard mail",e);}return g;};}
{const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{xcardMail(G);}catch(e){}return r;};}
{const _a=evMailAct;evMailAct=function(m){if(!m||m.ev!=="xcard")return _a(m);const F=G.flags||{};
  if(F.xshow)return `<p class="meta center">ครูได้รับการ์ดแล้ว ลุ้นผล 5 ม.ค. นะ</p>`;if(!xshowOn())return `<p class="meta center">หมดเวลาแล้ว</p>`;
  return `<button class="btn primary" data-act="xcardgo">${F.xcamp?"ส่งการ์ดค่าย":"ส่งการ์ดค่าย · รับเศษดาว ✦130"}</button>`;};}
{const _k=mailKeep;mailKeep=function(m){return m&&m.ev==="xcard"?"":_k(m);};}
{const _s=evMailSweep;evMailSweep=function(G){_s(G);if(G&&G.mail&&Date.now()>=XSHOW_END&&G.mail.some(m=>m.ev==="xcard"))G.mail=G.mail.filter(m=>m.ev!=="xcard");};}
{const _c=ACT.showcase;ACT.showcase=function(){ccOpt().ltr=0;return _c.apply(this,arguments);};}
ACT.xcardgo=()=>{ACT.showcase({});if(xshowOn()){const o=ccOpt();o.ask=o.ltr=1;render();}};
/* v1.91.552 (Man, 25 Dec: "a Merry Christmas letter in the game"): Kati writes just to say it — no errand, a small gift inside. Every story save gets one each Christmas (25–27 Dec, by the player's own calendar);
   it stays out of a new camp's first two weeks, signs only the people who really live here, and leaves by itself after the 27th. */
const xgrtOn=()=>{if(typeof liveEvOff==="function"&&liveEvOff())return false;const d=todayStr().slice(5);return d>="12-25"&&d<="12-27";};
function xgrtMail(G){if(!G||G.casual||G.trial||!G.flags||!xgrtOn()||!((G.season||1)>1||G.week>=3))return;const y=todayStr().slice(0,4),K=G.F&&G.F.kati;if(G.flags.xgrt===y||!K||K.camp!=="player")return;G.flags.xgrt=y;
  const who=["kati","mali","rin","ploy","fah","prod_B","pailin"].filter(id=>G.F[id]&&G.F[id].camp==="player").map(id=>G.F[id].name).concat("ครูแดง").join(" · ");
  addMail(G,{kind:"event",ev:"xgrt",from:K.name,title:"สุขสันต์วันคริสต์มาสค่ะ",
    body:"วันนี้ไม่มีงานฝากนะคะ แค่อยากเขียนมาหา\n\nเมื่อเช้าหนูแขวนถุงเท้าไว้หน้าค่าย ตกเย็นมีคนเอาผ้าพันมือที่ยังไม่ได้ซักมายัดไว้เต็มเลยค่ะ ยังหาตัวไม่เจอ\n\nขอบคุณที่อยู่ข้างเวทีด้วยกันมาตลอดนะคะ คืนนี้พักเยอะ ๆ พรุ่งนี้ค่อยซ้อมกันใหม่"+"\n\n"+who});}
{const _f=fixSave;fixSave=function(){const g=_f.apply(this,arguments);try{xgrtMail(g||arguments[0]);}catch(e){console.error("xgrt mail",e);}return g;};}
{const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{xgrtMail(G);}catch(e){}return r;};}
{const _a=evMailAct;evMailAct=function(m){if(!m||m.ev!=="xgrt")return _a(m);return m.done?`<p class="meta center">รับเศษดาว ✦25 แล้ว</p>`:`<button class="btn primary" data-act="xgrtok" data-v="${m.id}">รับเศษดาว ✦25</button>`;};}
{const _k=mailKeep;mailKeep=function(m){return m&&m.ev==="xgrt"?(m.done?"":"act"):_k(m);};}
{const _s=evMailSweep;evMailSweep=function(G){_s(G);if(G&&G.mail&&!xgrtOn()&&G.mail.some(m=>m.ev==="xgrt"))G.mail=G.mail.filter(m=>m.ev!=="xgrt");};}
ACT.xgrtok=d=>{const m=(G.mail||[]).find(x=>x.id===d.v);if(!m||m.ev!=="xgrt"||m.done)return;m.done=true;G.dust=(G.dust||0)+25;save();AU.sfx("level");render();};
{const _l=letterHTML;letterHTML=function(m){try{if(m&&m.kind==="event"&&m.ev==="xfun")return xfunLetterHTML(m);}catch(e){console.error("xfun letter",e);}return _l(m);};}

/* v1.91.490 (Man, 15 Dec: "SR — give it free"): the comedy-outfit party card, art by Man (all seven in costume on the sofa) — free for every save through Kru Daeng's letter, never in a gacha box */
const XFUN_CARD="xfun_team",XF=(n,f,t)=>({n,f,l:"xfun",t});
CARDS[XFUN_CARD]={c:"kati",r:"SR",t:"ปาร์ตี้ชุดตลก",hint:"ของขวัญคริสต์มาส 2026 จากจดหมายครูแดง",bg:"dorm_room",need:()=>false,steps:[
  XNa("คืนหลังโหวตชุด ไม่มีใครยอมถอดชุดตลกสักคน ห้องนั่งเล่นค่ายกลายเป็นงานปาร์ตี้ ครูแดงแอบตั้งกล้องไว้บนชั้นหนังสือ"),
  XF("fah","happy","น่องไก่ชิ้นสุดท้ายเป็นของฟ้า! คุกกี้ขิงต้องเป็นฝ่ายกิน ไม่ใช่ฝ่ายโดนกินนะ!"),
  XF("mali","happy","มะลิกัดคุกกี้ขิงตัวเล็กไปแล้วค่ะ~ หน้ามันเหมือนพี่ฟ้าเลย"),
  XF("ploy","happy","…ใครเป็นคนเลือกให้พี่เป็นกล่อง พี่จะนั่งกอดอกจนกว่าจะมีคนสารภาพ"),
  XF("rin","happy","(หัวเราะจนต้องเอามือปิดปาก) …ขอโทษค่ะพี่พลอย ฉันคำนวณไว้ว่าจะไม่ขำ ข้อมูลผิดค่ะ"),
  XNa("ใบหยกในชุดเพนกวินนอนเท้าคางอยู่กลางพรม ไพลินในชุดระฆังชูแก้วน้ำอัดลมขึ้นสูง ระฆังดังทุกครั้งที่เธอหัวเราะ"),
  XF("kati","happy","ทุกคนหันมาทางกล้องค่ะ! ครูแดงจะกดแล้ว!"),
  {choice:[{t:"ยกแก้วโกโก้ชนกับทุกคน",fx:G=>["kati","mali","rin","ploy","fah"].forEach(id=>{if(G.F[id]&&G.F[id].camp==="player")add(G,id,"bond",1);}),then:[XNa("แก้วโกโก้ชนกันดังกริ๊ก ระฆังไพลินดังตาม พลอยเผลอยิ้มออกมาพอดีตอนแฟลชวาบ")]},
   {t:"แอบถ่ายรูปพลอยตอนหน้าบึ้งไว้อีกใบ",fx:G=>{if(G.F.ploy)add(G,"ploy","bond",1);},then:[XF("ploy","happy","…ห้ามส่งรูปนั้นให้แม่นะ …ส่งไปแล้วเหรอ งั้นช่างมัน แม่คงชอบ")]}]},
  XNa("รูปใบนั้นครูแดงอัดใส่กรอบ แขวนไว้ข้างรูปหมู่ตั้งเวลา ใต้กรอบเขียนด้วยลายมือเบี้ย ๆ ว่า \"คริสต์มาสปีแรกของพวกเรา\"")]};
Object.assign(CARD_ART,{[XFUN_CARD]:{f:"sr_xfun_team",at:6}});
function xfunCardGive(G){if(!G)return false;G.cards=G.cards||{};if(G.cards[XFUN_CARD])return false;G.cards[XFUN_CARD]={n:1,lv:1,wk:absWeek(G),seen:false};try{save();}catch(e){}return true;}
function xfunLetterHTML(m){m.read=true;const newCard=xfunCardGive(G);const L=xmasOf(G),got=xfunHave(G),full=!!L&&(L.pts||0)>=XP_MAX;
  const st=got?"✅ ได้รับชุดตลกคริสต์มาสแล้ว · เปลี่ยนได้ที่ปุ่ม “ชุด” ในหน้าตัวละคร":!L?"ยังไม่ได้เริ่มงานคริสต์มาส · กดปุ่มข้างล่างเพื่อเริ่ม":full?"หลอดความสุขเต็มแล้ว · ไปดูฉากคืนคริสต์มาสรับของขวัญได้เลย":`ความสุขคริสต์มาส ${L.pts||0} / ${XP_MAX} · เติมให้เต็มแล้วมาดูฉากจบ`;
  const mb="ตู้จดหมาย",kx="คริสต์มาส",alt="ตัวอย่างชุดตลกคริสต์มาส: ภาพตัวละครและภาพพิกเซล";const btn=got?`<button class="btn" data-act="mail">◂ ${mb}</button>`:!xmasOn()?"":`<button class="btn primary" data-act="${full?"xfinale":"evxmasmail"}">${full?"ดูฉากจบ รับของขวัญ":"ไปงานคริสต์มาส"}</button>`;
  const fr="จาก",cardTxt=newCard?"การ์ด SR “ปาร์ตี้ชุดตลก” เข้าอัลบั้มแล้ว ของขวัญฟรีจากครูแดง":"การ์ด SR “ปาร์ตี้ชุดตลก” อยู่ในอัลบั้มแล้ว",cardBtn="ดูการ์ด";return `<button class="btn sm ghost mback" data-act="mail">◂ ${mb}</button><div class="letter px xfunl"><div class="lhead"><small>${fr}</small><b>${esc(m.from)}</b><small>${kx}</small></div><h3>${esc(m.title)}</h3><p>${esc(m.body)}</p>
   <div class="xfunprev"><img src="${ASSET}xfun_preview.webp" alt="${alt}" loading="lazy"></div>
   <p class="meta center">${cardTxt}</p><div class="center endbtns"><button class="btn sm gold" data-act="cardinfo" data-v="xfun_team">${cardBtn}</button></div>
   <p class="meta center">${st}</p><div class="center endbtns">${btn}</div></div><div class="mdelrow">${mailDelRow(m)}</div>`;}
Object.assign(ACT,{evxmasmail:()=>{UI.modal=null;xopenHub();}});
function xmasFinaleGo(){const L=xmasOf(G);if(!L)return;const first=!L.fin;
  if(!L.fun){L.fun=1;xmasNewLook(XFUN_IDS.filter(id=>xfunOk(G,id)));save();}
  if(first){L.fin=1;xfinQuiet(G);xUnlockDec(XFIN_DEC[0],XFIN_DEC[1]);for(const id of xmasWalkers(G))if(XFIN_GIFT[id]&&G.F[id])add(G,id,"bond",3);save();}
  UI.modal=null;playScene(xmasFinale(G),()=>{xopenHub();},{bg:"camp_night",look:"xmas"});}
Object.assign(ACT,{xfinale:()=>xmasFinaleGo()});
{const _l=letterHTML;letterHTML=function(m){try{if(m&&m.kind==="event"&&m.ev==="xmas"&&xmasOf(G))return xmasHubHTML(m);}catch(e){console.error("xmas hub",e);}return _l(m);};}

/* ---------- v1.91.29x (Man, 3 Dec 2026): the Christmas joy gauge, Tum/Tuy by letter, the manager's Santa hat, a Christmas camp-card theme ---------- */
const XP_TRACK=[{at:100,k:"dust",n:20,t:"เศษดาว ✦ 20"},{at:250,k:"hat",t:"หมวกซานต้าของผู้จัดการ"},{at:450,k:"free",n:1,t:"สุ่มตู้คริสต์มาสฟรี 1 ครั้ง"},{at:700,k:"theme",t:"ธีมการ์ดค่าย “คริสต์มาส”"},{at:1000,k:"dust",n:80,t:"เศษดาว ✦ 80"},{at:1300,k:"srpick",t:"เลือกการ์ด SR คริสต์มาส 1 ใบ"}];
const XP_MAX=XP_TRACK[XP_TRACK.length-1].at;
const xmasRew=k=>{try{const L=xmasOf(G);return !!(L&&L.rew&&L.rew[k]);}catch(e){return false;}};
function xpAdd(G,n,why){const L=xmasOf(G);if(!L||!n)return;const was=L.pts||0;L.pts=was+n;L.rew=L.rew||{};const got=[];
  for(const T of XP_TRACK){if(was<T.at&&L.pts>=T.at&&!L.rew["t"+T.at]){L.rew["t"+T.at]=1;
    if(T.k==="dust")G.dust=(G.dust||0)+T.n;else if(T.k==="free")G.xmasFree=(G.xmasFree||0)+T.n;else if(T.k==="hat")L.rew.hat=1;else if(T.k==="theme")L.rew.theme=1;else if(T.k==="srpick")L.rew.srpick=(L.rew.srpick||0)+1;got.push(T.t);}}
  try{toast(`🎄 ความสุขคริสต์มาส +${n}${why?` (${why})`:""}${got.length?` · ได้ ${got.join(" · ")}`:""}`);}catch(e){}}
function xpGaugeHTML(L){const p=L.pts||0,pct=Math.min(100,p/XP_MAX*100),nx=XP_TRACK.find(T=>p<T.at),pick=(L.rew&&L.rew.srpick)||0;
  return `<div class="xhgauge"><div class="xhgh"><b>🎄 ความสุขคริสต์มาส</b><span class="num">${p}${p<XP_MAX?` / ${XP_MAX}`:""}</span></div>
   <div class="xhbar xgbar"><i style="width:${pct}%"></i>${XP_TRACK.map(T=>`<button class="xhnode ${p>=T.at?"on":""}" style="left:${T.at/XP_MAX*100}%" data-act="xpnode" data-v="${T.at}" aria-label="${T.at} แต้ม: ${T.t}${p>=T.at?" (ได้แล้ว)":""}"><b>${p>=T.at?"✓":"🎁"}</b></button>`).join("")}</div>
   <p class="meta">${nx?`อีก <b class="num">${nx.at-p}</b> ได้ ${nx.t}`:"ได้ของรางวัลครบทุกขั้นแล้ว!"} · ${L.fin?"":"หลอดเต็ม: ฉากคืนคริสต์มาส + ของขวัญจากทุกคน (ชุดตลกคริสต์มาส) · "}${xmasOn()?"ได้แต้มจากแจกของ ล้อมจับซานต้า และจับกวางปลอม (จดหมายจากป้าแต๋ว)":"ได้แต้มจากแจกของและล้อมจับซานต้า"}</p>
   ${pick?`<button class="btn gold" data-act="xsrpick">🎁 เลือกการ์ด SR คริสต์มาส (${pick})</button>`:""}${G.flags&&G.flags.xbpick?`<button class="btn gold" data-act="xbpick">🏆 เลือกการ์ดรางวัลค่ายสวย</button>`:""}</div>`;}
/* the last step: the player picks one Christmas SR they do not own yet */
function xsrPickHTML(){const P=Object.keys(CARDS).filter(k=>CARDS[k].xg&&CARDS[k].r==="SR"&&cardOpen(G,k)&&!(G.cards||{})[k]);
  return `<h2>🎁 เลือกการ์ด SR คริสต์มาส 1 ใบ</h2><p class="meta">ของรางวัลขั้นสุดท้ายของเกจความสุขคริสต์มาส · เลือกได้เฉพาะใบที่ยังไม่มี</p>
   ${P.length?`<div class="gbmulti xsrp">${P.map(k=>{const C=CARDS[k],a=CARD_ART[k];return `<button class="gbm" data-act="xsrget" data-v="${k}" data-rarity="SR" style="--rc:${CARD_R.SR.c};opacity:1;animation:none"><span class="gbmi" style="background-image:url(${a&&a.f?ASSET+a.f+(/\./.test(a.f)?"":".webp"):ASSET+xmasArt(C.c)+".webp"})"></span><b>SR</b><small>${esc(C.t)}</small></button>`;}).join("")}</div>`
   :`<p>มีการ์ด SR คริสต์มาสครบทุกใบแล้ว รับเศษดาว ✦ 120 แทน</p><div class="center endbtns"><button class="btn gold" data-act="xsrget" data-v="dust">รับเศษดาว</button></div>`}`;}
Object.assign(ACT,{
 xpnode:d=>{const T=XP_TRACK.find(x=>x.at===+d.v);if(T)toast(`🎁 ${T.at} แต้ม: ${T.t}${(xmasOf(G).pts||0)>=T.at?" · ได้แล้ว":""}`);},
 xsrpick:()=>{const L=xmasOf(G);if(!L||!(L.rew&&L.rew.srpick))return;UI.modal={type:"xsrpick"};render();},
 xsrget:d=>{const L=xmasOf(G);if(!L||!(L.rew&&L.rew.srpick))return;L.rew.srpick--;if(d.v==="dust"){G.dust=(G.dust||0)+120;save();UI.modal=null;render();toast("เศษดาว ✦ +120");return;}
   const C=CARDS[d.v];if(!C||!C.xg||(G.cards||{})[d.v]){L.rew.srpick++;return;}G.cards=G.cards||{};G.cards[d.v]={lv:1,n:1,spare:0,at:G.week};save();UI.modal={type:"card",id:d.v};render();toast(`ได้การ์ด “${C.t}”`);}});
/* Tum and Tuy come by letter now, every other day while the event runs (after the first present run) */
const xdays=(a,b)=>Math.round((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/864e5);
function xtumMail(G){const L=xmasOf(G);if(!L||!xtumReady(G))return;if((G.mail||[]).some(m=>m.ev==="xtum"&&!m.done&&!m.expired))return;const t=todayStr();if(L.tmail&&xdays(L.tmail,t)<2)return;
  L.tmail=t;const T=xthief(L),tuy=T===XTUY;
  addMail(G,{kind:"event",ev:"xtum",from:"ป้าแต๋ว ร้านส้มตำหน้าวัด",title:tuy?"ไอ้ตุ๋ยใส่ชุดกวางมาอีกคน!":"กวางเรนเดียร์ปลอมมาขโมยของขวัญ!",
    body:tuy?"ผู้จัดการจ๋า ไอ้ตุ่มยอมล้างจานแล้ว แต่น้องชายมัน ไอ้ตุ๋ยหน้ากากแดง ใส่ชุดกวางแอบมาแถวค่ายอีกคน แบกกระสอบใหญ่กว่าพี่มันอีก ส่งเด็ก ๆ ไปจับหน่อยนะ วันนี้ป้าเห็นมันวนอยู่แถวรั้วหลังค่าย":"ผู้จัดการจ๋า ไอ้ตุ่มโจรงมกระทงคนเดิม ปีนี้ใส่ชุดกวางเรนเดียร์จมูกแดงมาลากกระสอบของขวัญชาวบ้าน ป้าได้ยินเสียงกระดิ่งมันแถวหลังค่าย ส่งเด็ก ๆ ไปจับหน่อยนะ ได้ของคืนป้าจะทำหมูกระทะเลี้ยง"});}
/* v1.91.326 (Man: "a letter that reminds the player what is still waiting in the event and what it gives; the button goes to the overview") —
   at most one a real day, the old reminder is taken away when a new one comes, Tum keeps his own letter */
function xremList(G){const L=xmasOf(G),td=todayStr(),R=[];if(!L||!xmasOn()||!L.runs)return R;
  if(xmasReady(G))R.push("🎁 แจกของรอบแรกของวัน · เติมหลอดความสุข");
  {const T=XMAS_TIERS[L.tier||0];if(T)R.push(`🎁 แจกของให้ถึง ${T.min} คะแนน · ได้ ✦${T.dust}${XT_REW[L.tier||0]?" · "+XT_REW[L.tier||0]:""}`);}
  if(xgangOpen()&&!(L.grun&&!L.grun.done)){const left=XG_TIERS.slice().reverse().filter(T=>!(L.gtiers||{})[T[0]]);if(left.length)R.push(`🎅 ล้อมจับซานต้าปลอม · ${left.map(T=>`เหรียญ${T[1]} ${T[2]}+ ได้ ✦${T[3]}${T[4]?" ฿"+T[4].toLocaleString():""}`).join(" · ")}`);}
  else if(L.grun&&!L.grun.done)R.push(`🎅 ล้อมจับซานต้าปลอม · ชกค้างอยู่ไฟต์ที่ ${L.grun.k+1}/9`);
  if((L.tier||0)>=1){const W=xmasWalkers(G).filter(id=>L.dress?!L.walk[id]:!xmasDressed(id)&&(L.wd||{})[id]!==td);if(W.length)R.push(`🌃 เดินดูไฟกับ ${W.map(id=>G.F[id].name).join(" · ")}${L.dress?" · ความสนิทเพิ่ม + ✦":" · ครบ 3 วันได้ชุดคริสต์มาสของคนนั้น"}`);}
  if(xhOn(G)){const nx=XH_DEC.find(([n,s2,k])=>!decorOwned(G,s2,k));if(nx)R.push(`🔥 แจกของโหมดยาก ${nx[0].toLocaleString()}+ · ได้ของแต่งค่าย “${xhName(nx)}” (ไม่มีขายในร้าน)`);}
  if((G.xmasFree||0)>0)R.push(`🎰 สุ่มตู้คริสต์มาสฟรี ${G.xmasFree} ครั้ง`);
  return R;}
/* v1.91.517 (Man): the finale has been seen = the event is done for this player. No more daily reminder from Kru Nuch, and the other Christmas letters arrive already read (still there to open and play) */
function xfinQuiet(G){const L=xmasOf(G);if(!L||!L.fin||!G.mail)return false;if(G.mail.some(m=>m.ev==="xrem"))G.mail=G.mail.filter(m=>m.ev!=="xrem");for(const m of G.mail)if(m.kind==="event"&&(m.ev==="xmas"||m.ev==="xtum"))m.read=true;return true;}
function xremMail(G){const L=xmasOf(G);if(!L||!xmasOn()||!L.runs||L.fin||L.noRem===xmasYr())return;const td=todayStr();if(L.remD===td)return;const R=xremList(G);L.remD=td;if(!R.length)return;
  G.mail=(G.mail||[]).filter(m=>m.ev!=="xrem");
  addMail(G,{kind:"event",ev:"xrem",from:"ครูนุช · โรงเรียนบ้านดอยหอม",title:"วันนี้งานคริสต์มาสยังรออยู่นะคะ",body:"สวัสดีค่ะผู้จัดการ วันนี้ยังมีเรื่องที่ทำได้อีก "+R.length+" อย่างค่ะ\n\n"+R.map(x=>"• "+x).join("\n")+"\n\nเด็ก ๆ ฝากขอบคุณค่ายศิริชัยด้วยนะคะ"});}
{const _a=xmasMailAct;xmasMailAct=function(m){if(m&&m.ev==="xrem")return `<button class="btn primary" data-act="xremgo">🎄 ไปหน้างานคริสต์มาส</button>`;return _a(m);};}
ACT.xremgo=()=>{const m=(G.mail||[]).find(x=>x.ev==="xrem");if(m){m.read=true;m.done=true;}xopenHub();};
{const _f=thiefFix;thiefFix=function(G){_f(G);try{xmasYear(G);xtumMail(G);xremMail(G);xfinQuiet(G);}catch(e){console.error("xtum mail",e);}};}
{const _e=evSettle;evSettle=function(m){if(m&&!m.done&&m.kind==="event"&&m.ev==="xtum"&&!xtumReady(G))m.done=true;return _e(m);};}
{const _a=xmasMailAct;xmasMailAct=function(m){if(m&&m.ev==="xtum"){const L=xmasOf(G);return m.done||!L||!xtumReady(G)?`<p class="meta center">จับกวางปลอมแล้ว · ได้ความสุขคริสต์มาสเข้าเกจ</p>`:`<button class="btn primary" data-act="xtumopen">🦌 ไปไล่จับ${xthief(L).name.split(" ")[0]}</button><p class="meta center">ไฟต์ 2 ยก ไม่บาดเจ็บ · ชนะได้ความสุขคริสต์มาส +60 (แพ้ +20)</p>`;}return _a(m);};}
/* the manager's Santa hat (chibi) and the Christmas camp-card theme */

/* ---------- v1.91.29x (Man, 3 Dec 2026): the event announces itself — a one-time popup with the poster and the code, and a slim banner on the home screen ---------- */
const XMAS_CODE="XMASMOE69";
function xpopHTML(){const L=xmasOf(G),own=xmasPool(G).filter(k=>(G.cards||{})[k]).length;
  return `<div class="xpop"><img class="xpopimg" src="${ASSET+"xmas_pop.webp"}" alt="โปสเตอร์อีเวนต์คริสต์มาส ห้าสาวค่ายศิริชัยในชุดซานต้า">
   <h2>🎄 อีเวนต์คริสต์มาสมาแล้ว!</h2><p class="meta">ซานต้าค่ายศิริชัย · 4 ธ.ค. – 4 ม.ค.</p>
   <ul class="xpopl"><li>🎁 ช่วยแจกของขวัญที่โรงเรียนบ้านดอยหอม (เล่นซ้ำได้)</li><li>🦌 จับกวางเรนเดียร์ปลอม · 🎅 ล้อมจับซานต้าปลอม</li><li>🃏 ตู้การ์ดคริสต์มาส ${xmasPool(G).length} ใบ · หมวกซานต้าของผู้จัดการ</li></ul>
   <div class="xpcode"><small>โค้ดอีเวนต์</small><b>${XMAS_CODE}</b></div>
   <div class="xpbtns">${L?`<button class="btn primary" data-act="xpopgo">ไปหน้าอีเวนต์</button>`:`<button class="btn primary" data-act="xpopgo">ใช้โค้ด รับอีเวนต์เลย</button>`}<button class="btn gold" data-act="xpopbox">🎄 ดูตู้คริสต์มาส</button></div>
   <button class="btn ghost sm" data-act="closeModal">ไว้ทีหลัง</button></div>`;}
/* v1.91.395 (journey test): the poster shows once per device, not once per save; the event stays in the mail and the event button */
const xpopSeen=()=>{try{localStorage.setItem("mtm_xpop_seen",String(xmasYr()));}catch(e){}};
const xpopDue=()=>{try{return !!(G&&xmasOn()&&!(G.flags&&G.flags.xpop)&&!(function(){try{const v=+localStorage.getItem("mtm_xpop_seen")||0;return v&&(v>1?v:2026)>=xmasYr();}catch(e){return null;}})()&&((G.flags&&G.flags.xpopN)||0)<3&&!UI.ending&&!UI.modal&&!UI.scene&&!UI.fight&&!UI.montage&&UI.tab==="home"&&!newQuiet(G)&&obOpen("xpop"));}catch(e){return false;}};
/* Man (3 Dec 2026): light snow over the game while the event runs; off in scenes and fights, with reduced motion, or from Settings */
let xrDay="";
/* the v2.2 "what's new" card is the Christmas popup in the game (Rin posts the long version on Discord) */
{const _w=maybeWhatsNew;maybeWhatsNew=function(){try{const P=nextPatch();if(P&&P.id==="2.2"&&G){if(xmasOn())G.newsSeen="2.2";return;} /* before 4 Dec: keep it for later; from 4 Dec the Christmas popup takes its place */}catch(e){}return _w.apply(this,arguments);};}
function xsnowSync(){try{let el=document.getElementById("xsnow");const rm=typeof matchMedia!=="undefined"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const on=!!G&&xmasOn()&&SETTINGS.snow!==false&&!rm;if(!on){if(el)el.remove();return;}if(el)return;
  el=document.createElement("div");el.id="xsnow";el.setAttribute("aria-hidden","true");let s="";
  for(let i=0;i<26;i++){const x=(i*37+11)%100,d=9+(i*7)%9,dl=-((i*13)%17),z=2+(i*5)%4,o=(.3+(i%4)*.12).toFixed(2);
    s+=`<i style="left:${x}%;width:${z}px;height:${z}px;opacity:${o};animation-duration:${d}s,${(d/3).toFixed(1)}s;animation-delay:${dl}s,${dl}s"></i>`;}
  el.innerHTML=s;document.body.appendChild(el);}catch(e){}}
{const _r=render;render=function(){if(xpopDue()){G.flags=G.flags||{};G.flags.xpopN=(G.flags.xpopN||0)+1; /* v1.91.325: counted as seen when it is closed or used — a tap elsewhere no longer loses it (at most 3 tries) */try{save();}catch(e){}UI.modal={type:"xpop"};}if(G&&xmasOn()){G.flags=G.flags||{};G.flags.xcc=1;const td=todayStr();if(xrDay!==td){xrDay=td;try{xmasYear(G);xtumMail(G);xremMail(G);xfinQuiet(G);}catch(e){}}} /* a game left open past midnight still gets the day's Tum letter */const r=_r.apply(this,arguments);xsnowSync();return r;};}
const xopenHub=()=>{G.flags=G.flags||{};if(!(xmasOf(G)&&xmasOf(G).old))G.flags.evAsk=1;if(!xmasOf(G))xmasRedeem();const m=(G.mail||[]).find(x=>x.ev==="xmas");if(m)UI.modal={type:"letter",id:m.id};else UI.modal={type:"xmhub"};render();save();};
Object.assign(ACT,{xpopgo:()=>{G.flags.xpop=1;xpopSeen();UI.modal=null;xopenHub();},xpopbox:()=>{G.flags.xpop=1;G.flags.evAsk=1;xpopSeen();UI.modal=null;if(!xmasOf(G))xmasRedeem();ACT.gopen({v:"xmas"});},xhome:()=>xopenHub(),xpopshow:()=>{UI.modal={type:"xpop"};render();}});
{const _cm=ACT.closeModal;ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="xpop"&&G){G.flags=G.flags||{};G.flags.xpop=1;xpopSeen();}return _cm.apply(this,arguments);};}
/* Man (3 Dec 2026): no home-screen event banner — the opening popup and the glowing letter are enough */

/* ---------- Man (3 Dec 2026): Discord camp-decorating contest (#แต่งค่ายคริสต์มาส) ----------
   Everyone who posts their camp gets XCAMP… by DM from Coach Daeng (✦130 — plain dust, because the codes arrive on 5 Jan after the Christmas box has closed).
   Coach Daeng draws 3 posters at the end: each gets a one-off XBEST… code by DM — gold frame + title on the camp card,
   and any Christmas card they pick. The bot writes only hashes of those codes to discord/xbest.json (public repo). */
const XC_SALT="siriCHAI-xmascamp";
function xcFnv(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h;}
function xcampCode(){return "XCAMP"+(xcFnv(XC_SALT+"|all").toString(36).toUpperCase()+"00000").slice(0,5);}
async function xbestOk(v){try{const r=await fetch("discord/xbest.json",{cache:"no-store"});if(!r.ok)return false;const j=await r.json();
  const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mtm-xbest|"+v));const h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  return Array.isArray(j.h)&&j.h.includes(h);}catch(e){return false;}}
function xcRedeem(v){if(!G)return false;G.flags=G.flags||{};
  if(v===xcampCode()){if(G.flags.xcamp){toast("เซฟนี้ใช้โค้ดนี้ไปแล้ว");return true;}
    G.flags.xcamp=1;G.dust=(G.dust||0)+130;save();AU.sfx("level");toast("ขอบคุณที่มาอวดค่ายนะ! ได้เศษดาว ✦ 130");return true;}
  if(/^XBEST[0-9A-Z]{6}$/.test(v)){if(G.flags.xbest){toast("เซฟนี้รับรางวัลค่ายสวยไปแล้ว");return true;}
    xbestOk(v).then(ok=>{if(!ok){AU.sfx("miss");toast("ยังใช้โค้ดนี้ไม่ได้ ถ้าเพิ่งได้รับจากครูแดง รอสัก 5 นาทีแล้วลองใหม่นะ");return;}
      G.flags.xbest=1;G.flags.xbpick=(G.flags.xbpick||0)+1;save();AU.sfx("level");UI.modal={type:"xbpick"};render();toast("🏆 ยินดีด้วย! ค่ายสวยประจำคริสต์มาส 2026");});return true;}
  return false;}
{const _rc=redeemCode;redeemCode=function(raw){const v=(raw||"").toUpperCase().replace(/\s+/g,"");if(v&&xcRedeem(v))return;return _rc.apply(this,arguments);};}
function xbPickHTML(){const P=Object.keys(CARDS).filter(k=>CARDS[k].xg&&(CARDS[k].r==="SR"||CARDS[k].r==="SSR")&&!(G.cards||{})[k]).sort((a,b)=>(CARDS[b].r==="SSR")-(CARDS[a].r==="SSR"));
  return `<h2>🏆 ค่ายสวยประจำคริสต์มาส 2026</h2><p class="meta">การ์ดค่ายของคุณได้กรอบทองกับฉายาแล้ว · เลือกการ์ดคริสต์มาส 1 ใบที่ยังไม่มี</p>
   ${P.length?`<div class="gbmulti xsrp">${P.map(k=>{const C=CARDS[k],a=CARD_ART[k];return `<button class="gbm" data-act="xbget" data-v="${k}" data-rarity="${C.r}" style="--rc:${CARD_R[C.r].c};opacity:1;animation:none"><span class="gbmi" style="background-image:url(${a&&a.f?ASSET+a.f+(/\./.test(a.f)?"":".webp"):ASSET+xmasArt(C.c)+".webp"})"></span><b>${C.r}</b><small>${esc(C.t)}</small></button>`;}).join("")}</div>`
   :`<p>มีการ์ด SR และ SSR คริสต์มาสครบทุกใบแล้ว รับเศษดาว ✦ 300 แทน</p><div class="center endbtns"><button class="btn gold" data-act="xbget" data-v="dust">รับเศษดาว</button></div>`}`;}
/* v1.91.469 (Man, 15 Dec): players who sent their camp card from the game (privately) are in the same 5 Jan draw.
   Their prize arrives in the game: discord/xwin.json holds only SHA-256 hashes of the winning camps' ids (the repo is public). */
let xwinDone="";
async function xwinCheck(){if(typeof G==="undefined"||!G||!G.flags||!G.flags.xshow||G.flags.xbest||!G.hofId||xwinDone===G.hofId)return;if(Date.now()<Date.UTC(2027,0,4,17))return;xwinDone=G.hofId;
  try{const r=await fetch("discord/xwin.json",{cache:"no-store"});if(!r.ok)return;const j=await r.json();
    const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mtm-xwin|"+G.hofId));const h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
    if(!Array.isArray(j.h)||!j.h.includes(h)||G.flags.xbest)return;
    G.flags.xbest=1;G.flags.xbpick=(G.flags.xbpick||0)+1;save();AU.sfx("level");UI.modal={type:"xbpick"};render();toast("🏆 ยินดีด้วย! ครูแดงสุ่มได้ค่ายของคุณเป็นค่ายสวยประจำคริสต์มาส 2026");}catch(e){}}
setInterval(()=>{if(typeof UI!=="undefined"&&!UI.scene&&!UI.fight&&!UI.modal)xwinCheck();},20000);
Object.assign(ACT,{
 xbpick:()=>{if(G&&G.flags&&G.flags.xbpick){UI.modal={type:"xbpick"};render();}},
 xbget:d=>{if(!G.flags||!G.flags.xbpick)return;if(d.v==="dust"){G.flags.xbpick--;G.dust=(G.dust||0)+300;save();UI.modal=null;render();toast("เศษดาว ✦ +300");return;}
   const C=CARDS[d.v];if(!C||!C.xg||(G.cards||{})[d.v])return;G.flags.xbpick--;G.cards=G.cards||{};G.cards[d.v]={lv:1,n:1,spare:0,at:G.week};save();UI.modal={type:"card",id:d.v};render();toast(`ได้การ์ด “${C.t}”`);}});

/* ---------- Man (3 Dec 2026): Christmas camp decor — the shop sells all of it during the event; one piece a week is free for playing the event ----------
   Man drew all 24 pieces (+ the 4 matching training yards and the event versions of the buildings); art:1 pieces show once their layer is in a/camp/. */
const XDEC={tree:{xfir:{name:"ต้นคริสต์มาสซานต้า",r:"SR",price:38000,art:1},xbells:{name:"ต้นระฆังทอง",r:"SR",price:38000,art:1},xholly:{name:"ลีลาวดีฮอลลี่",r:"R",price:30000,art:1},xblossom:{name:"ต้นซากุระประดับไฟ",r:"R",price:30000,art:1}},
 gate:{xsanta:{name:"ซุ้มซานต้า",r:"R",price:22000,art:1},xever:{name:"ซุ้มสนเขียวทอง",r:"R",price:22000,art:1},xcandy:{name:"ซุ้มลูกกวาด",r:"R",price:22000,art:1},xstar:{name:"ซุ้มแสงดาว",r:"SR",price:32000,art:1}},
 ring:{xsanta:{name:"เวทีซานต้า",r:"SR",price:42000,art:1},xever:{name:"เวทีสนเขียวทอง",r:"SR",price:42000,art:1},xcandy:{name:"เวทีลูกกวาด",r:"SR",price:42000,art:1},xstar:{name:"เวทีแสงดาว",r:"SR",price:52000,art:1}},
 vehicle:{xsanta:{name:"รถแดงซานต้า",r:"SR",price:48000,art:1},xever:{name:"มินิบัสสนเขียว",r:"SR",price:48000,art:1},xcandy:{name:"รถตู้ลูกกวาด",r:"SR",price:48000,art:1},xstar:{name:"ตุ๊กตุ๊กแสงดาว",r:"SR",price:48000,art:1}},
 track:{xsanta:{name:"ลู่วิ่งซานต้า",r:"R",price:20000,art:1},xever:{name:"ลู่วิ่งสนเขียว",r:"R",price:20000,art:1},xcandy:{name:"ลู่วิ่งลูกกวาด",r:"R",price:20000,art:1},xstar:{name:"ลู่วิ่งแสงดาว",r:"SR",price:28000,art:1}},
 bags:{xsanta:{name:"กระสอบซานต้า",r:"R",price:12000,art:1},xever:{name:"กระสอบสนเขียว",r:"R",price:12000,art:1},xcandy:{name:"กระสอบลูกกวาด",r:"R",price:12000,art:1},xstar:{name:"กระสอบแสงดาว",r:"R",price:16000,art:1}}};
for(const [slot,O] of Object.entries(XDEC))for(const [k,v] of Object.entries(O))CAMP_DECOR[slot].items[k]={...v,shop:1,xm:1};
/* v1.91.326 (Man: "is there enough camp decor in the event?") — the round-up medals and the joy-gauge finale give decor too; those pieces leave the shop */
const XG_MED_DEC={bronze:["bags","xever"],silver:["track","xever"],gold:["ring","xever"]},XFIN_DEC=["tree","xholly"];
for(const [m,[slot,key]] of Object.entries(XG_MED_DEC)){const D=CAMP_DECOR[slot].items[key];D.shop=0;D.xq=`ล้อมจับซานต้าปลอม เหรียญ${{bronze:"ทองแดง",silver:"เงิน",gold:"ทอง"}[m]}`;}
{const D=CAMP_DECOR[XFIN_DEC[0]].items[XFIN_DEC[1]];D.shop=0;D.xq="ฉากคืนคริสต์มาส (หลอดความสุขเต็ม)";}
function xUnlockDec(slot,key){G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];if(G.decorUnlocks[slot].includes(key))return false;G.decorUnlocks[slot].push(key);return true;}
/* v1.91.326: the starlight set (and the golden bells tree) leave the shop — they come only from the hard gift mode (XH_DEC) */
for(const [n,slot,key] of XH_DEC){const D=CAMP_DECOR[slot].items[key];D.shop=0;D.xq=`แจกของโหมดยาก ${n.toLocaleString()}+ คะแนน`;D.r="SR";}
/* colours count in the yearly camp beauty contest: santa red, evergreen green, candy cane white, starlight gold; the trees by what they look like */
{const TC={xsanta:"red",xever:"green",xcandy:"white",xstar:"gold",xfir:"green",xbells:"gold",xholly:"white",xblossom:"pink"};
 for(const [slot,O] of Object.entries(XDEC))for(const k of Object.keys(O))DECOR_COL[slot]=Object.assign(DECOR_COL[slot]||{},{[k]:TC[k]});}
/* a drawn piece shows once its layer for the painted camp is in a/camp/ (the build lists them in __MTM_CAMPART); a tree also needs its 8-frame sheet, leaf layer and CA_TREE entry */
const XDEC_PFX={tree:"tree_",gate:"gate_",ring:"ring_",vehicle:"car_",track:"track_",bags:"bag_"};
function xdecArt(slot,key){const L=(typeof window!=="undefined"&&window.__MTM_CAMPART)||[];if(!L.includes(XDEC_PFX[slot]+key+".webp"))return false;
  return slot!=="tree"||(L.includes("leaf_"+key+".webp")&&typeof CA_TREE!=="undefined"&&!!CA_TREE[key]);}
function decorOwned(G,slot,key){return !!(G&&G.decorUnlocks&&G.decorUnlocks[slot]&&G.decorUnlocks[slot].includes(key));}
function decorVis(G,slot,key){const D=CAMP_DECOR[slot]&&CAMP_DECOR[slot].items[key];if(!D)return false;
  if(D.art&&!xdecArt(slot,key))return false;
  if(D.xm&&!xmasOn()&&!decorOwned(G,slot,key))return false;return true;}
/* the free piece of each event week: drawn pieces first once they exist, the coded ones fill in */
const XDEC_FREE=[["bags","xsanta"],["track","xsanta"],["gate","xsanta"],["tree","xfir"],["ring","xsanta"],["vehicle","xsanta"],["bags","xcandy"],["gate","xcandy"]];
const xwk=()=>{const t=todayStr();return t<XMAS_FEST.from?0:Math.min(4,Math.floor(xdays(XMAS_FEST.from,t)/7));};
function xdecFree(G){return XDEC_FREE.filter(([s,k])=>decorVis(G,s,k)||decorOwned(G,s,k));}
function xdecClaimable(G){const L=xmasOf(G);if(!L||!xmasOn())return null;const weeks=(L.xw||[]).length,got=L.xdec||0,list=xdecFree(G);
  if(got>=weeks)return null;const nx=list.slice(got).find(([s,k])=>!decorOwned(G,s,k));return nx||null;}
{const _xa=xpAdd;xpAdd=function(G,n){const L=xmasOf(G);if(L&&n){L.xw=L.xw||[];const w=xwk();if(!L.xw.includes(w))L.xw.push(w);}return _xa.apply(this,arguments);};}
{const _xg=xpGaugeHTML;xpGaugeHTML=function(L){const h=_xg.apply(this,arguments);if(!xmasOn())return h;/* v1.91.580: the weekly free decor belongs to the real festival */const c=xdecClaimable(G),got=L.xdec||0;
  const box=c?`<div class="xdec"><span class="xdec-ic">🎁</span><span><b>ของแต่งค่ายประจำสัปดาห์</b><small>${esc(CAMP_DECOR[c[0]].items[c[1]].name)} · ฟรีสำหรับคนที่เล่นอีเวนต์สัปดาห์นี้</small></span><button class="btn sm gold" data-act="xdecget">รับเลย</button></div>`
   :`<p class="meta xdec-line">🎄 ของแต่งค่ายฟรีสัปดาห์ละ 1 ชิ้น${got?` · รับแล้ว ${got} ชิ้น`:""} · สัปดาห์หน้ามารับใหม่</p>`;
  return h+box;};}
ACT.xdecget=()=>{const L=xmasOf(G),c=xdecClaimable(G);if(!L||!c)return;const [slot,key]=c;L.xdec=(L.xdec||0)+1;G.decorUnlocks=G.decorUnlocks||{};G.decorUnlocks[slot]=G.decorUnlocks[slot]||[];
  if(!G.decorUnlocks[slot].includes(key))G.decorUnlocks[slot].push(key);G.decor=G.decor||{};G.decor[slot]=key;save();AU.sfx("gift");render();toast(`ได้ “${CAMP_DECOR[slot].items[key].name}” ตกแต่งให้แล้วในค่าย`);};

/* v1.91.340 (Man): Nang Tani's Christmas outfit — once per festival-time camp, leave her a present at the banana grove (or her shrine).
   Pick one of three; whichever it is, she turns up in the dream that night wearing the outfit, and wears it in dream fights during the festival. */
CAMP_ACTIONS.xm_tani_gift={get name(){return typeof G!=="undefined"&&G&&G.gh&&G.gh.shrine?"ถวายของขวัญคริสต์มาสที่ศาลนางตานี":"วางของขวัญคริสต์มาสที่กอกล้วย";},
  desc:"ครั้งเดียว · เลือกของขวัญให้นางตานี · ได้ชุดคริสต์มาสของเธอ",cost:500,
  get hidden(){try{return typeof G==="undefined"||!G||!xmasOn()||!G.gh||!G.gh.on||!!G.gh.xg;}catch(e){return true;}}};
function xtGiftScene(G){const S=G.gh,sh=!!S.shrine,give=(k,m)=>G2=>{S.xg=k;S.merit=Math.min(100,(S.merit||0)+m);S.mw=typeof gameWeek==="function"?gameWeek(G2):S.mw;};
  const dream={n:"nar",bg:"dream",t:"คืนนั้น คุณฝันเห็นกอกล้วยมีไฟกะพริบสีแดงสลับเขียวพันรอบทุกต้น"};
  return [XN(sh?"คืนก่อนคริสต์มาส คุณถือกล่องของขวัญใบเล็กเดินไปที่ศาลนางตานีข้างกอกล้วย ไฟประดับจากหน้าค่ายส่องมาถึงแค่ครึ่งทาง":"คืนก่อนคริสต์มาส คุณถือกล่องของขวัญใบเล็กเดินไปที่กอกล้วยหลังค่าย ไฟประดับจากหน้าค่ายส่องมาถึงแค่ครึ่งทาง","camp_night"),
    XNa("ในกล่องจะใส่อะไรดี"),
    {choice:[
      {t:"ขนมต้มห่อกระดาษสีแดง ผูกโบสีเขียว",fx:give("khanom",3),then:[XNa("คุณวางกล่องไว้ที่โคนกล้วย ใบกล้วยไหวเบา ๆ ทั้งที่ไม่มีลม"),dream,
        XTN("ฮึ… ห่อสวยนะ ข้าไม่ได้แกะของขวัญมานานแล้ว"),XTN("ขนมต้มของเจ้าหวานไปนิด แต่ข้ากินหมดแล้ว อย่าถามว่ากี่ลูก")]},
      {t:"ผ้าแพรสามสี ลายดาวสีทอง",fx:give("silk",8),then:[XNa("คุณผูกผ้าแพรรอบต้นกล้วยต้นที่ใหญ่ที่สุด ลายดาวสะท้อนไฟประดับวิบวับ"),dream,
        XTN("ผ้าแพรลายดาว… ผูกแน่นเชียว กลัวข้าหนีไปไหนรึ"),XTN("…สวยที่สุดในกอแล้ว ต้นอื่นอิจฉาข้ากันใหญ่ ฮึ ฮึ")]},
      {t:"หมวกซานต้าใบเล็ก",fx:give("hat",3),then:[XNa("คุณวางหมวกซานต้าไว้บนกาบกล้วย ปุยขาวไหวตามลม พอหันกลับไปดูอีกที หมวกก็หายไปแล้ว"),dream,
        XTN("หมวกนี่ใครทิ้งไว้ก็ไม่รู้ ข้าลองใส่ดูเฉย ๆ"),XTN("…อย่ามองนานสิ! ข้าไม่ได้เขินนะ!")]}]},
    XTN("ชุดนี่ข้าเห็นเด็ก ๆ ในเมืองใส่กันทั้งเมือง ก็เลยลองบ้าง ข้าไม่ได้ชอบนะ! แค่ลองใส่ดู"),
    XTN("ถ้าคืนไหนข้ามาชกกับคนของเจ้าในฝัน ข้าจะใส่ชุดนี้มา ถือว่าเป็นของขวัญตอบแทน"),
    {inject:G2=>[XNa(`🎄 ได้ชุดคริสต์มาสของนางตานี · ช่วงเทศกาล เวลาชกในฝันเธอจะใส่ชุดนี้ · บุญค่าย +${G2.gh.xg==="silk"?8:3}`)]}];}
{const _c=ACT.campact;ACT.campact=function(d){if(d&&d.v==="xm_tani_gift"){UI.cfxIds=null;const note=doCampAction(G,d.v);if(note==null)return;UI.modal=null;save();
    playScene(xtGiftScene(G),()=>{save();render();},{bg:"camp_night",look:"casual"});render();return;}return _c.apply(this,arguments);};}
