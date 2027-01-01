/* ================= v1.91.629 (Benz 12, 14, 18–21, 23 · Man, 1 Jan 2027: "open one at a time: a bit of story pops up, then the feature is taught by hand and cannot be skipped" ·
   "a skill line is locked, only the one after the move you raised is open, like any RPG" · "less of Kru Daeng talking at the start of the week, not less teaching by hand" · "leave gaps") =================
   Camps started from this version (G.lean.v 3). Camps already running keep the timetable they started with.
   FEAT_WK3 has the week each thing opens, with empty weeks in between. When one opens: a short scene (feat_3*), then its lesson (LES) rings the real buttons until the player has done it once.
   A training programme opens the first time it is needed. The skill page starts with one line, one slot and one tree. */
function lean3(){return !!(typeof G!=="undefined"&&G&&!G.casual&&G.lean&&G.lean.v>=3);} /* plain functions: they are asked from files that load earlier */
const FEAT_WK3={hang:4,gift:6,fac:8,cards:10,dgift:12,staff:13,look:15,merch:17,skb:19,decor:21,skp:23,skr:25,hall:27};
const TAB_WK3={people:3,camp:8};
function stOp(k){return !!(G.lean&&G.lean.op&&G.lean.op[k]);}
function stSet(k){G.lean.op=G.lean.op||{};G.lean.op[k]=1;}
const stToday=()=>{const d=new Date();return d.getFullYear()*400+d.getMonth()*31+d.getDate();};
/* what is open in a v3 camp (null = not a thing of this list) */
function st3On(k){const w=FEAT_WK3[k];if(w==null)return null;if(stOp(k))return true;if(gameWeek(G)>=w)return !(k==="hang"&&gameWeek(G)<=w+2&&stSkWk()); /* the week of her first skill point has its own lesson: the day out waits for the next one */
  if(k==="fac"&&stOp("camp"))return true;
  if(k==="hall")return gameWeek(G)>=9&&(Object.values(G.champ||{}).length>0||gameWeek(G)>=18&&!!(G.ms&&G.ms.ach&&Object.values(G.ms.ach).some(Boolean))); /* the first belt opens the trophy room early */
  if(k==="dgift"){if(G.lean.d0==null)G.lean.d0=stToday();return gameWeek(G)>=3&&stToday()!==G.lean.d0;} /* …and a player who comes back on another day gets the day's box */
  if(k==="look"&&G.newLook&&Object.keys(G.newLook).length){stSet("look");return true;} /* an outfit she can wear now */
  return false;}
function stSkWk(){return G.lean.skw===gameWeek(G)||!gtDone("sk1")&&roster(G).some(f=>f.sp>0);}
/* the skill tab appears with the first point */
function skTabOn(){if(!lean3()||stOp("skill"))return true;if(st3On("skb")||roster(G).some(f=>f.sp>0||stPts(f)>0)){stSet("skill");return true;}return false;}
function stPts(f){return Object.values(f.skills||{}).reduce((a,b)=>a+(b||0),0);}

/* ---------- training programmes: five to start with, the other four when they are needed ---------- */
const PR_BASE=["balanced","punch","kick","knee","elbow"],PR_WK={prep:5,rest:7,defense:9,cond:11};
function prOn(k){return !lean3()||(G.season||1)>1||PR_BASE.includes(k)||stOp("p_"+k);}
const prRaw=trainAdvice;
const prWant=k=>roster(G).some(f=>!f.injury&&!isAway(G,f.id)&&(k==="rest"?f.fatigue>=45:(()=>{try{return prRaw(f).p===k;}catch(e){return false;}})()));
const prDue=k=>!!(G&&lean3()&&(G.season||1)===1&&!prOn(k)&&(G.lean.fw!==gameWeek(G)&&!stSkWk()||k==="rest"&&roster(G).some(f=>f.fatigue>=60))&&G.week>=(k==="rest"?2:3)&&G.lean.prw!==gameWeek(G)&&(G.week>=PR_WK[k]&&!Object.values(FEAT_WK3).includes(G.week)||prWant(k)));
/* Kru Daeng never recommends something that is not on the sheet yet */
trainAdvice=function(f){const A=prRaw(f);if(!A||!f||f.camp!=="player"||!lean3())return A;const T=A.two,ok=x=>!x||prOn(x.p);
  if(prOn(A.p)){if(T&&!(ok(T.pick)&&ok(T.alt)&&ok(T.weak)&&ok(T.strong))){const B={...A};delete B.two;return B;}return A;}
  const s=mainStyle(f),p=PR_BASE.includes(s)?s:"balanced";return {p,i:A.p==="rest"||A.p==="prep"?"light":A.i||"normal",why:`ช่วงนี้ซ้อม "${PRESETS[p].name}" ไปก่อน ${TW_WHY[p]}`};};
const PR_TIP={rest:"<b>พักฟื้น</b> หายล้าเร็วที่สุด แต่สัปดาห์นี้ค่าพลังไม่ขึ้น",prep:"<b>เตรียมไฟต์</b> ใช้สัปดาห์ที่ขึ้นชก ล้าน้อย และได้โบนัสตอนชก",defense:"<b>ป้องกัน-สวน</b> โดนตีน้อยลง และสวนกลับได้บ่อยขึ้น",cond:"<b>ฟิตร่างกาย</b> อึดขึ้น แรงไม่หมดก่อนยกท้าย แต่ซ้อมแล้วล้ามาก"};

/* ---------- the skill page ---------- */
const skB0=skillBlock;
const skCan0=(f,li)=>skillList(f.id).some(s=>s.line===li&&!skB0(f,s.id).length);
function skOrder(f){const h=Math.max(0,heroLine(f));return [h,...[0,1,2].filter(i=>i!==h)];}
/* lines 0–2 = her school: one line, one more with each point spent (sooner when nothing in the open ones can be raised) · 3–5 = the plan anyone can learn */
function skLineOn(f,li){if(!f||f.camp!=="player"||!lean3()||!hasTree(f.id))return true;
  if(li>2){if(st3On("skb")||stOp("skb"))return true;if(f.sp>0&&stOp("sk3")&&![0,1,2].some(i=>skCan0(f,i))&&[3,4,5].some(i=>skCan0(f,i))){stSet("skb");return true;}return false;}
  if(stOp("sk3"))return true;const n=stPts(f)+1;if(n>=3){stSet("sk3");return true;}const O=skOrder(f),i=O.indexOf(li);if(i<n)return true;
  return f.sp>0&&!O.slice(0,i).some(x=>skCan0(f,x));}
skillBlock=function(f,sk){const B=skB0(f,sk);if(!lean3()||!f||f.camp!=="player")return B;const d=skillDef(f.id,sk);if(d&&!skLineOn(f,d.line)&&!B.some(b=>b.t==="max"||b.t==="none"))B.push({t:"shut"});return B;};
/* slots: one, and one more for each move she could put there */
function skSlotN(f){return !lean3()?3:Math.max(1,Math.min(3,skillList(f.id).filter(s=>!s.passive&&(f.skills||{})[s.id]>0).length));}
function skPowOn(f){return !lean3()||st3On("skp")||traitLv(f)>1;}
function skRamOn(){return !lean3()||st3On("skr");}
function skSigOn(f){return !lean3()||(f.bond||0)>=40||hasSignature(f);}
/* a move two steps away is not drawn yet; the next one shows its name and a padlock */
const skFar=(f,s,by)=>{if(!lean3()||(G.season||1)>1||(f.skills||{})[s.id]>0||!s.pre)return false;const p=by[s.pre];return !!p&&!((f.skills||{})[p.id]>0)&&!!p.pre&&!((f.skills||{})[p.pre]>0);};

const lsK=(f,t)=>({n:"kati",f,t});
/* ---------- the scenes: two or three lines, the girls talk, Kru Daeng says one thing ---------- */
LS_SC={
 hang:{bg:"camp",s:()=>[{n:"nar",t:"ซ้อมเสร็จแล้ว แต่กะทิยังนั่งมองถนนหน้าค่ายอยู่"},lsK("flustered","ตลาดนัดคืนนี้มีร้านลูกชิ้นเจ้าใหม่ค่ะ หนูเดินผ่านสามรอบแล้ว ยังไม่กล้าเข้าไปคนเดียว"),{n:"coach",t:"งานค่ายครูเฝ้าให้เอง ไปกันเถอะ"}]},
 gift:{bg:"gym",s:()=>[{n:"nar",t:"กะทิพันมือด้วยผ้าผืนเก่า ขอบลุ่ยจนเกือบขาด"},lsK("happy","ผืนนี้ยังใช้ได้ค่ะ แค่ต้องพันอ้อมรูนิดหน่อย"),{n:"coach",t:"ของเล็ก ๆ สักชิ้น คนซ้อมหนักจำได้นานนะ"}]},
 fac:{bg:"camp_day",s:()=>[{n:"nar",t:"เช้าวันเสาร์ เด็กหญิงคนหนึ่งสะพายนวมใบโตเกินตัวมายืนหน้าค่าย บอกว่าอยากเรียนมวย"},lsK("surprised","อยากสอนมากเลยค่ะ แต่ลานเรายังเป็นดินครึ่งหนึ่ง เด็ก ๆ ต้องผลัดกันยืนรออยู่เลย"),{n:"nar",t:"เด็กหญิงบอกว่ารอได้ แล้วก็นั่งรอตรงนั้นจริง ๆ"},{n:"coach",t:"งั้นขยายลานสอนกัน จะได้มีที่ให้เขา"}]},
 cards:{bg:"camp",s:()=>[{n:"nar",t:"ครูแดงวางกล่องรูปลงกลางวงข้าว ในนั้นมีรูปกะทิตอนขึ้นชกงานวัด"},lsK("surprised","ทำไมหน้าหนูตลกขนาดนี้คะ! ใครถ่ายไว้"),{n:"coach",t:"รูปวันสำคัญครูอัดเป็นการ์ดไว้ ให้นักมวยพกแล้วซ้อมได้ผลขึ้นด้วย"}]},
 dgift:{bg:"camp_day",s:()=>[{n:"nar",t:"ตุ้บ! มีกล่องผูกโบตกลงมากลางลานค่าย"},lsK("surprised","ใครโยนมาคะ …เขียนชื่อค่ายเราไว้ด้วย")]},
 staff:{bg:"gym",s:()=>[{n:"coach",t:"เมื่อวานครูล่อเป้าสองคนพร้อมกัน แขนยังสั่นอยู่เลย"},lsK("happy","หนูช่วยนับจังหวะให้ได้ค่ะ แต่ล่อเป้าหนูยังทำไม่เป็น"),{n:"coach",t:"ได้เวลาหาคนมาช่วยแล้วล่ะ"}]},
 look:{bg:"gym",s:()=>[{n:"nar",t:"กะทิยืนหน้ากระจก ใส่ชุดเดิมที่ใส่ขึ้นเวทีทุกไฟต์"},lsK("flustered","คนดูบอกว่าเห็นชุดนี้ก็รู้ว่าเป็นหนู …แต่บางวันหนูก็อยากลองอย่างอื่นบ้างค่ะ")]},
 merch:{bg:"market",s:()=>[{n:"nar",t:"เด็กที่ตลาดใส่เสื้อเขียนปากกาเอง ว่า \"ค่ายศิริชัย\""},lsK("happy","เขาสะกดชื่อค่ายเราผิดด้วยค่ะ แต่หนูขอถ่ายรูปคู่มาแล้ว"),{n:"coach",t:"ถ้าเราทำเสื้อขายเอง อย่างน้อยก็สะกดถูก"}]},
 skb:{bg:"gym",s:()=>[lsK("sad","หนูใช้แต่ท่าของค่าย คนที่เคยดูหนูชกเริ่มเดาออกแล้วค่ะ"),{n:"coach",t:"งั้นเรียนท่าที่ค่ายไหนเขาก็ฝึกกันเพิ่ม เรียกว่า \"สายปั้น\" ใครฝึกก็ได้"}]},
 decor:{bg:"camp",s:()=>[lsK("flustered","นักเรียนใหม่เดินเลยค่ายเราไปสองรอบ นึกว่าบ้านร้างค่ะ"),{n:"coach",t:"งั้นก็แต่งให้เขารู้ว่ามีคนอยู่"}]},
 skp:{bg:"gym",s:()=>[{n:"nar",t:"ยกสุดท้ายของการซ้อม กะทิขาสั่น แต่ยังไม่ยอมลงจากเวที"},{n:"coach",t:"แรงที่ออกมาตอนเกือบหมดแรงนั่นแหละ เขาเรียก \"พลังแฝง\" แต่ละคนเลือกได้ว่าจะใช้แบบไหน"}]},
 skr:{bg:"ring",s:()=>[{n:"nar",t:"วันนี้คนดูปรบมือให้กะทิตั้งแต่ยังไม่ทันชก"},lsK("happy","เขาปรบมือให้ท่ารำค่ะ! หนูเลือกเองได้ไหมคะ ว่าจะรำท่าไหน")]},
 hall:{bg:"gym",s:()=>[{n:"nar",t:"ครูแดงเช็ดชั้นไม้ว่างในห้องเก็บของจนขึ้นเงา"},{n:"coach",t:"ชั้นนี้ว่างมาหลายปี ต่อไปนี้ของค่ายเราอยู่ตรงนี้"}]},
 p_rest:{bg:"gym",s:()=>[{n:"nar",t:"กะทิผูกเชือกรองเท้าช้ากว่าทุกวัน มือยังสั่นจากเมื่อวาน"},lsK("sad","หนูไหวค่ะ …แค่ขอนั่งก่อนแป๊บเดียว")]},
 p_prep:{bg:"gym",s:()=>[lsK("flustered","ใกล้ขึ้นชกแล้ว มือหนูเย็นไปหมดเลยค่ะ"),{n:"coach",t:"สัปดาห์ชกไม่ต้องซ้อมหนัก ไล่แผนเบา ๆ ก็พอ"}]},
 p_defense:{bg:"gym",s:()=>[lsK("sad","เมื่อวานโดนแก้มไปสี่ทีค่ะ หนูมัวแต่คิดว่าจะต่อยตอนไหน"),{n:"coach",t:"ตีเก่งแล้ว ทีนี้หัดไม่ให้โดนบ้าง"}]},
 p_cond:{bg:"camp_day",s:()=>[{n:"nar",t:"กะทิวิ่งกลับมาถึงค่าย หอบจนพูดไม่เป็นคำ"},lsK("surprised","หมา…หน้าปากซอย…วิ่งเร็วกว่าหนูอีกค่ะ")]}};
const stTaught=k=>!!((G.lean.taught||{})["3"+k]);
for(const [k,S] of Object.entries(LS_SC))EVENTS.push({id:"feat_3"+k,pri:72,look:"train",bg:S.bg,
  when:G=>!!(G&&lean3()&&(G.season||1)===1&&!stTaught(k)&&(k.startsWith("p_")?prDue(k.slice(2)):st3On(k))&&(!["staff","merch","decor","hall"].includes(k)||st3On("fac"))),
  steps:[{fx:G=>{G.lean.taught=G.lean.taught||{};G.lean.taught["3"+k]=1;G.lean.nb=G.lean.nb||{};const q=k.startsWith("p_");if(q){stSet(k);G.lean.prw=gameWeek(G);}else G.lean.fw=gameWeek(G);if(q){}else if(!/^sk/.test(k)&&k!=="look")G.lean.nb[k]=1;
     if(k==="cards")G.cardPend=[];G.lean.les=(G.lean.les||[]).filter(x=>x!==k).concat([k]);(G.lean.lw=G.lean.lw||{})[k]=gameWeek(G);}},{inject:()=>S.s()}]});

/* ---------- the lessons: each one ends when the player has really done it ---------- */
const lesDone=k=>{G.lean.les=(G.lean.les||[]).filter(x=>x!==k);try{save();}catch(e){}return null;};
const stTab=(v,t)=>UI.tab===v?null:{k:"tab",mode:"tap",sel:[`.tabs [data-act="tab"][data-v="${v}"]`],t};
const stGirl=()=>{const R=roster(G).filter(f=>!isAway(G,f.id));return R.find(f=>f.id==="kati")||R[0]||null;};
/* to a page of her card: characters tab → her picture → the tab */
function stCard(pt,t1,t2,t3,g){const f=g||stGirl(),M=UI.modal;if(!f)return 0;if(M){if(M.type!=="fighter"||!G.F[M.id]||G.F[M.id].camp!=="player")return 0;return UI.ptab===pt?null:{k:"pt",mode:"tap",sel:[`.modal .ptabs [data-act="ptab"][data-v="${pt}"]`],t:t3};}
  return stTab("people",t1)||{k:"face",mode:"tap",sel:[`main [data-act="fighter"][data-id="${f.id}"]`],t:t2};}
const stCamp=(g,t1,t2)=>UI.modal?0:stTab("camp",t1)||(document.querySelector(`main [data-act="cgroup"][data-v="${g}"][aria-pressed="true"]`)?null:{k:"grp",mode:"tap",sel:[`main [data-act="cgroup"][data-v="${g}"]`],t:t2});
const stInfo=(k,sel,t)=>({k,mode:"info",sel,t});
const lsNx=r=>r===0?null:r;
const LES={
 hang(){const f=stGirl();if(!f||G.freeUsed)return lesDone("hang");if(UI.modal)return null;return stTab("people","ไปหา<b>กะทิ</b>กัน")||{k:"b",mode:"tap",sel:[`.pcard [data-act="hang"][data-id="${f.id}"]`],t:"<b>ใช้เวลาด้วยกัน</b>ได้สัปดาห์ละ 1 ครั้ง แต่ละที่มีเรื่องของมัน"};},
 gift(){const f=stGirl();if(!f)return lesDone("gift");if(UI.modal)return null;if(f.giftWeek===gameWeek(G)){if(!gtDone("st_gift_ok")&&UI.tab==="people")return stInfo("ok",[`.pcard:has([data-id="${f.id}"]) .hearts`,`.pcard:has([data-id="${f.id}"]) .heart`,`.pcard:has([data-id="${f.id}"]) .pbond`,".pcard"],"<b>ความสนิท</b>เพิ่มแล้ว ♥ ของที่เธอชอบจะเพิ่มเร็วกว่านี้");return lesDone("gift");}
  return stTab("people","เอา<b>ของขวัญ</b>ไปให้กะทิกัน")||{k:"b",mode:"tap",sel:[`.pcard [data-act="giftpick"][data-id="${f.id}"]`],t:"ให้ได้คนละ 1 ชิ้นต่อสัปดาห์"};},
 fac(){if((G.fac.classroom||0)>0){if(UI.modal)return null;if(!gtDone("st_fac_more")&&UI.tab==="camp")return stInfo("more",["main .fgrid","main .fcard","main .facg",'main [data-act="camplv"].pill'],"เด็กใหม่มีที่เรียนแล้ว! อาคารอื่นก็สร้างได้จากหน้านี้ ค่อย ๆ ทำทีละอย่าง");return lesDone("fac");}
  if(G.cash<FACILITIES.classroom.cost[0])return gameWeek(G)-((G.lean.lw||{}).fac||0)>5?lesDone("fac"):null;
  if(UI.modal)return UI.modal.type==="upfirst"&&!UI.modal.done?{k:"up",mode:"tap",sel:['.modal [data-act="upfirst"][data-v="classroom"]'],t:"<b>ลานสอนคอร์ส</b> รับนักเรียนได้เพิ่ม ค่าเรียนเข้าทุกสัปดาห์"}:null;
  return stTab("camp","หน้า<b>ค่าย</b>เปิดแล้ว ไปขยายลานสอนกัน")||(()=>{UI.modal={type:"upfirst"};setTimeout(render,0);return null;})();},
 cards(){const M=UI.modal;if(M&&M.type==="gboxes"){if(!gtDone("st_cards_g"))return stInfo("g",[".modal .gbxh",".modal .gbban"],"แต่ละ<b>ตู้</b>มีการ์ดไม่เหมือนกัน ใช้เศษดาว ✦ หมุน ได้เศษดาวจากการเล่นไปเรื่อย ๆ");return lesDone("cards");}
  if(M&&M.type==="album"){if(!gtDone("st_cards_a"))return stInfo("a",[".modal .albhd",".modal h2"],"<b>อัลบั้ม</b>เก็บการ์ดทุกใบที่ได้ การ์ดที่นักมวยพกไว้ช่วยให้ซ้อมได้ผลขึ้น");return {k:"go",mode:"tap",sel:['.modal [data-act="gboxes"]'],t:"การ์ดใบใหม่อยู่ที่<b>ตู้กาชา</b>"};}
  if(M)return null;return stTab("people","ไปดู<b>อัลบั้มการ์ด</b>กัน")||{k:"b",mode:"tap",sel:['main [data-act="album"]'],t:"แตะ<b>อัลบั้มการ์ด</b>"};},
 dgift(){if(UI.modal)return null;if(typeof cgReady==="function"&&!cgReady())return lesDone("dgift");return stTab("home","กล่องตกอยู่ที่<b>หน้าหลัก</b>")||{k:"b",mode:"tap",sel:[".cgift"],t:"แตะ<b>กล่อง</b>เพื่อเปิด มีกล่องใหม่ทุกวัน"};},
 staff(){const r=stCamp("people","ไปหาคนมาช่วยที่หน้า<b>ค่าย</b>","<b>บุคลากร</b> คือคนที่ทำงานให้ค่าย");if(r!==null)return lsNx(r);if(!gtDone("st_staff_i"))return stInfo("i",['main [data-act="hirestaff"]',"main .cu-l"],"ครูแต่ละคนสอนเก่งคนละอย่าง จ่ายค่าจ้างครั้งแรก แล้วมีค่าแรงทุกสัปดาห์ เงินพอเมื่อไรค่อยจ้างก็ได้");return lesDone("staff");},
 look(){const r=stCard("look","ไปที่หน้า<b>ตัวละคร</b>","แตะรูป<b>กะทิ</b>","แตะ<b>ชุด</b>");if(r!==null)return lsNx(r);if(!gtDone("st_look_i"))return stInfo("i",[".modal .ogrid",".modal .otile"],"แตะ<b>ชุด</b>เพื่อใส่ ชุดที่ล็อกไว้แตะดูได้ว่าได้มาจากไหน ชุดไม่เปลี่ยนค่าพลัง");return lesDone("look");},
 merch(){const r=stCamp("biz","ไปทำของขายที่หน้า<b>ค่าย</b>","<b>ธุรกิจ</b> คือรายได้นอกจากค่าตัวและค่าเรียน");if(r!==null)return lsNx(r);return lesDone("merch");},
 decor(){if(UI.modal)return null;const r=stCamp("camp","ไปแต่งค่ายที่หน้า<b>ค่าย</b>","แตะ<b>ค่าย</b>");if(r!==null)return lsNx(r);if(UI.csub!=="decor")return {k:"s",mode:"tap",sel:['main [data-act="csub"][data-v="decor"]'],t:"แตะ<b>ตกแต่ง</b>"};
  if(!gtDone("st_decor_i"))return stInfo("i",['main [data-act="decorslot"]'],"เลือกว่าจะแต่ง<b>ตรงไหน</b> แล้วแตะแบบที่ชอบ ค่ายสวยขึ้น คนอยากมาเรียนมากขึ้น");return lesDone("decor");},
 hall(){const r=stCamp("hall","ไปดู<b>ห้องถ้วย</b>กัน","<b>เกียรติประวัติ</b>เก็บถ้วยและเกียรติบัตรของค่าย");if(r!==null)return lsNx(r);return lesDone("hall");},
 skb(){const r=stCard("skill","ไปที่หน้า<b>ตัวละคร</b>","แตะรูป<b>กะทิ</b>","แตะ<b>สกิล</b>");if(r!==null)return lsNx(r);if(!UI.skTwo||UI.skTwo.fam!=="b")return {k:"b",mode:"tap",sel:['.modal [data-act="skfam"][data-v="b"]'],t:"<b>สายปั้น</b>เปิดแล้ว นักมวยทุกคนฝึกได้เหมือนกัน"};
  if(!gtDone("st_skb_i"))return stInfo("i",[".modal .q-tabs"],"มีสามแบบ <b>นักน็อก</b> ต่อยหนัก · <b>เก็บแต้ม</b> ชนะคะแนน · <b>ถึกอึด</b> ทนได้นาน ใช้แต้มสกิลก้อนเดียวกับสายสำนัก");return lesDone("skb");},
 skp(){const r=stCard("skill","ไปที่หน้า<b>ตัวละคร</b>","แตะรูป<b>กะทิ</b>","แตะ<b>สกิล</b>");if(r!==null)return lsNx(r);if(UI.skSh==="pow")return lesDone("skp");return {k:"q",mode:"tap",sel:[".modal .q-pow .q-hlp"],t:"<b>พลังแฝง</b>ทำงานเองตอนชก ใช้ได้ทีละแบบ แตะ <b>?</b> ดูว่าต่างกันยังไง"};},
 skr(){const r=stCard("skill","ไปที่หน้า<b>ตัวละคร</b>","แตะรูป<b>กะทิ</b>","แตะ<b>สกิล</b>");if(r!==null)return lsNx(r);if(UI.skSh==="ram")return lesDone("skr");return {k:"b",mode:"tap",sel:['.modal .q-xs [data-v="ram"]'],t:"<b>ไหว้ครู</b> เลือกท่ารำขึ้นเวทีได้ 3 ท่า แต่ละท่าให้ผลก่อนชกไม่เหมือนกัน"};}};
for(const k of Object.keys(PR_WK))LES["p_"+k]=()=>{const f=roster(G).filter(x=>!x.injury&&!trLocked(x)).sort((a,b)=>b.fatigue-a.fatigue)[0],M=UI.modal;if(!f)return lesDone("p_"+k);
  if(M){if(M.type!=="tpick")return null;const g=G.F[M.id];if(!g)return null;if(g.plan.preset!==k&&!gtDone("st_p_"+k+"_i"))return {k:"b",mode:"tap",sel:[`.modal .qh-m[data-v="${k}"]`],t:PR_TIP[k]};
    if(!gtDone("st_p_"+k+"_i"))return stInfo("i",[`.modal .qh-m[data-v="${k}"]`],k==="rest"?"ตอนนี้เลือกให้แล้ว กดยืนยันได้เลย หายล้าแล้วค่อยกลับไปซ้อม":"สัปดาห์นี้จะใช้ หรือเปลี่ยนกลับไปแบบเดิมก็ได้");return lesDone("p_"+k);}
  return stTab("train","มี<b>โปรแกรมฝึกใหม่</b>")||{k:"o",mode:"tap",sel:[`main [data-act="tpick"][data-id="${f.id}"]`],t:"แตะ<b>โปรแกรมฝึก</b>"};};
/* the first skill, by hand: the move → learn it → where it goes; then one line for each line that opens */
let stFx=0,stFxT=0;
{const _l=ACT.learn;ACT.learn=function(){stFx=Date.now()+1500;return _l.apply(this,arguments);};}
function skLesson(){const M=UI.modal;if(!lean3()||!M||M.type!=="fighter"||UI.ptab!=="skill"||UI.skSh)return null;const f=G.F[M.id];if(!f||f.camp!=="player"||!hasTree(f.id))return null;
  if(!gtDone("sk1")){if(stPts(f)>0){gtMark("sk1");}else{if(f.sp<1)return null;if(document.querySelector(".modal .q-det .q-go"))return {k:"sk_go",mode:"tap",sel:[".modal .q-det .q-go"],t:"ใช้ <b>1 แต้มสกิล</b> เรียนท่านี้"};
    return {k:"sk_nd",mode:"tap",sel:[".modal .q-nd.can"],t:"ท่าที่สว่างคือท่าที่เรียนได้ตอนนี้ ท่าถัดไปจะเปิดเมื่อเรียนท่านี้แล้ว"};}}
  if(Date.now()<stFx){clearTimeout(stFxT);stFxT=setTimeout(()=>{try{gtPaint();}catch(e){}},stFx-Date.now()+60);return null;} /* the move is being shown off first */
  if(!gtDone("sk2")){const on=equipped(f).length;if(on)return stInfo("sk_sl",[".modal .q-sl"],"ท่าที่ใช้ตอนชกอยู่ใน<b>ช่องนี้</b> เรียนเพิ่มแล้วจะมีช่องเพิ่ม");if(document.querySelector(".modal .q-eqb:not(.on)"))return {k:"sk_eq",mode:"tap",sel:[".modal .q-eqb"],t:"กด<b>ใส่ขึ้นเวที</b> ตอนชกถึงจะใช้ท่านี้ได้"};gtMark("sk2");}
  const O=skOrder(f);for(const li of O.slice(1))if(!gtDone("sk_l"+f.id+li)&&!stOp("sl"+li)&&skLineOn(f,li)&&UI.skTwo&&UI.skTwo.fam==="a"){const w=(styleLines(f)||[]).find(x=>x.i===li);if(!w)break;
    const nm=skShort((SK_LINES[f.id]||SK_LINES[REQ_ALIAS[f.id]]||[])[li]||"");return stInfo("sk_ln"+li,[`.modal .q-tabs [data-v="${li}"]`],`เปิดสาย<b>${nm}</b>แล้ว ลงแต้มสายนี้จะเป็นมวย<b>${FSTYLE[w.st]}</b>`);}
  return null;}
function stStep(){if(!lean3()||UI.scene||UI.montage||UI.ending||UI.creator||UI.fight||UI.flq||UI.title)return null;
  const s=skLesson();if(s)return {...s,k:"st_"+s.k};if((G.season||1)>1)return null;
  for(const k of (G.lean.les||[]).slice(0,1)){if(!LES[k]||gameWeek(G)-((G.lean.lw||{})[k]||0)>6){lesDone(k);return stStep();}const r=LES[k]();return r?{...r,k:`st_${k}_${r.k}`}:null;}return null;}
{const _s=gtStep;gtStep=function(){return _s()||stStep();};}
{const _n=ACT.gtnext;ACT.gtnext=function(d){const k=d&&d.v||"";if(k==="st_sk_sl")gtMark("sk2");if(/^st_sk_ln/.test(k))stSet("sl"+k.slice(8));return _n.apply(this,arguments);};
 const _k=ACT.gtskip;ACT.gtskip=function(){if(gtCur&&/^st_/.test(gtCur.k)){if(/^st_sk_/.test(gtCur.k)){gtMark("sk1");gtMark("sk2");[0,1,2].forEach(i=>stSet("sl"+i));}else if((G.lean.les||[]).length)lesDone(G.lean.les[0]);document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};
 /* the first "อัปสกิล": two lines of story, then the page */
 const _l=ACT.lvgo;ACT.lvgo=function(d){if(lean3()&&!gtDone("sk_sc")&&d&&d.id==="kati"){gtMark("sk_sc");gtMark("lv");G.lean.skw=gameWeek(G);UI.modal=null;playScene([{n:"nar",t:"กะทิเตะลมท่าเดิมซ้ำหน้ากระจก จนเหงื่อหยดเป็นวงรอบเท้า"},lsK("happy","ใกล้จะทำได้แล้วค่ะ เลือกให้หนูหน่อยสิคะ ว่าจะฝึกให้เป็นก่อนท่าไหน")],()=>_l(d),{bg:"gym",look:"train"});return;}return _l.apply(this,arguments);};
 ACT.skshut=()=>{AU.sfx("ui");toast("ใช้แต้มสกิลอีก 1 แต้ม แล้วสายนี้จะเปิด");};}
/* the first building: the child's story asks for one thing, so the sheet offers that one */
{const _u=XMODAL.upfirst;XMODAL.upfirst=function(m){if(!lean3()||m.done)return _u.apply(this,arguments);const o=upFirstOpt().classroom,c=FACILITIES.classroom.cost[0];
  return {foot:false,body:`<h2>ขยายลานสอน</h2><div class="upf one"><button class="actbtn" data-act="upfirst" data-v="classroom" ${G.cash<c?"disabled":""}><b>${o.ic} ${FACILITIES.classroom.name}</b><span class="upr">${o.row[0]} <i>${o.row[1]}</i> → <em class="agv">${o.row[2]}</em></span>${o.x?`<small>${o.x}</small>`:""}<span class="goldt">${fmt(c)}</span></button></div>
   <p class="meta">ตอนนี้มีเงิน ${fmt(G.cash)}</p><div class="mfoot"><button class="btn ghost" data-act="closeModal">ไว้ก่อน</button></div>`};};}
