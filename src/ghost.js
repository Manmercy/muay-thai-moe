// ================= MUAY THAI MOE — MERIT & THE GHOST OF THE BANANA TREE "นางตานี" (v1.91.144, Man 24 พ.ย.) =================
// Phase 1: camp merit (บุญ) from merit-making, the wai kru and new big merit events; it slowly runs down when nobody makes merit.
// Once the camp is big and busy, Nang Tani — whose banana trees the fighters kick in training (and whose trunks went into krathongs) —
// wakes up and starts haunting dreams: a random fighter boxes her in the dream while the manager can only shout; losing means a week
// in bed with a fever. Enough merit and Kru Daeng and Luang Pho suggest a spirit house; once it stands, Tani turns protector,
// hints lottery numbers and keeps the fighters healthy. A mor phi can be hired as an expensive, unreliable shortcut.
// Light comedy on purpose: at most one ghost-fever at a time, haunts several weeks apart, a skip option that never forces a fight.
(()=>{
const GH_MAX=100,GH_DECAY=1,GH_HOLD=50,GH_CD=4;
const ghSt=G=>{if(!G.gh)G.gh={merit:40,on:0,stage:0,last:-99,haunts:0,wins:0,shrine:0,shrineOK:0,calm:0,mw:-1};return G.gh;};
const ghAdd=(G,n)=>{const S=ghSt(G);S.merit=clamp(Math.round(S.merit+n),0,GH_MAX);S.mw=gameWeek(G);return S.merit;};
const ghWk=(d,m)=>dateWeek(d,m);
/* the Buddhist calendar on the game's year (week 1 = 25 May) */
const GH_LENT=()=>[ghWk(30,6),ghWk(25,9)];            /* เข้าพรรษา → ออกพรรษา */
const GH_KATHIN=()=>[ghWk(26,9),ghWk(24,10)];         /* the month after ออกพรรษา */
const GH_ORDAIN=()=>[ghWk(1,3),ghWk(10,4)];           /* summer novice ordination, April – early May */
const ghIn=(G,[a,b])=>a<=b?G.week>=a&&G.week<=b:G.week>=a||G.week<=b;
const ghMood=G=>{const S=ghSt(G);return S.shrine?"smile":S.stage>=2?"angry_smile":S.stage>=1?"angry":"scary";};
BGIMG.dream="bg_dream.webp";BGIMG.dream_room="bg_dream_room.webp";TIER_BG.dream="bg_dream.webp";
/* the ghost theme: slow heartbeat klong, a low drone that slips a tritone, a wobbling pi and a far-off bell */
AU.GHM=[57,0,0,60,0,58,0,0,64,0,63,0,0,0,0,0,57,0,60,0,61,0,0,0,52,0,0,0,0,51,0,0];
AU.ghostStep=function(s,t,spb){const m=this.music,st=s%16;
  if(st===0||st===2)this.tone(t,{f:st?70:85,to:45,dur:.25,peak:st?.32:.42,bus:m});
  if(s===0||s===16)this.tone(t,{f:s?51.9:55,dur:spb*15,peak:.16,type:"triangle",bus:m});
  if(s===4)[1760,2640,3520].forEach((f,k)=>this.tone(t,{f,dur:2.4/(k+1),peak:.05/(k+1),bus:m}));
  if(s===24)this.tone(t,{f:930,to:610,dur:spb*6,peak:.05,bus:m});
  const n=this.GHM[s];if(n){const f=440*Math.pow(2,(n-69)/12),c=this.ctx,o=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain(),bp=c.createBiquadFilter(),g=c.createGain();
    o.type="sawtooth";o.frequency.value=f;lfo.frequency.value=3.2;lg.gain.value=f*.03;lfo.connect(lg);lg.connect(o.frequency);bp.type="bandpass";bp.frequency.value=900;bp.Q.value=2.2;
    const dur=spb*3.2;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.25);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(bp);bp.connect(g);g.connect(m);[o,lfo].forEach(x=>{x.start(t);x.stop(t+dur+.05);});}};
{const _ps=AU.playStep;AU.playStep=function(s,t,spb){if(this.mode==="ghost"){this.ghostStep(s,t,spb);return;}return _ps.call(this,s,t,spb);};
 const _sm=AU.startMusic;AU.startMusic=function(mode){_sm.call(this,mode);try{if(mode==="ghost"&&this.ctx){this.tempo=60;if(this.music)this.music.gain.setTargetAtTime(.3,this.ctx.currentTime,.4);}}catch(e){}};
 const _st=AU.setTempo;AU.setTempo=function(b){if(this.mode==="ghost")return;return _st.call(this,b);};}
const GMON=()=>({inject:()=>{try{AU.startMusic("ghost");if(UI.scene)UI.scene.music="ghost";}catch(e){}return [];}}),GMOFF=()=>({inject:()=>{try{AU.startMusic("hub");if(UI.scene)UI.scene.music=null;}catch(e){}return [];}});
const ghPlay=(steps,done,opts)=>{playScene([GMON(),...steps],()=>{try{AU.startMusic("hub");}catch(e){}done&&done();},opts);};
{const _fs=fightStart;fightStart=function(q){_fs(q);try{if(UI.fight&&UI.fight.b&&UI.fight.b.dream&&!(typeof FM!=="undefined"&&FM.ghost))AU.startMusic("ghost");}catch(e){}};} /* v1.91.634: ghost bouts have a band of their own (src/ghostmus.js) */
const TANI="นางตานี",LP="หลวงพ่อ",MP="หมอผีเปลี่ยน";
const TN=(t,img)=>({n:"npc",who:TANI,img:"tani_"+(img||ghMood(G)),t}),N=t=>({n:"nar",t}),C=t=>({n:"coach",t}),MY=t=>({n:"me",t});
const GL=(id,f,t,l)=>({n:id,f,l:l||"casual",t});

/* ---------- ghost fighters ---------- */
Object.assign(QK,{
 tani:{fst:"counter",name:"นางตานี (ในฝัน)",sprite:"tani",lvl:0,tilt:{speed:1.5,kick:1.5,foot:1,counter:1,dur:-1,power:-.5},color:"#3f8a4f",grp:"ghost"},
 krasue:{fst:"footwork",name:"กระสือ",sprite:"krasue",lvl:.7,tilt:{speed:2,elbow:1.5,dur:-2,clinch:-1.5},color:"#b04fd0",grp:"ghost"},
 krahang:{fst:"pressure",name:"กระหัง",sprite:"krahang",lvl:-.8,tilt:{speed:1.5,kick:2,foot:1.5,power:-1},color:"#8a5a2b",grp:"ghost"},
 mabong:{fst:"power",name:"ผีม้าบ้อง",sprite:"mabong",lvl:.8,tilt:{power:2,kick:2,dur:1.5,iq:-1.5,guard:-1},color:"#3c3550",grp:"ghost"},
 phiphong:{fst:"inside",name:"ผีโพง",sprite:"phiphong",lvl:-.5,tilt:{clinch:2,knee:1.5,power:1,foot:-1.5},color:"#d0602a",grp:"ghost"}});
const GSK={tani:[{id:"g_t_leaf",name:"กาบกล้วยฟาดหน้า",k:"atk",w:"kick"},{id:"g_t_sabai",name:"สไบพันรอบตัว",k:"def"},{id:"g_t_lol",name:"หัวเราะคิกคักกลางดึก",k:"atk",w:"elbow"}],
 krasue:[{id:"g_k_fly",name:"ลอยหัวพุ่งชน",k:"atk",w:"elbow"},{id:"g_k_glow",name:"แสงไส้วูบวาบ",k:"def"}],
 krahang:[{id:"g_h_fan",name:"กระด้งฟาดลม",k:"atk",w:"kick"},{id:"g_h_fly",name:"บินหนีขึ้นหลังคา",k:"def"}],
 mabong:[{id:"g_m_hoof",name:"กีบเท้าเตะเปรี้ยง",k:"atk",w:"kick"},{id:"g_m_neigh",name:"ร้องฮี้ข่มขวัญ",k:"rec"}],
 phiphong:[{id:"g_p_light",name:"ไฟโพงส่องตา",k:"def"},{id:"g_p_grab",name:"กอดคอกลิ่นคาว",k:"atk",w:"knee"}]};
TIER.dream={name:"ชกกับผีในฝัน",win:0,lose:0,rep:0,off:1};
TIER_BG.dream="bg_camp_night.webp";
/* the ghost is as strong as the fighter she meets, a little stronger when the camp's merit is low */
function ghFoe(G,kind,f){const K=QK[kind],S=ghSt(G),adj=(S.merit<25?1.2:S.merit<45?.5:S.merit>=70?-.5:0)-(kind!=="tani"&&S.shrine?.6:0),t=Math.min(19.2,qTarget(G,f.id)+adj+(K.lvl||0)),rng=mulberry32((G.seed^0x6a05)+gameWeek(G)*31+kind.length);const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,19.5);
  const id="q_ghost_"+kind;const o=baseFighter(id,{name:K.name,full:K.name,div:"X",camp:"quest",color:K.color,potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(Q_VET_MAX,short).toFixed(2);}
  o.sprite=K.sprite;o.kind=kind;o.grp="ghost";o.fstyle=K.fst;o.nlsk=(GSK[kind]||[]).slice(0,S.merit<30?3:2);o.lvl=clamp(Math.round(t-6),1,10);o.fatigue=0;o.morale=80;G.F[id]=o;syncFighterAges(G);return id;}

/* ---------- merit sources ---------- */
const GH_ACT={
 bigmerit:{name:"ทำบุญใหญ่ เลี้ยงพระที่ค่าย",desc:"บุญค่าย +16 · กำลังใจทุกคน +4",cost:8000,merit:16},
 phapa:{name:"ร่วมทอดผ้าป่าที่วัดใกล้ค่าย",desc:"บุญค่าย +12 · ชื่อเสียง +0.3",cost:4000,merit:12,gap:6},
 kathin:{name:"เป็นเจ้าภาพทอดกฐิน",desc:"บุญค่าย +30 · กำลังใจทุกคน +6 · ชื่อเสียง +1 (ปีละครั้ง หลังออกพรรษา)",cost:20000,merit:30,win:GH_KATHIN,yearly:1},
 ordain:{name:"เป็นเจ้าภาพบวชเณรภาคฤดูร้อน",desc:"บุญค่าย +24 · ชื่อเสียง +1 (ปีละครั้ง ช่วงเมษายน)",cost:15000,merit:24,win:GH_ORDAIN,yearly:1},
 morphi:{name:"จ้างหมอผีมาทำพิธีไล่ผี",desc:"ผีเงียบไปสักพัก… ถ้าพิธีได้ผล (ไม่รับประกัน)",cost:6000,merit:0},
 shrine:{name:"ตั้งศาลนางตานีข้างกอกล้วย",desc:"ศาลถาวร · นางตานีคุ้มครองค่าย บอกใบ้หวย นักมวยแข็งแรงขึ้น",cost:60000,merit:5},
 offer:{name:"ถวายของที่ศาลนางตานี",desc:"บุญค่าย +4 · นางตานีอารมณ์ดี",cost:300,merit:4}};
const ghActOpen=(G,k)=>{const S=ghSt(G),A=GH_ACT[k];if(!S.on)return false;S.done=S.done||{};
  if(k==="morphi")return !S.shrine;if(k==="shrine")return S.shrineOK&&!S.shrine;if(k==="offer")return !!S.shrine;
  if(A.win&&!ghIn(G,A.win()))return false;if(A.yearly&&S.done[k]===(G.season||1))return false;if(A.gap&&S.done[k+"Abs"]!=null&&gameWeek(G)-S.done[k+"Abs"]<A.gap)return false;return true;};
for(const k of Object.keys(GH_ACT)){const A=GH_ACT[k];CAMP_ACTIONS["gh_"+k]={name:A.name,desc:A.desc,cost:A.cost,get hidden(){return typeof G==="undefined"||!G||!ghActOpen(G,k);}};}
const GH_MERIT_ACTS={merit:6,waikhru:10};
{const _d=doCampAction;doCampAction=function(G,k){const note=_d(G,k);if(note==null)return note;const S=ghSt(G);let add="";
  if(GH_MERIT_ACTS[k]){ghAdd(G,GH_MERIT_ACTS[k]);if(S.on)add=` · บุญค่าย +${GH_MERIT_ACTS[k]}`;}
  if(k.startsWith("gh_")){const kk=k.slice(3),A=GH_ACT[kk],R=roster(G);S.done=S.done||{};S.done[kk]=G.season||1;S.done[kk+"Abs"]=gameWeek(G);if(A.merit)ghAdd(G,A.merit);
    if(kk==="bigmerit"){R.forEach(f=>f.morale=clamp(f.morale+4,0,100));add="พระมาฉันเพลที่ค่าย ครูแดงนั่งพับเพียบนานจนขาชา ทุกคนยิ้มกันทั้งวัน";}
    if(kk==="phapa"){G.rep+=.3;add="ทุกคนช่วยกันแห่ต้นผ้าป่า กะทิตีกลองยาวเพี้ยนทั้งทาง แต่ทุกคนสนุก";}
    if(kk==="kathin"){G.rep+=1;R.forEach(f=>f.morale=clamp(f.morale+6,0,100));add="ขบวนกฐินค่ายศิริชัยยาวเกือบครึ่งกิโล ชาวบ้านพูดถึงทั้งตำบล";}
    if(kk==="ordain"){G.rep+=1;add="เด็กวัดสามคนได้บวชเณรภาคฤดูร้อน ตอนโกนผมร้องไห้ ตอนสวดมนต์เป็นแล้วยิ้มแก้มปริ";}
    if(kk==="morphi"){const ok=Math.random()<.55;S.mp=(S.mp||0)+1;if(ok){S.calm=gameWeek(G)+6;add="หมอผีเปลี่ยนรำดาบรอบกอกล้วย พ่นน้ำมนต์จนครูแดงเปียกทั้งตัว คืนนั้นเงียบสนิท… อย่างน้อยก็ช่วงนี้";}
      else{S.mpFail=1;add="หมอผีเปลี่ยนรำไปได้ครึ่งพิธี แล้ววิ่งหนีออกจากค่ายไปทั้งที่ยังถือไก่ต้ม ทิ้งรองเท้าไว้หนึ่งข้าง";}}
    if(kk==="shrine"){S.shrine=gameWeek(G);S.pendShrine=1;add="ศาลไม้เล็ก ๆ ทาสีเขียว ผูกผ้าแพรสามสีรอบต้นกล้วย ครูแดงจุดธูปเป็นคนแรก";}
    if(kk==="offer"){S.tb=clamp((S.tb||0)+2,0,ghCap(G));add="วางขนมต้ม กล้วยน้ำว้า กับน้ำแดงไว้หน้าศาล ลมพัดใบกล้วยไหวเบา ๆ เหมือนมีใครพยักหน้า";}
    return add+(A.merit?` · บุญค่าย +${A.merit}`:"");}
  return note+add;};}
/* the merit bar sits on top of the camp-activity list once Tani is awake */
{const _h=campActsHTML;campActsHTML=function(){const h=_h();if(typeof G==="undefined"||!G||UI.modal.pick)return h;const S=ghSt(G);if(!S.on)return h;
  const m=S.merit,lab=m>=70?"บุญหนุนนำ":m>=45?"ร่มเย็น":m>=25?"เริ่มวังเวง":"ขนลุกทั้งค่าย";
  return h.replace("</h2>",`</h2><div class="ghbar" title="บุญค่าย"><span>🪷 บุญค่าย</span><i><b style="width:${m}%"></b></i><em>${m} · ${lab}</em></div>`);};}

/* ---------- Tani wakes up ---------- */
const ghReady=G=>{try{return !G.casual&&campLevel(G)>=3&&roster(G).length>=1;}catch(e){return false;}}; /* 28 Dec (Man): camp Lv.3 is enough */
EVENTS.push({id:"gh_wake",look:"casual",bg:"camp_night",pri:6,when:G=>!ghSt(G).on&&ghReady(G),steps:[
 N("ค่ายศิริชัยตอนนี้คึกคักกว่าที่เคย มีเสียงเตะเป้าทุกเย็น ส่วนกอกล้วยหลังค่าย… โดนเตะทุกวันเหมือนกัน"),
 C("เตะต้นกล้วยนี่แหละของจริง! สมัยครูยังเด็ก ไม่มีกระสอบทราย เตะต้นกล้วยจนหน้าแข้งด้านเป็นไม้"),
 N("คืนนั้น ลมหยุดพัดตั้งแต่ตีหนึ่ง จิ้งหรีดเงียบ หมาข้างค่ายหอนสามรอบแล้วหนีเข้าใต้ถุนบ้าน"),
 GMON(),N("คุณลืมตาขึ้นในความฝัน ตัวขยับไม่ได้ ข้างเตียงมีผู้หญิงชุดเขียวยืนอยู่ ผมยาวถึงพื้น ตัวเรืองแสงเขียวอ่อน ๆ"),
 TN("ใคร… เตะ… ต้นกล้วย… ของข้า…","scary"),
 MY("(พยายามจะตอบ แต่ปากขยับไม่ได้)"),
 TN("เตะทุกวัน… วันละสามร้อยที… แล้วลอยกระทงปีก่อน… ใครเอากาบกล้วยข้าไปทำกระทง!!","scary"),
 TN("ลอยน้ำไปตั้งสามใบ… ใบนึงมีธูปปักเบี้ยวด้วย… ข้าจำได้หมด…","angry"),
 N("แล้วเธอก็นั่งลงบนอกคุณ หนักเหมือนกระสอบทรายห้าสิบกิโล คุณสะดุ้งตื่นตอนตีสาม เหงื่อท่วมหมอน"),
 GMOFF(),{n:"nar",t:"— เช้าวันต่อมา —",bg:"camp",show:[]},
 C("เมื่อคืนครูฝันแปลก ๆ มีผู้หญิงชุดเขียวมาด่าครูเรื่องต้นกล้วย…"),
 MY("…ฝันแบบเดียวกันเลยครู"),
 C("……"),
 N("ทั้งค่ายเงียบไปสามวินาที แล้วทุกคนก็เริ่มเล่าพร้อมกัน ฝันเหมือนกันหมด ต่างกันแค่ว่าใครโดนนั่งทับนานกว่า"),
 C("นั่นมันนางตานี! ผีต้นกล้วย! เราไปเตะบ้านเขาทุกวัน แถมเอากาบเขาไปลอยน้ำ… ครูว่าต้องรีบทำบุญแล้ว"),
 C("ทำบุญตักบาตร ไหว้ครู ทอดผ้าป่า อะไรก็ได้ที่เป็นบุญ บุญค่ายเยอะ ๆ ผีจะใจเย็นลง ถ้าบุญน้อยลงเมื่อไหร่… เธอมาเยี่ยมอีกแน่"),
 N("🪷 เปิดระบบ “บุญค่าย” — ดูได้ที่กิจกรรมค่าย ทำบุญ ไหว้ครู หรือกิจกรรมบุญใหญ่เพื่อเพิ่ม ถ้าไม่ทำอะไรเลย บุญจะค่อย ๆ ลดลง"),
 C("คืนนี้ครูจะสวดมนต์ก่อนนอน… สวดทุกคืนเลย สวดดัง ๆ ด้วย ใครนอนห้องติดครูขอโทษล่วงหน้า"),
],fx:null});
/* the wake event turns the system on (events have no fx, so a watcher does it right after) */
{const _rv=runEvents;runEvents=function(done){_rv(function(n){try{const S=ghSt(G);if(!S.on&&G.seen&&G.seen.gh_wake){S.on=1;G.ghTut=1;S.wakeAbs=gameWeek(G);S.last=gameWeek(G);save();}}catch(e){}if(done)done(n);});};}

/* ---------- weekly: merit drifts down, the shrine looks after the fighters, story beats unlock ---------- */
function ghWeekly(G){const S=ghSt(G);if(!S.on&&G.seen&&G.seen.gh_wake){S.on=1;S.wakeAbs=gameWeek(G);S.last=gameWeek(G);}if(!S.on)return;
  if(gameWeek(G)-(S.mw??-99)>1&&S.merit<GH_HOLD&&!(S.shrine&&(S.slv||1)>=4))S.merit=clamp(S.merit-GH_DECAY,0,GH_MAX); /* v1.91.29x (Man): merit at 50+ holds; below that it runs down by 1 a week (was 3 at any level) */
  if(S.merit>=45&&S.stage<1&&S.haunts>=1)S.stage=1;if(S.merit>=60&&S.stage<2&&S.haunts>=2)S.stage=2;
  if(!S.shrineOK&&S.merit>=60&&gameWeek(G)-(S.wakeAbs||0)>=6)S.shrineOK=1;
  if(S.shrine){for(const f of roster(G))f.fatigue=clamp(f.fatigue-(S.merit>=40?2:1),0,100);}
  if(S.sick&&G.F[S.sick]&&!G.F[S.sick].injury)S.sick=null;}
{const _w=xlWeekly;xlWeekly=function(G){_w(G);try{ghWeekly(G);}catch(e){console.error("ghost",e);}};}

/* ---------- the haunting: weekly extra scene ---------- */
const GH_OPEN=[
 [N("ตีสองสิบห้า คุณตื่นมาเพราะได้ยินเสียงใบกล้วยเสียดสีกัน ทั้งที่ไม่มีลมสักนิด"),N("ตัวขยับไม่ได้ ผ้าห่มหนักเหมือนตะกั่ว ปลายเตียงมีเงาเขียวนั่งยองอยู่")],
 [N("คืนนี้ครูแดงสวดมนต์ไปได้ครึ่งบท แล้วหลับคาหนังสือสวดมนต์"),N("คุณฝันว่ายืนอยู่กลางเวทีมวยที่ล้อมด้วยต้นกล้วยแทนเชือก กรรมการเป็นตุ๊กแกตัวเท่าคน")],
 [N("มีกลิ่นขนมต้มลอยมาในห้องนอน ตอนตีสาม ใครจะต้มขนมตอนตีสาม"),N("คุณขยับนิ้วเท้าไม่ได้ ผมยาว ๆ ค่อย ๆ ไหลลงมาจากเพดาน")]];
const GH_TANI_LINE=[["ดีละ… คืนนี้ข้ามาทวงค่าเช่าต้นกล้วย","เมื่อวานมีคนเตะต้นข้าอีกแล้ว… หนึ่งร้อยสิบสองที ข้านับ!","ทำบุญแค่นี้เหรอ… ข้าได้กลิ่นธูปแค่ดอกเดียว"],
 ["มาอีกแล้วนะ… ไม่ใช่เพราะคิดถึงหรอก ข้ามาเพราะบุญค่ายเจ้ามันน้อย","คราวก่อนแพ้ข้าไม่พอเหรอ หรือว่าชนะข้า… ข้าจำไม่ได้แล้ว แต่วันนี้เอาใหม่!"],
 ["ข้ายังไม่หายโกรธนะ แค่… โกรธน้อยลงนิดนึง","ใครเอาน้ำแดงมาวางหน้ากอกล้วย… ไม่ได้ขอบใจนะ แค่ถามเฉย ๆ"]];
const GH_ENTER={kati:"กะทิพังประตูฝันเข้ามาในชุดนอนลายหมี “ผีก็ต่อยได้! ผู้จัดการถอยไปค่ะ!”",
 mali:"มะลิโผล่มาในฝัน ร้องไห้ไปตั้งการ์ดไป “มะลิกลัวผีที่สุดในโลกเลยค่ะ… แต่ใครแตะผู้จัดการ มะลิไม่ยอม!”",
 rin:"รินเดินเข้ามาในฝันพร้อมสมุดจด “ผีไม่มีจริงค่ะ ตามหลักวิทยาศาสตร์… ทำไมขาฉันสั่นล่ะ”",
 ploy:"พลอยยืนกอดอกอยู่กลางฝัน “มารบกวนการนอนของคนในค่ายฉันเหรอ ขึ้นเวทีมาคุยกัน”",
 fah:"ฟ้าหาวหนึ่งที “ฮึ ผีเหรอ ปลุกฟ้าตอนตีสองเนี่ยนะ… เอาเถอะ ฟ้าหายง่วงแล้ว”",
 prod_B:"ใบหยกปรากฏตัวในฝันท่ายืนตรง “ตรวจพบสิ่งผิดปกติในความฝันของผู้จัดการ เริ่มกำจัด” แล้วกระซิบ “…ล้อเล่น ฉันไม่ใช่หุ่นยนต์ แต่ฟ้าชอบ”",
 _:"{f}เดินเข้ามาในฝัน ขยี้ตาไปพลาง “ผู้จัดการ… ทำไมเราอยู่บนเวทีต้นกล้วยล่ะ”"};
const GH_MORN={kati:{w:"เมื่อคืนกะทิฝันว่าต่อยกับผีผู้หญิงชุดเขียว แล้วชนะด้วย! …ทำไมผู้จัดการทำหน้าแบบนั้นคะ ฝันเหมือนกันเหรอ!?",l:"กะทิตัวร้อนจี๋… เมื่อคืนฝันว่าโดนผีเตะด้วยกาบกล้วย ตื่นมาก็จับไข้เลย ฮัดชิ่ว!"},
 mali:{w:"มะลิฝันว่าชนะผีด้วยค่ะ! แต่มะลิร้องไห้ตลอดไฟต์เลย… ตื่นมาหมอนเปียกหมดเลย",l:"มะลิ… ตัวสั่นทั้งคืนค่ะ ฝันว่าแพ้ผีชุดเขียว แล้วเธอหัวเราะคิกคักอยู่ข้างหูทั้งคืน…"},
 rin:{w:"ฉันฝันว่าต่อยชนะอะไรบางอย่าง…สีเขียว ตามหลักแล้วความฝันคือสมองจัดระเบียบความจำ …ใช่ไหมคะ ใช่ไหม",l:"ฉันมีไข้ค่ะ อุณหภูมิ 38.4 ไม่เกี่ยวกับผีแน่นอน… ผู้จัดการช่วยเปิดไฟทิ้งไว้ให้ด้วยได้ไหมคะ"},
 ploy:{w:"เมื่อคืนพลอยฝันว่าชนะผี …เลิกยิ้มได้แล้ว พลอยไม่ได้กลัวสักหน่อย",l:"…พลอยไม่สบายนิดหน่อย ไม่ได้เกี่ยวกับความฝันแน่นอน อย่าไปเล่าให้ใครฟังนะคะ"},
 fah:{w:"ฟ้าฝันว่าเตะผีกระเด็นไปติดต้นมะม่วง ง่ายจะตาย แต่ทำไมตื่นมาเหนื่อยจัง",l:"ฮัดชิ่ว! …ฟ้าไม่ได้แพ้ผีนะ ฟ้าแค่ปล่อยให้ผีชนะ เพราะสงสารต่างหาก"},
 prod_B:{w:"บันทึกความฝัน: ชนะ เป้าหมายถอยไปทางกอกล้วย …ต่อไปจะระวังต้นกล้วย อันนี้ไม่ได้ล้อเล่น",l:"…ไข้ขึ้น ฉันพักหนึ่งสัปดาห์ ตารางซ้อมเลื่อนไปก่อน"},
 _:{w:"เมื่อคืนฝันว่าต่อยกับผี แล้วก็ชนะด้วย แปลกดี",l:"ตัวร้อนจี๋เลย เมื่อคืนฝันว่าโดนผีกาบกล้วยฟาด…"}};
const GH_CHEER={push:"ตะโกน “ต่อยมันเลย! ผีก็มีหน้าให้ต่อย!”",counter:"ท่อง “อิติปิโส…” รัว ๆ เป็นกำลังใจ",range:"ตะโกน “อย่าให้มันเข้าใกล้! มันตัวเย็นนน!”",
 clinch:"ตะโกน “กอดมันไว้!” …แล้วเปลี่ยนใจ “เดี๋ยว! อย่ากอด!”",defend:"ตะโกน “ยกการ์ด! ยกมือไหว้ไปด้วยก็ได้!”"};
const GH_SHOUT={push:["punch","ต่อยมันเลย! ผีก็มีหน้า!"],counter:["bell","อิติปิโส… รัว ๆ!"],range:["cond","อย่าให้มันเข้าใกล้!"],defend:["defense","ยกการ์ด! ไหว้ไปด้วย!"],clinch:["knee","กอดมันไว้! …เดี๋ยว อย่ากอด!"]};
const GH_CHEER_TANI=["“ข้าได้ยินแล้ว!”","“เงียบ ๆ หน่อย ข้ากำลังเท่”","“เจ้าตะโกนเพี้ยนกว่าครูเจ้าสวดมนต์อีก”","“ฮิ ๆ เชียร์ข้าดังกว่านี้สิ!”"];
const GH_CHEER_BACK=["“รู้แล้วววว!”","“ผู้จัดการเงียบก่อนได้ไหม!”","“อิติปิโสอะไรตอนนี้!”","“ได้ยินแล้ว! ทั้งฝันได้ยินหมดแล้ว!”","(พยักหน้าทั้งที่กำลังโดนผีฟาด)"];
function ghHauntDue(G,rng){const S=ghSt(G);if(!S.on||S.shrine)return false;if(gameWeek(G)-S.last<GH_CD)return false;if(S.calm&&gameWeek(G)<S.calm)return false;
  const R=roster(G).filter(f=>!f.injury);if(!R.length)return false;const p=S.merit<25?.55:S.merit<45?.38:S.merit<70?.22:.12;return rng()<p;} /* even at merit 100 she still drops by now and then */
function ghPickFighter(G){const R=roster(G).filter(f=>!f.injury);const named=R.filter(f=>GH_ENTER[f.id]);const L=named.length&&Math.random()<.8?named:R;return L[Math.floor(Math.random()*L.length)];}
function ghHaunt(done){const S=ghSt(G),f=ghPickFighter(G);if(!f){done();return;}S.last=gameWeek(G);S.haunts++;save();
  const nm=f.name,enter=(GH_ENTER[f.id]||GH_ENTER._).replace(/\{f\}/g,nm),open=GH_OPEN[S.haunts%GH_OPEN.length],tl=GH_TANI_LINE[Math.min(2,S.stage)];
  const steps=[...open,TN(tl[S.haunts%tl.length]),N(enter),MY("(อยากช่วย แต่ขยับได้แค่ปาก… งั้นเชียร์อย่างเดียว)"),
   {choice:[{t:`ส่งเสียงเชียร์${nm}สุดใจ (ชกในฝัน)`,fx:()=>{UI.ghGo={fid:f.id,live:1};},then:[TN("ดี… ขึ้นมาเลย!")]},
    {t:"ท่องอิติปิโสรัว ๆ แล้วหลับตาปี๋ (ข้ามไฟต์ ให้ผลออกเอง)",fx:()=>{UI.ghGo={fid:f.id,live:0};},then:[N("คุณท่องอิติปิโสได้ถึงรอบที่สิบเจ็ด เสียงตุบตับในฝันค่อย ๆ เงียบลง…")]}]}];
  ghPlay(steps,()=>{const go=UI.ghGo;UI.ghGo=null;if(!go){done();return;}ghFight(go.fid,go.live,done);},{bg:"dream_room",look:"casual"});}
/* with her shrine up, Nang Tani sometimes takes the dream fight herself — a little stronger than the fighter she stands in for */
function ghAlly(G,f){const K=QK.tani,t=Math.min(19.4,qTarget(G,f.id)+.8),rng=mulberry32((G.seed^0x7a11)+gameWeek(G));const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,19.5);
  const id="q_tani_ally",o=baseFighter(id,{name:TANI,full:TANI,div:"X",camp:"quest",color:K.color,potential:t+2,a});{const short=t-ovr(a);if(short>.05)o.vet=+Math.min(Q_VET_MAX,short).toFixed(2);}
  o.sprite="tani";o.kind="tani";o.grp="ghost";o.fstyle=K.fst;o.nlsk=GSK.tani.slice();o.lvl=clamp(Math.round(t-6),1,10);o.fatigue=0;o.morale=90;G.F[id]=o;syncFighterAges(G);return id;}
const GH_TANI_WIN=["ข้าเตะมันตกทุ่งนาไปแล้ว ไม่ต้องขอบใจ …ขอบใจก็ได้ ถ้าจะเอาน้ำแดงมาด้วย","ฮึ! ผีบ้านนอกพวกนี้ ไม่รู้หรือไงว่าค่ายนี้มีเจ้าที่","จระเข้ฟาดหาง! …ข้าดูนักมวยของเจ้าซ้อมทุกวัน จำท่ามาหมดแล้ว"];
function ghFight(fid,live,done,kind,taniOn){kind=kind||"tani";const f=G.F[fid],qid=ghFoe(G,kind,f),gn=GH_NAME[kind]||"ผี",ally=taniOn?ghAlly(G,f):null;
  if(ally){const fin=win=>{const S=ghSt(G);delete G.F[qid];delete G.F[ally];if(win){S.wins++;S.tb=clamp((S.tb||0)+2,0,ghCap(G));}else S.merit=clamp(S.merit-3,0,GH_MAX);save();
      ghPlay([N(win?`นางตานีหมุนตัวฟาดกาบกล้วย ${gn}กระเด็นหายไปในความมืด`:`${gn}หัวเราะลั่น นางตานีเซถอยไปพิงเสามุมเวที`),TN(win?GH_TANI_WIN[S.wins%GH_TANI_WIN.length]:"คืนนี้มันแรงกว่าที่คิด… ทำบุญให้ข้าเพิ่มหน่อย ข้าจะได้มีแรง",win?"angry_smile":"angry"),
        GMOFF(),{n:"nar",t:"— เช้าวันต่อมา —",bg:"camp",show:[]},GH_ENTER[f.id]?GL(f.id,"happy",`เมื่อคืนฝันว่านางตานีชกกับ${gn}แทนพวกเรา เท่มากเลย! ไม่มีใครไข้ขึ้นสักคน`):{n:"nar",t:`ทั้งค่ายตื่นมาสดชื่น ไม่มีใครไข้ขึ้น`}],done,{bg:"dream",look:"casual"});};
    if(!live){const F=quickFight(G.F[ally],G.F[qid],(G.seed^0xd2eb)+gameWeek(G)*13,GH_ROUNDS);fin(dmWinFrom(F)==="A");return;}
    const bk={id:"bdream"+gameWeek(G),a:ally,b:qid,week:G.week,tier:"gnight",rounds:GH_ROUNDS,ev:1,dream:1,ctrl:ghCtrl(G,1),waiDone:true,bg:"bg_dream.webp"};ghCtrlToast(bk);
    try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;fin(!!(F&&F.result&&F.result.win==="A"));});return;}
  const fin=win=>{const S=ghSt(G);delete G.F[qid];if(win)S.wins++; /* 28 Dec (Man): a lost dream never costs a week of training */
    if(win)S.merit=clamp(S.merit+1,0,GH_MAX);save();
    const T=kind==="tani",M=T?(GH_MORN[f.id]||GH_MORN._):(GH_MORN2[f.id]||GH_MORN2._),line=pk(win?M.w:M.l).replace(/\{f\}/g,f.name).replace(/\{g\}/g,gn);
    const steps=[...(T?[N(win?`${f.name}ฟาดกาบกล้วยกระเด็น นางตานีถอยกลับเข้ากอกล้วย ทิ้งเสียงหัวเราะคิกคักไว้`:`${f.name}ล้มลงบนเวทีต้นกล้วย นางตานีหัวเราะคิกคักแล้วหายไปพร้อมลมเย็นวาบ`),
      TN(win?"…วันนี้ข้ายอม… แต่ไม่ได้แพ้นะ แค่ง่วง":"ฮิ ๆ ๆ ทำบุญมาเยอะ ๆ แล้วค่อยมาท้าข้าใหม่")]
      :[N(win?`${f.name}ซัด${gn}กระเด็นตกเวที เสียง${GH_SOUND[kind]}ค่อย ๆ ไกลออกไปจนเงียบ`:`${gn}หัวเราะลั่นแล้วหายไปในความมืด ${f.name}ทรุดลงกลางเวที`),...(ghSt(G).shrine?[TN(win?"ไปซะ! อย่าให้ข้าเห็นแถวนี้อีก":"ข้าช่วยกันไม่ทัน… ข้าจะไปเฝ้าเด็กมันเองคืนนี้",win?"angry":"neutral")]:[])]),
      GMOFF(),{n:"nar",t:"— เช้าวันต่อมา —",bg:"camp",show:[]},
      GH_ENTER[f.id]?GL(f.id,win?"happy":"sad",line):{n:"nar",t:line},
      ...(win?[C("ชนะผีในฝัน… ครูไม่รู้จะบันทึกลงสถิติยังไงดี")]:[])];
    ghPlay(steps,done,{bg:"dream",look:"casual"});};
  if(!live){const F=quickFight(f,G.F[qid],(G.seed^0xd2ea)+gameWeek(G)*13,GH_ROUNDS);fin(dmWinFrom(F)==="A");return;}
  const bk={id:"bdream"+gameWeek(G),a:fid,b:qid,week:G.week,tier:"gnight",rounds:GH_ROUNDS,ev:1,dream:1,ctrl:ghCtrl(G,0),waiDone:true,bg:"bg_dream.webp"};ghCtrlToast(bk);
  try{document.body.classList.add("dreamfx");}catch(e){}
  openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;fin(!!(F&&F.result&&F.result.win==="A"));});}
/* in a dream fight the manager can only shout — the corner becomes a row of (useless, loud) cheers */
{const _c=cornerHTML;cornerHTML=function(F){const U=UI.fight;if(!U||!U.b||!U.b.dream)return _c(F);if(U.b.ctrl)return _c(F).replace(/src="[^"]*q_tani_ally[^"]*"/g,`src="${taniFace()}"`);
  /* v1.91.578 (Man: "the ghost corner isn't pretty"): five speech buttons with a picture, short words, nothing stretched */
  return `<div class="corner px ghc"><div class="ghc-h"><b>พักยก ${F.round}</b><em>เข้าเป้า ${F.A.rlanded}–${F.B.rlanded}</em></div><p>ในฝันขยับตัวไม่ได้ ตะโกนช่วยจากมุมแทน</p>
   <div class="ghc-l">${Object.entries(GH_SHOUT).map(([k,[ic,t]])=>`<button data-act="ghcheer" data-v="${k}">${PIC(ic)}<span>“${t}”</span></button>`).join("")}</div><p class="meta">บุญค่ายถึง 60 หรือตั้งศาลแล้ว จะสั่งมุมได้เหมือนตอนตื่น</p></div>`;};}
Object.assign(ACT,{ghcheer:d=>{const U=UI.fight;if(!U||!U.b||!U.b.dream)return;const C=U.care;if(C&&!C.done){C.q=.5;C.done=true;try{applyCare(U.F,.5);}catch(e){}}
  U.pick=d.v;const L=U.F.A.f.id==="q_tani_ally"?GH_CHEER_TANI:GH_CHEER_BACK;U.caption={text:`${U.F.A.f.name}: ${L[Math.floor(Math.random()*L.length)]}`,side:"A"};ACT.cgo();}});
{const _q=questExtra;questExtra=function(done,rng){try{if(G&&!G.ended){const S=ghSt(G);
  if(ghStory(done)){S.lastAny=gameWeek(G);return true;}            /* the rare story beats keep their place */
  if(_q(done,rng))return true;                                      /* v1.91.144 (Man): the main quests go before any ghost */
  if(S.on&&gameWeek(G)-(S.lastAny??-99)>=GH_GAP){let hit=false;     /* at most one ghost scene every GH_GAP weeks, all kinds together */
    if(ghHauntDue(G,rng)){ghHaunt(done);hit=true;}
    else{const o=ghOtherDue(G,rng);if(o){ghOther(o,done);hit=true;}else if(ghOdd(G,rng)){ghOddPlay(done);hit=true;}}
    if(hit){S.lastAny=gameWeek(G);return true;}}}}catch(e){console.error("ghost",e);}return false;};}

/* ---------- story beats (played as weekly extras so they can carry state) ---------- */
function ghStory(done){const S=ghSt(G);if(!S.on)return false;
  if(S.mpFail===1){S.mpFail=2;save();playScene([N("สามวันหลังพิธีไล่ผี มีจดหมายเขียนลายมือหวัด ๆ มาถึงค่าย"),{n:"npc",who:MP,img:"morphi",t:"ค่ายท่านมีของแรง ผมทำต่อไม่ไหว เงินค่าครูผมขอเก็บไว้ทำขวัญตัวเองนะครับ แล้วก็… รองเท้าผมข้างซ้าย ช่วยส่งไปรษณีย์มาให้ด้วย"},C("ครูบอกแล้ว… ทำบุญเถอะ ถูกกว่าด้วย")],done,{bg:"camp",look:"casual"});return true;}
  if(S.shrineOK===1){S.shrineOK=2;S.sq=1;S.sqAbs=gameWeek(G);save();playScene([N("บ่ายวันพระ หลวงพ่อจากวัดข้างค่ายเดินผ่านมา หยุดยืนมองกอกล้วยอยู่นาน"),
    {n:"npc",who:LP,img:"luangpho",t:"ค่ายนี้ทำบุญเยอะนะโยม อาตมาเห็นทุกครั้ง… แต่กอกล้วยนี่ มีคนอยู่นะ"},C("หลวงพ่อก็เห็นเหรอครับ!"),
    {n:"npc",who:LP,img:"luangpho",t:"เขาไม่ได้ร้ายหรอก เขาแค่น้อยใจ บ้านโดนเตะทุกวัน ไม่มีใครเคยบอกขอโทษ… ตั้งศาลให้เขาสักหลังเถอะ เขาจะดูแลที่นี่ให้"},
    C("ศาลนางตานี… ครูว่าดีนะผู้จัดการ ผูกผ้าแพรสามสี ถวายขนมต้ม แล้วก็… เลิกเตะต้นที่อยู่ใกล้ศาลด้วย"),
    N("🏮 เริ่มเควสต์ศาลนางตานี — ขั้นแรก: หาที่ตั้งศาล (เรื่องจะเดินเองในสัปดาห์หน้า)")],done,{bg:"temple",look:"casual"});return true;}
  if(S.pendShrine){S.pendShrine=0;S.stage=3;save();playScene([N("คืนแรกหลังตั้งศาล ลมพัดเย็นสบาย ไม่มีเสียงหมาหอน ไม่มีกลิ่นขนมต้มตอนตีสาม"),
    N("แต่คุณก็ยังฝันเห็นเธอ… คราวนี้เธอนั่งอยู่บนชานศาลไม้ แกว่งเท้าเล่น ไม่ได้นั่งบนอกคุณ"),
    TN("…ศาลสีเขียว ผ้าแพรสามสี ขนมต้มยังอุ่นอยู่เลย","shy"),TN("ข้าไม่ได้ซึ้งนะ! แค่… ไม่มีใครเคยสร้างบ้านให้ข้ามาก่อน","angry_smile"),
    MY("ขอโทษเรื่องต้นกล้วยนะ ทั้งที่โดนเตะ แล้วก็ที่โดนเอาไปทำกระทง"),
    TN("ฮึ… ขอโทษช้าไปตั้งหลายปี แต่ก็ยังดีกว่าไม่ขอ","neutral"),
    TN("ตกลง ตั้งแต่นี้ข้าจะดูแลค่ายนี้เอง ผีตนไหนจะมาวุ่นวาย ต้องผ่านข้าก่อน เด็ก ๆ ในค่ายข้าจะช่วยดูให้ไม่เจ็บไม่ไข้","smile"),
    TN("แล้วถ้าครูของเจ้าจะซื้อหวย… มากระซิบถามข้าก่อนก็ได้ ข้าไม่รับประกันนะ แต่ข้าเห็นตัวเลขลอยอยู่ในน้ำค้างบ่อย ๆ","smile"),
    TN("อ้อ แล้วต้นที่ติดศาล ห้ามเตะเด็ดขาด! ต้นอื่นเตะได้ เบา ๆ","angry_smile"),
    N("🏮 ศาลนางตานีตั้งแล้ว: นางตานีคุ้มครองค่าย · นักมวยฟื้นความล้าเร็วขึ้นทุกสัปดาห์ · บอกใบ้หวยเมื่อครูแดงชวนซื้อ · ถวายของที่ศาลได้ในกิจกรรมค่าย")],done,{bg:"camp_night",look:"casual"});return true;}
  return false;}

/* ---------- the shrine whispers a lottery number ---------- */
{const _p=lottoPickHTML;lottoPickHTML=function(i){const h=_p(i);const S=G&&G.gh;if(!S||!S.shrine)return h;const k=ghLottoK(G,i);
  return h.replace('<div class="ltgrid">',`<p class="ghhint"><img src="${taniFace()}" alt="">นางตานีกระซิบตอนครูแดงจุดธูปที่ศาล: “ใบที่ ${k+1}… ข้าเห็นเลขนี้ลอยในน้ำค้างเมื่อเช้า”</p><div class="ltgrid">`).replace(`data-v="${k}"`,`data-v="${k}" style="outline:3px solid #6fcf7f;outline-offset:2px"`);};}
const ghLottoK=(G,i)=>((G.seed||1)+(G.season||1)*7+i*3)%6;
{const _b=lottoBuy;lottoBuy=function(G,i,k){const d=_b(G,i,k);try{if(d&&G.gh&&G.gh.shrine&&k===ghLottoK(G,i))d.tani=1;}catch(e){}return d;};}
{const _r=lottoResult;lottoResult=function(G,d){const R=_r(G,d);if(d.tani&&R.out==="none"){const r=mulberry32((G.seed||1)*131+d.season*17+d.i);const x=r(),p=d.pick||"000000";
    if(x<.25){R.out="last2";R.l2=p.slice(-2);R.prize=LOTTO_PRIZE.last2;}else if(x<.33){R.out="last3";R.l3=p.slice(-3);R.prize=LOTTO_PRIZE.last3;}}return R;};}

/* ---------- test hook: the test save gets Tani awake and a haunt ready ---------- */
{const _t=xlTestSetup;xlTestSetup=function(G){_t(G);try{const S=ghSt(G);S.on=1;S.wakeAbs=gameWeek(G)-8;S.last=-99;S.merit=30;G.seen=G.seen||{};G.seen.gh_wake=true;}catch(e){console.error(e);}};}

/* ================= Phase 2: the Rains Retreat, the other ghosts, the girls' ghost stories, odd happenings ================= */
/* v1.91.144 (Man): through the Rains Retreat Luang Pho must stay at his temple and can't come out to help — the other ghosts come out then, and often */
const GH_SEASON=()=>GH_LENT();
const GH_OTHER=["krasue","krahang","mabong","phiphong"];
const GH_NAME={krasue:"กระสือ",krahang:"กระหัง",mabong:"ผีม้าบ้อง",phiphong:"ผีโพง",tani:"นางตานี"};
const GH_SOUND={krasue:"คิก… คิก… คิก…",krahang:"พึ่บ! พั่บ! พึ่บ! พั่บ!",mabong:"ฮี้ฮี้ฮี้ฮี้!",phiphong:"ฟุดฟิด… ฟุดฟิด… กลิ่นปลาร้า…"};
EVENTS.push({id:"gh_lp_go",annual:true,look:"casual",bg:"temple",pri:3,when:G=>ghSt(G).on&&ghIn(G,GH_SEASON()),steps:[
 N("วันเข้าพรรษา ทั้งค่ายไปถวายเทียนพรรษาที่วัดข้างค่าย หลวงพ่อเดินมาส่งถึงประตูวัด"),
 {n:"npc",who:LP,img:"luangpho",t:"สามเดือนนี้อาตมาต้องจำพรรษาอยู่ในวัดนะโยม ค้างแรมข้างนอกไม่ได้ มีอะไรมารบกวนตอนกลางคืน อาตมาออกไปช่วยไม่ได้"},
 C("สามเดือนเลยเหรอครับหลวงพ่อ… ครูจะสวดมนต์วันละสองรอบ"),
 {n:"npc",who:LP,img:"luangpho",t:"สวดได้ แต่สวดให้ถูกบทนะโยม คราวก่อนได้ยินโยมสวดชยันโตตอนจะนอน …ช่วงนี้ของไม่ดีมันรู้ว่าพระไม่ออกจากวัด มันชอบมาเดินเล่น ทำบุญไว้ใจจะได้ไม่หวั่น"},
 N("🌙 ช่วงเข้าพรรษา (ปลาย ก.ค.–ปลาย ต.ค.) หลวงพ่อจำพรรษาในวัด ผีจะมาถี่ขึ้น ถวายของให้นางตานีไว้ก่อน")]});
EVENTS.push({id:"gh_lp_back",annual:true,look:"casual",bg:"temple",pri:2,when:G=>{const S=ghSt(G),L=GH_LENT();return S.on&&G.seenY&&G.seenY.gh_lp_go===(G.season||1)&&G.week>L[1]&&G.week<=L[1]+6;},steps:[
 N("วันออกพรรษา ตักบาตรเทโวแต่เช้า หลวงพ่อยิ้มกว้างกว่าทุกวัน"),
 {n:"npc",who:LP,img:"luangpho",t:"ออกพรรษาแล้วโยม อาตมาเดินไปไหนมาไหนได้แล้ว …ได้ยินว่าสามเดือนนี้มีอะไรมาเยี่ยมค่ายเยอะเลย"},
 C("เยอะครับหลวงพ่อ ครูสวดมนต์จนจำได้ทั้งเล่มแล้ว")]});
const ghSight={
 krasue:f=>[N(`ตีหนึ่ง ${f}ลุกไปเข้าห้องน้ำ เห็นดวงไฟสีม่วงลอยต่ำ ๆ อยู่แถวเล้าไก่หลังค่าย`),{n:"_f",t:"ผู้จัดการ! มีโคมลอยหลงทาง… เดี๋ยวนะ ทำไมโคมมีหน้า!"},
   N("ดวงไฟนั้นหันมายิ้มให้ ผมยาวสยาย ข้างล่างห้อยอะไรวิบวับ ๆ แล้วพุ่งหายเข้าไปในความมืด"),C("กระสือ! ปิดฝาโอ่งให้หมด ผ้าที่ตากไว้เก็บเข้าบ้าน! …ผ้าขาวม้าครูยังตากอยู่ ใครก็ได้ไปเก็บที")],
 krahang:f=>[N("เสียงพึ่บพั่บดังบนหลังคาค่ายทั้งคืน เหมือนใครกำลังพัดลมด้วยกระด้งสองใบ"),{n:"_f",t:"ผู้จัดการ… มีคนบินได้ค่ะ! เอากระด้งมาทำปีก ขี่สากตำข้าวด้วย!"},
   C("กระหัง! ห้ามทิ้งกระด้งกับสากไว้นอกบ้าน …ครูว่ามันมายืมของป้าแต๋วไปแน่ ๆ"),N("เช้าวันต่อมา ป้าแต๋วเดินมาบ่นว่ากระด้งหายไปสองใบ สากหายไปหนึ่งอัน")],
 mabong:f=>[N("กลางดึกมีเสียง “ฮี้!” ดังมาจากทุ่งนาหลังค่าย ตามด้วยเสียงกุบกับวิ่งวนรอบค่ายสามรอบ"),{n:"_f",t:"ม้าที่ไหนมาวิ่งตอนตีสองคะ ในเชียงใหม่มีม้าด้วยเหรอ"},
   C("ผีม้าบ้อง… ผีเหนือขนานแท้ คนที่โดนเข้าจะวิ่งร้องเป็นม้าทั้งคืน …เมื่อคืนใครวิ่งรอบค่าย ยกมือ"),N("ไม่มีใครยกมือ แต่นักเรียนคอร์สเช้าสองคนขาล้าเหมือนเพิ่งวิ่งมาราธอนมา")],
 phiphong:f=>[N("มีแสงสีส้มลอยวูบวาบอยู่แถวคูน้ำ กลิ่นคาวปลาโชยมาเป็นระลอก"),{n:"_f",t:"หิ่งห้อยตัวใหญ่จังเลย… ทำไมมันมีจมูกด้วย แล้วทำไมแสงออกจากจมูก"},
   C("ผีโพง! แสงออกจากรูจมูก ชอบกินของคาว ปลาร้าในครัวปิดฝาให้สนิท!"),N("เช้ามา ปลาร้าไหเล็กของค่ายหายไปครึ่งไห มีรอยนิ้วมันเยิ้มอยู่ที่ฝา")]};
const GH_GOPEN={krasue:[N("คุณฝันว่ายืนอยู่บนเวทีกลางทุ่งนา หัวผู้หญิงลอยวนรอบเวที ไส้วิบวับเป็นไฟประดับ")],
 krahang:[N("ในฝัน เวทีมวยตั้งอยู่บนหลังคาค่าย ชายร่างผอมกางกระด้งสองข้าง ร่อนลงมายืนมุมน้ำเงิน")],
 mabong:[N("ในฝัน เสียงกีบเท้ากระทืบพื้นเวทีดังตึง ๆ ม้าสีดำตาแดงยืนสองขาตั้งการ์ด")],
 phiphong:[N("ในฝัน ไฟทั้งสนามดับหมด เหลือแค่แสงสีส้มที่ออกมาจากจมูกของใครบางคนที่มุมน้ำเงิน")]};
const GH_MORN2={kati:{w:"กะทิฝันว่าต่อย{g}จนหนีไปเลย! ผีหน้าหนาวไม่เห็นน่ากลัว",l:"ฮัดชิ่ว… กะทิฝันว่าแพ้{g} ตื่นมาไข้ขึ้นเลย ไม่ยุติธรรม!"},
 mali:{w:"มะลิชนะ{g}ด้วยค่ะ! …แต่ขอนอนห้องครูแดงอีกคืนได้ไหมคะ",l:"มะลิไม่สบายค่ะ… ฝันถึง{g}ทั้งคืนเลย"},
 rin:{w:"ฉันฝันว่าชนะ{g} ฉันจดลักษณะไว้แล้ว เผื่อมีงานวิจัยเรื่องนี้",l:"ไข้ 38.2 ค่ะ ไม่เกี่ยวกับ{g}แน่นอน …ผู้จัดการช่วยปิดหน้าต่างให้ที"},
 ploy:{w:"เมื่อคืนพลอยชนะ{g} ไม่ต้องเล่าให้ใครฟังนะคะ",l:"พลอยไม่สบายนิดหน่อย …{g}เป็นแค่ความฝัน"},
 fah:{w:"ฟ้าเตะ{g}กระเด็นไปสองทุ่งนา สบาย ๆ",l:"ฮัดชิ่ว! ฟ้าไม่ได้แพ้{g}นะ ฟ้าแค่ง่วง"},
 prod_B:{w:"ในฝัน ฉันไล่ {g} ไปได้ …ท่าของมันฉันจำได้แล้ว",l:"…ไข้ขึ้น ฉันไม่เคยเจอ {g} มาก่อน เลยกันไม่ทัน"},
 _:{w:"เมื่อคืนฝันว่าต่อยชนะ{g}",l:"ตัวร้อนจี๋เลย เมื่อคืนฝันว่าแพ้{g}"}};
function ghOtherDue(G,rng){const S=ghSt(G);if(!S.on||!ghIn(G,GH_SEASON()))return null;S.og=S.og||{};const yr=G.season||1;
  if(gameWeek(G)-(S.lastO??-99)<3)return null;S.ogSeen=S.ogSeen||{};const fresh=GH_OTHER.filter(k=>S.ogSeen[k]!==yr),left=fresh.length&&rng()<.5?fresh:GH_OTHER;
  const p=(S.merit<40?.6:S.merit<70?.45:.3)*(S.shrine?.6:1)*((S.th||0)>=3?.75:1);if(rng()>=p)return null;return left[Math.floor(rng()*left.length)];} /* v1.91.144 (Man): often, all Lent long, and never quite gone even at merit 100 */
function ghOther(kind,done){const S=ghSt(G),yr=G.season||1;S.lastO=gameWeek(G);S.og=S.og||{};S.ogSeen=S.ogSeen||{};const seen=S.ogSeen[kind]===yr;
  const R=roster(G).filter(f=>!f.injury);if(!R.length){done();return;}const named=R.filter(f=>GH_ENTER[f.id]),f=(named.length?named:R)[Math.floor(Math.random()*(named.length?named:R).length)];
  if(!seen){S.ogSeen[kind]=yr;save();const st=ghSight[kind](f.name).map(s=>s.n==="_f"?(GH_ENTER[f.id]?GL(f.id,"surprised",s.t):{n:"nar",t:`${f.name}: ${s.t}`}):s);
    ghPlay([N("— เรื่องแปลกกลางดึก —"),...st,...(S.shrine?[TN("ฮึ… พวกช่วงพรรษามากันแล้ว เดี๋ยวข้าดูให้","angry_smile")]:[])],done,{bg:"camp_night",look:"casual"});return;}
  S.og[kind]=yr;save();const enter=(GH_ENTER[f.id]||GH_ENTER._).replace(/\{f\}/g,f.name),tani=S.shrine&&Math.random()<.45;
  const steps=[pk(GH_GOPEN[kind]),{n:"npc",who:GH_NAME[kind],t:GH_SOUND[kind]},
   ...(tani?[TN("ถอยไปให้หมด เด็ก ๆ คืนนี้ข้าจัดการเอง!","angry"),N("แสงเขียวพุ่งลงกลางเวที นางตานีถกชายผ้าถุงขึ้นเหน็บเอว ตั้งการ์ดแบบที่แอบดูนักมวยในค่ายซ้อมทุกวัน")]
     :[N(enter),...(S.shrine?[TN("หยุดเดี๋ยวนี้! ค่ายนี้มีเจ้าที่แล้ว… ข้าเอง!","angry"),TN("เจ้านักมวย ซัดมันเลย ข้าคุมเวทีให้ มันจะอ่อนแรงลงเอง","angry_smile")]:[])]),
   MY("(ขยับไม่ได้อีกแล้ว… งั้นตะโกนอย่างเดียว)"),
   {choice:[{t:tani?"ส่งเสียงเชียร์นางตานีสุดใจ (ชกในฝัน)":`ส่งเสียงเชียร์${f.name}สุดใจ (ชกในฝัน)`,fx:()=>{UI.ghGo={fid:f.id,live:1,tani};}},{t:"ท่องอิติปิโสรัว ๆ (ข้ามไฟต์ ให้ผลออกเอง)",fx:()=>{UI.ghGo={fid:f.id,live:0,tani};},then:[N("คุณท่องอิติปิโสไปได้สิบสองรอบ เสียงในฝันเงียบลงทีละนิด…")]}]}];
  ghPlay(steps,()=>{const go=UI.ghGo;UI.ghGo=null;if(!go){done();return;}ghFight(go.fid,go.live,done,kind,go.tani);},{bg:"dream_room",look:"casual"});}

/* ---------- the girls' ghost stories (one each, once Tani is awake) ---------- */
const ghGirl=(id,b=12)=>G=>{const S=ghSt(G);return S.on&&inCamp(G,id)&&(G.F[id].bond||0)>=b&&gameWeek(G)-(S.wakeAbs||0)>=3;};
const BOND=(id,v)=>({inject:G=>{add(G,id,"bond",v);return [];}});
EVENTS.push(
 {id:"gh_kati",look:"casual",bg:"camp_night",when:ghGirl("kati"),steps:[
  N("ตีหนึ่ง คุณเจอกะทิเดินลาดตระเวนรอบค่าย ถือไม้กวาดทางมะพร้าวเป็นอาวุธ ไฟฉายคาดหัว"),
  GL("kati","happy","ผู้จัดการ! กะทิจะเฝ้าค่ายเอง ถ้าผีมา กะทิจะใช้ไม้กวาดฟาดแบบจระเข้ฟาดหาง!"),
  MY("ผีฟาดด้วยไม้กวาดได้เหรอ"),GL("kati","flustered","ไม่รู้ค่ะ แต่ยายบอกว่าผีกลัวไม้กวาด… หรือว่าแม่มดกลัว… อันไหนนะ"),
  N("ใบกล้วยหลังค่ายไหววูบ ทั้งที่ไม่มีลม กะทิหันขวับ ชูไม้กวาดตั้งการ์ด"),TN("…จะฟาดใครด้วยไม้กวาด","angry_smile"),
  GL("kati","surprised","…ผะ ผะ ผู้จัดการ วิ่ง!!"),N("กะทิวิ่งไปได้สามก้าว แล้วหันกลับมาลากแขนคุณไปด้วย ไม้กวาดหล่นอยู่กลางลาน"),
  N("เช้าวันต่อมา ไม้กวาดอันนั้นวางพิงประตูห้องกะทิอย่างเรียบร้อย ด้ามผูกโบสีเขียวไว้หนึ่งโบ"),GL("kati","flustered","…เธอคืนของด้วย ใจดีจัง กะทิขอโทษที่จะฟาดนะคะ!"),BOND("kati",2)]},
 {id:"gh_mali",look:"casual",bg:"camp_night",when:ghGirl("mali"),steps:[
  N("มะลิเคาะประตูห้องคุณตอนห้าทุ่ม กอดหมอนข้างมาด้วย"),GL("mali","sad","ผู้จัดการคะ… มะลินอนไม่หลับ ได้ยินเสียงคนหัวเราะคิกคักในกอกล้วย"),
  MY("ฟังผิดหรือเปล่า อาจเป็นแมว"),GL("mali","sad","แมวหัวเราะ “ฮิ ๆ ๆ” ได้เหรอคะ…"),
  N("มะลิขอนั่งอ่านการ์ตูนเป็นเพื่อนจนเที่ยงคืน แล้วผล็อยหลับไปบนเก้าอี้ ปากยังขมุบขมิบสวดอิติปิโส"),
  TN("…เด็กคนนี้กลัวข้าขนาดนั้นเลยเหรอ","neutral"),N("ผ้าห่มผืนบางลอยมาคลุมไหล่มะลิเอง คุณมองตามแต่ไม่เห็นใคร"),
  GL("mali","happy","(ตื่นมาตอนเช้า) ผู้จัดการห่มผ้าให้มะลิเหรอคะ ขอบคุณนะคะ!"),MY("…อืม ใช่ ๆ"),BOND("mali",2)]},
 {id:"gh_rin",look:"casual",bg:"camp_night",when:ghGirl("rin"),steps:[
  GL("rin","happy","ฉันติดกล้องอินฟราเรดไว้สามตัวรอบกอกล้วยค่ะ ถ้ามีผีจริงจะได้มีหลักฐาน ถ้าไม่มี ทุกคนจะได้เลิกกลัว"),
  N("เช้าวันต่อมา รินเรียกทุกคนมาดูคลิป"),GL("rin","surprised","…ทั้งคืนมีภาพแค่อย่างเดียวค่ะ"),
  N("ในจอ ครูแดงในชุดนอนลายช้าง เดินถือธูปวนรอบกอกล้วยเจ็ดรอบ ปากพึมพำบทสวดมนต์ เวลาตีสองสิบห้า"),C("…ครูไปทำบุญ ทำบุญตอนตีสองก็ได้"),
  GL("rin","flustered","แต่กล้องตัวที่สามค่ะ… มีคนเอาใบกล้วยมาปิดเลนส์ไว้ตั้งแต่ตีสามจนเช้า มีรอยนิ้วมือสีเขียวด้วย"),N("ทั้งห้องเงียบ รินลบไฟล์นั้นทิ้งต่อหน้าทุกคน"),
  GL("rin","sad","ไม่มีหลักฐาน ไม่มีผีค่ะ จบ …ผู้จัดการ คืนนี้ช่วยเดินไปส่งฉันที่ห้องได้ไหม"),BOND("rin",2)]},
 {id:"gh_ploy",look:"casual",bg:"camp_night",when:ghGirl("ploy"),steps:[
  N("ห้องของพลอยเปิดไฟสลัวทั้งคืน คุณเพิ่งรู้ตอนเดินผ่าน"),GL("ploy","angry","ไฟสลัวช่วยให้หลับง่าย ไม่เกี่ยวกับผีสักหน่อย"),
  N("ทันใดนั้น “ฮี้!!” เสียงม้าร้องดังลั่นมาจากทุ่งนา พลอยคว้าแขนคุณไว้แน่นจนเล็บจิก"),MY("…พลอย แขน"),
  GL("ploy","flustered","พลอยแค่… ตรวจชีพจรผู้จัดการ ดูว่าตกใจไหม …ผู้จัดการตกใจมากเลยนะคะ ชีพจรเต้นแรง"),
  N("เสียงนั้นกลายเป็นม้าของลุงเขียวข้างค่ายที่หลุดคอก ไม่ใช่ผีม้าบ้อง"),GL("ploy","pout","อย่าเล่าเรื่องนี้ให้ใครฟังนะคะ ถ้าเล่า พลอยจะบอกว่าผู้จัดการกรี๊ด"),BOND("ploy",2)]},
 {id:"gh_fah",look:"casual",bg:"camp_night",when:ghGirl("fah"),steps:[
  GL("fah","happy","ฟ้าจะนอนใต้กอกล้วยหนึ่งคืน ถ้าไม่เจอผี ทุกคนเลี้ยงชานมฟ้าคนละแก้ว"),N("ตีหนึ่ง ฟ้านอนเล่นมือถืออยู่บนเสื่อใต้ต้นกล้วย คุณแอบดูจากหน้าต่าง"),
  TN("…เจ้าเล่นอะไรอยู่ ส่องแสงหน้าข้าเนี่ย","angry"),GL("fah","surprised","…โอ้โห ผีจริง ชุดสวยดีนะ ขอถ่ายรูปคู่ได้ไหม"),TN("ถ่ายแล้วข้าจะติดกล้องเจ้าไหม…","neutral"),
  N("สองคนนั่งคุยกันจนตีสาม ฟ้าสอนนางตานีเล่นเกมเรียงลูกแก้ว นางตานีสอนฟ้าวิธีเลือกเลขหวย"),
  GL("fah","happy","(เช้ามา) ฟ้าแพ้พนันนะ เจอผีจริง …แต่ได้เพื่อนใหม่มาหนึ่งคน เธอเล่นเกมเก่งกว่าฟ้าอีก หงุดหงิด"),BOND("fah",2)]},
 {id:"gh_baiyok",look:"casual",bg:"camp_night",when:G=>ghGirl("prod_B",10)(G)&&ghSt(G).shrine,steps:[
  {n:"npc",who:"ใบหยก",t:"ฉันเฝ้าศาลนางตานีมาสามคืน รอบศาลหนาวกว่าที่อื่น …ยายก็อธิบายไม่ได้"},
  TN("ยัยหุ่นยนต์คนนี้มายืนจ้องข้าสามคืนแล้ว…","angry_smile"),{n:"npc",who:"ใบหยก",t:"…มีเสียงคนพูด แต่ไม่มีคน"},
  N("ผมหางม้าของใบหยกค่อย ๆ ถูกถักเป็นเปียสองข้างเองต่อหน้าต่อตา ใบหยกยืนนิ่งไม่ขยับ"),{n:"npc",who:"ใบหยก",t:"……ข้อผิดพลาด ข้อผิดพลาด …รอบนี้ไม่ได้ล้อเล่น กลัวจริง"},
  TN("ฮิ ๆ น่ารักดีนี่ ผมยาวสวย ข้าแค่ช่วยถักให้","smile"),
  {n:"npc",who:"ใบหยก",t:"(เช้ามา ใบหยกยังถักเปียอยู่) …ฉันจะไม่แก้ผม …มันดูดี"}]});

/* ---------- odd happenings (light, every so often; more of them when merit is low) ---------- */
const GH_ODD=[
 f=>[N("ตีสอง มีแสงไฟกระพริบสามสีลอยนิ่งอยู่เหนือทุ่งนาหลังค่ายเกือบชั่วโมง"),{n:"_f",t:"ยูเอฟโอ! ผู้จัดการ ยูเอฟโอ!"},C("นั่นโดรนถ่ายงานบวชบ้านลุงเขียว… มั้ง ครูไม่แน่ใจ แต่เขาบวชกันกลางคืนเหรอ")],
 f=>[N("ทั้งค่ายได้ยินเสียงระนาดเพลงสะระหม่าดังแว่ว ๆ ตอนเที่ยงคืน ทั้งที่ไม่มีงานวัดแถวนี้"),C("…นั่นเสียงโทรศัพท์ครูเอง ตั้งปลุกไว้แล้วลืมปิด ขอโทษ")],
 f=>[N("เช้านี้มีรอยเท้าเล็ก ๆ บนเพดานห้องครัว เดินจากมุมห้องไปถึงหม้อข้าว"),{n:"_f",t:"ผีเด็กแน่ ๆ เลย!"},N("ตุ๊กแกตัวเท่าแขนโผล่หัวออกมาจากหลังตู้ มองทุกคนแล้วร้อง “ตุ๊กแก!” หนึ่งครั้ง")],
 f=>[N("ครูแดงสวดมนต์ก่อนนอนทุกคืนมาสามอาทิตย์แล้ว คืนนี้สวดเสียงดังเป็นพิเศษ"),C("อิติปิโส ภะคะวา… ใครเปิดพัดลมห้องครู! ครูยังไม่ได้เปิด! อะระหัง!"),N("พัดลมเครื่องนั้นเสียมาสองเดือนแล้ว")],
 f=>[N("ไก่ป้าแต๋วขันตอนเที่ยงคืนสามรอบ หมาข้างค่ายหอนตอบสองรอบ แมวไม่พูดอะไร"),C("ไก่ขันเที่ยงคืนเขาว่าลางไม่ดี… หรือไก่มันตั้งนาฬิกาผิด")],
 f=>[N("มีคนเอาเลขสามตัวมาเขียนไว้บนใบกล้วยหน้าค่ายด้วยแป้งดินสอพอง"),C("เลขอะไรน่ะ… ครูจดไว้ก่อน ไม่ได้จะซื้อนะ แค่จด"),N("ทั้งค่ายจดตาม ป้าแต๋วจดด้วย ลุงเขียวถ่ายรูปไปโพสต์ในกลุ่มหมู่บ้าน")],
 f=>[N("แมวดำตัวหนึ่งเดินขึ้นไปนั่งกลางเวทีมวยของค่าย นั่งอยู่ทั้งบ่าย ใครไล่ก็ไม่ไป"),{n:"_f",t:"มันจะมาสมัครเป็นนักมวยหรือเปล่าคะ"},C("ถ้ามันชกเป็น ครูรับ ค่าตัวเป็นปลาทูวันละตัว")],
 f=>[N("วิทยุชุมชนในครัวเปิดเองตอนตีสี่ เปิดเพลงลูกทุ่งเพลงเดียวซ้ำ ๆ จนเช้า"),{n:"_f",t:"เพลงนี้… “น้ำตาผีเสื้อ” เหรอ"},C("ผีชอบเพลงเศร้าเว้ย ครูว่าเปลี่ยนเป็นเพลงมันส์ ๆ ให้ดีกว่า")],
 f=>[N("นักเรียนคอร์สเย็นเล่าว่าเห็นพระรูปหนึ่งเดินผ่านหน้าค่ายตอนสามทุ่ม ทั้งที่หลวงพ่อจำพรรษาอยู่ในวัด"),C("…พระวัดอื่นมั้ง หรือพระวัดไกลมาบิณฑบาตผิดเวลา ครูว่าอย่าไปคิดมาก แล้วก็… คืนนี้นอนรวมกันนะ")]];
function ghOdd(G,rng){const S=ghSt(G);if(!S.on||gameWeek(G)-(S.lastOdd??-99)<3)return false;if(rng()>=(S.merit<30?.16:S.merit<60?.09:.05))return false;return true;}
function ghOddPlay(done){const S=ghSt(G);S.lastOdd=gameWeek(G);S.oddI=((S.oddI??-1)+1)%GH_ODD.length;save();const R=roster(G).filter(f=>GH_ENTER[f.id]),f=R[Math.floor(Math.random()*R.length)];
  const st=GH_ODD[S.oddI](f?f.name:"").map(s=>s.n==="_f"?(f?GL(f.id,"surprised",s.t):{n:"nar",t:"เด็กคอร์ส: "+s.t}):s);ghPlay([N("— เรื่องแปลกในค่าย —"),...st],done,{bg:"camp_night",look:"casual"});}


/* ================= Phase 3: sitting with Nang Tani at her shrine (friendship, not romance) ================= */
/* once a week, in place of spending time with a fighter; topics never repeat until all are heard; heart scenes at 20/40/70 */
const TT=[
 {k:"green",o:[TN("เจ้าจ้องชุดข้าทำไม… ชุดเขียวนี่ใส่มาตั้งแต่เกิด ข้าเกิดจากต้นกล้วยนะ จะให้ใส่ชุดแดงเหรอ","angry_smile")],
  c:[["สีเขียวเข้ากับคุณดีนะ",3,"…ปากหวานนะเจ้า ข้าไม่หลงหรอก แต่ขอบใจ","shy"],["ลองเปลี่ยนสีบ้างไหม",0,"ถ้าข้าใส่สีเหลือง คนจะคิดว่าข้าเป็นผีกล้วยหอม ข้าไม่ยอม","angry"],["ผมยาวขนาดนั้นสระยังไง",2,"น้ำค้างทุกเช้า ฟรี ไม่ต้องซื้อแชมพู คนเราน่าสงสาร","smile"]]},
 {k:"lotto",o:[TN("ข้าสงสัยมานานแล้ว… ทำไมคนชอบมาขูดต้นกล้วยข้าหาเลข เจ็บนะรู้ไหม","angry")],
  c:[["ขอโทษแทนทุกคนนะ",3,"ฮึ… เจ้าเป็นคนแรกที่ขอโทษแทนคนอื่น แปลกดี","shy"],["แล้วเลขงวดหน้าล่ะ",-1,"เห็นไหม! ถามแต่เลข! …สองตัวท้ายมีเลขเจ็ด ไปเลย","angry_smile"],["ฉันจะทำป้ายห้ามขูด",2,"ทำตัวใหญ่ ๆ นะ แล้วเขียนว่า ‘เจ้าของต้นดุ’","smile"]]},
 {k:"daeng",o:[TN("ครูของเจ้าน่ะ… สวดมนต์ทุกคืนเลยนะ แต่สวดผิดบทครึ่งนึง เมื่อคืนสวดบทกรวดน้ำตอนจะนอน","neutral")],
  c:[["ครูแค่กลัวน่ะ",2,"ข้ารู้ ข้าเลยแกล้งเปิดพัดลมให้ ฮิ ๆ … อ้าว ไม่ควรบอกเหรอ","angry_smile"],["ช่วยสอนบทที่ถูกให้ครูหน่อย",3,"ข้าเป็นผี ไม่ใช่พระ! …แต่เดี๋ยวข้าไปกระซิบข้างหูให้คืนนี้","smile"],["ห้ามแกล้งครูนะ",1,"ไม่แกล้งก็ได้… แค่เปิดพัดลมให้เย็นสบาย","neutral"]]},
 {k:"snack",o:[TN("ขนมต้มที่ถวายเมื่อวาน… ใครทำ มะพร้าวหวานไปหน่อย แต่ข้ากินหมดนะ","smile")],
  c:[["ชอบขนมอะไรที่สุด",2,"ขนมต้ม ข้าวต้มมัด กล้วยบวชชี… เดี๋ยว กล้วยบวชชีไม่เอา มันเหมือนกินญาติ","angry"],["ครั้งหน้าเอากล้วยทอดมาให้",-2,"……เจ้าลองเอากระดูกเจ้าไปทอดดูไหม","scary"],["แล้วน้ำแดงล่ะ",2,"น้ำแดงต้องเย็น ๆ ใส่น้ำแข็งเยอะ ๆ ผีก็ร้อนเป็นนะ","smile"]]},
 {k:"radio",o:[TN("เมื่อคืนข้าฟังวิทยุชุมชนในครัว มีรายการเกมโชว์ คนตอบผิดข้อสองยังได้ยาหม่องกลับบ้าน ข้าหัวเราะจนต้นกล้วยสั่น","smile")],
  c:[["ฉันเคยไปออกรายการนั้นนะ",3,"จริงดิ! ครกใบที่เจ็ดมันตำเองจริงไหม! …ไม่ต้องบอก ข้าไม่อยากรู้ ข้าอยากเชื่อ","shy"],["ผีฟังวิทยุได้ด้วย?",1,"ได้สิ แต่เปลี่ยนคลื่นไม่ได้ เลยต้องฟังลูกทุ่งทั้งคืน","neutral"],["คราวหน้าผมจะโทรหาคุณเป็นตัวช่วย",2,"โทรมาสิ… ข้าไม่มีโทรศัพท์ แต่ข้าจะไปกระซิบข้างหูเจ้า","angry_smile"]]},
 {k:"girls",o:[TN("สาว ๆ ในค่ายเจ้านี่… ข้าดูมานานแล้วนะ บางคนแอบมองเจ้าตอนซ้อมด้วย ข้าเห็นหมด","angry_smile")],
  c:[["ใครเหรอ",1,"ข้าไม่บอกหรอก ข้าเป็นผี ไม่ใช่แม่สื่อ …แต่คนที่ผูกเชือกแดงขาวน่ะ ดูบ่อยที่สุด","smile"],["อย่าไปแกล้งพวกเธอนะ",2,"ข้าไม่แกล้ง ข้าแค่ห่มผ้าให้ตอนหลับ… บางทีก็ถักเปียให้","shy"],["คุณขี้เหงาเหรอ",3,"……เจ้านี่ถามตรงเกินไปนะ","shy"]]},
 {k:"fear",o:[TN("รู้ไหมข้ากลัวอะไรที่สุด","neutral")],
  c:[["เสียงสวดมนต์?",0,"ไม่หรอก ข้าชอบฟังด้วยซ้ำ ถึงครูเจ้าจะสวดเพี้ยนก็เถอะ","smile"],["ปลวก?",2,"…ใช่! มันกินต้นกล้วยข้า! ผีอะไรก็ไม่น่ากลัวเท่าปลวกฝูงใหญ่","scary"],["เลื่อยไฟฟ้า",3,"อย่าพูดคำนั้น… ข้าขนลุก ทั้งที่ข้าเป็นผีแท้ ๆ","angry"]]},
 {k:"moon",o:[TN("คืนพระจันทร์เต็มดวง ข้าแข็งแรงที่สุด ถ้าคืนนั้นมีผีตนไหนมาเพ่นพ่าน ข้าจะเตะให้ตกทุ่งนาเลย","smile")],
  c:[["คุณเตะเป็นด้วยเหรอ",2,"ข้าโดนนักมวยเตะมาเป็นร้อยปี ข้าจำท่าได้หมดแล้ว! จระเข้ฟาดหาง… ฟิ้ว!","angry_smile"],["มาช่วยสอนเด็ก ๆ บ้างสิ",3,"ข้าสอนได้นะ แต่เด็กจะนอนไม่หลับสามคืน","smile"],["อย่าเตะแรงนะ",1,"ไม่แรงหรอก แค่ให้จำไปจนชาติหน้า","neutral"]]},
 {k:"slang",o:[TN("ข้าได้ยินเด็กคอร์สพูดกันว่า “ปังมาก” “ตัวแม่” …แปลว่าอะไร ข้าอยากใช้บ้าง","neutral")],
  c:[["ตัวแม่ แปลว่าเก่งที่สุดในเรื่องนั้น",3,"งั้นข้าคือตัวแม่ผีต้นกล้วยแห่งเชียงใหม่! …พูดถูกไหม ปังไหม","smile"],["อย่าใช้เลย ไม่เหมาะกับผี",0,"เชอะ คนสมัยนี้ยังเอาผีไปทำมีมเลย ข้าก็ต้องตามให้ทัน","angry"],["ปังมาก แปลว่าดีมาก",2,"ศาลข้า… ปังมาก! ฮิ ๆ","shy"]]},
 {k:"kicks",o:[TN("วันนี้เด็กในค่ายเตะต้นกล้วยต้นหลัง… แต่เดินมาไหว้ศาลก่อนด้วย ข้าก็เลยไม่ว่าอะไร","smile")],
  c:[["ฉันบอกทุกคนให้ขออนุญาตก่อนเตะ",3,"…ขอบใจนะ แค่ขอก่อน ข้าก็ให้ได้ทั้งกอ","shy"],["เตะต้นอื่นแทนได้ไหม",1,"เตะได้ แต่อย่าเตะต้นที่กำลังออกปลี เด็กมันจะตกใจ","neutral"],["ซื้อกระสอบทรายเพิ่มดีกว่า",2,"ดี! เอาเงินไปซื้อกระสอบ ต้นกล้วยข้าจะได้มีชีวิตที่สงบ","smile"]]}];
const TH=[
 {at:20,steps:()=>[N("คืนนี้คุณนั่งที่ชานศาลนานกว่าปกติ นางตานีนั่งแกว่งเท้าอยู่บนหลังคาศาล"),
  TN("เจ้ารู้ไหม… กอกล้วยนี้ ใครเป็นคนปลูก","neutral"),MY("ไม่รู้เลย"),
  TN("คุณปู่ของเจ้าเองแหละ ตอนเขายังหนุ่ม ยังไม่มีค่าย ไม่มีกระสอบทราย มีแต่ต้นกล้วยกับความฝัน","smile"),
  TN("ทุกเช้าก่อนเตะ เขาจะยกมือไหว้แล้วพูดว่า ‘ขอยืมต้นนะแม่นาง วันนี้ขอเตะสามร้อยที’ แล้วตอนเย็นก็เอาน้ำมารด","shy"),
  TN("พอเขาตายไป… ไม่มีใครขอข้าอีกเลย เตะอย่างเดียว แล้วก็เอาไปลอยน้ำ","neutral"),
  MY("งั้นตอนที่คุณมาอำทุกคน…"),TN("ข้าแค่อยากให้มีใครจำได้ว่าที่นี่มีคนอยู่… ผีอย่างข้าก็เหงาเป็นนะ","shy"),
  N("ลมพัดใบกล้วยไหวเบา ๆ เหมือนใครกำลังพยักหน้า"),N("💚 ความผูกพันกับนางตานีเพิ่มขึ้น")]},
 {at:40,steps:()=>{const f=roster(G).find(x=>x.injury>0)||roster(G)[0];const nm=f?f.name:"เด็กในค่าย";return [
  N(`คืนนั้น${nm}นอนซมด้วยพิษไข้ คุณเดินไปดูตอนดึก`),N("ข้างฟูก นางตานีนั่งพับเพียบ โบกใบตองเป็นพัดให้ช้า ๆ"),
  TN("ชู่ว์… อย่าเสียงดัง เด็กเพิ่งหลับ","neutral"),MY("ตอนแรกคุณเป็นคนทำให้ทุกคนไข้ขึ้นนะ"),
  TN("ก็ข้ารู้… ตอนนั้นข้าโกรธ ตอนนี้ข้าเลยมาเฝ้าใช้หนี้","shy"),TN("ไข้ลงแล้วนะ เช้านี้กินข้าวต้มได้ อย่าให้ซ้อมหนักล่ะ ไม่งั้นข้าจะมาอำเจ้าแทน","angry_smile"),
  N(`เช้าวันต่อมา${nm}ตื่นมาสดชื่น บอกว่าฝันว่ามีผู้หญิงชุดเขียวร้องเพลงกล่อมทั้งคืน เสียงเพี้ยนนิดหน่อย`),N("💚 ความผูกพันกับนางตานีเพิ่มขึ้น")];}},
 {at:70,steps:()=>[N("คืนลอยกระทง ทั้งค่ายไปงานที่ริมน้ำ คุณเดินกลับมาที่ศาล ถือกระทงขนมปังมาหนึ่งใบ"),
  TN("…กระทงขนมปัง ไม่ใช่กาบกล้วย","shy"),MY("ปีนี้ผมให้ทุกคนใช้ขนมปังหมด ปลากินได้ด้วย"),
  TN("ฮิ ๆ ๆ… เจ้านี่มันบ้าจริง ๆ","smile"),N("นางตานีลอยลงมานั่งข้างคุณ เป็นครั้งแรกที่เธอนั่งใกล้ขนาดนี้ ตัวเธอเย็นเหมือนน้ำค้างตอนเช้า"),
  TN("ข้าเป็นผี เจ้าเป็นคน ข้าอยู่ที่นี่ไปอีกร้อยปี เจ้าอยู่ได้อีกไม่กี่สิบ","neutral"),
  TN("แต่ข้าว่า… เราเป็นเพื่อนกันได้นะ เพื่อนที่จะคอยดูค่ายนี้ไปด้วยกัน จนกว่าเจ้าจะแก่จนเตะต้นกล้วยไม่ไหว","smile"),
  MY("เพื่อนกันนะ"),TN("ดี! งั้นเพื่อนต้องเอาน้ำแดงมาฝากทุกวันพระ ห้ามลืม!","angry_smile"),
  N("ไกล ๆ เสียงพลุดังขึ้นเหนือแม่น้ำ แสงสีเขียวจาง ๆ ลอยขึ้นจากกอกล้วยไปปนกับแสงพลุ"),N("💚 นางตานีเป็นเพื่อนสนิทของคุณแล้ว — เธอจะคุ้มครองค่ายแรงขึ้นอีก")]}];
/* v1.91.331 (Man): Tani's own route past "best friend" — never the harem, the girls never learn of it, no clash with anyone.
   Two more heart scenes (85, 100) end in a status of its own: คู่บุญ (souls bound by merit made together). */
const TH_KB=[
 {at:85,steps:()=>[N("ดึกแล้ว ทั้งค่ายหลับหมด เหลือแต่เสียงจิ้งหรีด คุณเดินมานั่งที่ชานศาลตามความเคยชิน"),
  TN("ยื่นมือมาสิ ข้อมือซ้าย","neutral"),MY("จะทำอะไรเหรอ"),
  N("นางตานีดึงด้ายสีขาวเส้นหนึ่งออกจากชายผ้าสไบ เส้นด้ายเก่าจนเหลืองนวล"),
  TN("สายสิญจน์เส้นสุดท้ายที่ปู่ของเจ้าผูกไว้ที่ต้นกล้วยข้า ข้าเก็บไว้ห้าสิบปีแล้ว","shy"),
  TN("ผูกไว้ ผีตนอื่นจะได้รู้ว่าคนนี้… มีเจ้าที่ดูแลอยู่ ห้ามแตะ","angry_smile"),
  N("มือเธอเย็นเหมือนน้ำค้าง แต่ผูกปมช้ามาก ช้าเหมือนไม่อยากให้เสร็จ"),
  MY("แล้วถ้าเด็ก ๆ ถามล่ะ"),TN("ก็บอกว่าไปวัดมาสิ! เรื่องที่ศาลนี้เป็นเรื่องของเราสองคน คนเป็นไม่ต้องรู้หมดทุกเรื่องหรอก","shy"),
  TN("…เจ้ามานั่งตรงนี้ทุกคืนแบบนี้ ข้าชินแล้วนะ ถ้าวันไหนไม่มา ข้าจะนั่งนับใบกล้วยรอ","neutral"),
  N("สายสิญจน์บนข้อมือเรืองแสงเขียวจาง ๆ ครู่หนึ่ง แล้วก็กลายเป็นด้ายธรรมดา"),N("💚 นางตานีผูกสายสิญจน์ให้คุณ")]},
 {at:100,steps:()=>[N("คืนวันพระ พระจันทร์เต็มดวง คุณถือขันน้ำกับดอกบัวมาที่ศาล ตอนเช้าคุณไปทำบุญที่วัดมาแล้ว"),
  TN("ขันน้ำ… เจ้าจะกรวดน้ำให้ข้าเหรอ","neutral"),
  MY("บุญที่ทำมาทั้งปี ทั้งของค่าย ทั้งของผม ขอให้ถึงคุณ"),
  TN("เจ้าโง่… รู้ไหมว่าผีที่ได้บุญมากพอ เขาไปเกิดใหม่กันได้นะ","shy"),
  N("น้ำไหลจากขันลงโคนต้นกล้วยช้า ๆ แสงสีเขียวรอบตัวนางตานีสว่างขึ้นเรื่อย ๆ จนกอกล้วยทั้งกอเรืองแสง"),
  MY("……คุณจะไปเหรอ"),
  TN("ข้าเลือกได้ และข้าเลือกแล้ว","neutral"),
  TN("ข้าจะอยู่ บุญที่เจ้าให้ ข้าจะเก็บไว้ ทำบุญด้วยกันแบบนี้ไปทุกปี จนกว่าเจ้าจะแก่","smile"),
  TN("คนโบราณเรียกว่าคู่บุญ ทำบุญร่วมกันมา ชาติไหนก็จะได้เจอกันอีก","shy"),
  TN("ชาติหน้าถ้าเจ้าไปเกิดที่ไหน ข้าจะไปเป็นต้นกล้วยหน้าบ้านเจ้า ห้ามเตะนะ! …เตะได้ แต่ต้องขอก่อน","angry_smile"),
  MY("ตกลง คู่บุญ"),
  N("ในค่าย ทุกคนยังหลับสนิท ไม่มีใครรู้ว่าคืนนี้กอกล้วยหลังค่ายสว่างอยู่ทั้งคืน"),
  N("🪷 คุณกับนางตานีเป็นคู่บุญกันแล้ว"),{inject:G=>{ghSt(G).kb=1;return [];}}]}];
/* after คู่บุญ, a talk at the shrine can be one of these */
const TT_KB=[
 {k:"kb_thread",o:[TN("สายสิญจน์ยังอยู่ไหม ให้ข้าดูหน่อย","neutral")],
  c:[["ยังอยู่ ไม่เคยถอดเลย",3,"…ดี ห้ามถอด ข้าผูกปมห้าชั้น ถอดไม่ออกหรอก ฮิ ๆ","shy"],["หลุดไปตอนอาบน้ำ",1,"ว่าไงนะ! …มานี่ ข้าผูกใหม่ให้ คราวนี้เจ็ดชั้น","angry"],["เด็ก ๆ ถามว่าใครผูกให้",2,"แล้วเจ้าตอบว่าอะไร …วัดเหรอ ก็ถูกครึ่งหนึ่งนะ","smile"]]},
 {k:"kb_next",o:[TN("ชาติหน้าเจ้าอยากเกิดเป็นอะไร","neutral")],
  c:[["นักมวยแชมป์โลก",2,"ได้ ข้าจะไปเป็นกระสอบทรายให้ …ไม่เอา เจ็บ ข้าเป็นต้นกล้วยเหมือนเดิมดีกว่า","smile"],["คนเดิมนี่แหละ",3,"…ตอบดีเกินไปแล้ว ข้าไม่รู้จะตอบยังไง","shy"],["ต้นกล้วยข้าง ๆ คุณ",3,"ห้ามเลียนแบบ! …แต่ถ้าปลูกใกล้กันก็ไม่ว่าหรอก","shy"]]},
 {k:"kb_merit",o:[TN("พรุ่งนี้วันพระ เจ้าจะไปวัดไหม","neutral")],
  c:[["ไปสิ เดี๋ยวกรวดน้ำให้",3,"ข้ารออยู่ตรงโคนต้นนะ น้ำเย็น ๆ ข้าชอบ","smile"],["ฝากครูแดงไปแทนได้ไหม",1,"ครูเจ้ากรวดน้ำหกใส่เท้าตัวเองทุกที ไม่เอา เจ้าไปเอง","angry_smile"],["ไปด้วยกันไหม",2,"ผีเข้าวัดได้แค่ถึงประตูนะ …แต่ข้าไปนั่งรอที่ประตูก็ได้","shy"]]}];
function ghTalk(back){const S=ghSt(G);if(!S.shrine||S.mindW===gameWeek(G))return;S.mindW=gameWeek(G);const end=()=>back?back():render();/* v1.91.578 (Man): a mind link, once a week, no longer in place of time with a fighter */S.tb=S.tb||0;S.th=S.th||0;S.tt=S.tt||[];
  const heart=TH.find((h,i)=>i>=S.th&&S.tb>=h.at);
  /* คู่บุญ route: its own counter (S.kh), opens once she is a best friend (3 hearts, the last on Loy Krathong night) */
  if(!heart&&S.th>=3){const kh=TH_KB.find((h,i)=>i>=(S.kh||0)&&S.tb>=h.at);if(kh){S.kh=TH_KB.indexOf(kh)+1;S.tb=clamp(S.tb+3,0,ghCap(G));save();playScene([N("คุณเดินไปนั่งที่ศาลนางตานี"),...kh.steps()],end,{bg:"camp_night",look:"casual",tf:1});return;}}
  if(heart){S.th=TH.indexOf(heart)+1;S.tb=clamp(S.tb+3,0,ghCap(G));save();playScene([N("คุณเดินไปนั่งที่ศาลนางตานี"),...heart.steps()],end,{bg:"camp_night",look:"casual",tf:1});return;}
  const TTx=S.kb?[...TT,...TT_KB]:TT;let pool=TTx.filter(t=>!S.tt.includes(t.k));if(!pool.length){S.tt=[];pool=TTx;}const T=pool[Math.floor(Math.random()*pool.length)];S.tt.push(T.k);save();
  playScene([N("คุณเดินไปนั่งที่ศาลนางตานี จุดธูปหนึ่งดอก แสงสีเขียวค่อย ๆ ลอยลงมานั่งบนชานศาล"),...T.o,
   {choice:T.c.map(([t,v,r,img])=>({t,fx:()=>{S.tb=clamp((S.tb||0)+2+v,0,ghCap(G));save();},then:[TN(r,img)]}))},
   {inject:()=>[N(`💚 ความสนิทกับนางตานี ${S.tb}`)]}],end,{bg:"camp_night",look:"casual",tf:1});}
Object.assign(ACT,{ghtalk:()=>{UI.modal=null;ghTalk();}});
/* she sits at the end of the people list once the shrine stands */
{const _p=peopleHTML;peopleHTML=function(){const h=_p();const S=G&&G.gh;if(!S||!S.shrine)return h;const tb=S.tb||0;
  return h+`<div class="pcard ghcard"><img class="face" src="${taniFace()}" alt=""><div><b>นางตานี</b><small>เจ้าที่ประจำค่าย · ความสนิท ${tb}/100${S.kb?" · 🪷 คู่บุญ":S.th>=3?" · เพื่อนสนิท":""}</small></div>
   <button class="btn sm primary" data-act="ghtalk" ${S.mindW===gameWeek(G)?"disabled":""}>ไปนั่งคุยที่ศาล</button></div>`;};}


/* ================= Phase 4 (v1.91.144, Man): a three-year Tani arc, then a merit-keeping loop =================
   Year 1 after she wakes — chaos: Tani and the Lent ghosts haunt; no shrine yet; ends with the dark-moon brawl where Tani "doesn't help".
   Year 2 — merit: Luang Pho's advice, finding the spot, the teak, Tani's test, then the shrine (฿60,000).
   Year 3 — closeness: deeper talks, her blossom day, Loy Krathong together, the Lent truce with the four ghosts.
   After that — a loop: keep merit up or her shrine gathers dust and she sulks (and haunts) until you make it up to her. */
const ghYear=G=>{const S=ghSt(G);if(S.ys==null)S.ys=S.shrine?Math.max(1,(G.season||1)-1):S.wakeAbs?Math.floor((S.wakeAbs-1)/52)+1:(G.season||1);return Math.max(1,(G.season||1)-S.ys+1);};
const pk=x=>Array.isArray(x)?x[Math.floor(Math.random()*x.length)]:x;
const LPS=t=>({n:"npc",who:LP,img:"luangpho",t});

/* --- more variety for every repeating beat --- */
GH_OPEN.push(
 [N("ตีสามตรง นาฬิกาในครัวเดินถอยหลังสองทีแล้วหยุดนิ่ง"),N("ผ้าห่มของคุณถูกดึงลงไปทีละนิด ทีละนิด เหมือนมีใครอยากชวนตื่น")],
 [N("ฝนตกปรอย ๆ ทั้งคืน แต่หยดน้ำบนหน้าต่างไหลขึ้นข้างบน"),N("เงาใบกล้วยบนผนังห้องค่อย ๆ ยืดยาวจนกลายเป็นมือผู้หญิง")],
 [N("คุณฝันว่านั่งกินข้าวเหนียวกับครูแดง ครูแดงหันมายิ้ม ใบหน้าค่อย ๆ กลายเป็นสีเขียว"),N("“ฮิ ๆ ล้อเล่น ข้าเอง” เสียงผู้หญิงดังออกมาจากปากครูแดง")],
 [N("ลมเย็นวาบผ่านต้นคอ ทั้งที่หน้าต่างปิดสนิท พัดลมเพดานหมุนช้า ๆ ทั้งที่ไม่ได้เสียบปลั๊ก"),N("ปลายเตียงมีกาบกล้วยวางเรียงสามแผ่น เขียนด้วยดินสอพองว่า 3… 2… 1…")]);
GH_TANI_LINE[0].push("ข้าเห็นเจ้าตอนกลางวันนะ… ใส่รองเท้าแตะเดินผ่านกอกล้วยข้า ไม่ยกมือไหว้สักคำ","คืนนี้จันทร์ยังไม่เต็มดวง แต่อารมณ์ข้าเต็มร้อย");
GH_TANI_LINE[1].push("นักมวยเจ้าเตะต้นข้าสามร้อยที คืนนี้ข้าเอาคืนสามร้อยหนึ่งที","ครูเจ้าสวดมนต์ทุกคืน… สวด ‘ภะคะวา’ เป็น ‘ภะคะวาว’ ข้าหัวเราะจนเกือบหลุดจากต้น");
GH_TANI_LINE[2].push("เจ้าทำบุญเยอะขึ้นนะ ข้ารู้… แต่ข้ายังต้องมาตามหน้าที่ ผีก็มีภาระงาน","ข้ามาคืนนี้… เผื่อเจ้าเหงา ไม่ใช่ข้าเหงานะ");
const GH_SULK=["ศาลข้าฝุ่นเกาะสามนิ้ว! ขนมต้มชิ้นสุดท้ายแข็งเป็นหินแล้ว ข้างอน!","บุญค่ายเจ้าตกจนข้าหิว ผีหิวก็โหดได้นะ","ข้าไม่ได้มาอำเพราะโกรธหรอก… มาเพราะคิดถึงขนมต้มต่างหาก"];
const MORE_W={kati:["กะทิฝันอีกแล้ว! คราวนี้ผีชุดเขียวขอแลกท่าเตะกับกะทิ กะทิสอนจระเข้ฟาดหางให้ไปแล้ว…","กะทิชนะผีเป็นครั้งที่เท่าไหร่แล้วนะ นับไม่ทัน ผู้จัดการช่วยจดให้หน่อย!"],
 mali:["มะลิชนะค่ะ! แล้วผีเขาก็ลูบหัวมะลิก่อนไปด้วย… มะลิควรดีใจหรือกลัวคะ","มะลิฝันว่าชนะผี แล้วเลี้ยงชานมผีด้วย ผีบอกว่าหวานไป"],
 rin:["ฉันชนะอีกแล้วค่ะ สถิติตอนนี้ชนะผีมากกว่าแพ้ น่าจะตีพิมพ์ได้ …ล้อเล่น ไม่มีวารสารไหนรับ","ในฝันฉันใช้แผนรักษาระยะ ผีปรับตัวไม่ทัน ข้อมูลดีมาก จดไว้แล้วค่ะ"],
 ploy:["พลอยชนะ ผีถึงกับก้มหัวให้ …พลอยก็ก้มหัวคืน มารยาทค่ะ","อีกแล้วเหรอคะ… ชนะก็ชนะ พลอยขอนอนต่ออีกชั่วโมง"],
 fah:["ฟ้าชนะผีอีกแล้ว เบื่อจัง ผีในเชียงใหม่ไม่มีตัวที่เก่งกว่านี้เหรอ","ฟ้าถ่ายรูปคู่กับผีไว้ในฝันด้วย แต่ตื่นมาแบตหมด เซ็ง"],
 prod_B:["ชนะอีกแล้ว… ฉันเริ่มสนุก เรื่องผีไม่น่าสนุกขนาดนี้เลย","ปรับอัลกอริทึมใหม่ ชนะผีในยกเดียว ประสิทธิภาพเพิ่ม 34 เปอร์เซ็นต์ …ฉันนับหมัดเองนะ ไม่ได้ประมวลผล"],
 _:["ชนะผีอีกแล้ว ตอนนี้ไม่กลัวแล้ว แค่ง่วง"]};
const MORE_L={kati:"ฮัดชิ่ว… กะทิแพ้เพราะผีจั๊กจี้! มันขี้โกง!",mali:"มะลิไม่สบายค่ะ… ฝันว่าผีจับมะลิถักเปีย ผมพันกันทั้งคืนเลย",rin:"ฉันไข้ขึ้นค่ะ …ในฝันผีอ่านเกมฉันออก ฉันต้องดูเทปตัวเองใหม่",
 ploy:"พลอยไม่สบายค่ะ อย่าถามว่าเพราะอะไร",fah:"ฮัดชิ่ว… ไม่ต้องสงสารฟ้า ฟ้าแค่ปล่อยไก่ในฝัน",prod_B:"…ระบบเข้าโหมดซ่อมบำรุง …ไม่ใช่ ไข้ขึ้นจริง ๆ ขอพักหนึ่งสัปดาห์",_:"ไข้ขึ้นเลย… ฝันว่าผีเตะเบาแต่แม่น"};
const MORE2={kati:["เมื่อคืนกะทิต่อย{g}จนร้องขอชีวิต! …ผีมีชีวิตไหมนะ","{g}มันโกง! ลอยหนีตลอด กะทิตามไม่ทัน ฮัดชิ่ว"],mali:["มะลิชนะ{g}ค่ะ! แต่หลับตาชกตลอดเลย ไม่รู้โดนตรงไหนบ้าง","มะลิไข้ขึ้นค่ะ… {g}น่ากลัวกว่าที่คิด"],
 rin:["{g}มีจุดอ่อนที่การ์ดซ้ายค่ะ ฉันจดไว้แล้ว","ฉันวิเคราะห์{g}ผิดค่ะ… ไข้ขึ้นด้วย สองต่อ"],ploy:["{g}ไม่ใช่คู่มือของพลอย","…{g}โชคดี พลอยยังไม่ได้ทานข้าวเย็น"],
 fah:["{g}เหรอ ฟ้าจำชื่อไม่ได้ด้วยซ้ำ ชนะง่ายเกิน","ฟ้าไม่ได้แพ้{g}นะ ฟ้าแค่อยากพัก"],prod_B:["{g} ถูกกำจัด เพิ่มลงฐานข้อมูลแล้ว …ฐานข้อมูลคือสมุดวาดรูปของฉันเอง","ข้อผิดพลาด… {g} อยู่นอกขอบเขต …ท่ามันจำยากจริง ๆ"],
 _:["ชนะ{g}แล้ว ไม่อยากเจออีกเลย","แพ้{g}มา ตัวร้อนจี๋เลย"]};
for(const k of Object.keys(GH_MORN)){const M=GH_MORN[k];M.w=[M.w,...(MORE_W[k]||[])];M.l=[M.l,MORE_L[k]].filter(Boolean);}
for(const k of Object.keys(GH_MORN2)){const M=GH_MORN2[k],X=MORE2[k];if(X){M.w=[M.w,X[0]];M.l=[M.l,X[1]];}}
GH_GOPEN.krasue.push(N("ในฝัน เวทีลอยอยู่กลางอากาศ หัวผู้หญิงยิ้มหวานลอยมาเกาะเสามุมน้ำเงิน ไส้วิบวับเหมือนไฟประดับงานวัด"),N("ในฝัน หัวลอย ๆ หัวเราะคิกคักวนรอบหัวคุณสามรอบ ก่อนลงไป… ลอยอยู่ตรงมุมน้ำเงิน"));
GH_GOPEN.krahang.push(N("ในฝัน กระด้งสองใบร่อนลงบนเวที สากตำข้าวปักอยู่กลางเวทีเหมือนธง"),N("ในฝัน ชายร่างผอมกระพือกระด้งจนฝุ่นเวทีฟุ้ง “พึ่บ! พั่บ!” เป็นการวอร์มอัพ"));
GH_GOPEN.mabong.push(N("ในฝัน ม้าสีดำวิ่งวนรอบเวทีสามรอบ แล้วกระโดดข้ามเชือกเข้ามาตั้งการ์ด"),N("ในฝัน เสียง “ฮี้!” ดังจนเชือกเวทีสั่น ผีม้าบ้องยกขาหน้าทำท่าไหว้ครู"));
GH_GOPEN.phiphong.push(N("ในฝัน กลิ่นปลาร้าโชยมาก่อนตัว แสงส้มลอดออกจากรูจมูกส่องเวทีเหมือนไฟฉาย"),N("ในฝัน มุมน้ำเงินมืดสนิท มีแค่จุดไฟสีส้มสองจุดกะพริบ… ไม่สิ นั่นรูจมูก"));
const ghSight2={
 krasue:[f=>[N("คืนนี้ดวงไฟสีม่วงลอยมาเกาะราวตากผ้าหลังค่าย ส่องผ้าขาวม้าครูแดงอย่างสนใจ"),{n:"_f",t:"ผู้จัดการ… กระสือมาเลือกเสื้อผ้าเหรอคะ"},C("ห้ามเอาผ้าขาวม้าครูไป! ผืนนั้นครูใช้มาสิบปี!"),N("เช้ามาผ้าขาวม้าครูแดงหายไป ทิ้งรอยไหม้เป็นรูปหัวใจไว้บนราวตากผ้า")],
  f=>[N("ไฟสีม่วงลอยวนรอบกอกล้วยสามรอบ แล้วหยุดนิ่งเหมือนรอคำเชิญ"),{n:"_f",t:"ได้ยินเสียงผู้หญิงสองคนเถียงกันเรื่องที่ตากผ้าค่ะ… ผีสองตนทะเลาะกันเหรอ"},C("ปีนี้ดีขึ้นนะ อย่างน้อยเขาเถียงกันเอง ไม่มาอำเรา")]],
 krahang:[f=>[N("กลางดึกมีกระด้งใบหนึ่งร่อนตกลงกลางลานค่าย เขียนว่า ‘ขอบคุณที่ให้ยืม’"),{n:"_f",t:"เขาคืนของด้วย… มีมารยาทกว่าคนบางคนอีกค่ะ"},C("ป้าแต๋วได้กระด้งคืนแล้ว แต่สากยังไม่คืนนะ!")],
  f=>[N("คืนนี้เสียงพึ่บพั่บบนหลังคามาเป็นจังหวะเพลงสะระหม่า"),{n:"_f",t:"กระหังซ้อมบินตามจังหวะปี่กลองเหรอ… หรือเขาจะมาเรียนมวย"},C("ถ้าจะมาเรียนก็จ่ายค่าคอร์สด้วย คอร์สละพันห้า")]],
 mabong:[f=>[N("คืนนี้เสียงกีบเท้าวนรอบค่ายแค่สองรอบ แล้วหยุดอยู่หน้าลานซ้อม"),{n:"_f",t:"เขามาดูเราซ้อมวิ่งหรือเปล่าคะ เมื่อเช้าเหมือนมีคนวิ่งตามหลังมาตลอด"},C("ผีม้าบ้องวิ่งเร็วนะ ถ้ามันไม่ใช่ผี ครูจะชวนมาเป็นคู่ซ้อมวิ่ง")],
  f=>[N("รอยกีบเท้าเต็มลานซ้อมตอนเช้า เรียงเป็นตัวอักษรว่า ‘แข่งไหม’"),{n:"_f",t:"ผีท้าแข่งวิ่ง… ใครจะไปรับคะ"},C("ไม่มีใครไปทั้งนั้น! …ครูขอคิดก่อน รางวัลเท่าไหร่")]],
 phiphong:[f=>[N("ไหปลาร้าในครัวถูกย้ายไปซ่อนบนหลังตู้ แต่เช้ามาก็ยังหายไปครึ่งไหเหมือนเดิม"),{n:"_f",t:"ผีโพงปีนตู้ได้ด้วย…"},C("ปีหน้าครูจะหมักสองไห ไหนึงให้ผี ไหนึงให้คน")],
  f=>[N("แสงสีส้มเล็ก ๆ ลอยมาหยุดหน้าครัว ทิ้งไหปลาร้าใบจิ๋วไว้หน้าประตู"),{n:"_f",t:"เขาเอาปลาร้ามาคืน… หรือเอามาฝาก กลิ่นหอมกว่าของเราอีกค่ะ"},C("ผีโพงหมักปลาร้าเก่งกว่าครู… ครูไม่ยอม ปีหน้าแข่งกัน")]]};
GH_ODD.push(
 f=>[N("ป้าแต๋วเล่าว่าเห็นเงาคนเตะต้นกล้วยตอนตีสาม พอส่องไฟดู ต้นกล้วยกำลังเตะเงาคนกลับ"),C("…ป้าแต๋วดื่มเหล้าขาวไปกี่จอกครับ")],
 f=>[N("เช้านี้รองเท้านักมวยทุกคู่ในค่ายถูกจัดเรียงหันหัวออกนอกประตู"),{n:"_f",t:"ใครจัดคะ เรียบร้อยมาก"},C("เขาว่ารองเท้าหันออกคือไล่แขก… หรือเขาแค่ขยัน")],
 f=>[N("กระสอบทรายลูกกลางแกว่งเองเบา ๆ ทั้งคืน เหมือนมีคนชกเป็นจังหวะ"),C("ถ้าผีซ้อมด้วย ครูคิดค่าเช่าอุปกรณ์นะ")],
 f=>[N("เช้านี้ในกระป๋องน้ำมันมวยมีกลีบดอกมะลิลอยอยู่สามกลีบ"),{n:"_f",t:"หอมดีค่ะ ใครใส่"},C("ไม่มีใครใส่… ทาไปเถอะ หอมดี")],
 f=>[N("ทีวีในห้องพักเปิดเองตอนตีหนึ่ง เปิดช่องมวยย้อนหลังไฟต์เก่า ๆ"),C("ไฟต์นี้ครูชกเองนี่หว่า! ใครอยากดูครูสมัยหนุ่ม ยกมือ")],
 f=>[N("หมาข้างค่ายนั่งหันหน้าเข้ากอกล้วย กระดิกหางทั้งคืน"),{n:"_f",t:"เขาเห็นใครหรือเปล่าคะ"},C("หมามันรู้ ใครใจดี มันก็กระดิกหางให้")],
 f=>[N("ไฟในห้องน้ำกะพริบเป็นจังหวะ สั้น-ยาว-สั้น"),{n:"_f",t:"มอร์สโค้ดเหรอคะ"},C("ครูอ่านไม่ออก แต่น่าจะแปลว่า ‘เปลี่ยนหลอดได้แล้ว’")],
 f=>[N("ใบตองห่อข้าวเหนียวทุกห่อเช้านี้ถูกพับเป็นรูปนก"),C("…ฝีมือใครก็ขอบใจ สวยดี แต่ข้าวเหนียวหายไปห่อนึงนะ")],
 f=>[N("เด็กคอร์สเช้าบอกว่ามีพี่ผู้หญิงชุดเขียวมาช่วยจับเป้าให้ เตะแล้วมือไม่สะเทือนเลย"),C("ค่ายเราไม่มีครูผู้หญิงชุดเขียว… ช่างเถอะ ขอบใจเขาด้วย")],
 f=>[N("เสียงกริ่งจักรยานดังหน้าค่ายตอนเที่ยงคืน ไม่มีจักรยานสักคัน"),{n:"_f",t:"ไปรษณีย์ส่งของดึกจังเลย"},C("ไปรษณีย์ไม่ส่งตอนเที่ยงคืน… ไปนอนเถอะ")],
 f=>[N("กระจกห้องแต่งตัวมีรอยลิปสีเขียวเขียนว่า ‘ทาครีมกันแดดด้วย’"),{n:"_f",t:"ผีห่วงผิวเราด้วยเหรอคะ"},C("ผีบ้านเราใจดีนะ แค่ปากหนัก")]);

/* --- Luang Pho's Lent visits change with the years --- */
{const go=EVENTS.find(e=>e.id==="gh_lp_go"),bk=EVENTS.find(e=>e.id==="gh_lp_back");const g1=go.steps,b1=bk.steps;
 go.steps=[{inject:G=>{const y=ghYear(G);return y<=1?g1:y===2?[N("เข้าพรรษาอีกปี หลวงพ่อยิ้มให้ตั้งแต่ไกล"),LPS("ปีนี้โยมทำบุญดีขึ้นนะ อาตมาเห็น… แต่ของไม่ดีมันยังมาอยู่ ปีที่แล้วมันจำทางได้"),C("ครูซื้อหนังสือสวดมนต์เล่มใหม่แล้วครับหลวงพ่อ ตัวหนังสือใหญ่"),LPS("ดีโยม จะได้ไม่สวดชยันโตตอนจะนอนอีก"),N("🌙 เข้าพรรษา: หลวงพ่อจำพรรษาในวัด ผีตนอื่นจะมาบ่อย")]
   :y===3?[N("เข้าพรรษาปีนี้ หลวงพ่อแวะยืนหน้าศาลนางตานีนานกว่าทุกปี"),LPS("พรรษานี้อาตมาไม่ห่วงแล้ว ค่ายนี้มีคนเฝ้าที่ดีอยู่"),C("หลวงพ่อรู้จักเธอดีกว่าครูอีกนะครับ"),LPS("อาตมาเห็นเขามาตั้งแต่ปู่ของผู้จัดการยังหนุ่ม… ตอนนั้นเขายังยิ้มเก่ง"),N("🌙 เข้าพรรษา: ผีตนอื่นจะมาบ่อย")]
   :[N("เข้าพรรษาอีกปีแล้ว ทั้งค่ายแห่เทียนพรรษาไปวัดเหมือนทุกปี"),LPS(pk(["บุญก็เหมือนน้ำมันมวยนะโยม ทาทุกวันถึงจะอุ่น หยุดทาเมื่อไหร่ก็เย็น","อาตมาจำพรรษาสามเดือน โยมก็รักษาบุญค่ายไว้สามเดือนนะ ของไม่ดีมันรู้ว่าช่วงนี้พระไม่ออกจากวัด","ปีนี้ช่วยเตือนครูแดงด้วย สวดมนต์ได้ แต่อย่าสวดดังเกินเที่ยงคืน ชาวบ้านเขาร้องเรียนมา"])),N("🌙 เข้าพรรษา: ผีตนอื่นจะมาบ่อย")];}}];
 bk.steps=[{inject:G=>{const y=ghYear(G),S=ghSt(G);return y<=1?b1:[N("ออกพรรษา ตักบาตรเทโวแต่เช้า"),LPS(S.shrine?pk(["พรรษานี้ศาลข้างกอกล้วยของโยมคึกคักนะ อาตมาได้ยินเสียงหัวเราะทุกคืน","ได้ยินว่าเจ้าที่ของโยมไล่ผีโพงตกคูน้ำไปสองรอบ… ดีแล้ว ปลาร้าจะได้ไม่หาย"]):(S.merit>=50?"ออกพรรษาแล้ว อาตมาออกจากวัดได้แล้ว… อีกไม่กี่วันจะแวะไปที่ค่าย มีเรื่องกอกล้วยจะคุยด้วย":"ออกพรรษาแล้วโยม อาตมาอยากช่วยเรื่องกอกล้วยนะ แต่บุญค่ายโยมยังน้อย ทำบุญให้ถึงห้าสิบก่อน แล้วอาตมาจะไปหา")),C("ครับหลวงพ่อ")];}}];}

/* --- weekly arc state --- */
{const _w=ghWeekly;ghWeekly=function(G){const S=ghSt(G),was=S.shrineOK;_w(G);if(!S.on)return;const y=ghYear(G);
  if(S.sq==null)S.sq=S.shrine?5:S.shrineOK>=2?1:0; /* saves from before the quest */
  const lpOK=S.merit>=50&&(y>=3||(y===2&&G.week>GH_LENT()[1])); /* v1.91.144: Luang Pho comes once the year-2 Lent is over */
  if(!was&&S.shrineOK&&!lpOK)S.shrineOK=0;
  if(!S.shrineOK&&lpOK)S.shrineOK=1;
  if(S.stage<1&&(S.wins>=2||S.haunts>=3))S.stage=1;if(S.stage<2&&S.wins>=4&&S.haunts>=5)S.stage=2;
  if(S.shrine){S.lowW=S.merit<25?(S.lowW||0)+1:0;if(!S.sulk&&S.lowW>=3)S.sulk=1;if(S.sulk===1&&S.merit>=45)S.sulk=2;}};}
{const _d=ghHauntDue;ghHauntDue=function(G,rng){const S=ghSt(G);if(S.on&&S.shrine&&S.sulk===1){if(gameWeek(G)-S.last<GH_CD)return false;return rng()<.45;}return _d(G,rng);};}
/* the shrine needs the year-2 quest; the teak is a camp action */
GH_ACT.wood={name:"สั่งไม้สักทำศาลจากช่างไม้เมืองแพร่",desc:"ขั้นที่ 2 ของเควสต์ศาลนางตานี",cost:15000,merit:3};
CAMP_ACTIONS.gh_wood={name:GH_ACT.wood.name,desc:GH_ACT.wood.desc,cost:15000,get hidden(){return typeof G==="undefined"||!G||!ghSt(G).on||ghSt(G).sq!==2;}};
{const A=CAMP_ACTIONS.gh_shrine;Object.defineProperty(A,"hidden",{get(){if(typeof G==="undefined"||!G)return true;const S=ghSt(G);return !S.on||S.shrine||(S.sq||0)<4;}});}
{const _d=doCampAction;doCampAction=function(G,k){const n=_d(G,k);if(n!=null&&k==="gh_wood"){const S=ghSt(G);S.sq=3;S.sqAbs=gameWeek(G);save();return "ช่างไม้แพร่ส่งไม้สักมาทั้งคันรถ ครูแดงต่อราคาจนช่างเกือบร้องไห้ · ขั้นต่อไป: นางตานีจะมาทดสอบใจคุณในฝัน";}return n;};}

/* --- a generic dream duel for the big nights --- */
function ghDuel(o,cb){const f=G.F[o.fid];const S=ghSt(G),save0=S.merit;if(o.adj)S.merit=clamp(S.merit-(o.adj*20),0,GH_MAX);const qid=ghFoe(G,o.kind,f);S.merit=save0;
  const a=o.tani?ghAlly(G,f):f.id,clean=()=>{delete G.F[qid];if(o.tani)delete G.F[a];};
  if(!o.live){const F=quickFight(G.F[a],G.F[qid],(G.seed^0x5ee)+gameWeek(G)*17+o.kind.length,o.rounds||GH_ROUNDS);clean();cb(dmWinFrom(F)==="A");return;}
  const bk={id:"bduel"+gameWeek(G)+o.kind,a,b:qid,week:G.week,tier:"gnight",rounds:o.rounds||GH_ROUNDS,ev:1,dream:1,ctrl:o.tani?true:ghCtrl(G,0),waiDone:true,bg:o.bg||"bg_dream.webp"};ghCtrlToast(bk);
  try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;clean();cb(!!(F&&F.result&&F.result.win==="A"));});}
const CHOOSE=(t1,t2)=>({choice:[{t:t1,fx:()=>{UI.ghLive=1;}},{t:t2,fx:()=>{UI.ghLive=0;}}]});
const MORNING=()=>({n:"nar",t:"— เช้าวันต่อมา —",bg:"camp",show:[]});

/* --- story beats across the three years (weekly extras) --- */
{const _s=ghStory;ghStory=function(done){const S=ghSt(G);if(!S.on)return false;const y=ghYear(G),L=GH_LENT(),R=roster(G).filter(f=>!f.injury);
  /* year 1 finale: the dark-moon brawl after Lent */
  if(!S.f1&&!S.shrine&&S.haunts>=2&&G.week>L[1]&&(y>=2||Object.keys(S.ogSeen||{}).length>=1)&&R.length){S.f1=1;save();const f=ghPickFighter(G)||R[0];
    ghPlay([N("คืนเดือนดับหลังออกพรรษา ไฟทั้งค่ายดับพร้อมกันตอนเที่ยงคืน"),{n:"nar",t:"ในฝัน ทั้งค่ายยืนอยู่บนเวทีต้นกล้วย รอบเวทีมีแสงม่วง แสงส้ม เสียงกีบเท้า และเสียงพึ่บพั่บ… ผีทั้งสี่ตนมากันพร้อมหน้า",bg:"dream"},
     {n:"npc",who:"ผีม้าบ้อง",t:"ฮี้! ค่ายนี้บุญเยอะเกินไปแล้ว พวกข้าจะมาเหยียบให้แบนทั้งค่าย!"},TN("…ใครจะเหยียบอะไรนะ","scary"),
     N("แสงเขียวพุ่งลงมาขวางกลางเวที นางตานียืนกอดอก ผมยาวสยายเต็มเวที"),TN("ที่ตรงนี้ข้าจองไว้อำคนเดียว! พวกบ้านนอกไปอำที่อื่น!","angry"),
     MY("(…เธอออกมายืนข้างหน้าพวกเราอีกแล้ว)"),TN(`ไม่ได้ปกป้อง! ข้าแค่หวงที่! …เจ้าม้าบ้าตัวนั้นข้าจัดการเอง ${f.name}คุมตัวเล็ก ๆ ไว้ให้ข้าที`,"angry_smile"),
     CHOOSE("ยืนมุมให้นางตานีสู้กับผีม้าบ้อง","ท่องอิติปิโส ให้ผลออกเอง")],()=>{const live=UI.ghLive;UI.ghLive=null;
      gnBout({k:"mabong",adj:.4,live,bg:"bg_dream.webp"},win=>{S.stage=Math.max(S.stage,2);save();
        ghPlay([N(win?"ผีม้าบ้องวิ่งหนีออกนอกค่าย ร้องฮี้ไปตลอดทาง ผีอีกสามตนแตกฮือตามไป":"ผีม้าบ้องถีบนางตานีกระเด็น แต่เธอลุกขึ้นมาฟาดกาบกล้วยอีกที จนมันวิ่งหนี"),
          TN(win?"ฮึ… ที่ตรงนี้ของข้า จำไว้":"เห็นไหม ไม่มีข้าพวกเจ้าแย่แน่",win?"angry_smile":"angry"),
          TN("อย่าคิดว่าข้าช่วยนะ… แต่ถ้าปีหน้าพวกเจ้าทำบุญดีพอ ข้าอาจจะคิดเรื่องย้ายไปอยู่ที่ที่มีหลังคา","shy"),
          GMOFF(),MORNING(),C("เมื่อคืนครูฝันว่านางตานีช่วยเรา… ครูว่าปีหน้าเราต้องทำบุญจริงจังแล้ว"),
          N("📜 ปีแรกกับนางตานีจบแล้ว — ปีหน้า: ผ่านพรรษาปีที่สองไปให้ได้ ถ้าบุญค่ายถึง 50 หลังออกพรรษา หลวงพ่อจะมาช่วยเรื่องศาล")],done,{bg:"dream",look:"casual"});});},{bg:"dream_room",look:"casual"});return true;}
  /* year 2: the shrine quest — Luang Pho (old beat, now sq=1), the spot, the teak (camp action), Tani's test */
  if(S.sq===1&&gameWeek(G)-(S.sqAbs||0)>=1){S.sq=2;S.sqAbs=gameWeek(G);save();
    playScene([N("ครูแดงถือตลับเมตรเดินวนรอบค่ายตั้งแต่เช้า จะหาที่ตั้งศาล"),C("ผู้จัดการว่าตรงไหนดี ครูว่าต้องถามเจ้าของบ้านด้วย…"),
     {choice:[{t:"ข้างกอกล้วย ใต้ต้นที่ใหญ่ที่สุด",nk:1,then:[N("ใบกล้วยไหวเบา ๆ ทั้งกอ ทั้งที่ไม่มีลม"),C("…ครูว่าเขาพยักหน้านะ")]},
      {t:"ข้างเวทีมวย จะได้ดูไฟต์ทุกวัน",nk:1,then:[N("ตลับเมตรของครูแดงม้วนกลับเองดังแปะ หนีบนิ้วครูเต็ม ๆ"),C("โอ๊ย! …ไม่เอาเวทีก็ได้ ข้างกอกล้วยแล้วกัน")]},
      {t:"ข้างครัว ของถวายจะได้ร้อน ๆ",nk:1,then:[N("กลิ่นกล้วยทอดจากครัวโชยมา แล้วกระทะก็คว่ำเองหนึ่งใบ"),C("…ข้างครัวมีกล้วยทอด เขาคงไม่ปลื้ม ข้างกอกล้วยแล้วกัน")]}]},
     N("🏮 เควสต์ศาลนางตานี: ได้ที่ตั้งศาลแล้ว — ขั้นต่อไป สั่งไม้สักจากแพร่ (กิจกรรมค่าย)")],done,{bg:"camp",look:"casual"});return true;}
  if(S.sq===3&&gameWeek(G)-(S.sqAbs||0)>=1){S.sqAbs=gameWeek(G);let ok=0;const Q=(_,o)=>({choice:o.map(([t,good,reply,img])=>({t,fx:()=>{if(good)ok++;},then:[TN(reply,img)]}))});save();
    ghPlay([N("คืนที่ไม้สักมาถึงค่าย คุณฝันเห็นนางตานีนั่งไขว่ห้างอยู่บนกองไม้"),TN("จะสร้างบ้านให้ข้าเหรอ… ข้าต้องรู้ก่อนว่าเจ้ารู้จักข้าแค่ไหน ตอบมาสามข้อ","angry_smile"),
     TN("ข้อหนึ่ง ของถวายที่ข้าชอบที่สุดคืออะไร","neutral"),Q(0,[["ขนมต้ม",1,"ถูก… มะพร้าวต้องหวานน้อยนะ","smile"],["กล้วยทอด",0,"……เจ้าอยากโดนอำอีกสามปีใช่ไหม","scary"],["พิซซ่า",0,"พิซซ่าคืออะไร… ฟังดูไม่ใช่ของผี","angry"]]),
     TN("ข้อสอง ผ้าที่ควรผูกต้นข้า","neutral"),Q(1,[["ผ้าแพรสามสี",1,"ใช่… สีเขียว เหลือง ชมพู สวยที่สุด","shy"],["ผ้าขาวม้าครูแดง",0,"ผ้าผืนนั้นกลิ่นน้ำมันมวยสิบปี ไม่เอา!","angry"],["ริบบิ้นสีชมพูลายหัวใจ",0,"…ไม่เลวนะ แต่ไม่ใช่","angry_smile"]]),
     TN("ข้อสุดท้าย… ทำไมเจ้าถึงอยากตั้งศาลให้ข้า","neutral"),Q(2,[["อยากขอบคุณ และขอโทษเรื่องต้นกล้วย",1,"…ตอบดีกว่าที่ข้าคิดไว้","shy"],["อยากได้เลขเด็ด",0,"ข้ารู้อยู่แล้ว! คนทั้งหมู่บ้านก็คิดแบบนี้","angry"],["เพราะกลัวผี",0,"กลัวแล้วสร้างบ้านให้ผีเนี่ยนะ… ตรรกะคนนี่แปลกจริง","angry_smile"]]),
     {inject:()=>{if(ok>=2){S.sq=4;save();return [TN(`ถูก ${ok} ข้อ… ผ่าน! สร้างศาลให้ข้าได้ แต่ทาสีเขียวนะ ห้ามสีอื่น`,"smile"),GMOFF(),N("🏮 ผ่านบททดสอบ — ปลดล็อก “ตั้งศาลนางตานี” ในกิจกรรมค่าย")];}
       return [TN(`ถูกแค่ ${ok} ข้อ… ไปทำความรู้จักข้าให้มากกว่านี้ แล้วค่อยมาใหม่`,"angry"),GMOFF(),N("นางตานีจะมาทดสอบอีกครั้งในอีกไม่กี่สัปดาห์")];}}],done,{bg:"dream",look:"casual"});
    S.sqAbs=gameWeek(G)+1;return true;} /* sq stays 3 unless she passes you inside the scene; a retry comes two weeks on */
  /* the shrine is neglected: she sulks, then makes up once merit comes back */
  if(S.sulk===2){S.sulk=0;S.lowW=0;save();playScene([N("ฝุ่นบนศาลถูกเช็ดจนเงา ขนมต้มชุดใหม่ยังอุ่น น้ำแดงใส่น้ำแข็งเต็มแก้ว"),TN("…ฮึ ค่อยยังชั่ว","angry_smile"),TN("ไม่ได้หายงอนเพราะขนมนะ หายงอนเพราะเจ้ากลับมาจำข้าได้","shy"),N("🏮 นางตานีหายงอนแล้ว — กลับมาคุ้มครองค่ายเหมือนเดิม")],done,{bg:"camp_night",look:"casual"});return true;}
  /* year 3 finale: the Lent truce — your fighter, then Tani against the phi phong elder */
  if(!S.f3&&S.shrine&&y>=3&&G.week>L[1]&&R.length){S.f3=1;S.f3Abs=gameWeek(G);save();const f=ghPickFighter(G)||R[0];let w1=false;
    ghPlay([N("ออกพรรษาปีที่สาม คืนนั้นลมแรงผิดปกติ ใบกล้วยทั้งกอส่งเสียงเหมือนคนกระซิบพร้อมกันเป็นร้อยคน"),{n:"nar",t:"ในฝัน ผีต่างถิ่นสี่ตนยืนเรียงหน้ากระดานบนเวที ตรงกลางคือผีโพงตัวใหญ่ที่ไม่เคยเห็นหน้า แสงจากจมูกสว่างจนแสบตา",bg:"dream"},
     {n:"npc",who:"ผีโพงผู้เฒ่า",t:"ฟุดฟิด… สามปีแล้วที่ค่ายนี้ทำให้ผีทั้งตำบลเลิกหลอกคน เสียชื่อหมด! คืนนี้ตัดสินกัน ชนะสองไฟต์ พวกข้าจะไม่มาวุ่นวายอีก"},
     TN("รับคำท้า! ทั้งสองไฟต์ข้าขึ้นเอง ถ้าข้าล้ม นักมวยของบ้านนี้ค่อยขึ้นต่อ","angry"),MY("(ครั้งนี้ไม่ต้องให้ใครบอก… เชียร์สุดเสียง)"),
     CHOOSE("ยืนมุมให้นางตานีสู้กับกระสือ","ท่องอิติปิโส ให้ผลออกเอง")],()=>{const live=UI.ghLive;UI.ghLive=null;
      gnBout({k:"krasue",adj:.6,live,bg:"bg_dream.webp"},win=>{w1=win;
        ghPlay([N(win?"กระสือหมุนติ้วลอยหายไปเหนือทุ่งนา ไส้พันกันเป็นปม":"กระสือหัวเราะคิกคัก ลอยวนรอบเวทีหนึ่งรอบแล้วหายไป"),TN(win?"หนึ่งตนแล้ว! ตนต่อไป":"ไม่เป็นไร… ไฟต์หลังข้าเอาคืน",win?"smile":"angry"),
          CHOOSE("ยืนมุมให้นางตานีสู้กับผีโพงผู้เฒ่า","ท่องอิติปิโส ให้ผลออกเอง")],()=>{const live2=UI.ghLive;UI.ghLive=null;
          gnBout({k:"phiphong",name:"ผีโพงผู้เฒ่า",adj:1,live:live2,bg:"bg_ghost_ruin.webp"},win2=>{const both=w1&&win2;S.truce=win2?1:0;S.tb=clamp((S.tb||0)+(win2?6:2),0,ghCap(G));save();
            ghPlay([N(win2?"กาบกล้วยฟาดดังเพียะ ผีโพงผู้เฒ่ากลิ้งตกคูน้ำ แสงส้มดับวูบ":"ผีโพงผู้เฒ่าผลักนางตานีถอยไปถึงเสามุม แต่เธอยังยืนอยู่"),
              {n:"npc",who:"ผีโพงผู้เฒ่า",t:win2?"ฟุดฟิด… ยอมแล้ว ๆ สัญญาก็สัญญา พวกข้าจะแวะมาแค่นาน ๆ ที …ขอปลาร้าไว้หน้าครัวสักถ้วยก็พอ":"ฟุดฟิด… เจ้าที่บ้านนี้ใจสู้ ข้าไม่ยอมแพ้หรอก แต่ข้าจะลดความถี่ให้นิดหน่อย"},
              TN(win2?"ได้ยินไหม! บ้านนี้มีเจ้าที่!":"…ปีหน้าข้าจะซ้อมเพิ่ม",win2?"angry_smile":"angry"),
              TN("สามปีแล้วนะ ที่เจ้ามาเตะ มาวุ่นวาย มาทำบุญ มาคุยกับข้า… ข้าไม่เคยมีปีไหนที่ไม่เหงาเท่านี้มาก่อน","shy"),
              GMOFF(),MORNING(),C(both?"เมื่อคืนครูฝันว่าเราชนะผีสองไฟต์รวด… ครูจะจดลงสมุดสถิติหน้าสุดท้าย หน้าที่ไม่มีใครเห็น":"เมื่อคืนครูฝันแปลก ๆ อีกแล้ว… แต่ตื่นมารู้สึกเบาใจยังไงไม่รู้"),
              N("📜 เรื่องของนางตานีครบสามปีแล้ว — จากนี้ดูแลบุญค่ายไว้ ถ้าบุญตก ศาลจะฝุ่นเกาะและเธอจะงอน ผีช่วงพรรษาจะยังแวะมาเป็นระยะ")],done,{bg:"dream",look:"casual"});});},{bg:"dream",look:"casual"});});},{bg:"dream_room",look:"casual"});return true;}
  return _s(done);};}
/* once the truce stands, the Lent ghosts drop by less */
{const _o=ghOtherDue;ghOtherDue=function(G,rng){const S=ghSt(G);if(S.truce&&rng()<.3)return null;if(S.sulk===1)return _o(G,()=>rng()*.8);return _o(G,rng);};}

/* --- year-by-year sightings and the haunt lines while she sulks --- */
{const _h=ghHaunt;ghHaunt=function(done){const S=ghSt(G);if(S.shrine&&S.sulk===1){const keep=GH_TANI_LINE[2];GH_TANI_LINE[2]=GH_SULK;const st=S.stage;S.stage=2;try{_h(done);}finally{GH_TANI_LINE[2]=keep;S.stage=st;}return;}_h(done);};}
{const s0=Object.assign({},ghSight);for(const k of Object.keys(ghSight))ghSight[k]=f=>{const y=ghYear(G);return y<=1?s0[k](f):ghSight2[k][Math.min(y,3)-2](f);};}

/* --- Tani's year-3 talks, hearts gated by year, and her yearly days --- */
const TT3=[
 {k:"fights",o:[TN("ร้อยปีก่อน แถวนี้มีงานวัดทุกเดือน คนชกมวยคาดเชือกกันกลางลานวัด ข้าดูจากกอกล้วยทุกไฟต์","smile")],
  c:[["มวยสมัยนั้นต่างจากตอนนี้ไหม",3,"ไม่มียก ไม่มีนวม ชกจนอีกฝ่ายยอม แล้วก็ไปกินข้าวด้วยกัน… ข้าชอบตรงนั้นที่สุด","smile"],["ใครเก่งที่สุดที่คุณเคยเห็น",2,"มีคนนึงเตะต้นข้าหักครึ่งต้น ข้าโกรธมาก …แต่ก็ยอมรับว่าเก่ง","angry_smile"],["คุณชอบมวยด้วยเหรอ",1,"ข้าเกิดมาข้างเวทีนะ จะไม่ชอบได้ยังไง","neutral"]]},
 {k:"name",o:[TN("ข้าไม่มีชื่อจริงหรอก ‘นางตานี’ คือชื่อที่คนเรียก… ถ้าเจ้าจะตั้งชื่อให้ข้าสักชื่อ จะชื่ออะไร","shy")],
  c:[["ตานีก็เพราะดีแล้ว",3,"…งั้นข้าจะชอบชื่อนี้ให้มากกว่าเดิม","shy"],["เขียวมรกต",1,"ฟังเหมือนร้านทองหน้าตลาด แต่ก็… ไม่เลว","angry_smile"],["น้องกล้วย",-1,"……เจ้าอยากให้ข้ากลับไปอำไหม","scary"]]},
 {k:"future",o:[TN("เมื่อวานมีคนใส่สูทมาวัดที่ดินข้างค่าย… เขาจะตัดกอกล้วยไหม","neutral")],
  c:[["ฉันจะไม่ให้ใครตัดกอกล้วยนี้",4,"…เจ้าพูดเหมือนปู่เจ้าเลย คำเดียวกันทุกคำ","shy"],["เขาแค่มาวัดที่ข้าง ๆ",1,"ข้าหวงนะ แค่ข้าง ๆ ก็หวง","angry"],["ถ้าตัด เราย้ายศาลไปด้วยกัน",3,"ย้ายบ้านกับเจ้าเหรอ… ฟังดูไม่แย่","smile"]]},
 {k:"jealous",o:[TN("ข้าไม่หึงหรอก ผีไม่หึง… แค่อยากรู้ว่าช่วงนี้เจ้าไปเที่ยวกับใครบ่อย","angry_smile")],
  c:[["ก็เด็ก ๆ ในค่ายนั่นแหละ",2,"ดีแล้ว ดูแลพวกเขาให้ดี ข้าดูอยู่นะ","neutral"],["มานั่งคุยกับคุณบ่อยที่สุด",3,"…ปากหวานอีกแล้ว แต่ก็จริงนะ","shy"],["ทำไมอยากรู้ล่ะ",1,"ข้าเป็นเจ้าที่! เจ้าที่ต้องรู้ทุกเรื่องในบ้าน!","angry"]]},
 {k:"sleep",o:[TN("ผีไม่ได้นอนนะ แต่บางคืนข้าหลับตาฟังเสียงพวกเจ้ากรน… ครูเจ้ากรนเป็นเพลงลูกทุ่ง","smile")],
  c:[["แล้วคุณฝันได้ไหม",3,"ข้าฝันตอนกลางวัน… ฝันว่าได้ลองเตะกระสอบทรายบ้าง","smile"],["ใครกรนดังสุดในค่าย",2,"ครูแดง รองลงมาคือคนที่ผูกเชือกแดงขาว …อย่าบอกเธอนะ","angry_smile"],["ไม่เหงาเหรอกลางคืน",2,"เหงา… แต่ตอนนี้มีเสียงกรนให้นับ เลยไม่เหงาเท่าเดิม","shy"]]},
 {k:"grandpa",o:[TN("ปู่ของเจ้าน่ะ ตอนหนุ่มแพ้มวยงานวัดครั้งนึง เดินมาร้องไห้ข้างกอกล้วยข้าทั้งคืน","neutral")],
  c:[["แล้วคุณทำยังไง",3,"ข้าเอาใบกล้วยห่มให้… วันต่อมาเขาเตะต้นข้าห้าร้อยที ข้ายอมให้เตะ","shy"],["ปู่ผมขี้แยด้วยเหรอ",1,"ทุกคนขี้แยตอนแพ้ เจ้าก็ด้วย ข้าเห็น","angry_smile"],["ขอบคุณที่ดูแลปู่นะ",4,"…ข้าดูแลทุกคนในบ้านนี้แหละ รวมถึงเจ้าด้วย","smile"]]},
 {k:"scared",o:[TN("ตอนนี้เจ้ายังกลัวข้าอยู่ไหม บอกตรง ๆ","neutral")],
  c:[["ไม่กลัวแล้ว",2,"ดี… แต่อย่าลืมว่าข้ายังอำได้นะ","angry_smile"],["กลัวนิดนึงตอนตีสาม",3,"ฮิ ๆ ตีสามข้าก็กลัวตัวเองนิดนึง","smile"],["กลัวว่าวันนึงคุณจะหายไป",4,"……ข้าไม่ไปไหนหรอก ตราบใดที่ยังมีคนจำข้าได้","shy"]]},
 {k:"promise",o:[TN("สัญญากับข้าข้อนึงได้ไหม","neutral")],
  c:[["สัญญาอะไรก็ได้",3,"เอาน้ำแดงมาทุกวันพระ แล้วบอกเด็ก ๆ ให้ไหว้ก่อนเตะ… แค่นั้น ง่ายใช่ไหม","smile"],["ขึ้นอยู่กับว่าสัญญาอะไร",1,"ระวังตัวแบบนี้ ข้าชอบ","angry_smile"],["ถ้าเป็นเรื่องเลขหวยไม่สัญญานะ",2,"ฮึ! ข้าไม่ได้จะขอเรื่องนั้น… แต่เดี๋ยวบอกใบ้ให้ก็ได้","shy"]]}];
for(const t of TT3)t.y=3;TT.push(...TT3);
TH[0].need=G=>!!ghSt(G).shrine;TH[1].need=G=>ghYear(G)>=3;TH[1].at=35;TH.splice(2,1); /* the third heart now plays on Loy Krathong night */
{const _t=ghTalk;ghTalk=function(){const S=ghSt(G),y=ghYear(G),keepTT=TT.slice(),keepTH=TH.slice();
  const tt=TT.filter(t=>(t.y||2)<=y),th=TH.map(h=>h.need&&!h.need(G)?{...h,at:999}:h);TT.length=0;TT.push(...tt);TH.length=0;TH.push(...th);
  try{_t();}finally{TT.length=0;TT.push(...keepTT);TH.length=0;TH.push(...keepTH);}};}
const GH_SONG=()=>[ghWk(12,3),ghWk(16,3)],GH_BLOSSOM=()=>[ghWk(10,7),ghWk(17,7)],GH_LOY=()=>[ghWk(20,10),ghWk(28,10)];
EVENTS.push(
 {id:"gh_songkran",annual:true,look:"casual",bg:"camp",pri:2,when:G=>{const S=ghSt(G);return S.on&&S.shrine&&ghYear(G)>=2&&ghIn(G,GH_SONG());},steps:[{inject:G=>{const S=ghSt(G),first=!S.songN;S.songN=(S.songN||0)+1;S.merit=clamp(S.merit+5,0,GH_MAX);S.tb=clamp((S.tb||0)+2,0,ghCap(G));
   return first?[N("สงกรานต์ ทั้งค่ายเอาน้ำอบไทยมารดน้ำศาลนางตานี ครูแดงสรงน้ำช้า ๆ อย่างตั้งใจ"),N("แล้วกะทิก็สาดน้ำทั้งขันใส่ศาล… ใส่ต้นกล้วย… ใส่ครูแดง"),TN("ฮิ ๆ ๆ ๆ! เย็นดี! อีกขัน!","smile"),C("ทำไมครูรู้สึกว่ามีคนสาดน้ำกลับมาจากกอกล้วย…"),N("🪷 บุญค่าย +5 · ความสนิทกับนางตานี +2")]
    :[N("สงกรานต์อีกปี ทั้งค่ายรดน้ำศาลนางตานีเหมือนทุกปี"),TN(pk(["ปีนี้ใส่น้ำอบเยอะหน่อยนะ ข้าชอบกลิ่นนี้","อย่าสาดแรงเหมือนปีที่แล้ว ผ้าแพรข้าเปียกสามวัน","สงกรานต์ทีไร ข้ารู้สึกเหมือนได้อาบน้ำครั้งเดียวของปี… ล้อเล่น"]),"smile"),N("🪷 บุญค่าย +5")];}}]},
 {id:"gh_blossom",annual:true,look:"casual",bg:"camp_night",pri:2,when:G=>{const S=ghSt(G);return S.on&&S.shrine&&ghYear(G)>=3&&ghIn(G,GH_BLOSSOM());},steps:[{inject:G=>{const S=ghSt(G),first=!S.bloN;S.bloN=(S.bloN||0)+1;S.tb=clamp((S.tb||0)+3,0,ghCap(G));
   return first?[N("ต้นกล้วยข้างศาลออกปลีสีม่วงแดงต้นแรกของปี ครูแดงบอกว่าเป็นมงคล"),TN("…วันนี้วันเกิดข้า ทุกปีที่ปลีแรกออก ข้าจะนับว่าข้าอายุเพิ่มหนึ่งปี","shy"),MY("แล้วตอนนี้อายุเท่าไหร่"),TN("ถามอายุผู้หญิง… ต่อให้เป็นผีก็เสียมารยาทนะ!","angry"),
     N("คืนนั้นทั้งค่ายจุดเทียนเล่มเล็กรอบศาล มะลิทำขนมต้มใส่ถาด กะทิร้องเพลงวันเกิดผิดคีย์ทั้งเพลง"),TN("…ขอบใจนะ ทุกคน","smile"),N("💚 ความสนิทกับนางตานี +3")]
    :[N("ปลีกล้วยต้นแรกของปีออกอีกแล้ว วันเกิดนางตานีวนมาอีกปี"),TN(pk(["ปีนี้ขนมต้มหวานพอดี ข้าให้ผ่าน","ข้าแก่ขึ้นอีกปีแล้ว… แต่ไม่ต้องนับนะ!","เทียนปีนี้เยอะกว่าปีที่แล้ว ข้าเห็นนะ ข้านับ"]),"smile"),N("💚 ความสนิทกับนางตานี +3")];}}]},
 {id:"gh_loy",annual:true,look:"casual",bg:"camp_night",pri:3,when:G=>{const S=ghSt(G);return S.on&&S.shrine&&ghYear(G)>=3&&ghIn(G,GH_LOY());},steps:[{inject:G=>{const S=ghSt(G);
   if(!S.loyHeart&&(S.tb||0)>=55){S.loyHeart=1;S.th=Math.max(S.th||0,3);S.tb=clamp(S.tb+5,0,ghCap(G));return [GMON(),N("คืนลอยกระทง ทั้งค่ายไปงานที่ริมน้ำ คุณเดินกลับมาที่ศาล ถือกระทงขนมปังมาหนึ่งใบ"),
     TN("…กระทงขนมปัง ไม่ใช่กาบกล้วย","shy"),MY("ปีนี้ผมให้ทุกคนใช้ขนมปังหมด ปลากินได้ด้วย"),TN("ฮิ ๆ ๆ… เจ้านี่มันบ้าจริง ๆ","smile"),
     N("นางตานีลอยลงมานั่งข้างคุณ เป็นครั้งแรกที่เธอนั่งใกล้ขนาดนี้ ตัวเธอเย็นเหมือนน้ำค้างตอนเช้า"),TN("ข้าเป็นผี เจ้าเป็นคน ข้าอยู่ที่นี่ไปอีกร้อยปี เจ้าอยู่ได้อีกไม่กี่สิบ","neutral"),
     TN("แต่ข้าว่า… เราเป็นเพื่อนกันได้นะ เพื่อนที่จะคอยดูค่ายนี้ไปด้วยกัน จนกว่าเจ้าจะแก่จนเตะต้นกล้วยไม่ไหว","smile"),MY("เพื่อนกันนะ"),
     TN("ดี! งั้นเพื่อนต้องเอาน้ำแดงมาฝากทุกวันพระ ห้ามลืม!","angry_smile"),N("ไกล ๆ เสียงพลุดังขึ้นเหนือแม่น้ำ แสงสีเขียวจาง ๆ ลอยขึ้นจากกอกล้วยไปปนกับแสงพลุ"),GMOFF(),N("💚 นางตานีเป็นเพื่อนสนิทของคุณแล้ว — เธอจะคุ้มครองค่ายแรงขึ้นอีก")];}
   return [N("คืนลอยกระทง ทุกคนลอยกระทงขนมปัง ไม่มีใครแตะกาบกล้วยสักใบ"),TN(pk(["ปีนี้กระทงขนมปังของกะทิจมเร็วสุด ฮิ ๆ","ปลาในคลองอ้วนขึ้นทุกปีเพราะค่ายเจ้านะ","ข้าลอยกระทงด้วยนะปีนี้ …ไม่บอกหรอกว่าใบไหน"]),"smile")];}}]});


/* ================= Phase 5 (v1.91.144, Man): a side story that guides the player and never crowds the main game =================
   - ghost scenes of every kind at most once every 3 weeks, after the main quests
   - fevers capped per season; Kru Daeng nudges a player who lets merit sink
   - closeness capped by year (the friendship belongs to year 3)
   - with merit (or the shrine) you command your fighter's corner in a dream; from heart 2 you command Tani's
   - after the story, Tani now and then brings a wandering ghost to fight; offerings at her card like gifts */
const GH_GAP=3,GH_FEVER_MAX=6,GH_ROUNDS=3; /* v1.91.144 (Man): dream fights go three rounds */
const ghCapY=G=>{const y=ghYear(G);return y>=3?100:y===2?40:20;},ghCap=G=>Math.max(ghCapY(G),ghSt(G).tb||0); /* never takes back closeness an older save already has */
const ghCtrl=(G,tani)=>{const S=ghSt(G);return tani?(S.th||0)>=2:(S.merit>=60||!!S.shrine);};
const ghCtrlToast=bk=>{try{if(bk.ctrl)setTimeout(()=>toast(bk.a==="q_tani_ally"?"💚 นางตานีฟังคุณแล้ว — สั่งมุมให้เธอได้เต็มที่":"🪷 บุญค่ายแรงพอ คุณขยับตัวได้ในฝัน — สั่งมุมได้เต็มที่"),400);}catch(e){}};

/* what to do next — shown on the merit bar, in the help and in Kru Daeng's tips */
function ghGoal(G){const S=ghSt(G),y=ghYear(G);if(!S.on)return "";
  if(S.shrine&&S.sulk===1)return "นางตานีงอน ศาลฝุ่นเกาะ — ทำบุญให้บุญค่ายกลับไปถึง 45";
  if(y<=1)return S.f1?"ปีหน้า: ผ่านพรรษาไปให้ได้ บุญถึง 50 หลังออกพรรษา หลวงพ่อจะมาเรื่องศาล":"ปีแรก: ทำบุญและถวายของที่โต๊ะข้างกอกล้วย นางตานีจะได้มีแรงไล่ผี";
  if(!S.shrine){if(!S.sq)return y===2&&G.week<=GH_LENT()[1]?"รอออกพรรษา แล้วรักษาบุญค่ายให้ถึง 50 — หลวงพ่อจะมาแนะนำเรื่องศาล":"ทำบุญให้บุญค่ายถึง 50 — หลวงพ่อจะมาแนะนำเรื่องศาล";
    return ["","รอครูแดงหาที่ตั้งศาล (สัปดาห์หน้า)","สั่งไม้สักจากแพร่ — ในกิจกรรมค่าย","รอนางตานีมาทดสอบในฝัน","ตั้งศาลนางตานี ฿60,000 — ในกิจกรรมค่าย"][S.sq]||"";}
  if(y===2)return "ไปนั่งคุยหรือถวายของที่ศาล — แท็บตัวละคร (ปีนี้ความสนิทขึ้นได้ถึง 40)";
  if(!S.f3)return "ปีที่สาม: คุยกับนางตานีให้สนิท ลอยกระทงด้วยกัน และเตรียมรับคำท้าหลังออกพรรษา";
  return "รักษาบุญค่ายไว้ไม่ให้ต่ำกว่า 25 — ไม่งั้นศาลฝุ่นเกาะ นางตานีงอน";}
const GH_HELP=G=>{const S=ghSt(G);return [N("🪷 บุญค่ายคืออะไร"),
  N(`บุญค่ายตอนนี้ ${S.merit}/100 · ดูได้ที่หน้าแรก (ปุ่มกิจกรรมค่าย) และบนรายการกิจกรรมค่าย บุญตั้งแต่ 50 ขึ้นไปจะคงที่ ต่ำกว่า 50 ถ้าสัปดาห์ไหนไม่ได้ทำบุญ บุญจะลดลง 1`),
  N("บุญสูง: ผีอ่อนลง นางตานีแรงขึ้น · บุญต่ำกว่า 25: ผีแรงขึ้น นางตานีอ่อนลง และอาจงอน"),
  N("ทำบุญได้จาก “กิจกรรมค่าย” (สัปดาห์ละหนึ่งอย่าง): ตักบาตรเช้า +6 · ไหว้ครู +10 · ถวายของที่ศาล +4 · ผ้าป่า +12 (ทุก 6 สัปดาห์) · ทำบุญใหญ่ +16 · บวชเณรภาคฤดูร้อน +24 (เมษายน) · ทอดกฐิน +30 (หลังออกพรรษา)"),
  N("คืนผีมาราวเดือนครึ่งครั้ง ช่วงเข้าพรรษา (ปลายกรกฎาคม–ปลายตุลาคม) หลวงพ่อจำพรรษาในวัด ผีจะมาถี่ขึ้น แล้วคืนออกพรรษามีตัวใหญ่มาท้าปีละครั้ง"),
  N(`🎯 ตอนนี้: ${ghGoal(G)}`)];};
Object.assign(ACT,{ghhelp:()=>{UI.modal=null;playScene(GH_HELP(G),()=>render(),{bg:"temple",look:"casual"});}});
{const _h=campActsHTML;campActsHTML=function(){const h=_h();if(typeof G==="undefined"||!G||UI.modal.pick)return h;const S=ghSt(G);if(!S.on)return h;
  return h.replace(/(<div class="ghbar"[^]*?<\/div>)/,`$1<div class="ghgoal"><span>🎯 ${ghGoal(G)}</span><button class="btn sm" data-act="ghhelp">บุญค่ายคืออะไร?</button></div>`);};}
{const _h=homeHTML;homeHTML=function(){const h=_h();try{const S=G&&G.gh;if(!S||!S.on)return h;const m=S.merit,c=m<25?"ghlow":"";
  return h.replace('<small>กิจกรรมค่ายสัปดาห์นี้',`<small><em class="ghm ${c}">🪷 บุญค่าย ${m}</em> · กิจกรรมค่ายสัปดาห์นี้`);}catch(e){return h;}};}
{const _t=coachTips;coachTips=function(force){const T=_t(force);try{const S=G&&G.gh;if(!S||!S.on||(!coachOn()&&!force))return T;
  if(S.merit<25)T.push({p:7,t:`บุญค่ายเหลือ ${S.merit} ผีจะแรงขึ้น นางตานีจะอ่อนลง เลือกตักบาตรเช้าหรือไหว้ครูในกิจกรรมค่ายเถอะผู้จัดการ`,act:{k:"campacts",label:"เลือกกิจกรรม"}});
  else if(S.sq===2||(S.sq===4&&!S.shrine))T.push({p:5,t:`เรื่องศาลนางตานี: ${ghGoal(G)}`,act:{k:"campacts",label:"กิจกรรมค่าย"}});
  return T.sort((a,b)=>b.p-a.p);}catch(e){return T;}};}
/* the camp actions that make merit say so */
for(const [k,v] of [["merit",6],["waikhru",10]]){const A=CAMP_ACTIONS[k];if(!A)continue;const d0=A.desc;Object.defineProperty(A,"desc",{configurable:true,get(){try{return G&&G.gh&&G.gh.on?`${d0} · 🪷 บุญค่าย +${v}`:d0;}catch(e){return d0;}}});}
{const _w=ghWeekly;ghWeekly=function(G){const S=ghSt(G),m0=S.merit;_w(G);if(!S.on)return;
  S.lowRun=S.merit<25?(S.lowRun||0)+1:0;
  if(m0>=25&&S.merit<25)try{setTimeout(()=>toast("🪷 บุญค่ายต่ำกว่า 25 ผีจะแรงขึ้น ดูวิธีทำบุญที่กิจกรรมค่าย"),600);}catch(e){}};}

/* Kru Daeng's nudge, and the loop's wandering ghosts */
{const _s=ghStory;ghStory=function(done){const S=ghSt(G);if(!S.on)return false;
  if(S.lowRun>=8&&gameWeek(G)-(S.nudge??-99)>=20){S.nudge=gameWeek(G);save();
    playScene([C("ผู้จัดการ… ครูขอคุยเรื่องบุญค่ายหน่อย"),C(`ตอนนี้บุญค่ายเราเหลือ ${S.merit} เอง ผีแรงขึ้นทุกเดือน ครูสวดมนต์จนเสียงแหบแล้ว`),
      C("ไม่ต้องทำบุญใหญ่ก็ได้ ตักบาตรเช้าสัปดาห์เว้นสัปดาห์ก็พอแล้ว ถูกด้วย สามร้อยบาท ไหว้ครูยิ่งดีใหญ่"),C("ดูได้ที่กิจกรรมค่ายนะ มีแถบ 🪷 บุญค่ายอยู่ข้างบน"),
      {choice:[{t:"เข้าใจแล้วครู",nk:1,then:[C("ดี! เดี๋ยวครูตื่นตีห้าไปซื้อของใส่บาตรรอ")]},{t:"บุญค่ายคืออะไรนะ",nk:1,then:GH_HELP(G)}]}],done,{bg:"camp",look:"casual"});return true;}
  return _s(done);};}
const GH_WANDER=[["krasue","กระสือสาวจากบ้านโป่ง","ได้ข่าวว่าค่ายนี้มีเจ้าที่ชกเก่ง ข้ามาขอลองมือ!"],["krahang","กระหังร่อนเร่จากอยุธยา","ข้าบินมาสามวันสามคืน… ขอชกสักยกแล้วขอข้าวกินด้วย"],
 ["mabong","ม้าบ้องสายซิ่งจากโคราช","ฮี้! ใครว่าข้าวิ่งเร็วแต่ชกไม่เป็น มาลองดู!"],["phiphong","ผีโพงหนุ่มจากอุบล","ฟุดฟิด… ข้าได้กลิ่นปลาร้าค่ายนี้มาไกลสามจังหวัด แลกกันชกหนึ่งไฟต์"]];
/* offerings at her card, like gifts — once a week, does not use the week's free time */
const GH_GIFTS=[{k:"tom",n:"ขนมต้มมะพร้าวหวานน้อย",c:200,tb:4,m:3,img:"smile",r:["ขนมต้ม! …หวานกำลังดี เจ้ารู้ใจข้าแล้วนะ","ฮิ ๆ ขนมต้มอีกแล้ว ข้าไม่เบื่อหรอก ไม่มีวันเบื่อ"]},
 {k:"red",n:"น้ำแดงใส่น้ำแข็ง",c:100,tb:3,m:2,img:"smile",r:["น้ำแดง… ชื่นใจ ผีก็ร้อนเป็นนะ","ใส่น้ำแข็งเยอะ ๆ แบบนี้แหละ ข้าชอบ"]},
 {k:"jas",n:"พวงมาลัยมะลิ",c:150,tb:3,m:2,img:"shy",r:["มะลิ… หอมจัง ข้าจะคล้องไว้ทั้งคืน","ข้าไม่ได้เขินนะ! …แต่ก็สวยดี"]},
 {k:"silk",n:"ผ้าแพรสามสีผืนใหม่",c:800,tb:6,m:4,img:"shy",r:["ผ้าใหม่! สีสดกว่าผืนเก่าตั้งเยอะ… ขอบใจนะ","เขียว เหลือง ชมพู… เจ้าเลือกสีเป็นแล้วนี่"]},
 {k:"boba",n:"ชานมไข่มุก",c:120,tb:2,m:1,img:"neutral",r:["เม็ดดำ ๆ นี่อะไร… เคี้ยวหนึบดี ข้ายังไม่ตัดสินใจว่าชอบไหม","คนสมัยนี้กินอะไรแปลก ๆ …ขออีกแก้วได้ไหม"]},
 {k:"fry",n:"กล้วยทอด",c:80,tb:-2,m:0,img:"angry",r:["……กล้วยทอด เอามาถวายผีต้นกล้วย เจ้าคิดอะไรอยู่","เจ้าจะให้ข้ากินญาติตัวเองเหรอ!"]}];
Object.assign(ACT,{ghgift:()=>{UI.modal=null;ACT.ghshrine({});}});
{const _p=peopleHTML;peopleHTML=function(){const h=_p();try{const S=G&&G.gh;if(!S||!S.shrine)return h;
  return h.replace(/(data-act="ghtalk"[^>]*>[^<]*<\/button>)/,`$1<button class="btn sm" data-act="ghgift">ถวายของ</button>`).replace(/(ความสนิท|closeness) (\d+)\/100/,(a,w,n)=>w+" "+n+"/"+(+n>ghCapY(G)?100:ghCapY(G)));}catch(e){return h;}};}

/* ================= Phase 6 (Man, 3 Dec 2026): the shrine grows with money, Tani gets her own skills, a ritual corner, and ghosts come in waves =================
   - shrine Lv.1–5 (money): Tani a little stronger each level, more rituals per fight, small camp perks
   - Tani's skills: points from closeness (every 10 = 1), three branches, used whenever she fights a ghost
   - in her fights the break is a ritual at the shrine (incense, khanom tom, red soda, chanting, sacred thread) — one a break, as many a fight as the shrine level
   - with the shrine up, the Lent ghosts no longer haunt one by one: they come as a wave every ~11 weeks (every ~4 in Lent) and Tani fights them back to back */
const W4=["punch","kick","knee","elbow"];
const GH_SLV=[null,
 {n:"ศาลไม้สักหลังเล็ก",c:0,d:"นางตานีชกกับผีแทนค่าย · พิธีพักยก 1 ครั้งต่อไฟต์ (จุดธูป · ถวายขนมต้ม)"},
 {n:"ศาลมีชานไม้กับลานหน้าศาล",c:40000,d:"นางตานีแข็งแรงขึ้น · พิธี 2 ครั้งต่อไฟต์ · ปลดพิธีถวายน้ำแดง"},
 {n:"ศาลสองชั้น รั้วไม้ไผ่ล้อมกอกล้วย",c:90000,d:"นางตานีแข็งแรงขึ้นอีก · พิธี 3 ครั้งต่อไฟต์ · ปลดพิธีสวดมนต์ · นักมวยหายล้าเร็วขึ้นอีก"},
 {n:"ศาลไม้แกะสลักลายใบตอง ผ้าแพรเจ็ดสี",c:160000,d:"นางตานีแข็งแรงขึ้นอีก · พิธี 4 ครั้งต่อไฟต์ · ปลดพิธีผูกสายสิญจน์ · บุญค่ายไม่ตกเลย"},
 {n:"ศาลเรือนไทยหลังงาม ดอกไม้หน้าศาลไม่เคยเหี่ยว",c:250000,d:"นางตานีเต็มพลัง · พิธี 5 ครั้งต่อไฟต์ · ของรางวัลจากผีบุกเพิ่มครึ่งหนึ่ง"}];
const GH_SLV_UP=[null,null,
 ["ชานไม้ใหม่! …ข้านั่งแกว่งขาได้แล้ว ไม่ต้องนั่งบนหัวใครอีก","smile"],
 ["สองชั้น! ข้างบนข้านอน ข้างล่างไว้รับแขก …แขกผีไม่รับนะ","angry_smile"],
 ["ลายใบตอง… ช่างแกะได้สวยกว่ากาบกล้วยจริงของข้าอีก ฮึ ข้าไม่อิจฉาหรอก","shy"],
 ["เรือนไทยทั้งหลัง… เจ้านี่มันบ้าจริง ๆ ข้าจะเฝ้าค่ายนี้ให้ร้อยปีเลย","smile"]];
const ghSlv=G=>{const S=ghSt(G);return S.shrine?clamp(S.slv||1,1,5):0;};
/* --- Tani's own skills --- */
const GH_TREE=[
 {k:"leaf1",b:0,c:1,n:"กาบกล้วยฟาด",d:"เตะแรง +6% · เตะแม่น +2%",fx:{dmg:{kick:.06},hit:{kick:.02}}},
 {k:"leaf2",b:0,c:1,pre:"leaf1",n:"ใบตองพันตัว",d:"หลบ +2.5% · เลือดเริ่ม +6",fx:{evade:.025},hp:6},
 {k:"leaf3",b:0,c:2,pre:"leaf2",n:"กอกล้วยล้อมเวที",d:"ทุกอาวุธแรง +5% แม่น +1%",fx:{dmg:{punch:.05,kick:.05,knee:.05,elbow:.05},hit:{punch:.01,kick:.01,knee:.01,elbow:.01}}},
 {k:"dew1",b:1,c:1,n:"น้ำค้างยามเช้า",d:"ฟื้นแรงระหว่างแลกอาวุธ",fx:{regen:.1}},
 {k:"dew2",b:1,c:1,pre:"dew1",n:"ไอเย็นจากใบกล้วย",d:"พิธีจุดธูปกับถวายขนมต้มได้ผลเพิ่มครึ่งหนึ่ง",rit:1.5},
 {k:"dew3",b:1,c:2,pre:"dew2",n:"เรียกน้ำค้างทั้งทุ่ง",d:"เลือดเริ่ม +10 · พิธีเพิ่ม 1 ครั้งต่อไฟต์",hp:10,ch:1},
 {k:"ex1",b:2,c:1,n:"ด้ายสายสิญจน์ติดตัว",d:"ผีหลบยากขึ้น 3%",gfx:{evade:-.03}},
 {k:"ex2",b:2,c:1,pre:"ex1",n:"รู้ว่าผีกลัวอะไร",d:"ผีตีแม่นลดลง 2.5%",gfx:{hit:-.025}},
 {k:"ex3",b:2,c:2,pre:"ex2",n:"คาถากันผีของหลวงพ่อ",d:"ผีตีเบาลง 6%",gfx:{dmg:-.06}}];
const GH_BR=["🍃 ต้นกล้วย · บุก","💧 น้ำค้าง · ฟื้น","🧵 ปราบผี · แก้ทาง"];
const ghTkPts=G=>Math.floor((ghSt(G).tb||0)/10),ghTkSpent=G=>GH_TREE.reduce((s,n)=>s+((ghSt(G).tk||{})[n.k]?n.c:0),0);
const ghTk=G=>{const T=gnTk(G),o={fx:{hit:{},dmg:{},evade:0,regen:0},g:{hit:0,dmg:0,evade:0},hp:0,ch:0,rit:1};
  for(const n of GH_TREE){if(!T[n.k])continue;if(n.fx)for(const x in n.fx){if(typeof n.fx[x]==="object")for(const w in n.fx[x])o.fx[x][w]=(o.fx[x][w]||0)+n.fx[x][w];else o.fx[x]+=n.fx[x];}
    if(n.gfx)for(const x in n.gfx)o.g[x]+=n.gfx[x];o.hp+=n.hp||0;o.ch+=n.ch||0;if(n.rit)o.rit=n.rit;}return o;};
/* Tani's strength: the shrine level and the camp's merit add to what she already had */
{const _a=ghAlly;ghAlly=function(G,f){const S=ghSt(G),lv=ghSlv(G),aura=S.merit>=70?.4:S.merit>=45?.2:S.merit<25?-.4:0,up=Math.max(0,lv-1)*.25+aura;const id=_a(G,f),o=G.F[id];
  if(up)for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+up,3,19.8);const T=ghTk(G);o.pfx=T.fx;o.hpX=T.hp;o.lvl=clamp(Math.round(ovr(o.a)-6),1,10);return id;};}
/* her exorcism branch works on the ghost across the ring */
{const _n=newFight;newFight=function(fa,fb,o){const F=_n(fa,fb,o);try{if(F.A.f.id==="q_tani_ally"&&F.B.f.grp==="ghost"&&typeof G!=="undefined"&&G&&G.gh){const g=ghTk(G).g;
  for(const w of W4){F.B.sk.hit[w]=(F.B.sk.hit[w]||0)+g.hit;F.B.sk.dmg[w]=(F.B.sk.dmg[w]||0)+g.dmg;}F.B.sk.evade+=g.evade;}}catch(e){}return F;};}
/* --- the ritual corner --- */
const GH_RIT=[
 {k:"incense",lv:1,n:"จุดธูป",ic:"🕯️",d:"นางตานีฟื้นแรง",t:"กลิ่นธูป… ข้าหายเหนื่อยแล้ว",fx:(F,m)=>{staAddPts(F.A,22*m);}},
 {k:"tom",lv:1,n:"ถวายขนมต้ม",ic:"🍡",d:"นางตานีฟื้นเลือด",t:"ขนมต้ม! หวานกำลังดี ข้าลุกได้อีกสิบยก",fx:(F,m)=>{F.A.hp=clamp(F.A.hp+Math.round(12*m),0,Math.max(100,F.A.hp0||100));}},
 {k:"red",lv:2,n:"ถวายน้ำแดง",ic:"🥤",d:"นางตานีตีแรงขึ้นจนจบไฟต์",t:"น้ำแดงเย็น ๆ! คราวนี้ข้าฟาดจริงแล้วนะ",fx:F=>{for(const w of W4)F.A.sk.dmg[w]=(F.A.sk.dmg[w]||0)+.12;}},
 {k:"chant",lv:3,n:"สวดมนต์",ic:"📿",d:"ผีตีพลาดบ่อยขึ้นจนจบไฟต์",t:"ได้ยินเสียงสวดแล้ว ผีตนนั้นหูอื้อไปแล้วแน่",fx:F=>{for(const w of W4)F.B.sk.hit[w]=(F.B.sk.hit[w]||0)-.06;}},
 {k:"thread",lv:4,n:"ผูกสายสิญจน์",ic:"🧵",d:"ผีหลบยากขึ้นและเสียแรง",t:"สายสิญจน์ล้อมเวทีแล้ว หนีข้าไม่พ้นหรอก!",fx:F=>{F.B.sk.evade-=.08;staAddPts(F.B,-15);}}];
const ghRitLeft=F=>{const R=F.rit||{used:[]};return ghSlv(G)+ghTk(G).ch-R.used.length;};
{const _c=cornerHTML;cornerHTML=function(F){const U=UI.fight;if(!U||!U.b||!U.b.dream||!F||F.A.f.id!=="q_tani_ally"||typeof G==="undefined"||!G||!ghSlv(G))return _c(F);
  if(U.care&&!U.care.done){U.care.mode="off";U.care.done=true;U.care.q=0;}
  const R=F.rit||(F.rit={used:[],r:-1,now:null});if(R.r!==F.round)R.now=null;const h=_c(F),lv=ghSlv(G),left=ghRitLeft(F),cur=R.now&&GH_RIT.find(r=>r.k===R.now);
  const btns=GH_RIT.map(r=>{const lock=lv<r.lv,used=R.used.includes(r.k);return `<button data-act="ghrit" data-v="${r.k}" ${lock||used||left<=0||R.now?"disabled":""} class="${R.now===r.k?"picked":""}"><span>${r.ic}</span><small>${lock?`🔒 ศาล Lv.${r.lv}`:r.n}</small></button>`;}).join("");
  const blk=`<div class="care ghrit"><div class="need"><img class="face sm" src="${taniFace()}" alt=""><span>${cur?`${cur.n}แล้ว · ${cur.d}`:left>0?`พิธีหน้าศาล ยกละ 1 อย่าง · เหลือ ${left} ครั้งในไฟต์นี้`:"ใช้พิธีครบแล้วในไฟต์นี้"}</span></div><div class="carebtns five">${btns}</div></div>`;
  return h.includes('<div class="ohead">')?h.replace('<div class="ohead">',blk+'<div class="ohead">'):h.replace('<div class="opts">',blk+'<div class="opts">');};}
Object.assign(ACT,{ghrit:d=>{const U=UI.fight,F=U&&U.F;if(!F||!F.rit||F.rit.now||ghRitLeft(F)<=0)return;const r=GH_RIT.find(x=>x.k===d.v);if(!r||ghSlv(G)<r.lv||F.rit.used.includes(r.k))return;
  r.fx(F,r.lv===1?ghTk(G).rit:1);F.rit.used.push(r.k);F.rit.now=r.k;F.rit.r=F.round;U.caption={text:`${TANI}: “${r.t}”`,side:"A"};try{AU.sfx("skillup");}catch(e){}render();}});
Object.assign(ACT,{
 ghslvup:()=>{const S=ghSt(G),lv=ghSlv(G),nx=GH_SLV[lv+1];if(!nx||G.cash<nx.c)return;G.cash-=nx.c;S.slv=lv+1;save();UI.modal=null;const L=GH_SLV_UP[lv+1];
   playScene([N(`ช่างไม้มาปรับศาลทั้งสัปดาห์ · ${nx.n}`),TN(L[0],L[1]),N(`🏮 ศาล Lv.${lv+1} · ${nx.d}`)],()=>{UI.modal={type:"ghshrine"};render();},{bg:"camp_night",look:"casual"});}});
{const _p=peopleHTML;peopleHTML=function(){const h=_p();try{if(!G||!ghSlv(G))return h;return h.replace(/(<button class="btn sm primary" data-act="ghtalk")/,`<button class="btn sm gold" data-act="ghshrine">🏮 ศาล Lv.${ghSlv(G)}</button>$1`);}catch(e){return h;}};}
/* --- camp perks of the higher shrine --- */
{const _w=ghWeekly;ghWeekly=function(G){_w(G);const S=ghSt(G);if(!S.on||!S.shrine)return;if(ghSlv(G)>=3)for(const f of roster(G))f.fatigue=clamp(f.fatigue-1,0,100);};}
/* --- ghost waves --- */
const ghWaveDue=G=>{const S=ghSt(G),L=GH_LENT();return !!(S.on&&S.shrine&&S.sulk!==1&&!S.pendShrine&&ghIn(G,L)&&G.week>=L[0]+6&&S.wvY!==(G.season||1)&&gameWeek(G)-S.shrine>=3);}; /* 28 Dec: one procession a Lent, in the middle of it; the other nights are single bouts (Phase 7) */
{const _o=ghOtherDue;ghOtherDue=function(G,rng){const S=ghSt(G);if(S.shrine&&S.sulk!==1)return null;return _o(G,rng);};} /* with the shrine up, the Lent ghosts come as waves */
const GH_WV_IN=[["ตีสอง แสงเขียวกะพริบที่ศาลสามครั้ง คุณลืมตาขึ้นในฝัน นางตานียืนรออยู่บนเวทีต้นกล้วย","ตื่น ๆ! พวกมันมากันเป็นขบวนเลยคืนนี้ เจ้าช่วยข้าทำพิธีที่มุมนะ"],
 ["คืนเดือนมืด ลมเย็นพัดผ่านกอกล้วยทั้งที่ประตูปิดหมด ในฝันคุณได้ยินเสียงกระดิ่งศาลดังไม่หยุด","มีแขกไม่ได้รับเชิญมาเคาะประตูค่ายเจ้า… ข้าจะไล่ให้ทีละตน ถือธูปไว้ให้มั่นล่ะ"],
 ["หมาข้างค่ายหอนพร้อมกันสามตัว แล้วเงียบกริบ ในฝันคุณยืนอยู่ข้างศาล เห็นเงาหลายเงายืนเรียงอยู่ริมทุ่ง","ฮึ… มากันเยอะเชียว นึกว่าค่ายนี้ไม่มีเจ้าที่หรือไง มา! ข้าพร้อมแล้ว"]];
const GH_WV_NEXT=["ตนต่อไปแล้ว! ส่งขนมต้มมาด้วยนะ ข้าหิว","ยังไม่หมด… อีกตนยืนกอดอกรออยู่","ข้ายังไหว! เจ้าตะโกนเชียร์ดัง ๆ หน่อย"];
const GH_WV_WIN=["หมดขบวนแล้ว! ไปบอกพวกพ้องเจ้าด้วยนะ ค่ายนี้มีข้าเฝ้าอยู่","ฮิ ๆ ๆ ข้าชนะทั้งคืน! พรุ่งนี้เอาน้ำแดงมาสองขวด","เด็ก ๆ ในค่ายนอนหลับสบายแล้ว …เจ้าก็ไปนอนเถอะ ข้าเฝ้าเอง"];
const GH_WV_LOSE=["มันเหลืออีกตน… ข้าไล่ไม่ทัน มันหลุดไปหลอกเด็กในค่ายแล้ว ข้าขอโทษ","คืนนี้ข้าแรงไม่พอ… อัปศาลให้ข้าหน่อย หรือทำบุญเพิ่มก็ได้ ข้าจะกลับมาแรงกว่าเดิม"];
function ghWave(done){const S=ghSt(G),R=roster(G).filter(f=>!f.injury).sort((a,b)=>ovr(b.a)-ovr(a.a)),ref=R[0];S.wvAbs=gameWeek(G);S.wvY=G.season||1;save();if(!ref){done();return;}
  const lent=ghIn(G,GH_LENT()),n=lent?3:2,pool=GH_OTHER.slice().sort(()=>Math.random()-.5),kinds=pool.slice(0,n),wv=S.wvN=(S.wvN||0)+1;
  const I=GH_WV_IN[wv%GH_WV_IN.length],W={k:0,hp:100,sta:100,beat:0,live:1};
  const intro=[N(I[0]),TN(I[1],"angry_smile"),N(`👻 ผีบุก ${n} ตน${lent?" (ช่วงเข้าพรรษา)":""}: ${kinds.map(k=>GH_NAME[k]).join(" → ")} · นางตานีชกต่อเนื่อง เลือดกับแรงไม่เต็มระหว่างตน`),
   ...(ghSlv(G)?[N(`🏮 ศาล Lv.${ghSlv(G)}: พักยกทำพิธีได้ ${ghSlv(G)+ghTk(G).ch} ครั้งต่อตน`)]:[]),
   {choice:[{t:"ยืนข้างนางตานี ทำพิธีที่มุม (ชกในฝัน)",fx:()=>{W.live=1;}},{t:"ให้นางตานีจัดการเอง (ผลออกเอง)",fx:()=>{W.live=0;},then:[N("คุณนั่งจุดธูปหน้าศาล ฟังเสียงตุบตับในฝันอยู่ไกล ๆ…")]}]}];
  const foe=k=>{const qid=ghFoe(G,kinds[k],ref),o=G.F[qid],d=.15*k+(lent?.2:0)+Math.min(.6,(wv-1)*.05)+(k===n-1?.2:0);for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+d,3,19.8);o.name=(k===n-1?"หัวโจก · ":"")+GH_NAME[kinds[k]];o.gn={k:kinds[k],kn:1};if(k===n-1)o.sprite="boss_"+kinds[k];return qid;};
  const end=()=>{const S2=ghSt(G),all=W.beat===n,boost=ghSlv(G)>=5?1.5:1,cash=Math.round((W.beat*1500+(all?3000:0))*boost);G.cash+=cash;S2.tb=clamp((S2.tb||0)+W.beat*2+(all?3:0),0,ghCap(G));S2.merit=clamp(S2.merit+W.beat*2-(all?0:3),0,GH_MAX);if(all)S2.wvWin=(S2.wvWin||0)+1;
    S2.sh=(S2.sh||0)+W.beat*3+(all?4:0);S2.pl=[];S2.lastAny=gameWeek(G);
    save();ghPlay([TN(pk(all?GH_WV_WIN:GH_WV_LOSE),all?"smile":"neutral"),N(`👻 ปราบผีได้ ${W.beat}/${n} ตน · ฿${cash.toLocaleString()} · 💚 ความสนิท +${W.beat*2+(all?3:0)}${all?"":" · 🪷 บุญค่าย −3"}`),GMOFF(),MORNING(),
      N(`ได้เบี้ยผี ${W.beat*3+(all?4:0)} เบี้ย`),(all?C("เมื่อคืนครูหลับสบายที่สุดในรอบปี… แต่ทำไมขนมต้มที่ศาลหายเกลี้ยงก็ไม่รู้"):N("ทั้งค่ายตื่นมาเงียบ ๆ ไม่มีใครพูดถึงความฝันเมื่อคืน"))],()=>gnShop(done),{bg:"dream",look:"casual"});};
  const bout=()=>{const k=W.k,qid=foe(k),a=ghAlly(G,ref),rounds=k===n-1?3:2,clean=()=>{delete G.F[qid];delete G.F[a];};
    const after=win=>{const LF=LASTF;clean();if(!win&&W.live&&!W.sub){W.sub=1;ghSub(LF,k===n-1?"bg_ghost_banyan.webp":"bg_dream.webp",w=>{if(w){W.hp=70;W.sta=75;after(true);}else end();});return;}if(!win){end();return;}W.beat++;W.k++;if(W.k>=n){end();return;}ghPlay([TN(pk(GH_WV_NEXT),"angry_smile"),{n:"npc",who:GH_NAME[kinds[W.k]],t:GH_SOUND[kinds[W.k]]}],bout,{bg:W.k===n-1?"ghost_banyan":"dream",look:"casual"});};
    if(!W.live){const F=quickFight(G.F[a],G.F[qid],(G.seed^0x3a7e)+gameWeek(G)*19+k,rounds);after(dmWinFrom(F)==="A");return;}
    const bk={id:"bwave"+gameWeek(G)+k,a,b:qid,week:G.week,tier:"gnight",rounds,ev:1,dream:1,ctrl:true,waiDone:true,carry:{hp:W.hp,sta:W.sta},bg:k===n-1?"bg_ghost_banyan.webp":"bg_dream.webp"};ghCtrlToast(bk);
    try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF,win=!!(F&&F.result&&F.result.win==="A");if(F){W.hp=Math.min(100,Math.round(F.A.hp)+18);W.sta=Math.min(100,Math.round(F.A.sta)+25);}after(win);});};
  ghPlay(intro,()=>bout(),{bg:"dream_room",look:"casual"});}
{const _q=questExtra;questExtra=function(done,rng){if(_q(done,rng))return true;try{if(G&&!G.ended){const S=ghSt(G);if(ghWaveDue(G)&&gameWeek(G)-(S.lastAny??-99)>=GH_GAP){S.lastAny=gameWeek(G);ghWave(done);return true;}}}catch(e){console.error("ghost wave",e);}return false;};}
{const _g=ghGoal;ghGoal=function(G){const S=ghSt(G),g=_g(G);return S.shrine&&S.sulk!==1?`${g} · กดที่ศาลในภาพค่าย ถวายของและอัปศาลได้`:g;};}

/* ================= Phase 7 (Man, 28 Dec 2026: "the camp at Lv.3 is enough" · "money you only get from ghost bouts, spent only right after one" · "Tani's level and numbers go up by themselves, we make her stronger at her shrine" ·
   "one more scene that is fun but doesn't take over the game" · "and worth something") =================
   About one ghost night a month. Nang Tani does the boxing from the start, the player stands in her corner, so no fighter loses a day of training.
   Every ghost has a trick and one corner order that undoes it · cowrie shells (เบี้ยผี) are won here only and spent only at the 3 a.m. market that opens after the bout ·
   she levels by herself · three plates at her table or shrine (tap it in the camp picture) feed her for the next night · a big ghost once a year, on the night Lent ends, to take or leave ·
   beat a ghost three times and you learn what still ties it here; share merit and it opens a stall instead. Kru Daeng's notebook keeps what people used to say about each one */
const gnSt=G=>{const S=ghSt(G);if(!S.v7){S.v7=1;S.sh=S.sh||0;S.ex=S.ex==null?(S.wins||0)*3+Math.floor((S.tb||0)/2):S.ex;S.pl=S.pl||[];S.kn=S.kn||{};S.fr=S.fr||{};S.it=S.it||{};if(S.on&&(S.shrine||S.haunts>=1))S.alt=1;}return S;};
const gnNeed=l=>2+Math.floor(l/2),GN_LV=30;
const gnLv=G=>{let l=1,x=gnSt(G).ex;while(l<GN_LV&&x>=gnNeed(l)){x-=gnNeed(l);l++;}return [l,l>=GN_LV?0:x,gnNeed(l)];};
/* her own moves come by level; anything picked by hand before this stays */
const GN_AUTO=[["leaf1",2],["dew1",3],["ex1",5],["leaf2",7],["dew2",9],["ex2",11],["leaf3",13],["dew3",15],["ex3",18]];
function gnTk(G){const l=gnLv(G)[0],o={...(gnSt(G).tk||{})};for(const [k,v] of GN_AUTO)if(l>=v)o[k]=1;return o;}
/* what each ghost does, the order that undoes it (the same circle of styles as every other bout), and what it leaves behind */
const GN={
 krasue:{ans:"counter",tip:"กระสือลอยสูง เตะกับเข่าไม่ค่อยถึง รอดักสวนตอนมันพุ่งลงมา",say:"มันลอยอยู่เหนือหัว เตะไม่ถึงเลย ต้องรอมันพุ่งลงมา!",fx:{ah:{kick:-.24,knee:-.24}}},
 krahang:{ans:"range",tip:"กระหังโฉบลงมาจากหลังคา แรงกว่าปกติ รักษาระยะไว้มันจะร่อนพลาด",say:"มันโฉบใส่ข้าไม่หยุด อย่าให้มันเข้าใกล้!",fx:{bd:.26,ae:-.05}},
 mabong:{ans:"clinch",tip:"ผีม้าบ้องวิ่งชนแล้วดีดขาหลัง กอดคอไว้มันก็วิ่งไม่ออก",say:"โอ๊ย ขาหลังมันหนัก! ถ้ากอดคอมันไว้ได้นะ…",fx:{bdk:.55}},
 phiphong:{ans:"push",tip:"แสงจากจมูกผีโพงทำให้ตาพร่า บุกเข้าไปใกล้ ๆ แสงจะส่ายไม่ทัน",say:"แสบตา! ยิ่งอยู่ไกลยิ่งมองไม่เห็น!",fx:{ah:{punch:-.11,kick:-.11,knee:-.11,elbow:-.11}}}};
const GN_KS=Object.keys(GN);
/* offerings: ordinary ones cost baht, the others come from the market. e: hp, dmg, hit, ev, regen on her side · gh: the ghost's aim · safe: its trick never works · xp: twice what she learns */
const GN_OFF={
 tom:{n:"ขนมต้ม",c:200,d:"เลือดเริ่ม +12",e:{hp:12}},red:{n:"น้ำแดง",c:100,d:"แรงขึ้น 9%",e:{dmg:.09}},jas:{n:"พวงมาลัยมะลิ",c:150,d:"หลบเก่งขึ้น 4%",e:{ev:.04}},
 silk:{n:"ผ้าแพรสามสี",c:800,d:"แม่นขึ้น 5%",e:{hit:.05}},boba:{n:"ชานมไข่มุก",c:120,d:"ฟื้นแรงไวขึ้น",e:{regen:.1}},fry:{n:"กล้วยทอด",c:80,d:"โมโห! แรงขึ้น 16% แต่หลบแย่ลง 3%",e:{dmg:.16,ev:-.03}},
 dew:{n:"น้ำค้างเที่ยงคืน",s:6,d:"ลูกเล่นผีใช้ไม่ได้ทั้งไฟต์",e:{safe:1}},lotus:{n:"บัวเรืองแสง",s:5,d:"เลือดเริ่ม +20 ฟื้นแรงไวขึ้น",e:{hp:20,regen:.1}},moon:{n:"แสงจันทร์ใส่ขวด",s:7,d:"ได้ประสบการณ์สองเท่า",e:{xp:1}},
 fire:{n:"ไฟกระสือ",s:5,from:"krasue",d:"ผีตีพลาดบ่อยขึ้น 6%",e:{gh:-.06}},pest:{n:"สากตำข้าว",s:5,from:"krahang",d:"แรงขึ้น 15%",e:{dmg:.15}},shoe:{n:"เกือกม้า",s:5,from:"mabong",d:"หลบเก่งขึ้น 5% ฟื้นแรงไวขึ้น",e:{ev:.05,regen:.12}},herb:{n:"ว่านเรืองแสง",s:5,from:"phiphong",d:"แม่นขึ้น 7%",e:{hit:.07}}};
/* the rest of the market. col = keeps for good, only to look at */
const GN_SHOP={seed:{n:"เมล็ดกล้วยตานีร้อยปี",d:"ปลูกข้างศาล นางตานีเก่งขึ้นถาวร",max:5,cost:n=>10+4*n},
 sleep:{n:"ผ้ายันต์หลับสนิท",s:4,d:"ทั้งค่ายหายล้า 12",use:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue-12,0,100))},dream:{n:"ขนมฝันดี",s:4,d:"กำลังใจทั้งค่าย +5",use:G=>roster(G).forEach(f=>f.morale=clamp(f.morale+5,0,100))},
 k1:{n:"เบี้ยแก้",s:10,col:1,d:"คนโบราณพกกันของไม่ดี นางตานีดมแล้วบอกว่าของจริง"},k2:{n:"หน้ากากผีตาโขนจิ๋ว",s:10,col:1,d:"จากงานบุญที่ด่านซ้าย ผีที่คนทั้งเมืองรัก"},
 k3:{n:"ตะกรุดกระดาษหนังสือพิมพ์",s:6,col:1,d:"คนขายบอกว่าขลัง นางตานีหัวเราะไม่หยุด"},k4:{n:"ผ้าแพรเจ็ดสีผืนเก่า",s:8,col:1,d:"เคยผูกต้นกล้วยต้นแรกของค่ายนี้"},
 k5:{n:"ตะเกียงกระสือ",s:12,col:1,from:"krasue",d:"สว่างนวล ๆ มีกลิ่นแกงส้มติดมาด้วย"},k6:{n:"กระด้งบินได้",s:12,col:1,from:"krahang",d:"บินได้จริง แค่ไม่เกินหนึ่งคืบ"},
 k7:{n:"เกือกม้าเงิน",s:12,col:1,from:"mabong",d:"อุ่นเหมือนเพิ่งวิ่งมาถึง"},k8:{n:"ขวดแสงผีโพง",s:12,col:1,from:"phiphong",d:"วางหัวนอนแล้วหลับสบาย ถ้าไม่ได้กลิ่น"}};
const GN_COL=Object.keys(GN_SHOP).filter(k=>GN_SHOP[k].col),GN_REL={r1:"ระฆังวัดร้าง",r2:"เทียนพันปี",r3:"ใบเสมาหักครึ่ง",r4:"โคมลอยที่ไม่เคยดับ"};
/* Kru Daeng's notebook: what people used to say, and what it was good for */
const GN_BOOK={tani:["อยู่ในกอกล้วยตานี นุ่งเขียว ห้ามตัดต้นที่เธออยู่ คนแก่ไหว้ด้วยขนม ธูป ดอกไม้","สอนให้ขอบคุณต้นไม้ก่อนใช้ กล้วยต้นเดียวเป็นทั้งข้าวของ เครื่องใช้ และที่ซ้อมเตะ"],
 krasue:["หัวลอยออกหากินตอนกลางคืน ชอบของคาว กลัวหนาม บ้านที่เพิ่งคลอดลูกจึงเอากิ่งหนามไปสุมใต้ถุน","สอนให้เก็บบ้านให้สะอาด และดูแลแม่ลูกอ่อนให้ดี"],
 krahang:["คู่ของกระสือ เป็นผู้ชายที่เรียนวิชาแล้วผิดข้อห้าม กางกระด้งเป็นปีก ขี่สากตำข้าว","สอนว่าวิชาทุกอย่างมีข้อห้าม รู้มากก็ต้องระวังมาก"],
 mabong:["ผีเมืองเหนือ ครึ่งม้าครึ่งคน ชอบไล่กวดหนุ่มที่ออกไปแอ่วสาวตอนดึก","สอนให้กลับบ้านก่อนดึก และอย่าไปไหนคนเดียว"],
 phiphong:["มีแสงออกจากจมูก กลิ่นแรง อยู่ตามที่ชื้นรก ชอบของคาว","สอนให้ถางที่รกข้างบ้าน และอย่าเดินตามแสงที่ไม่รู้จัก"]};

const gnRef=G=>roster(G).filter(f=>!f.injury).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||roster(G)[0];
const gnE=G=>{const o={hp:0,dmg:0,hit:0,ev:0,regen:0,gh:0,safe:0,xp:0};for(const k of gnSt(G).pl){const e=(GN_OFF[k]||{}).e||{};for(const x in e)o[x]+=e[x];}return o;};
{const _a=ghAlly;ghAlly=function(G,f){const id=_a(G,f),o=G.F[id],S=gnSt(G),l=gnLv(G)[0],up=(l-1)*.045+(S.it.seed||0)*.12,E=gnE(G),p={hit:{...o.pfx.hit},dmg:{...o.pfx.dmg},evade:o.pfx.evade+E.ev,regen:o.pfx.regen+E.regen};
  for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+up,3,20);for(const w of W4){p.hit[w]=(p.hit[w]||0)+E.hit;p.dmg[w]=(p.dmg[w]||0)+E.dmg;}o.pfx=p;o.hpX=(o.hpX||0)+E.hp;o.lvl=l;return id;};}
/* the trick: on while the order in her corner is not the one that undoes it; half as strong in the first round against one she has beaten before */
const gnTrick=F=>{const q=F&&F.A&&F.A.f.id==="q_tani_ally"&&F.B.f.gn;return q?{q,K:GN[q.k2&&F.round%2===0?q.k2:q.k]}:null;};
{const _n=newFight;newFight=function(fa,fb,o){const F=_n(fa,fb,o);try{if(F.A.f.id==="q_tani_ally"&&F.B.f.gn){const E=gnE(G);F.gnSafe=E.safe;for(const w of W4)F.B.sk.hit[w]=(F.B.sk.hit[w]||0)+E.gh;}}catch(e){}return F;};}
{const _x=fightEx;fightEx=function(F){const T=gnTrick(F);if(!T)return _x.apply(this,arguments);const s=F.gnSafe||F.A.instr===T.K.ans?0:T.q.kn&&F.round===1?.5:1;F.gnOn=s;if(F.gnSafe)return _x.apply(this,arguments);
  const A=F.A.sk,B=F.B.sk,u=T.K.fx,put=s?m=>{for(const w in u.ah||{})A.hit[w]=(A.hit[w]||0)+u.ah[w]*m;if(u.ae)A.evade+=u.ae*m;if(u.bd)for(const w of W4)B.dmg[w]=(B.dmg[w]||0)+u.bd*m;if(u.bdk)B.dmg.kick=(B.dmg.kick||0)+u.bdk*m;}:m=>{for(const w of W4)A.hit[w]=(A.hit[w]||0)+.05*m;}; /* caught out, it is easier to hit */
  const m=s||1;put(m);try{return _x.apply(this,arguments);}finally{put(-m);}};}
{const _c=aiCorner;aiCorner=function(F,me,op){const T=me===F.A?gnTrick(F):null;return T&&F.round>0&&(T.q.kn||F.round>=2)&&!F.gnSafe?gnNext(F).ans:_c.apply(this,arguments);};}
const gnNext=F=>{const q=F.B.f.gn;return GN[q.k2&&(F.round+1)%2===0?q.k2:q.k];}; /* the trick of the round to come */
/* between rounds she says what it is doing to her; an order that worked before carries a small mark */
{const _c=cornerHTML;cornerHTML=function(F){const U=UI.fight,T=gnTrick(F);if(T&&U&&U.care&&!U.care.done&&!ghSlv(G)){U.care.mode="off";U.care.done=true;U.care.q=.5;try{applyCare(F,.5);}catch(e){}} /* before the shrine stands there is only one thing to think about here: the order */
  const h=_c(F);if(!T||!U||!U.b||!U.b.dream)return h;if(!F.gnOn)(F.gnSaid=F.gnSaid||{})[T.K.ans]=1;const N2=gnNext(F),kn=T.q.kn||F.gnSaid&&F.gnSaid[N2.ans],t=F.gnSafe?"น้ำค้างของเจ้าได้ผล! ลูกเล่นมันใช้กับข้าไม่ได้เลย":F.gnOn?T.K.say:"แบบนี้แหละ! มันหมดลูกเล่นแล้ว";
  const b=`<div class="gnh"><img class="face sm" src="${taniFace()}" alt=""><span>“${t}”</span>${gnSt(G).pl.length?`<b class="gnhp">${gnSt(G).pl.map(k=>`<i class="gni">${PIC("gn_"+k)}</i>`).join("")}</b>`:""}</div>`;
  let r=h.replace('<div class="ohead">',b+'<div class="ohead">');if(kn&&!F.gnSafe)r=r.replace(new RegExp(`(data-v="${N2.ans}"[^>]*>)`),'$1<em class="gnk">แก้ทาง</em>');return r;};}

/* ---------- when ---------- */
const gnGap=G=>ghIn(G,GH_LENT())?4:7;
function gnPlan(G){const S=gnSt(G),L=GN_KS.filter(k=>!S.fr[k]&&k!==S.nk),P=L.length?L:GN_KS.filter(k=>!S.fr[k]);S.nw=gameWeek(G)+gnGap(G);S.wd=P.length?null:Math.floor(Math.random()*GH_WANDER.length);S.nk=P.length?P[Math.floor(Math.random()*P.length)]:GH_WANDER[S.wd][0];}
{const _w=ghWeekly;ghWeekly=function(G){_w(G);const S=gnSt(G);if(S.on&&S.alt&&S.nw==null&&roster(G).length){gnPlan(G);S.nw=gameWeek(G)+2;}};} /* a camp that already knew her gets its first ghost night soon after this update */
const gnQuiet=(G,S)=>!S.on||!S.alt||S.sulk===1||S.pendShrine||gameWeek(G)-(S.lastAny??-99)<2||!roster(G).length;
{const _d=ghHauntDue;ghHauntDue=function(G,rng){const S=gnSt(G);if(!S.on)return false;if(!S.alt)return gameWeek(G)-(S.wakeAbs||0)>=1;return S.shrine&&S.sulk===1?_d(G,rng):false;};} /* once she boxes for the camp she only haunts it when she sulks */
{const _h=ghHaunt;ghHaunt=function(done){return gnSt(G).alt?_h(done):gnFirst(done);};}
ghOtherDue=function(){return null;}; /* the Lent visitors are nights now */
const gnBossDue=G=>{const S=gnSt(G),e=GH_LENT()[1],y=ghYear(G);return G.week>e&&G.week<=e+5&&S.bs!==(G.season||1)&&(S.f1||S.shrine)&&!(S.shrine&&y>=3&&!S.f3);};
{const _q=questExtra;questExtra=function(done,rng){if(_q(done,rng))return true;try{if(G&&!G.ended&&!G.casual){const S=gnSt(G),w=gameWeek(G);if(gnQuiet(G,S))return false;
  if(gnBossDue(G)){S.lastAny=w;gnBoss(done);return true;}
  if(S.nw==null)gnPlan(G);
  if(!(S.om=S.om||{})[S.nk]&&!S.kn[S.nk]&&S.wd==null&&w>=S.nw-2){S.om[S.nk]=1;S.nw=Math.max(S.nw,w+2);save();const f=ghPickFighter(G)||gnRef(G);ghPlay([N("— เรื่องแปลกกลางดึก —"),...ghSight[S.nk](f.name).map(s=>s.n==="_f"?(GH_ENTER[f.id]?GL(f.id,"surprised",s.t):{n:"nar",t:`${f.name}: ${s.t}`}):s)],done,{bg:"camp_night",look:"casual"});return true;}
  if(w>=S.nw){S.lastAny=w;gnNight(done);return true;}}}catch(e){console.error("ghost night",e);}return false;};}
/* weeks full of camp stories keep her waiting, but only for so long: a week late and the night follows the week's scenes (never in a finals week) */
window.gnLate=function(done){try{if(G&&!G.ended&&!G.casual&&G.week!==44&&G.week!==49){const S=gnSt(G),w=gameWeek(G),rest=w-(S.lastAny??-99),L=GH_LENT();if(S.on&&roster(G).length){
  if(rest>=3&&ghStory(done)){S.lastAny=w;return;}
  if(rest>=2&&S.sulk!==1&&!S.pendShrine){
    if(!S.alt){if(w-(S.wakeAbs||0)>=2){S.lastAny=w;gnFirst(done);return;}}
    else if(gnBossDue(G)&&G.week>=L[1]+3){S.lastAny=w;gnBoss(done);return;}
    else if(ghWaveDue(G)&&G.week>=L[1]-3){S.lastAny=w;ghWave(done);return;}
    else if(S.nw!=null&&w>=S.nw+1){S.lastAny=w;gnNight(done);return;}
    else{const V=rest>=4&&gnVisit(G);if(V){gnVisitPlay(V,done);return;}}}}}}catch(e){console.error("ghost late",e);}done();};
/* the two old end-of-Lent chapters of her story are that year's big night */
{const _s=ghStory;ghStory=function(done){const S=gnSt(G),a=S.f1,b=S.f3;return _s(()=>{if(!a&&S.f1||!b&&S.f3){S.bs=G.season||1;gnRelic(S);S.sh+=10;save();gnShop(done);}else done&&done();});};}
const gnRelic=S=>{const k=Object.keys(GN_REL).find(k=>!S.it[k]);if(k)S.it[k]=1;return k;};

/* ---------- the first night: another ghost climbs on what is hers, and she asks for somebody in her corner; it can be slept through ---------- */
function gnFirst(done){const S=gnSt(G),f=gnRef(G);if(!f){done();return;}S.last=gameWeek(G);S.haunts++;save();const W={};
  const end=(win,F,by)=>{S.alt=1;S.sh+=win==null?0:win?3:2;if(win){S.wins++;S.kn.krahang=(S.kn.krahang||0)+1;}gnPlan(G);S.nw=gameWeek(G)+3;save();
    ghPlay([...(win==null?[MY("ขอโทษเรื่องต้นกล้วยนะ… พรุ่งนี้จะบอกทุกคนให้เบามือ"),TN("…ยังรู้จักขอโทษ ดีกว่าที่คิด","neutral")]:[TN(by?pk(GH_SUB_W).replace("{f}",by.name):win?"ฮิ ๆ เจ้าสั่งมุมเข้าท่าดีนี่ …เรื่องต้นกล้วย ข้ายกให้ครึ่งหนึ่ง":"ข้าแค่ลื่นใบตอง! …แต่ขอบใจนะที่ยืนอยู่ด้วย",win?"smile":"shy")]),
      GMOFF(),MORNING(),C("เมื่อเช้าครูยกโต๊ะไม้เก่ากับน้ำแดงไปตั้งข้างกอกล้วยให้เขาแล้ว ขอขมากันหน่อย"),{n:"nar",t:"คืนนั้น น้ำแดงหายไปครึ่งแก้ว",bg:"camp_night"},
      TN("ข้าไม่ได้จะช่วยพวกเจ้าหรอกนะ แต่ผีตนไหนมาเหยียบที่ของข้า ข้าจะไล่เอง","angry_smile"),N("กดโต๊ะข้างกอกล้วยในภาพค่าย ดูฝีมือนางตานี แล้วถวายของให้เธอก่อนคืนผีครั้งหน้าได้")],done,{bg:"dream",look:"casual"});};
  ghPlay([...GH_OPEN[1],TN("เตะต้นข้าวันละสามร้อยที… คืนนี้ข้ามาคิดค่าเช่าต้นกล้วย","angry_smile"),N("ยังพูดไม่ทันจบ มีเงาดำร่อนลงมาจากหลังคา ยืนอยู่กลางเวที"),{n:"npc",who:GH_NAME.krahang,t:GH_SOUND.krahang},
    TN("…ใครอนุญาตให้เจ้าขึ้นมาบนที่ของข้า","scary"),TN("เจ้าคนน่ะ มายืนมุมให้ข้าที ข้าไม่เคยมีใครยืนมุมให้มาก่อน","shy"),
    {choice:[{t:"ยืนมุมให้นางตานี",fx:()=>{W.go=1;}},{t:"ขอโทษนางตานี แล้วนอนต่อ",fx:()=>{W.go=0;}}]}],()=>{if(W.go)gnBout({k:"krahang",adj:-1.6,live:1,bg:"bg_dream.webp"},end);else end(null);},{bg:"dream_room",look:"casual"});}

/* ---------- a ghost night ---------- */
const GN_IN=["หมาข้างค่ายหอนพร้อมกันสามตัว แล้วเงียบกริบ ในฝันมีเวทีตั้งอยู่กลางดงกล้วย","ตีสอง กลิ่นธูปลอยมาทั้งที่ไม่มีใครจุด ในฝันคุณยืนอยู่ข้างเวทีกลางดงกล้วย","ลมเย็นพัดผ่านกอกล้วยทั้งที่หน้าต่างปิดหมด ไฟเวทีกลางดงกล้วยติดขึ้นเองทีละดวง"];
const GN_GO=["มาอีกตนแล้ว เจ้ายืนมุมให้ข้านะ","ค่ายนี้มีเจ้าที่แล้ว ใครอนุญาตให้เข้ามา","ข้าหิวพอดี รีบจัดการแล้วไปตลาดกัน"];
const GN_W=["ไปซะ! แล้วบอกพวกด้วยว่าที่นี่มีคนเฝ้า","ฮิ ๆ ข้าเก่งขึ้นอีกแล้ว เห็นไหม","เจ้าสั่งมุมเข้าท่าดีนี่"],GN_L=["คืนนี้มันแรงกว่าที่คิด คราวหน้าเอาของกินมาให้ข้าก่อนสิ","ข้าแค่ลื่น! …อย่าไปเล่าให้ใครฟังนะ","จำลูกเล่นมันไว้ คราวหน้าเอาคืน"];
/* v1.91.634 (Man, 3 Jan 2027: "make Nang Tani fight first, before our fighters"): she opens every ghost bout. If she goes down, the camp's best one may climb in once, against what is left of the ghost.
   cb(win, F, by): by = the fighter who finished it, or null when she did */
const GH_SUB_T=["ข้าขอพักแป๊บเดียว… ใครขึ้นไปแทนข้าที","มันเหลืออีกนิดเดียวเอง ช่วยข้าหน่อย","ขาข้าพันกับสไบ! อย่าเพิ่งให้มันหนีนะ"];
const GH_SUB_W=["{f}ใช้ได้นี่ …แต่ข้าทำให้มันเหนื่อยไว้ก่อนนะ จำไว้","คนค่ายนี้เตะหนักจริง ๆ ข้าถึงได้บ่นทุกวันไง","ขอบใจนะ{f} …พรุ่งนี้เตะต้นข้าได้ห้าที แถมให้"];
function ghSub(F,bg,cb){const f=gnRef(G),q=F&&F.B&&F.B.f;if(!f||!q){cb(false,F,null);return;}const W={go:0},left=clamp((F.B.hp||50)/(F.B.hp0||100),.3,.85);
  ghPlay([TN(pk(GH_SUB_T),"angry"),N((GH_ENTER[f.id]||GH_ENTER._).replace(/\{f\}/g,f.name)),{choice:[{t:`${f.name}ขึ้นต่อ`,fx:()=>{W.go=1;}},{t:"คืนนี้พอแค่นี้",fx:()=>{W.go=0;}}]}],()=>{if(!W.go){cb(false,F,null);return;}
    const id=q.id;G.F[id]=q;q.__ladHp=left;q.fatigue=0;const bk={id:"bsub"+gameWeek(G)+(W.n=Math.floor(Math.random()*1e4)),a:f.id,b:id,week:G.week,tier:"gnight",rounds:2,ev:1,dream:1,ctrl:true,waiDone:true,bg:bg||"bg_dream.webp"};
    try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}delete q.__ladHp;delete G.F[id];const F2=LASTF,w=dmWinFrom(F2)==="A";cb(w,w?F2:F,w?f:null);});},{bg:"dream",look:"casual"});}
/* one bout of hers: live with the player in the corner, or decided while he sleeps on */
function gnBout(o,cb){const ref=gnRef(G),m0=ghSt(G).merit,qid=ghFoe(G,o.k,ref),q=G.F[qid],a=ghAlly(G,ref);for(const [x] of ATTRS)q.a[x]=clamp(q.a[x]+(o.adj||0)+Math.min(1.2,(gnLv(G)[0]-1)*.055),3,19.9);q.name=q.full=o.name||GH_NAME[o.k];q.hpX=o.hp||0;q.gn={k:o.k,k2:o.k2,kn:o.kn?1:0};if(o.k2)q.sprite="boss_"+o.k; /* the big ones have their own look: a/boss_<id>_sheet.webp (code-made stand-ins until Codex's art arrives, same file names) */
  const end=F=>{delete G.F[qid];delete G.F[a];const w=dmWinFrom(F)==="A";if(!w&&o.live)ghSub(F,o.bg,cb);else cb(w,F,null);};
  if(!o.live){end(quickFight(G.F[a],q,(G.seed^0x71e3)+gameWeek(G)*29,GH_ROUNDS));return;}
  const bk={id:"bgn"+gameWeek(G),a,b:qid,week:G.week,tier:"gnight",rounds:GH_ROUNDS,ev:1,dream:1,ctrl:true,waiDone:true,bg:o.bg};
  try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}end(LASTF);});}
/* what a night gives: shells, what she learnt, a little merit; the plates are empty again */
function gnGain(S,win,F,x){const l0=gnLv(G)[0],E=gnE(G),ko=win&&F&&F.result&&/KO/.test(F.result.type||""),sh=(win?5:2)+(ko?2:0)+(x||0);S.sh+=sh;S.ex+=(win?3:2)*(E.xp?2:1)+(x?4:0);S.pl=[];S.haunts++;if(win)S.wins++;S.tb=clamp((S.tb||0)+(win?2:1),0,ghCap(G));if(win)S.merit=clamp(S.merit+1,0,GH_MAX);save();
  const l1=gnLv(G)[0],nw=GN_AUTO.filter(([k,v])=>v>l0&&v<=l1).map(([k])=>GH_TREE.find(n=>n.k===k).n);return [N(`ได้เบี้ยผี ${sh} เบี้ย${ko?" · น็อกได้แถมอีก 2":""}`),...(l1>l0?[N(`นางตานีขึ้นเป็น Lv.${l1}${nw.length?` · ได้ท่าใหม่ ${nw.join(" ")}`:""}`)]:[])];}
function gnNight(done){const S=gnSt(G),k=S.nk,wd=S.wd!=null?GH_WANDER[S.wd]:null,nm=wd?wd[1]:GH_NAME[k],kn=(S.kn[k]||0)>0,W={live:1};(S.ogSeen=S.ogSeen||{})[k]=G.season||1;
  ghPlay([N(pk(GN_IN)),{n:"npc",who:nm,t:wd?wd[2]:GH_SOUND[k]},TN(pk(GN_GO),"angry_smile"),...(kn?[N(`สมุดผีครูแดง: ${GN[k].tip}`)]:[]),
    {choice:[{t:"ยืนมุมให้นางตานี",fx:()=>{W.live=1;}},{t:"นอนต่อ ให้นางตานีจัดการเอง",fx:()=>{W.live=0;}}]}],()=>
    gnBout({k,name:nm,kn,live:W.live,adj:wd?.35:0,bg:"bg_dream.webp"},(win,F,by)=>{if(win)S.kn[k]=(S.kn[k]||0)+1;gnPlan(G);const g=gnGain(S,win,F),fr=win&&!wd&&!S.fr[k]&&S.kn[k]>=3;
      ghPlay([TN(by?pk(GH_SUB_W).replace("{f}",by.name):pk(win?GN_W:GN_L),win?"smile":"angry"),...g],()=>fr?gnFree(k,()=>gnShop(done)):gnShop(done),{bg:"dream",look:"casual"});}),{bg:"dream",look:"casual"});}
TIER.gnight={...TIER.dream,name:"คืนผี"};TIER_BG.gnight="bg_dream.webp";BGIMG.ghost_banyan="bg_ghost_banyan.webp";BGIMG.ghost_ruin="bg_ghost_ruin.webp";

/* ---------- three wins: what still ties it here ---------- */
const GN_KNOT={
 krasue:{who:"กระสือ",a:["ตอนมีชีวิต ข้าทำกับข้าวเลี้ยงคนทั้งหมู่บ้าน ทุกคนอิ่มหมด… ไม่มีใครถามเลยว่าข้ากินหรือยัง","ข้าเลยหิวมาจนถึงตอนนี้"],o:"กินข้าวด้วยกันไหม หุงเผื่อไว้แล้ว",z:["…กินข้าวหรือยัง คำนี้ข้ารอมาร้อยปีเลยนะ","อิ่มแล้ว… คราวนี้ข้าขอทำให้เจ้ากินบ้าง"]},
 krahang:{who:"กระหัง",a:["ข้าเรียนวิชามาบินกลับบ้านทุกคืน อยากเห็นหน้าลูก แต่บินสูงไป… หลังคาบ้านไหนก็เหมือนกันหมด","ข้าจำบ้านตัวเองไม่ได้แล้ว"],o:"งั้นฉันจะจุดตะเกียงไว้บนหลังคาค่ายให้ทุกคืน",z:["มีไฟดวงหนึ่งรอข้าอยู่… แค่นี้ก็เหมือนมีบ้านแล้ว","กระด้งป้าแต๋ว ข้าจะเอาไปคืนให้นะ"]},
 mabong:{who:"ผีม้าบ้อง",a:["ข้าสัญญากับสาวคนหนึ่งไว้ ว่าจะไปถึงก่อนฟ้าสาง… ข้าเลยวิ่งมาทุกคืน ไม่เคยทันเลยสักคืน","เขาคงโกรธข้ามาก"],o:"หลวงพ่อเล่าว่ามีแม่เฒ่าคนหนึ่ง ทำบุญให้คนรักที่มาไม่ถึง ทุกวันพระจนสิ้นอายุ",z:["……เขารอข้าอยู่เหรอ ไม่ได้โกรธเหรอ","ฮี้… ข้าไม่ต้องวิ่งแล้วใช่ไหม"]},
 phiphong:{who:"ผีโพง",a:["แสงนี่ข้าไม่ได้เอาไว้หลอกใคร ข้าหาของ… แหวนแต่งงานข้าตกในคูน้ำข้างค่ายนี่แหละ","ข้าส่องหามาหลายสิบปีแล้ว"],o:"พรุ่งนี้ทั้งค่ายจะช่วยกันลงไปหาให้",z:["ฟุดฟิด… นี่ไม่ได้ร้องไห้นะ จมูกข้ามันเป็นแบบนี้เอง","ทองยังสีเดิมเลย… ขอบใจนะ ข้าส่องไฟหาของให้พวกเจ้าบ้างดีกว่า"]}};
function gnFree(k,done){const S=gnSt(G),X=GN_KNOT[k],n=t=>({n:"npc",who:X.who,t});S.fr[k]=G.season||1;S.merit=clamp(S.merit+6,0,GH_MAX);S.tb=clamp((S.tb||0)+2,0,ghCap(G));gnPlan(G);save();
  ghPlay([N(`${X.who}ไม่ได้หนีไปเหมือนทุกครั้ง แต่นั่งลงข้างเวที`),MY("ยังห่วงอะไรอยู่เหรอ"),...X.a.map(n),{choice:[{t:X.o,then:[]},{t:"พนมมือ แล้วแผ่เมตตาให้",then:[N("คุณพนมมือ นางตานีพนมตาม ทั้งดงกล้วยเงียบสนิทเป็นครั้งแรก")]}]},...X.z.map(n),TN("เจ้านี่… ไล่ผีไม่เป็นหรอก เจ้าเป็นแต่ชวนผีมาอยู่ด้วย","shy"),
    N(`${X.who}เลิกหลอกคนแล้ว ไปเปิดแผงในตลาดผีตีสามแทน · บุญค่าย +6`)],done,{bg:"dream",look:"casual"});}

/* ---------- the big one, once a year, the night Lent ends ---------- */
const GN_BOSS=[["krahang","mabong","กระหังเฒ่าแห่งลานวัด","ข้าบินวนวัดนี้มาก่อนพ่อของปู่เจ้าจะเกิดเสียอีก"],["mabong","krasue","ม้าบ้องตาแดง","เสียงกีบข้าดังไปเจ็ดหมู่บ้าน เจ้าหนีไปไหนไม่พ้นหรอก"],["krasue","phiphong","กระสือพันปี","ข้าลอยอยู่เหนือยอดเจดีย์ตั้งแต่ยังไม่มีเจดีย์"],["phiphong","krahang","ผีโพงไฟท่วมทุ่ง","คืนนี้ทั้งทุ่งจะสว่างด้วยจมูกข้าเอง"]];
function gnBoss(done){const S=gnSt(G),B=GN_BOSS[((S.bn||0))%4],W={go:0};S.bs=G.season||1;save();
  ghPlay([N("คืนออกพรรษา พระจันทร์เต็มดวง ในฝันมีเวทีเก่าตั้งอยู่กลางลานวัดร้าง คนดูเป็นเงาทั้งหมด"),{n:"npc",who:B[2],t:B[3]},TN("ตัวนี้ของจริง… มันมีสองลูกเล่น สลับกันทุกยก จะสู้ไหม ข้าตามใจเจ้า","angry"),
    {choice:[{t:"รับคำท้า ยืนมุมให้นางตานี",fx:()=>{W.go=1;}},{t:"ปีนี้ขอผ่าน",fx:()=>{W.go=0;},then:[TN("ก็ได้ ปีหน้ามันมาอีกอยู่แล้ว ไปนอนเถอะ","neutral")]}]}],()=>{if(!W.go){done();return;}S.bn=(S.bn||0)+1;
    gnBout({k:B[0],k2:B[1],name:B[2],live:1,adj:1.1,hp:12,kn:(S.kn[B[0]]||0)>0&&(S.kn[B[1]]||0)>0,bg:"bg_ghost_ruin.webp"},(win,F,by)=>{const g=gnGain(S,win,F,win?10:3),r=win?gnRelic(S):null;if(win)S.bw=(S.bw||0)+1;save();
      ghPlay([TN(by?"ชนะแล้ว! …เอาเป็นว่าชนะด้วยกัน ข้าแบ่งให้ครึ่งหนึ่ง":win?"ชนะแล้ว! ข้าชนะตัวนั้นแล้ว! เจ้าเห็นใช่ไหม บอกว่าเห็นสิ":"เกือบแล้ว… อีกนิดเดียวเอง ปีหน้าข้าเอาคืนแน่",win?"smile":"angry"),...g,...(r?[N(`เจอ “${GN_REL[r]}” ตกอยู่กลางเวที เก็บไว้ที่ศาลแล้ว`)]:[])],()=>gnShop(done),{bg:"ghost_ruin",look:"casual"});});},{bg:"ghost_ruin",look:"casual"});}

/* ---------- the 3 a.m. market: open only now ---------- */
const gnPic=k=>`<i class="gni">${PIC("gn_"+k)}</i>`,gnSh=n=>`<span class="gnc">${PIC("gn_shell")}<b class="num">${n}</b></span>`;
const gnCost=(S,k)=>{const o=GN_OFF[k]||GN_SHOP[k];return o.cost?o.cost(S.it[k]||0):o.s;};
const gnStock=S=>[...Object.keys(GN_OFF).filter(k=>GN_OFF[k].s),...Object.keys(GN_SHOP)].filter(k=>{const o=GN_OFF[k]||GN_SHOP[k];return (!o.from||S.fr[o.from])&&!(o.col&&S.it[k])&&!(o.max&&(S.it[k]||0)>=o.max);});
function gnShop(done){UI.gnDone=done;UI.gnW=gameWeek(G);UI.gnSay=null;UI.modal={type:"ghmkt"};render();} /* v1.91.634: the market has its own tune (ghostmus.js) */
const GN_HI=["ตลาดผีเปิดตอนตีสาม ปิดตอนไก่ขัน รีบเลือกเลย","เบี้ยผีใช้กลางวันไม่ได้นะ ร้านส้มตำเขาไม่รับ","ของที่นี่ไม่มีใบเสร็จ แต่ไม่มีใครกล้าโกงข้าหรอก"];
XMODAL.ghmkt=()=>{const S=gnSt(G),L=gnStock(S),fr=GN_KS.filter(k=>S.fr[k]),row=k=>{const o=GN_OFF[k]||GN_SHOP[k],c=gnCost(S,k),h=S.it[k]||0;return `<button class="gnr" data-act="gnbuy" data-v="${k}" ${S.sh<c?"disabled":""}>${gnPic(k)}<span><b>${o.n}${h&&!o.col?` <em>มี ${h}</em>`:""}</b><small>${o.d}</small></span>${gnSh(c)}</button>`;},
  sec=(t,A)=>A.length?`<h3>${t}</h3><div class="gnl">${A.map(row).join("")}</div>`:"";
  return {foot:false,body:`<div class="gnm"><div class="gnmh"><h2>ตลาดผีตีสาม</h2>${gnSh(S.sh)}</div><div class="gnh"><img class="face sm" src="${taniFace()}" alt=""><span>“${UI.gnSay||GN_HI[(S.haunts||0)%GN_HI.length]}”</span></div>
   ${fr.length?`<p class="meta">เปิดแผงอยู่: ${fr.map(k=>GH_NAME[k]).join(" · ")}</p>`:""}${sec("ของถวายนางตานี",L.filter(k=>GN_OFF[k]||k==="seed"))}${sec("ของฝากค่าย",L.filter(k=>GN_SHOP[k]&&GN_SHOP[k].use))}${sec("ของสะสม",L.filter(k=>GN_SHOP[k]&&GN_SHOP[k].col))}
   <button class="btn primary gnbye" data-act="gnbye">ไก่ขันแล้ว กลับไปนอน</button></div>`};};
const gnBye=()=>{const d=UI.gnDone;UI.gnDone=null;UI.modal=null;try{AU.startMusic("hub");}catch(e){}save();if(d)d();else render();};
{const _x=ACT.closeModal,_b=ACT.closeModalBg;ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="ghmkt")return gnBye();return _x.apply(this,arguments);};ACT.closeModalBg=function(){if(UI.modal&&UI.modal.type==="ghmkt")return;return _b.apply(this,arguments);};}
Object.assign(ACT,{gnbye:gnBye,gnbuy:d=>{const S=gnSt(G),k=d.v,o=GN_OFF[k]||GN_SHOP[k];if(!UI.gnDone||!o||!gnStock(S).includes(k))return;const c=gnCost(S,k);if(S.sh<c)return;S.sh-=c;if(o.use){o.use(G);UI.gnSay=k==="sleep"?"เอาไปแขวนไว้หัวนอนทุกห้องเลย":"พรุ่งนี้เช้าทุกคนจะยิ้มโดยไม่รู้ว่าทำไม";}else{S.it[k]=(S.it[k]||0)+1;UI.gnSay=o.col?GN_COL.every(x=>S.it[x])?"ครบทุกชิ้นแล้ว! เดี๋ยวข้าชวนหิ่งห้อยมาอยู่ที่ศาล":"เก็บไว้ที่ศาลให้ข้าดูแลนะ":k==="seed"?"ร้อยปี… เมล็ดนี้แก่กว่าครูแดงอีก":"ของดี! อย่าลืมเอามาวางให้ข้าก่อนคืนผีล่ะ";}try{AU.sfx("coin");}catch(e){}save();render();}});

/* ---------- her table, later her shrine ---------- */
const gnHas=G=>{const S=G&&G.gh;return !!(S&&S.on&&(S.shrine||gnSt(G).alt));};
function gnStats(G){const r=gnRef(G);if(!r)return null;const id=ghAlly(G,r),a={...G.F[id].a};delete G.F[id];return a;}

/* ---------- v1.91.578 (Man: "I can't talk to Nang Tani any more; a mind link at her shrine, she could come and thank us in a dream if we give often, or ask for something") ----------
   Once a week the player can reach her from her table (before the shrine) or her shrine: free, and it does not use up the week. Now and then she asks for one thing; it is marked on the
   offerings until it is given. Every few weeks of giving she comes into a dream to say thank you, with something small. */
const GN_WISH={tom:["ข้าฝันถึงขนมต้ม… ผีก็ฝันได้นะ","ขนมต้ม! ข้าแค่บ่นเฉย ๆ เจ้าจำได้ด้วยเหรอ"],red:["ร้อนจัง… น้ำแดงสักแก้ว ใส่น้ำแข็งเยอะ ๆ","ชื่นใจ! เห็นไหมว่าข้าบอกแล้ว ผีก็ร้อนเป็น"],jas:["พวงมาลัยเก่าเหี่ยวแล้ว ข้าไม่ได้บ่นนะ แค่บอกให้รู้","พวงใหม่! …ข้าจะไม่ถอดเลย จนกว่ามันจะเหี่ยวอีก"],
 silk:["ผ้าแพรผืนนี้สีซีดแล้ว ผีบ้านอื่นเขามีใหม่ทุกปี","สีสดเชียว! คืนนี้ข้าจะเดินผ่านบ้านอื่นช้า ๆ"],boba:["แก้วที่มีเม็ดดำ ๆ นั่นน่ะ เด็กค่ายเจ้าดูดเสียงดังทุกเย็นเลย","ดูดเสียงดังแบบนี้ใช่ไหม… ซู้ด! ฮิ ๆ ข้าเข้าใจเด็กแล้ว"]};
const gnAsk=S=>{const a=S.ask;if(!a)return null;if(gameWeek(G)-a.w>5){S.ask=null;S.askN=gameWeek(G)+4;return null;}return a.k;};
const GN_IDLE=["วันนี้ใบกล้วยข้าสวยเป็นพิเศษ เจ้าสังเกตไหม","เมื่อคืนข้านับดาวจนถึงเช้า ได้สามพัน แล้วลืม","ได้ยินเสียงกระสอบไหม นั่นแหละเสียงนาฬิกาปลุกของข้า","มดเดินผ่านจานข้าไปเจ็ดตัว ข้าปล่อยไป วันนี้ใจดี","ใครต้มมาม่าตอนตีสอง กลิ่นมาถึงกอข้าเลย"];
function gnMindHTML(S){const k=gnAsk(S),used=S.mindW===gameWeek(G),sulk=S.sulk===1;return `<div class="gnmd${k?" ask":""}"><p>“${sulk?"……(หันหลังให้)":k?GN_WISH[k][0]:GN_IDLE[gameWeek(G)%GN_IDLE.length]}”</p><button class="btn sm ${used||sulk?"":"gold"}" data-act="gnmind" ${used||sulk?"disabled":""}>${used?"คุยแล้ว":"สื่อจิต"}</button></div>`;}
/* before the shrine: eight talks of her table days, then the ones that fit anywhere */
const TT0=[
 {k:"t_table",o:[TN("โต๊ะตัวนี้ขาข้างหนึ่งสั้นไปนิดนะ น้ำแดงข้าเอียงทุกคืน","neutral")],c:[["เดี๋ยวเอาไม้มารองให้",3,"…ไม่เคยมีใครก้มดูขาโต๊ะให้ข้ามาก่อน","shy"],["เอียงแล้วเท่ดีออก",1,"เท่กับหกมันห่างกันนิดเดียวนะ","angry_smile"],["จะซื้อโต๊ะใหม่ให้",2,"ไม่เอา ข้าเริ่มชินกับตัวนี้แล้ว","smile"]]},
 {k:"t_cat",o:[TN("แมวแถวนี้มานอนโคนต้นข้าทุกบ่าย มันมองเห็นข้านะ แต่มันไม่สนใจ","angry")],c:[["แมวก็เป็นแบบนี้แหละ",2,"ผีร้อยปี แพ้แมวสามขวบ… อย่าบอกใคร","shy"],["แปลว่ามันไว้ใจคุณ",3,"…จริงเหรอ งั้นพรุ่งนี้ข้าจะบังแดดให้มัน","smile"],["เดี๋ยวไล่ให้",0,"ห้ามไล่! ข้าบ่นเฉย ๆ","angry"]]},
 {k:"t_wifi",o:[TN("เด็กค่ายเจ้ายืนถือแผ่นแบน ๆ ตรงต้นข้าทุกคืน แล้วพูดว่า “สัญญาณดีตรงนี้” ข้าส่งสัญญาณอะไรให้มันเหรอ","neutral")],c:[["คุณคือเสาสัญญาณของค่าย",3,"ข้าเป็นเสา… เสาที่สวยที่สุดใช่ไหม ตอบเร็ว ๆ","smile"],["มันดูคลิปมวยอยู่",2,"ข้าแอบดูข้างหลังด้วย เมื่อคืนข้าเชียร์มุมน้ำเงิน แพ้เลย","angry_smile"],["เดี๋ยวบอกให้ไปยืนที่อื่น",0,"ไม่ต้อง… ดึก ๆ มันเงียบ มีคนมายืนก็ดี","shy"]]},
 {k:"t_punch",o:[TN("เมื่อคืนข้าแอบซ้อมหมัดตรงตามที่ครูเจ้าสอน ใบกล้วยขาดไปสามใบ","angry_smile")],c:[["ขอดูหน่อยได้ไหม",3,"ฮึบ! …ลมที่พัดหน้าเจ้าเมื่อกี้แหละ หมัดข้า","smile"],["ต้องหมุนสะโพกด้วยนะ",2,"ข้าไม่แน่ใจว่าข้ามีสะโพกไหม …แต่จะลองดู","neutral"],["ใบกล้วยน่าสงสาร",1,"ข้าขอโทษมันแล้ว มันก็เหมือนผมข้านี่แหละ","shy"]]},
 {k:"t_name",o:[TN("เจ้าเรียกข้าว่านางตานี ครูเจ้าเรียกว่าเจ้าแม่ เด็ก ๆ เรียกว่า “ต้นนั้นน่ะ” …ข้าชอบแบบแรก","neutral")],c:[["มีชื่ออื่นอีกไหม",2,"เคยมี… ไว้สนิทกว่านี้จะบอก ถ้าข้ายังจำได้","shy"],["เรียกว่าคุณตานีได้ไหม",3,"คุณตานี… สุภาพเกินไปแล้ว พูดอีกทีซิ","smile"],["ต้นนั้นน่ะ",-1,"……คืนนี้เจ้านอนตะแคงซ้ายนะ ข้าจะนั่งข้างขวา","scary"]]},
 {k:"t_rain",o:[TN("ฝนตกทีไร เด็ก ๆ วิ่งเข้าใต้หลังคากันหมด ไม่มีใครเอาร่มมากางให้ข้าเลย","neutral")],c:[["ผีเปียกได้ด้วยเหรอ",1,"ไม่เปียก แต่มันเป็นเรื่องของน้ำใจ","angry_smile"],["เดี๋ยวเอาร่มมาปักไว้ให้",3,"…สีเขียวนะ ข้าเลือกได้ใช่ไหม","shy"],["ต้นกล้วยชอบฝนไม่ใช่เหรอ",2,"ชอบสิ แต่ก็อยากให้มีคนถาม","smile"]]},
 {k:"t_shrine",o:[TN("ต้นโพธิ์ข้างวัดเขามีศาลเป็นหลัง มีบันไดด้วย ข้าไม่ได้อิจฉานะ ข้าแค่เล่า","angry_smile")],c:[["เดี๋ยวสร้างให้บ้าง",3,"ข้าไม่ได้ขอ! …เอาแบบมีชานให้นั่งแกว่งเท้าได้นะ","shy"],["ต้องทำยังไงถึงจะได้",2,"ทำบุญให้ค่ายเยอะ ๆ เดี๋ยวหลวงพ่อก็เดินผ่านมาเองแหละ","smile"],["โต๊ะก็ดีแล้ว",0,"…ก็ดี ขาสั้นไปข้างหนึ่งเท่านั้นเอง","neutral"]]},
 {k:"t_door",o:[TN("เข้าฝันคนมันเหมือนเคาะประตูบ้าน บางคนล็อก บางคนเปิดโล่ง ของเจ้าเปิดโล่ง แถมรกด้วย","angry_smile")],c:[["รกยังไง",2,"มีแต่ตัวเลขกับกับข้าว ข้าเดินสะดุดใบเสร็จไปสามรอบ","smile"],["คราวหน้าจะเก็บให้",3,"วางเก้าอี้ให้ข้าตัวหนึ่งก็พอ","shy"],["จะล็อกประตูแล้ว",0,"ล็อกไปเถอะ ข้าเข้าทางหน้าต่าง","scary"]]}];
function gnMind(){const S=gnSt(G),w=gameWeek(G);if(!gnHas(G)||S.mindW===w||S.sulk===1)return;const back=()=>{UI.modal={type:"ghshrine"};render();};UI.modal=null;if(S.shrine){ghTalk(back);return;}
  S.mindW=w;S.tt=S.tt||[];const first=!S.mind1;S.mind1=1;const ok=TT.filter(t=>["green","lotto","daeng","radio","girls","fear","moon","slang"].includes(t.k));let pool=TT0.filter(t=>!S.tt.includes(t.k));if(!pool.length)pool=ok.filter(t=>!S.tt.includes(t.k));if(!pool.length){S.tt=[];pool=TT0;}
  const T=pool[Math.floor(Math.random()*pool.length)];S.tt.push(T.k);save();
  playScene([...(first?[N("คุณวางมือบนโต๊ะไม้ หลับตา แล้วลองเรียกในใจ ลมข้างกอกล้วยหยุดพัด"),TN("…เฮ้ย ใครเคาะหัวข้า","angry"),MY("ผู้จัดการเอง"),TN("คนส่งจิตเป็นด้วยเหรอ …เคาะเบา ๆ หน่อย ข้าตกใจเป็นนะ","shy")]:[N("คุณวางมือบนโต๊ะไม้ หลับตา แล้วเรียกในใจ แสงสีเขียวค่อย ๆ ลอยออกมาจากกอกล้วย")]),...T.o,
   {choice:T.c.map(([t,v,r,img])=>({t,fx:()=>{S.tb=clamp((S.tb||0)+2+v,0,ghCap(G));save();},then:[TN(r,img)]}))},{inject:()=>[N(`ความสนิทกับนางตานี ${S.tb}`)]}],back,{bg:"camp_night",look:"casual",tf:1});}
Object.assign(ACT,{gnmind:()=>{AU.sfx("bell1");gnMind();}});
const GN_THX=[
 {at:3,sh:3,s:()=>[N("คืนนี้ไม่มีเสียงหมาหอน ในฝันมีโต๊ะไม้ตัวเก่า จานทุกใบสะอาดเอี่ยม"),TN("ข้าล้างเอง เห็นไหม ผีก็ล้างจานเป็น","smile"),TN("…ขอบใจนะ ที่ไม่ลืมข้า","shy")]},
 {at:8,sh:5,s:()=>[N("ในฝัน มีใบตองพับเป็นรูปนวมเล็ก ๆ วางอยู่บนหมอนคุณ"),TN("ข้าพับให้ เจ้าให้ข้ามาแปดครั้งแล้ว ข้านับนะ","shy"),TN("เบี้ยนี่ก็เอาไป ข้าเก็บได้โคนต้น ไม่ได้ขโมยใครมา","angry_smile")]},
 {at:15,sh:3,rest:6,s:()=>[N("คุณฝันว่าเดินเข้าครัว นางตานียืนหันหลังคนหม้ออยู่"),TN("ข้าวต้มมัด ข้าห่อเองสิบห้ามัด เท่าที่เจ้าเคยให้ข้า","smile"),MY("ผีทำกับข้าวได้ด้วยเหรอ"),TN("ทำได้ แต่กินได้แค่ในฝัน รีบกินก่อนไก่ขัน","angry_smile"),N("เช้าวันต่อมา ทั้งค่ายบอกว่าตื่นมาแล้วอิ่มแปลก ๆ")]},
 {at:24,sh:8,s:()=>[N("ในฝัน นางตานีนั่งนับนิ้วอยู่ข้างเตียง"),TN("ยี่สิบสี่ครั้ง… ปู่เจ้ายังไม่เคยให้ข้าเยอะเท่านี้เลย","shy"),TN("อย่าไปบอกเขานะ เดี๋ยวเขาน้อยใจ","angry_smile"),N("ไกล ๆ มีเสียงคนแก่หัวเราะเบา ๆ")]},
 {at:36,sh:10,s:()=>[N("คุณฝันถึงค่ายตอนเช้ามืด ต้นกล้วยทั้งกอออกปลีพร้อมกัน"),TN("ปกติข้าออกปลีทีละต้น คืนนี้ข้าอยากอวด","smile"),TN("ทั้งหมดนี่ของเจ้า …ห้ามเอาไปทำแกงนะ","angry_smile")]}];
const GN_THX2={sh:4,s:()=>[N("ลมเย็นพัดผ่านเตียง มีกลิ่นมะลิจาง ๆ"),TN("ไม่มีอะไร แค่แวะมาบอกว่าขอบใจ นอนต่อเถอะ","smile")]};
/* thanks first, then a wish; at most one of them, and never on top of another ghost scene */
const gnVisit=G=>{const S=gnSt(G),w=gameWeek(G);if(!S.on||!gnHas(G)||S.sulk===1||w-(S.lastAny??-99)<2||w-(S.visAbs??-99)<3)return null;const i=S.thx||0,T=GN_THX[i];if(T?(S.gv||0)>=T.at:(S.gv||0)>=36+14*(i-GN_THX.length+1))return {k:"thx",T:T||GN_THX2};
  if(S.askN==null)S.askN=w+2;return !gnAsk(S)&&w>=S.askN?{k:"ask"}:null;};
function gnVisitPlay(V,done){const S=gnSt(G),w=gameWeek(G);S.visAbs=w;S.lastAny=w;
  if(V.k==="thx"){const T=V.T;S.thx=(S.thx||0)+1;S.sh=(S.sh||0)+T.sh;if(T.rest)for(const f of roster(G))f.fatigue=clamp(f.fatigue-T.rest,0,100);save();ghPlay([...T.s(),N(`ได้เบี้ยผี ${T.sh} เบี้ย${T.rest?` · ทั้งค่ายหายล้า ${T.rest}`:""}`)],done,{bg:"dream_room",look:"casual",tf:1});return;}
  const L=Object.keys(GN_WISH).filter(k=>k!==S.askL&&!S.pl.includes(k)),k=L[Math.floor(Math.random()*L.length)]||"tom";S.ask={k,w};S.askL=k;save();ghPlay([N("ตีสอง มีเสียงเคาะเบา ๆ ที่หัวเตียง"),TN(GN_WISH[k][0],k==="jas"||k==="silk"?"shy":"neutral"),N(`นางตานีอยากได้${GN_OFF[k].n} วางให้ได้ที่${S.shrine?"ศาล":"โต๊ะข้างกอกล้วย"}`)],done,{bg:"dream_room",look:"casual",tf:1});}
{const _q=questExtra;questExtra=function(done,rng){if(_q(done,rng))return true;try{if(G&&!G.ended&&!G.casual){const V=gnVisit(G);if(V){gnVisitPlay(V,done);return true;}}}catch(e){console.error("tani visit",e);}return false;};}
/* v1.91.587 (Man): the first thing she is given each week is what brings her closer; the rows say so until it has been given */
const gnTb=k=>(GH_GIFTS.find(q=>q.k===k)||{tb:4}).tb;
const GN_TABS=[["o","ถวายของ"],["s","ฝีมือ"],["b","สมุดผี"]];
function ghShrineHTML(){const S=gnSt(G),t=UI.gnTab||"o",[l,x,n]=gnLv(G),lv=ghSlv(G),a=gnStats(G)||{},wk=S.nw==null?null:Math.max(1,S.nw-gameWeek(G)),used=S.giftW===gameWeek(G);
  const bar=(k,v)=>`<div class="gnb"><span>${k}</span><i><b style="width:${Math.min(100,v*5)}%"></b></i><em class="num">${v.toFixed(1)}</em></div>`;
  const head=`<h2>${lv?"ศาลนางตานี":"โต๊ะข้างกอกล้วย"}</h2><div class="gnt"><img class="face" src="${taniFace()}" alt=""><div><b>${TANI} Lv.${l}</b><i class="gnx" role="img" aria-label="${x}/${n}"><b style="width:${l>=GN_LV?100:x/n*100}%"></b></i><small>ความสนิท ${S.tb||0} · บุญค่าย ${S.merit}</small></div>${taniFitBtn(gnSh(S.sh))}</div>
   ${gnMindHTML(S)}<div class="seg gntabs" role="group">${GN_TABS.map(([k,v])=>`<button data-act="gntab" data-v="${k}" aria-pressed="${t===k}">${v}</button>`).join("")}</div>`;
  let b="";
  if(t==="o"){const pl=[0,1,2].map(i=>{const k=S.pl[i];return k?`<div class="gnp">${gnPic(k)}<small>${GN_OFF[k].n}</small></div>`:`<div class="gnp no"><small>จานว่าง</small></div>`;}).join("");
    const wn=gnAsk(S),row=k=>{const o=GN_OFF[k],h=S.it[k]||0,on=S.pl.includes(k),no=on||S.pl.length>=3&&wn!==k||(o.s?!h:G.cash<o.c);return `<button class="gnr${wn===k&&!on?" want":""}" data-act="gnoff" data-v="${k}" ${no?"disabled":""}>${gnPic(k)}<span><b>${o.n}</b><small>${o.d}</small></span><em>${on?"วางแล้ว":o.s?`มี ${h}`:fmt(o.c)}${hb&&!no&&gnTb(k)>0?` <i class="gnhh">♥+${gnTb(k)}</i>`:""}</em></button>`;},hb=!used&&S.sulk!==1&&(S.tb||0)<ghCap(G);
    b=`<p class="gnw">${S.sulk===1?"นางตานีงอนอยู่ ทำบุญให้บุญค่ายกลับไปถึง 45 ก่อน":wk==null?"":`คืนผีครั้งหน้า: ${S.wd!=null?GH_WANDER[S.wd][1]:S.kn[S.nk]||S.om&&S.om[S.nk]?GH_NAME[S.nk]:"ยังไม่รู้ว่าใครจะมา"} · อีกราว ${wk} สัปดาห์`}</p><div class="gnpl">${pl}</div>
     <div class="gnl of">${Object.keys(GN_OFF).filter(k=>!GN_OFF[k].s||S.it[k]||S.pl.includes(k)).map(row).join("")}</div>`;}
  else if(t==="s"){const T=gnTk(G),nx=GH_SLV[lv+1];
    b=`<p class="meta">แอบดูพวกเราซ้อมทุกคืน ค่ายเก่งขึ้น เธอก็เก่งขึ้นเอง</p>${bar("หมัด",a.punch||0)}${bar("เตะ",a.kick||0)}${bar("เข่าศอก",((a.knee||0)+(a.elbow||0))/2)}${bar("การ์ด",((a.guard||0)+(a.counter||0))/2)}${bar("อึด",((a.stamina||0)+(a.dur||0))/2)}
     ${lv?(nx?`<div class="ghup"><div><b>ศาล Lv.${lv} ▸ ${nx.n}</b><small>${nx.d}</small></div><button class="btn primary" data-act="ghslvup" ${G.cash<nx.c?"disabled":""}>อัปเกรด ${fmt(nx.c)}</button></div>`:`<p class="meta">ศาล Lv.5 เต็มขั้นแล้ว</p>`):""}
     <h3>ท่าของเธอ</h3><div class="gnl two">${GN_AUTO.map(([k,v])=>{const m=GH_TREE.find(q=>q.k===k),on=T[k];return `<div class="gnv${on?" on":""}"><b>${m.n}</b><small>${on?m.d:`Lv.${v}`}</small></div>`;}).join("")}</div>`;}
  else{const own=GN_COL.filter(k=>S.it[k]),rel=Object.keys(GN_REL).filter(k=>S.it[k]);
    b=`${["tani",...GN_KS].map(k=>{const w=S.kn[k]||0,on=k==="tani"||w||S.om&&S.om[k];return `<div class="gnk2${on?"":" no"}"><b>${on?GH_NAME[k]:"???"}</b>${k==="tani"?"":`<em>${S.fr[k]?"เป็นมิตรแล้ว":`ชนะแล้ว ${Math.min(3,w)}/3`}</em>`}${on?`<p>${GN_BOOK[k][0]}</p><p class="v">${GN_BOOK[k][1]}</p>${w?`<p class="t">${GN[k].tip}</p>`:""}`:""}</div>`;}).join("")}
     <h3>ของสะสม ${own.length+rel.length}/${GN_COL.length+4}</h3><div class="gncol">${own.map(k=>`<div>${gnPic(k)}<small>${GN_SHOP[k].n}</small></div>`).join("")}${rel.map(k=>`<div>${gnPic(k)}<small>${GN_REL[k]}</small></div>`).join("")||(own.length?"":'<p class="meta">ซื้อได้ที่ตลาดผีตีสาม ซึ่งเปิดหลังจบไฟต์ผีเท่านั้น</p>')}</div>`;}
  return `<div class="gnm">${head}${b}</div>`;}
Object.assign(ACT,{ghshrine:()=>{if(!gnHas(G))return;UI.modal={type:"ghshrine"};UI.gnTab="o";AU.sfx("ui");render();},gntab:d=>{UI.gnTab=d.v;AU.sfx("ui");render();},
 gnoff:d=>{const S=gnSt(G),k=d.v,o=GN_OFF[k];if(!o||S.pl.includes(k)||S.pl.length>=3&&gnAsk(S)!==k)return;if(o.s){if(!S.it[k])return;S.it[k]--;}else{if(G.cash<o.c)return;G.cash-=o.c;}if(S.pl.length<3)S.pl.push(k);
   if(S.giftW!==gameWeek(G)){S.giftW=gameWeek(G);const g=GH_GIFTS.find(q=>q.k===k)||{tb:4,m:2,r:["ของแปลกจากตลาดผี… เจ้าเลือกเก่งนี่"]};S.tb=clamp((S.tb||0)+g.tb,0,ghCap(G));S.merit=clamp(S.merit+g.m,0,GH_MAX);S.gv=(S.gv||0)+1;if(gnAsk(S)!==k)toast(`${TANI}: “${pk(g.r)}”`);}if(gnAsk(S)===k){S.ask=null;S.askN=gameWeek(G)+6+Math.floor(Math.random()*4);S.tb=clamp((S.tb||0)+3,0,ghCap(G));S.sh=(S.sh||0)+2;toast(`${TANI}: “${GN_WISH[k][1]}” · เบี้ยผี +2`);}try{AU.sfx("bell1");}catch(e){}save();render();}});
/* tap it in the camp picture (320×180 units; src/micro.js asks first) */
window.gnTap=(x,y)=>{if(!gnHas(G)||UI.modal||UI.campBack||x<286||x>320||y<104||y>144)return false;ACT.ghshrine({});return true;};
/* drawn until the real shrine stands: a small old table with a glass of red soda and a candle; the fireflies come once every keepsake is found */
window.gnAltar=(ctx,S,t)=>{const s=G&&G.gh,P=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x*S),Math.round(y*S),Math.ceil(w*S),Math.ceil(h*S));};if(!s)return;
  if(s.alt&&!s.shrine){const D=["..........kkk.......","....kkk..kEEk..kkk..","..kkEEekkEeek.kEEekk","kkEEeeekkEefkkEeeefk","kEeefffkEefkkEeeffkk","kefkkkkfkefkEefkkkkk","kk...kkfkekkefk.....",".......kkekkfk......",".......kmEekkk......",".......kmEek........",".......kmEek........",".......kmeek........",".......kmeek........",".......kmeek........"],C={k:"#17251a",E:"#8fd66a",e:"#4fae4a",f:"#2c7a3c",m:"#7fa04a"};
    D.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(C[r[x]])P(299+x,110+y*1.9,1.05,2,C[r[x]]);}); /* the banana clump, and in front of it the table: red soda, a khanom tom, a candle */
    P(289,125,21,4,"#2a1608");P(290,126,19,1,"#d79a5a");P(290,127,19,1,"#8a5a32");P(290,129,3,8,"#2a1608");P(291,129,1,7,"#8a5a32");P(306,129,3,8,"#2a1608");P(307,129,1,7,"#8a5a32");
    P(292,118,5,8,"#2a1608");P(293,119,3,6,"#e23b4e");P(293,119,1,5,"#ff9aa6");P(294,116,1,3,"#fff6e6");P(298,122,5,4,"#2a1608");P(299,123,3,2,"#fff6e6");P(304,119,3,7,"#2a1608");P(305,121,1,4,"#fff6e6");P(305,Math.floor(t/180)%2?118:119,1,2,"#ffd34a");}
  if(s.it&&GN_COL.every(k=>s.it[k]))for(let i=0;i<5;i++){const a=t/900+i*1.7;if(Math.sin(t/300+i*2)>0)P(303+Math.cos(a)*13,122+Math.sin(a*1.3)*9,1,1,"#d8ff7a");}};

/* Man (3 Dec 2026): Tani's card always sits last in the People tab, even if a later module adds people — this wrapper goes on after every file has loaded */
setTimeout(()=>{const _p=peopleHTML;peopleHTML=function(){const h=_p();try{const m=h.match(/<div class="pcard ghcard">[\s\S]*?<\/div>[\s\S]*?<\/div>/);if(!m)return h;const rest=h.slice(0,m.index)+h.slice(m.index+m[0].length);return rest+m[0];}catch(e){return h;}};},0);
/* ---------- v1.91.326 (Man: "he keeps coming back to challenge Nang Tani, and the player gets to control her") ----------
   หมอผีเปลี่ยน turns up on his own every couple of months to duel Tani at the banana grove. The player stands in her corner and
   calls her moves (always — no closeness needed), or watches from behind a post. Low stakes: he drops his fee when he loses,
   nobody gets a fever when he wins. Art: npc_morphi{,_confident,_scared}, morphi_sheet, morphi_water / morphi_rice specials. */
QK.morphi={fst:"pressure",name:MP,sprite:"morphi",lvl:.2,tilt:{punch:1.5,elbow:1.5,power:1,iq:1,kick:-1,foot:-1.5},color:"#3b3f8f",grp:"ghost"};
GSK.morphi=[{id:"g_mp_water",name:"ประพรมน้ำมนต์เจ็ดวัด",k:"atk",w:"punch"},{id:"g_mp_rice",name:"ซัดข้าวสารเสก",k:"atk",w:"elbow"},{id:"g_mp_chant",name:"ท่องคาถากันผี",k:"def"}];
GH_NAME.morphi=MP;TIER.mpduel={...TIER.dream,name:"หมอผีเปลี่ยนท้าดวล"};TIER_BG.mpduel="bg_camp_night.webp";GH_SOUND.morphi="กรุ๊งกริ๊ง… กรุ๊งกริ๊ง…";
const MPS=(t,e)=>({n:"npc",who:MP,img:e?"morphi_"+e:"morphi",t});
const MP_AGAIN=[
 [N("คืนวันพระ เสียงกระดิ่งดังมาจากหน้าค่ายอีกแล้ว หมอผีเปลี่ยนกลับมาพร้อมขันน้ำมนต์ใบใหม่ที่ใหญ่กว่าเดิม"),MPS("ข้าไปเรียนวิชาเพิ่มมาจากอาจารย์ที่เขาใหญ่ คราวนี้เจ้าไม่รอดแน่!","confident"),{tani:["เจ้าอีกแล้วรึ… ข้ากำลังจะนอนพอดี","neutral"]}],
 [N("ตีหนึ่ง มีข้าวสารเม็ดเล็ก ๆ ปลิวมากระทบหน้าต่างห้องคุณ ก๊อก ๆ ๆ"),MPS("ตื่น! ผู้จัดการ ข้ามาท้านางตานีอีกรอบ ไปบอกให้นางออกมาที","confident"),{tani:["หมอผีคนนั้นอีกแล้ว ไม่มีงานอื่นทำหรือไง","angry_smile"]}],
 [N("หลังเลิกซ้อม หมอผีเปลี่ยนนั่งยอง ๆ รออยู่ข้างกอกล้วยตั้งแต่หัวค่ำ มีกล้วยหอมวางอยู่สองหวี"),MPS("นี่ไม่ใช่ของเซ่นนะ! ข้าเอามาล่อ… เอ้ย เอามาทักทาย คืนนี้มาดวลกันอีกยก","confident"),{tani:["…กล้วยหอมข้าเก็บไว้นะ ส่วนเจ้า ขึ้นเวทีมา","smile"]}],
 [N("ฝนเพิ่งหยุด หมอผีเปลี่ยนเดินลุยโคลนเข้ามาในค่าย ใส่รองเท้าแตะคนละสีกัน"),MPS("ไม่ต้องมองเท้าข้า! รองเท้าคู่เดิมหายไปตอนหนีเจ้าทั้งคู่แล้ว คืนนี้ข้ามาเอาคืน!","confident"),{tani:["ฮิ ๆ รองเท้าเจ้าข้าแขวนไว้บนต้นกล้วยนู่น เอาชนะข้าได้ก็ไปเก็บเอง","angry_smile"]}]];
const MP_SHRINE=[N("หมอผีเปลี่ยนยืนพนมมือหน้าศาลอยู่นาน แล้วค่อย ๆ ถลกแขนเสื้อขึ้น"),MPS("มีศาลแล้วก็ต้องมีบททดสอบ ข้าขอลองของหน่อย ว่าเจ้าที่ค่ายนี้แน่แค่ไหน","confident"),{tani:["มาเยี่ยมศาลก็ไหว้แล้วกลับไปสิ ทำไมต้องถลกแขนเสื้อ","smile"]}];
const MP_LOSE=["น้ำมนต์ข้าหมดขันแล้ว! ไม่นับ ๆ คราวหน้าข้าจะขนมาทั้งโอ่ง!","เดี๋ยว! ข้าวสารข้าชื้น วันนี้ฝนตก ไม่นับ!","ผีอะไรเตะแรงกว่านักมวยตู้… ข้าขอกลับไปตั้งหลักก่อน","ข้ายอมก็ได้… แต่แค่คืนนี้นะ!"];
const MP_FLEE=["หมอผีเปลี่ยนคว้าขันวิ่งออกจากค่าย ทิ้งรองเท้าแตะไว้อีกข้างหนึ่ง","หมอผีเปลี่ยนวิ่งหนีจนผ้าขาวม้าหลุด ต้องย้อนกลับมาเก็บ แล้ววิ่งต่อ","เสียงกระดิ่งเครื่องรางดังกรุ๊งกริ๊งไกลออกไปเรื่อย ๆ จนเงียบ"];
const MP_TWIN=["ฮิ ๆ ๆ น้ำมนต์ของเขาเย็นดีนะ ข้าชอบ","เจ้าบอกจังหวะดีกว่าที่คิด คราวหน้ามายืนมุมข้าอีกนะ","เขาจะกลับมาอีกแน่ ข้ารู้ …ก็ดี ข้าเบื่ออยู่พอดี"];
const MP_WIN=["เห็นไหม! วิชาข้าของจริง! พรุ่งนี้ข้าจะไปเล่าที่ตลาดให้ทั่ว","ฮ่า ๆ ผีกอกล้วยก็แค่นี้! …อย่าเพิ่งมองข้าแบบนั้นสิ"];
const MP_TLOSE=["ข้าแค่ง่วง! คืนพรุ่งนี้ข้าแรงกว่านี้เยอะ","…อย่าบอกใครนะว่าข้าแพ้คนผูกจุก","ครั้งหน้าข้าเอาจริง เจ้าก็ตะโกนให้ดังกว่านี้ด้วย"];
const ghMpDue=G=>{const S=ghSt(G);if(!S.on||S.pendShrine||S.sulk===1)return false;const w=gameWeek(G);if(w-(S.wakeAbs||0)<4)return false;return !!S.alt&&w-(S.mpdW??-99)>=(S.mpd?17:6);};
function ghMp(done){const S=ghSt(G),R=roster(G).filter(f=>!f.injury).sort((a,b)=>ovr(b.a)-ovr(a.a)),ref=R[0];if(!ref){done();return;}
  const n=S.mpd=(S.mpd||0)+1;S.mpdW=gameWeek(G);save();const W={live:1};
  const tl=([t,m])=>TN(t,m),open=n===1?[N("ห้าทุ่ม มีเสียงกรุ๊งกริ๊งของเครื่องรางดังมาจากหน้าค่าย ชายผมจุกแซมขาวยืนถือขันน้ำมนต์อยู่ใต้แสงไฟถนน"),
     MPS("ค่ายศิริชัยใช่ไหม ข้าคือหมอผีเปลี่ยน ได้ข่าวว่ามีผีกอกล้วยตนหนึ่งเที่ยวหลอกเด็กในค่ายนี้","confident"),
     S.mp?MPS("คราวก่อนข้าพลาดไปนิดเดียว รองเท้าข้างซ้ายข้ายังไม่ได้คืนเลย คืนนี้ข้ามาเอาศักดิ์ศรีคืน","confident"):MPS("คืนนี้ข้ามาปราบให้ฟรี ไม่คิดค่าครู …เอาแค่ชื่อเสียงไปเล่าต่อที่ตลาดก็พอ","confident"),
     N("ใบตองทั้งกอไหวพร้อมกันทั้งที่ไม่มีลม"),TN("ใครมายืนตะโกนหน้ากอกล้วยข้าตอนดึกดื่น","angry"),
     MPS("ออกมาแล้วรึ! นางตานี ข้าท้าเจ้าดวลกันตัวต่อตัว ใครแพ้ต้องออกไปจากค่ายนี้","confident"),
     TN("ฮึ… ได้ เจ้าคนตรงนั้น มายืนมุมข้า ตะโกนบอกจังหวะให้ที ข้าไม่เคยชกกับคนเป็น ๆ มาก่อน","angry_smile")]
   :(S.shrine&&n%2===0?MP_SHRINE:MP_AGAIN[(n-2)%MP_AGAIN.length]).map(x=>x.tani?tl(x.tani):x);
  const intro=[...open,N(`🔔 หมอผีเปลี่ยนท้าดวล ครั้งที่ ${n} · นางตานีชนะมาแล้ว ${S.mpW||0} ครั้ง`),
   {choice:[{t:"ยืนมุมนางตานี บอกจังหวะให้นาง (คุมนางตานีชกเอง)",fx:()=>{W.live=1;}},
     {t:"ยืนดูอยู่ห่าง ๆ (ผลออกเอง)",fx:()=>{W.live=0;},then:[N("คุณยืนดูอยู่หลังเสา ได้ยินเสียงน้ำกระเซ็นกับเสียงกาบกล้วยฟาดกันอยู่พักใหญ่…")]}]}];
  const qid=ghFoe(G,"morphi",ref),o=G.F[qid],m0=S.merit,d=Math.min(.6,.12*(n-1))-(m0<25?1.2:m0<45?.5:m0>=70?-.5:0); /* he is no ghost: camp merit does not feed him */for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+d,3,19.8);o.name=MP;
  let a=null;const clean=()=>{delete G.F[qid];if(a)delete G.F[a];};
  const end=win=>{clean();const S2=ghSt(G);if(win){S2.mpW=(S2.mpW||0)+1;G.cash+=1000;S2.tb=clamp((S2.tb||0)+3,0,ghCap(G));S2.merit=clamp(S2.merit+1,0,GH_MAX);}save();
    const steps=win?[MPS(pk(MP_LOSE),"scared"),N(pk(MP_FLEE)),TN(pk(MP_TWIN),"smile"),
        ...(S2.mpW===3?[MPS("…ข้ายอมรับก็ได้ ว่าเจ้าเป็นเจ้าที่ที่เก่งที่สุดที่ข้าเคยเจอ แต่ข้าจะกลับมาอีกจนกว่าจะชนะ!","confident"),TN("งั้นข้าจะรอ …อย่าลืมเอากล้วยมาด้วยล่ะ","shy")]:[]),
        N("💚 ความสนิทกับนางตานี +3 · 🪷 บุญค่าย +1 · เก็บเงินที่หมอผีทำตกไว้ได้ ฿1,000")]
      :[MPS(pk(MP_WIN),"confident"),N("หมอผีเปลี่ยนเดินออกจากค่ายอย่างผู้ชนะ …แล้วสะดุดรากกล้วยล้มหน้าคะมำตรงประตู"),TN(pk(MP_TLOSE),"angry"),
        N("ไม่มีใครเจ็บ ไม่มีใครไข้ขึ้น มีแค่นางตานีที่งอนไปทั้งคืน")];
    ghPlay(steps,done,{bg:"night",look:"casual"});};
  const go=()=>{a=ghAlly(G,ref);
    if(!W.live){const F=quickFight(G.F[a],G.F[qid],(G.seed^0x6f0e)+gameWeek(G)*23,2);end(dmWinFrom(F)==="A");return;}
    const bk={id:"bmp"+gameWeek(G),a,b:qid,week:G.week,tier:"mpduel",rounds:2,ev:1,dream:1,ctrl:true,waiDone:true,bg:"bg_camp_night.webp"};ghCtrlToast(bk);
    openFight2(bk,()=>{const F=LASTF;end(!!(F&&F.result&&F.result.win==="A"));});};
  ghPlay(intro,go,{bg:"night",look:"casual"});}
{const _q=questExtra;questExtra=function(done,rng){if(_q(done,rng))return true;try{if(G&&!G.ended){const S=ghSt(G);
  if(ghMpDue(G)&&gameWeek(G)-(S.lastAny??-99)>=GH_GAP&&(!S.mpd||rng()<.6)){S.lastAny=gameWeek(G);ghMp(done);return true;}}}catch(e){console.error("morphi",e);}return false;};}
/* ================= v1.91.331 (Man): Tani's story with the camp and the community, by closeness =================
   Six one-off scenes, comedy first and sweeter as she warms up. Never the harem: the girls stay out of it.
   One at a time, at least four weeks apart and never in the same week as another ghost scene. */
const TS_GAP=4,LV="แม่ค้ากล้วยทอด",tsOK=(G,n,at,more)=>{const S=ghSt(G);return S.on&&S.shrine&&(S.tb||0)>=at&&(n===1||G.seen["gh_ts"+(n-1)])&&gameWeek(G)-(S.tsW??-99)>=TS_GAP&&gameWeek(G)-(S.lastAny??-99)>=1&&(!more||more(S));},
 TSEND=n=>({inject:G=>{const S=ghSt(G);S.tsW=gameWeek(G);S.tb=clamp((S.tb||0)+2,0,ghCap(G));return [N("💚 ความสนิทกับนางตานี +2")];}});
EVENTS.push(
 /* 1 · funny · Kru Daeng's chanting */
 {id:"gh_ts1",look:"casual",bg:"camp_night",pri:2,when:G=>tsOK(G,1,15),steps:[
  N("สามทุ่ม ครูแดงนั่งสวดมนต์หน้าศาลนางตานีเหมือนทุกคืน เสียงทุ้ม ๆ ดังไปทั้งค่าย"),
  C("อิติปิ โส ภะคะวา… อะระหัง… สัมมา… สัมมา…"),N("ครูแดงหยุด ขมวดคิ้ว ท่องต่อไม่ได้"),
  TN("…สัมมาสัมพุทโธ","neutral"),C("สัมมาสัมพุทโธ! ขอบใจ…"),
  N("ครูแดงนิ่งไปสามวินาที แล้วหันมามองคุณช้า ๆ"),C("เมื่อกี้… เอ็งบอกครูใช่ไหม"),MY("ยืนอยู่ตรงนี้ตั้งแต่แรกแล้วนะครู"),
  C("……"),N("ครูแดงสวดต่อจนจบ เร็วกว่าทุกคืนสองเท่า เสียงดังกว่าทุกคืนสามเท่า"),
  TN("ครูเจ้าสวดตกบรรทัดนี้ทุกคืนเลย ข้าทนไม่ไหวแล้ว","angry_smile"),MY("พรุ่งนี้ครูคงพกหนังสือสวดมนต์มาแน่"),
  TN("ดี! แล้วบอกเขาด้วยว่าเสียงเพี้ยนไม่เป็นไร ข้าชอบฟัง","smile"),TSEND(1)]},
 /* 2 · funny · Mor Phi Plian comes to "save" the manager */
 {id:"gh_ts2",look:"casual",bg:"camp_day",pri:2,when:G=>tsOK(G,2,30),steps:[
  N("สาย ๆ หมอผีเปลี่ยนเดินเข้าค่ายพร้อมย่าม หน้าตาจริงจังกว่าทุกครั้ง"),
  {n:"npc",who:MP,img:"morphi_confident",t:"โยม! ข้าดูดวงให้โยมเมื่อคืน ดวงโยมมีผีผู้หญิงเกาะอยู่ข้างตัว เกาะแน่นมาก"},
  MY("ผีผู้หญิงชุดเขียว ชอบน้ำแดง ใช่ไหมล่ะ"),{n:"npc",who:MP,img:"morphi",t:"……โยมรู้ได้ยังไง"},
  MY("เมื่อคืนเธอเพิ่งบ่นเรื่องปลวกให้ผมฟังสองชั่วโมง"),
  {n:"npc",who:MP,img:"morphi_confident",t:"อันตราย! ข้าต้องทำพิธีตัด เอาข้าวสารเสกสามกำ…"},
  N("ย่ามของหมอผีเปลี่ยนเบาหวิว เขาล้วงลงไป ได้กล้วยน้ำว้าออกมาหนึ่งหวี"),
  {n:"npc",who:MP,img:"morphi_scared",t:"ข้าวสารข้าไปไหน!! ใครเปลี่ยนเป็นกล้วย!"},
  TN("ข้าวสารเสกน่ะ ข้าเอาไปให้ไก่ป้าข้างค่ายกินแล้ว อ้วนท้วนดี","angry_smile"),
  {n:"npc",who:MP,img:"morphi_scared",t:"……โยม ผีตนนี้ไม่ต้องตัดแล้ว ข้าตัดไม่ไหว ข้าขอตัดตัวเองออกจากค่ายนี้แทน"},
  N("หมอผีเปลี่ยนเดินออกไปเร็วมาก แต่ยังไม่ลืมหยิบกล้วยหวีนั้นไปด้วย"),TSEND(2)]},
 /* 3 · community · the banana-fritter vendor and the missing bananas */
 {id:"gh_ts3",look:"casual",bg:"market_morning",pri:2,when:G=>tsOK(G,3,45),steps:[
  N("เช้าวันพระ คุณไปตลาดเช้าข้างวัด แม่ค้ากล้วยทอดเจ้าประจำกวักมือเรียก"),
  {n:"npc",who:LV,img:"vendor_red",t:"เถ้าแก่ค่ายมวย! ช่วงนี้กล้วยน้ำว้าฉันหายทุกวันพระ วันละหวี ไม่มีใครเห็นใครเอาไป"},
  {n:"npc",who:LV,img:"vendor_red",t:"แต่ตอนเช้ามีเหรียญสลึงวางแทนไว้ตรงตะกร้า เหรียญเก่ามาก ทันสมัยรัชกาลไหนก็ไม่รู้"},
  MY("……เดี๋ยวจ่ายค่ากล้วยย้อนหลังให้นะ"),{n:"npc",who:LV,img:"vendor_red",t:"เถ้าแก่จ่ายทำไม เถ้าแก่ไม่ได้เอาไปซะหน่อย"},
  MY("ฉันรู้จักคนเอาไป เขา… ไม่ค่อยได้ออกมาซื้อตอนกลางวัน"),
  N("คืนนั้นที่ศาล มีกล้วยน้ำว้าวางอยู่สองหวี หวีหนึ่งเขียนกระดาษแปะไว้ว่า “ของเถ้าแก่ จ่ายแล้ว”"),
  TN("ข้าจ่ายแล้วนะ! เหรียญสลึงนั่นข้าเก็บมาจากตอนสร้างค่ายแรก ๆ มีค่ากว่ากล้วยตั้งเยอะ","angry"),
  MY("สมัยนี้เขาไม่ใช้สลึงกันแล้วนะ"),TN("……จริงเหรอ แล้วข้าเอาเงินอะไรจ่ายล่ะทีนี้","shy"),
  MY("ฉันจ่ายให้เอง เดือนละหวี วันพระ"),TN("……งั้นข้าติดหนี้เจ้า หนี้ผีต้องใช้คืนนะ จะใช้คืนเป็นอะไรดี","smile"),TSEND(3)]},
 /* 4 · gentle · Luang Pho on people and spirits */
 {id:"gh_ts4",look:"casual",bg:"temple",pri:2,when:G=>tsOK(G,4,60,S=>S.th>=3),steps:[
  N("บ่ายวันพระ คุณไปช่วยวัดล้างบาตร หลวงพ่อนั่งพักใต้ต้นโพธิ์ เรียกคุณไปนั่งด้วย"),
  {n:"npc",who:LP,img:"luangpho",t:"โยม อาตมาเห็นโยมไปนั่งที่ศาลทุกคืนเลยนะ ไฟฉายส่องแวบ ๆ ตอนอาตมาเดินจงกรม"},
  MY("หลวงพ่อจะดุไหม"),
  {n:"npc",who:LP,img:"luangpho",t:"ว่าทำไม คนกับผีเป็นเพื่อนกันได้ ถ้าต่างคนต่างไม่เบียดเบียนกัน"},
  {n:"npc",who:LP,img:"luangpho",t:"แต่อาตมาบอกอย่างนี้ ผีที่ยังอยู่ เพราะยังมีอะไรผูกไว้ บางตนผูกด้วยความโกรธ บางตนผูกด้วยความห่วง"},
  {n:"npc",who:LP,img:"luangpho",t:"นางตานีของโยม เมื่อก่อนผูกด้วยความเหงา เดี๋ยวนี้อาตมาว่า… ผูกด้วยอย่างอื่นแล้ว"},
  MY("อย่างอื่นคืออะไรเหรอ"),{n:"npc",who:LP,img:"luangpho",t:"อันนั้นโยมไปถามเขาเองเถอะ อาตมาเป็นพระ ไม่ใช่แม่สื่อ"},
  N("คืนนั้นที่ศาล คุณเล่าให้นางตานีฟัง"),TN("หลวงพ่อพูดแบบนั้นเหรอ……","shy"),
  TN("ข้าไม่ตอบหรอก! ไปนอนได้แล้ว พรุ่งนี้เด็ก ๆ ต้องซ้อมเช้า","angry"),
  N("คุณเดินกลับห้อง พอหันกลับไปมอง แสงสีเขียวที่ศาลยังไม่ดับ เหมือนมีคนนั่งยิ้มอยู่คนเดียว"),TSEND(4)]},
 /* 5 · sweet · a blackout in the rain */
 {id:"gh_ts5",look:"casual",bg:"camp_rain",pri:2,when:G=>tsOK(G,5,80,S=>S.th>=3),steps:[
  N("พายุเข้าตอนห้าทุ่ม ไฟดับทั้งตำบล คุณถือไฟฉายออกมาเช็กหลังคาโรงยิม ฝนตกหนักจนมองไม่เห็นทาง"),
  N("ไฟฉายกะพริบสองที แล้วดับ"),
  N("ข้าง ๆ ตัวคุณ แสงสีเขียวนวล ๆ ค่อย ๆ สว่างขึ้น พอให้เห็นทางเดิน"),
  TN("ซื้อไฟฉายถูก ๆ อีกแล้ว","angry_smile"),MY("……คุณออกมาเปียกฝนทำไม"),
  TN("ผีไม่เปียกหรอก ฝนผ่านตัวข้าไปเฉย ๆ …แต่เจ้าเปียก","neutral"),
  N("นางตานีเด็ดใบกล้วยใบใหญ่ที่สุดในกอ ยื่นมาบังฝนเหนือหัวคุณ ใบกล้วยใบเดียว กว้างพอสำหรับสองคน"),
  TN("เดินดี ๆ ตรงนี้ลื่น","shy"),N("คุณเช็กหลังคาจนครบ ทั้งคู่เดินกลับช้ากว่าตอนมา ทั้งที่ฝนตกหนักกว่าเดิม"),
  MY("ขอบคุณมากนะ"),TN("…ไม่ต้องขอบคุณ คนของข้า ข้าก็ต้องดูแล","shy"),
  N("ไฟฟ้ากลับมาตอนตีหนึ่ง เช้ามาคุณเจอใบกล้วยใบนั้นพิงอยู่หน้าห้อง ยังไม่เหี่ยวเลย"),TSEND(5)]},
 /* 6 · funny + warm · the village rumour, after คู่บุญ */
 {id:"gh_ts6",look:"casual",bg:"camp_day",pri:2,when:G=>tsOK(G,6,90,S=>S.kb),steps:[
  N("ครูแดงเดินเข้ามาในออฟฟิศ ปิดประตู นั่งลงตรงข้ามคุณ หน้าเครียดเหมือนก่อนไฟต์ใหญ่"),
  C("ชาวบ้านลือกันว่าเจ้าของค่ายศิริชัยคุยกับต้นกล้วยทุกคืน หัวเราะคนเดียวด้วย"),MY("……"),
  C("ร้านส้มตำบอกว่าเห็นเอ็งยื่นน้ำแดงให้ต้นกล้วย แล้วน้ำแดงหายไปครึ่งแก้ว"),
  C("ครูเลยบอกทุกคนไปแล้ว ว่าเอ็งซ้อมบทละครวิทยุ เรื่องรักในกอกล้วย ตอนจบเศร้ามาก"),
  MY("ครูแต่งเรื่องเก่งขนาดนี้ตั้งแต่เมื่อไหร่"),C("ตั้งแต่ปู่เอ็งคุยกับต้นกล้วยต้นเดียวกันนั่นแหละ ครูแต่งให้ปู่เอ็งมาสี่สิบปี"),
  N("ครูแดงลุกขึ้น เดินไปที่ประตู แล้วหยุด"),
  C("……เย็นนี้ครูจะเอาน้ำแดงไปไหว้ด้วยอีกแก้ว ฝากบอกเขาว่าครูขอบใจที่ช่วยดูแลค่าย"),
  N("คืนนั้น ที่ศาลมีน้ำแดงสองแก้ว แก้วหนึ่งของคุณ อีกแก้วมีกระดาษเขียนลายมือหวัด ๆ ว่า “จากแดง”"),
  TN("ครูเจ้ารู้มาตลอดเลยเหรอ……","shy"),TN("น่าอายที่สุดในรอบร้อยปี! …แต่น้ำแดงอร่อยนะ","smile"),TSEND(6)]});
/* v1.91.595 (Man: "the ghosts' lines after a fight" — a krahang was talking about his mother watching the live stream): every ghost has its own parting words, in the bubble over the ring.
   chief = the last one of a procession · big_* = the once-a-year ones. The green banana grove (bg_dream) is the ordinary ghosts' ring, the red ones only for these two. */
const GH_BUB={
 krasue:{lose:["ผมข้าพันเชือกเวทีแล้ว! ใครก็ได้ช่วยแกะที","ข้ามีแต่หัวนะ โดนตรงไหนก็โดนหน้าข้าหมด!","ยอมแล้ว ๆ ข้าไม่มีมือไหว้ ขอผงกหัวแทนนะ","แสงข้าดับแล้ว… ขอยืมไฟฉายกลับบ้านหน่อยสิ","แพ้แล้วหิว ในครัวค่ายนี้เหลืออะไรกินบ้างไหม"],win:["คิก… คิก… ข้าไม่มีหมัดสักข้าง ยังชนะเจ้าเลย","เตะสูงแค่ไหนก็ไม่ถึงข้าหรอก คิก ๆ","ชนะแล้วขอกินข้าวก่อนนะ ครัวอยู่ทางไหน","อย่าเพิ่งเปิดไฟนะ ข้ากำลังเรืองแสงสวย ๆ อยู่เลย"],draw:["เสมอเหรอ… งั้นข้าลอยรอตรงนี้แหละ คืนหน้ามาใหม่"]},
 krahang:{lose:["กระด้งข้าทะลุแล้ว! คืนนี้ข้าจะบินกลับยังไงล่ะ","เจ้าของกระด้งรู้เข้าว่ามันขาด ข้าตายอีกรอบแน่","พึ่บ… พั่บ… โอ๊ย ปีกเคล็ด มียาหม่องไหม","ลมแรงต่างหาก! ข้าเสียหลักเอง ไม่เกี่ยวกับเจ้า","สากข้าหล่นไว้ตรงไหนนะ… ขอเก็บของก่อน เดี๋ยวบินไปเอง"],win:["พึ่บพั่บ! ยังไม่ทันเห็นข้าลงจากหลังคาเลยละสิ","ข้ามีแค่กระด้งสองใบกับสากหนึ่งอัน ยังชนะเจ้าได้","ชนะแล้ว! คืนนี้ข้าจะบินโชว์รอบหลังคาค่ายให้ดู","ใครมีข้าวให้ฝัดบ้าง ข้าอารมณ์ดี จะฝัดให้ฟรี"],draw:["เสมอ… งั้นใครขึ้นถึงหลังคาก่อนเป็นฝ่ายชนะ ตกลงไหม"]},
 mabong:{lose:["ฮี้… ขาข้าอ่อนหมดแล้ว ครบทั้งสี่ขาเลย","เกือกข้าหลุดไปข้างหนึ่ง ไม่งั้นข้าไม่แพ้หรอก!","ฮี้! ข้าแค่วิ่งเลยเวที ไม่ได้ตกเวทีนะ","แพ้ก็ได้ แต่ถ้าแข่งวิ่ง เจ้าไม่มีทางทันข้า","ขอหญ้าสักกำ… เอ๊ย ขอน้ำสักแก้ว"],win:["ฮี้ฮี้! เห็นแต่ฝุ่นข้าละสิ","กีบเดียวก็พอแล้ว อีกสามข้างข้ายังไม่ได้ใช้เลย","ไปหัดวิ่งมาก่อนนะ แล้วค่อยมาชกกับม้า","แผงคอข้ายังไม่ยุ่งเลย ดูสิ ฮี้!"],draw:["ฮี้… เสมอ งั้นวิ่งรอบค่ายตัดสินกันไหม"]},
 phiphong:{lose:["ฟุดฟิด… จมูกข้า! เจ้าไปโดนสวิตช์ไฟเข้าแล้ว!","ใครเปิดพัดลมไล่กลิ่นข้า! แบบนี้ไม่ยุติธรรม!","แพ้ก็ได้ แต่ขอปลาร้ากลับบ้านสักถ้วยนะ","เจ้ากลั้นหายใจชกทั้งไฟต์เลยเหรอ… ข้าน้อยใจนะ","ขอกินกบสักตัวก่อนได้ไหม เดี๋ยวข้าลุกเอง"],win:["ฟุดฟิด… แสบตาละสิ คราวหน้าใส่แว่นกันแดดมานะ","ได้กลิ่นข้าก็มึนแล้วใช่ไหม ข้ายังไม่ได้ออกแรงเลย","ชนะแล้ว! ตักปลาร้ามาฉลองเร็ว!","ไฟข้าสว่างกว่าไฟเวทีอีก เห็นไหม"],draw:["เสมอ… ฟุดฟิด งั้นแบ่งปลาร้ากันคนละครึ่ง"]},
 chief:{lose:["ถอยก่อน! ทั้งขบวนถอยก่อน!","เป็นหัวโจกมาร้อยปี เพิ่งแพ้ต่อหน้าลูกน้องก็คืนนี้","ลูกน้อง! …หายไปไหนกันหมดแล้ว"],win:["เห็นไหมลูกน้อง เจ้าที่ค่ายนี้ก็แค่นี้เอง","ไปพวกเรา คืนนี้หลอกได้ทั้งค่าย!","เข้าแถว! เราจะกลับบ้านกันแบบผู้ชนะ"],draw:["เสมอ… ใครเอาไปเล่าต่อ ข้าไล่ออกจากขบวน"]},
 big_krahang:{lose:["ข้าบินวนวัดนี้มาหลายร้อยปี ไม่เคยร่วงลงพื้นสักครั้ง… จนถึงคืนนี้","กระด้งใบนี้สานมาก่อนเจ้าเกิดอีก… คืนนี้มันแตกแล้ว","ลมดับ… ข้าไม่เคยได้ยินความเงียบแบบนี้มาก่อน"],win:["เงยหน้าดูดี ๆ นั่นไม่ใช่เมฆ นั่นปีกข้า","หลังคาทุกหลังในตำบลนี้ ข้าเกาะมาหมดแล้ว","เสียงลมเมื่อกี้… คือข้าหัวเราะ"]},
 big_mabong:{lose:["เสียงกีบข้าเงียบลงแล้ว… คืนนี้เจ็ดหมู่บ้านคงได้นอนเต็มตา","ไม่เคยมีใครวิ่งตามข้าทัน… แต่เจ้าไม่ได้วิ่งตาม เจ้ายืนรอ","พอแล้ว… ขาข้าอยากพักมาหลายร้อยปี"],win:["วิ่งสิ… ข้าให้เจ้าออกตัวก่อน","ได้ยินเสียงกีบข้างหลังไหม… ข้าอยู่ข้างหน้าเจ้าแล้ว","อย่ากะพริบตา ข้าวิ่งผ่านไปสามรอบแล้ว"]},
 big_krasue:{lose:["พันปีมานี้ ข้าเพิ่งเคยเจ็บก็คืนนี้…","แสงข้าหรี่ลงเป็นครั้งแรก… อย่าบอกหมู่บ้านอื่นนะ","ปิดไฟให้ข้าด้วย… คืนนี้ข้าขอนอนบ้าง"],win:["อย่าหลับตานะ… ข้าอยู่ตรงนั้นพอดี","แสงที่เจ้าเดินตามมาตั้งแต่ต้นทาง… คือข้าเอง","พันปีแล้ว ข้ายังไม่อิ่มเลย"]},
 big_phiphong:{lose:["ไฟทั้งทุ่งดับหมดแล้ว… ไม่เคยมีใครทำได้มาก่อน","กลิ่นข้าหายไปแล้ว… เหลือแต่กลิ่นดินหลังฝน","ดับไฟข้าได้ ก็เดินกลับบ้านมืด ๆ แล้วกัน"],win:["เห็นแสงกลางทุ่งเมื่อไหร่ อย่าเดินตาม… นั่นข้าเอง","ทุ่งนี้สว่างอยู่ดวงเดียว… เจ้าคิดว่าใครจุด","กลั้นหายใจไว้… ข้ารอได้นานกว่าเจ้า"]},
 big:{draw:["ยังไม่จบ… ข้ารอได้อีกร้อยปี","ฟ้าจะสางแล้ว… เจ้าโชคดี"]},
 tani:{lose:["สไบข้ายับหมดแล้ว! เจ้าต้องรีดให้ข้าด้วย","ผมข้ายุ่งหมด! ใครสอนให้เจ้าชกแบบนี้"],win:["ฮิ ๆ แค่กาบกล้วยใบเดียวเอง","ตื่นแล้วอย่าลืมไปขอโทษต้นกล้วยข้าด้วยล่ะ"],draw:["เสมอเหรอ… งั้นคืนนี้ต่างคนต่างนอน"]},
 morphi:{lose:["เดี๋ยว ๆ ๆ ขอข้าเปิดตำราดูก่อน!","คาถาข้าท่องผิดไปคำเดียวเอง!","ผ้าขาวม้าข้าจะหลุดแล้ว หยุดก่อน ๆ!"],win:["เห็นไหม! น้ำมนต์เจ็ดวัดของจริง!","ข้าชนะแล้ว! …ข้าชนะจริง ๆ ใช่ไหม"],draw:["เสมอเหรอ… งั้นค่าครูคิดครึ่งเดียวก็แล้วกัน"]}};
{const _p=postBubble,last={};postBubble=function(op,res,seed){if(op&&op.grp==="ghost"){const big=op.gn&&op.gn.k2,k=big?"big_"+op.kind:/^boss_/.test(op.sprite||"")?"chief":op.kind,L=(GH_BUB[k]||{})[res]||(big?GH_BUB.big[res]:null);
  if(L){let i=Math.abs(seed|0)%L.length;if(L.length>1&&last[k+res]===i)i=(i+1)%L.length;last[k+res]=i;return L[i];}}return _p.apply(this,arguments);};}

try{window.GHX={ghMp,ghMpDue,ghAlly,ghFoeT:ghFoe,ghSt,ghAdd,ghHaunt,ghFight,ghStory,ghWeekly,ghHauntDue,ghReady,ghOther,ghOtherDue,ghOddPlay,ghTalk,TT,TH,gnMind,gnVisit,gnVisitPlay,gnHas,GN_WISH,GN_THX,TT0,ghYear,ghDuel,ghOddDue:ghOdd,ghGoal,ghCap,ghWave,ghWaveDue,gnSt,gnPlan,gnLv,gnBout,gnNight,gnBoss,gnShop,gnFree,gnFirst,gnTk,gnBossDue,GN,GN_OFF,GN_SHOP,GH_BUB,ghTk,ghSlv,ghShrineHTML,GH_TREE,GN_AUTO,GN_COL,GN_REL,GN_BOOK,GN_KS,GN_HI,GN_IDLE,GH_NAME,GH_WANDER,GH_SLV,GN_LV,gnAsk,gnStats,gnCost,gnStock,gnTb,ghSub,gnDone:()=>UI.gnDone};}catch(e){}
})();
