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
  const s=mainStyle(f),p=PR_BASE.includes(s)?s:"balanced";return {p,i:A.p==="rest"||A.p==="prep"?"light":A.i||"normal",why:`Right now, training "${PRESETS[p].name}" comes first. ${TW_WHY[p]}`};};
const PR_TIP={rest:"<b>Recovery</b> clears fatigue fastest, but stats don't rise this week",prep:"<b>Fight prep</b> is for fight week: little fatigue and a bonus in the ring",defense:"<b>Defense-Counter</b>: take fewer hits and counter more often",cond:"<b>Conditioning</b>: more stamina for the last rounds, but it is tiring"};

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
 hang:{bg:"camp",s:()=>[{n:"nar",t:"Training is over, but Kati is still sitting there, watching the road outside the camp."},lsK("flustered","There's a new meatball stall at the night market tonight. I've walked past it three times and still can't go in by myself."),{n:"coach",t:"I'll watch the camp. Go on, you two."}]},
 gift:{bg:"gym",s:()=>[{n:"nar",t:"Kati wraps her hands with an old strip of cloth, so frayed it's nearly torn."},lsK("happy","This one still works. I just have to wrap around the hole a bit."),{n:"coach",t:"Someone who trains this hard remembers a small present for a long time."}]},
 fac:{bg:"camp_day",s:()=>[{n:"nar",t:"Saturday morning. A little girl stands at the gate with gloves far too big for her. She wants to learn Muay Thai."},lsK("surprised","I'd love to teach her! But half our yard is still dirt, and the kids already take turns standing around."),{n:"nar",t:"The girl says she can wait. Then she sits down right there and waits."},{n:"coach",t:"Then let's expand the class yard, so there's room for her."}]},
 cards:{bg:"camp",s:()=>[{n:"nar",t:"Kru Daeng sets a box of photos in the middle of dinner. One is Kati fighting at the temple fair."},lsK("surprised","Why does my face look like that?! Who took this?"),{n:"coach",t:"I print the big days as cards. Carry one and training pays off more, too."}]},
 dgift:{bg:"camp_day",s:()=>[{n:"nar",t:"Thud! A box tied with a bow drops into the middle of the yard."},lsK("surprised","Who threw that? …It has our camp's name on it.")]},
 staff:{bg:"gym",s:()=>[{n:"coach",t:"I held pads for two people at once yesterday. My arms are still shaking."},lsK("happy","I can help count the rhythm! But I can't hold pads yet."),{n:"coach",t:"Time to find us some help, then."}]},
 look:{bg:"gym",s:()=>[{n:"nar",t:"Kati stands at the mirror in the same outfit she wears to every fight."},lsK("flustered","People say they know it's me by this outfit… but some days I'd like to try something else.")]},
 merch:{bg:"market",s:()=>[{n:"nar",t:"A kid at the market is wearing a shirt he wrote on himself: \"Sirichai Camp\"."},lsK("happy","He spelled our camp wrong. I got a photo with him anyway."),{n:"coach",t:"If we made our own shirts, at least the spelling would be right."}]},
 skb:{bg:"gym",s:()=>[lsK("sad","I only use our camp's moves. People who've seen me fight are starting to read me."),{n:"coach",t:"Then learn what every camp trains too. It's called the \"Training path\". Anyone can take it."}]},
 decor:{bg:"camp",s:()=>[lsK("flustered","A new student walked past our camp twice. She thought it was an abandoned house."),{n:"coach",t:"Then let's fix it up so they know someone lives here."}]},
 skp:{bg:"gym",s:()=>[{n:"nar",t:"Last round of training. Kati's legs are shaking, and she still won't leave the ring."},{n:"coach",t:"What comes out when you're almost empty, that's \"hidden power\". Each fighter can choose which kind to use."}]},
 skr:{bg:"ring",s:()=>[{n:"nar",t:"Today the crowd is clapping for Kati before the fight has even started."},lsK("happy","They're clapping for the dance! Can I choose which moves I do?")]},
 hall:{bg:"gym",s:()=>[{n:"nar",t:"Kru Daeng polishes an empty shelf in the storeroom until it shines."},{n:"coach",t:"This shelf has been empty for years. From now on, what our camp wins goes here."}]},
 p_rest:{bg:"gym",s:()=>[{n:"nar",t:"Kati ties her shoes slower than usual. Her hands are still shaking from yesterday."},lsK("sad","I'm fine… I just need to sit down for a second.")]},
 p_prep:{bg:"gym",s:()=>[lsK("flustered","The fight's almost here. My hands are freezing."),{n:"coach",t:"No hard training on fight week. Just go over the plan, easy."}]},
 p_defense:{bg:"gym",s:()=>[lsK("sad","I got hit on the cheek four times yesterday. I was too busy thinking about when to punch."),{n:"coach",t:"Your hitting's good. Now learn not to get hit."}]},
 p_cond:{bg:"camp_day",s:()=>[{n:"nar",t:"Kati runs back into camp, too out of breath to form a word."},lsK("surprised","The dog… down the lane… is faster than me.")]}};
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
 hang(){const f=stGirl();if(!f||G.freeUsed)return lesDone("hang");if(UI.modal)return null;return stTab("people","Let's go see <b>Kati</b>")||{k:"b",mode:"tap",sel:[`.pcard [data-act="hang"][data-id="${f.id}"]`],t:"You can <b>Hang out</b> once a week. Every place has its own story"};},
 gift(){const f=stGirl();if(!f)return lesDone("gift");if(UI.modal)return null;if(f.giftWeek===gameWeek(G)){if(!gtDone("st_gift_ok")&&UI.tab==="people")return stInfo("ok",[`.pcard:has([data-id="${f.id}"]) .hearts`,`.pcard:has([data-id="${f.id}"]) .heart`,`.pcard:has([data-id="${f.id}"]) .pbond`,".pcard"],"You're <b>closer</b> now ♥ Things she likes raise it faster");return lesDone("gift");}
  return stTab("people","Let's take Kati a <b>gift</b>")||{k:"b",mode:"tap",sel:[`.pcard [data-act="giftpick"][data-id="${f.id}"]`],t:"One gift a week for each girl"};},
 fac(){if((G.fac.classroom||0)>0){if(UI.modal)return null;if(!gtDone("st_fac_more")&&UI.tab==="camp")return stInfo("more",["main .fgrid","main .fcard","main .facg",'main [data-act="camplv"].pill'],"The new kid has a place to train! You can put up other buildings from this page too. One at a time is fine");return lesDone("fac");}
  if(G.cash<FACILITIES.classroom.cost[0])return gameWeek(G)-((G.lean.lw||{}).fac||0)>5?lesDone("fac"):null;
  if(UI.modal)return UI.modal.type==="upfirst"&&!UI.modal.done?{k:"up",mode:"tap",sel:['.modal [data-act="upfirst"][data-v="classroom"]'],t:"<b>Class yard</b>: room for more students, and their fees come in every week"}:null;
  return stTab("camp","The <b>Camp</b> page is open. Let's expand the class yard")||(()=>{UI.modal={type:"upfirst"};setTimeout(render,0);return null;})();},
 cards(){const M=UI.modal;if(M&&M.type==="gboxes"){if(!gtDone("st_cards_g"))return stInfo("g",[".modal .gbxh",".modal .gbban"],"Each <b>machine</b> has different cards. Spin with stardust ✦, which you collect as you play");return lesDone("cards");}
  if(M&&M.type==="album"){if(!gtDone("st_cards_a"))return stInfo("a",[".modal .albhd",".modal h2"],"The <b>album</b> keeps every card you get. A card a fighter carries makes training pay off more");return {k:"go",mode:"tap",sel:['.modal [data-act="gboxes"]'],t:"New cards come from the <b>gacha</b>"};}
  if(M)return null;return stTab("people","Let's look at the <b>card album</b>")||{k:"b",mode:"tap",sel:['main [data-act="album"]'],t:"Tap the <b>card album</b>"};},
 dgift(){if(UI.modal)return null;if(typeof cgReady==="function"&&!cgReady())return lesDone("dgift");return stTab("home","The box fell on the <b>Home</b> page")||{k:"b",mode:"tap",sel:[".cgift"],t:"Tap the <b>box</b> to open it. There's a new one every day"};},
 staff(){const r=stCamp("people","Let's find some help on the <b>Camp</b> page","<b>People</b> are the ones who work for the camp");if(r!==null)return lsNx(r);if(!gtDone("st_staff_i"))return stInfo("i",['main [data-act="hirestaff"]',"main .cu-l"],"Every coach is good at something different. You pay once to hire, then a wage every week. Hire when you can afford it");return lesDone("staff");},
 look(){const r=stCard("look","Go to the <b>People</b> page","Tap <b>Kati</b>'s picture","Tap <b>Outfit</b>");if(r!==null)return lsNx(r);if(!gtDone("st_look_i"))return stInfo("i",[".modal .ogrid",".modal .otile"],"Tap an <b>outfit</b> to wear it. Tap a locked one to see where it comes from. Outfits don't change stats");return lesDone("look");},
 merch(){const r=stCamp("biz","Let's make things to sell on the <b>Camp</b> page","<b>Business</b> is income besides purses and class fees");if(r!==null)return lsNx(r);return lesDone("merch");},
 decor(){if(UI.modal)return null;const r=stCamp("camp","Let's fix up the camp on the <b>Camp</b> page","Tap <b>Camp</b>");if(r!==null)return lsNx(r);if(UI.csub!=="decor")return {k:"s",mode:"tap",sel:['main [data-act="csub"][data-v="decor"]'],t:"Tap <b>Decor</b>"};
  if(!gtDone("st_decor_i"))return stInfo("i",['main [data-act="decorslot"]'],"Choose <b>which part</b> to fix up, then tap the style you like. A nicer camp brings more students");return lesDone("decor");},
 hall(){const r=stCamp("hall","Let's see the <b>trophy room</b>","<b>Honours</b> keeps the camp's trophies and certificates");if(r!==null)return lsNx(r);return lesDone("hall");},
 skb(){const r=stCard("skill","Go to the <b>People</b> page","Tap <b>Kati</b>'s picture","Tap <b>Skills</b>");if(r!==null)return lsNx(r);if(!UI.skTwo||UI.skTwo.fam!=="b")return {k:"b",mode:"tap",sel:['.modal [data-act="skfam"][data-v="b"]'],t:"The <b>Training path</b> is open. Every fighter can learn it"};
  if(!gtDone("st_skb_i"))return stInfo("i",[".modal .q-tabs"],"Three kinds: <b>Knockout</b> hits hard · <b>Points</b> wins on the cards · <b>Iron</b> lasts longer. They use the same skill points as the school");return lesDone("skb");},
 skp(){const r=stCard("skill","Go to the <b>People</b> page","Tap <b>Kati</b>'s picture","Tap <b>Skills</b>");if(r!==null)return lsNx(r);if(UI.skSh==="pow")return lesDone("skp");return {k:"q",mode:"tap",sel:[".modal .q-pow .q-hlp"],t:"<b>Hidden power</b> works by itself in a fight, one kind at a time. Tap <b>?</b> to see how they differ"};},
 skr(){const r=stCard("skill","Go to the <b>People</b> page","Tap <b>Kati</b>'s picture","Tap <b>Skills</b>");if(r!==null)return lsNx(r);if(UI.skSh==="ram")return lesDone("skr");return {k:"b",mode:"tap",sel:['.modal .q-xs [data-v="ram"]'],t:"<b>Wai khru</b>: take 3 dance moves into the ring. Each one helps in its own way before the fight"};}};
for(const k of Object.keys(PR_WK))LES["p_"+k]=()=>{const f=roster(G).filter(x=>!x.injury&&!trLocked(x)).sort((a,b)=>b.fatigue-a.fatigue)[0],M=UI.modal;if(!f)return lesDone("p_"+k);
  if(M){if(M.type!=="tpick")return null;const g=G.F[M.id];if(!g)return null;if(g.plan.preset!==k&&!gtDone("st_p_"+k+"_i"))return {k:"b",mode:"tap",sel:[`.modal .qh-m[data-v="${k}"]`],t:PR_TIP[k]};
    if(!gtDone("st_p_"+k+"_i"))return stInfo("i",[`.modal .qh-m[data-v="${k}"]`],k==="rest"?"It's set for you, so just confirm. Go back to training once the fatigue is gone":"Use it this week, or switch back to the usual one. Up to you");return lesDone("p_"+k);}
  return stTab("train","There's a <b>new training programme</b>")||{k:"o",mode:"tap",sel:[`main [data-act="tpick"][data-id="${f.id}"]`],t:"Tap <b>Training</b>"};};
/* the first skill, by hand: the move → learn it → where it goes; then one line for each line that opens */
let stFx=0,stFxT=0;
{const _l=ACT.learn;ACT.learn=function(){stFx=Date.now()+1500;return _l.apply(this,arguments);};}
function skLesson(){const M=UI.modal;if(!lean3()||!M||M.type!=="fighter"||UI.ptab!=="skill"||UI.skSh)return null;const f=G.F[M.id];if(!f||f.camp!=="player"||!hasTree(f.id))return null;
  if(!gtDone("sk1")){if(stPts(f)>0){gtMark("sk1");}else{if(f.sp<1)return null;if(document.querySelector(".modal .q-det .q-go"))return {k:"sk_go",mode:"tap",sel:[".modal .q-det .q-go"],t:"Spend <b>1 skill point</b> to learn this move"};
    return {k:"sk_nd",mode:"tap",sel:[".modal .q-nd.can"],t:"The bright one is the move you can learn now. The next opens once you have it"};}}
  if(Date.now()<stFx){clearTimeout(stFxT);stFxT=setTimeout(()=>{try{gtPaint();}catch(e){}},stFx-Date.now()+60);return null;} /* the move is being shown off first */
  if(!gtDone("sk2")){const on=equipped(f).length;if(on)return stInfo("sk_sl",[".modal .q-sl"],"Moves used in the ring sit in <b>this slot</b>. Learn more and you get more slots");if(document.querySelector(".modal .q-eqb:not(.on)"))return {k:"sk_eq",mode:"tap",sel:[".modal .q-eqb"],t:"Press <b>Equip</b>, or she can't use this move in a fight"};gtMark("sk2");}
  const O=skOrder(f);for(const li of O.slice(1))if(!gtDone("sk_l"+f.id+li)&&!stOp("sl"+li)&&skLineOn(f,li)&&UI.skTwo&&UI.skTwo.fam==="a"){const w=(styleLines(f)||[]).find(x=>x.i===li);if(!w)break;
    const nm=skShort((SK_LINES[f.id]||SK_LINES[REQ_ALIAS[f.id]]||[])[li]||"");return stInfo("sk_ln"+li,[`.modal .q-tabs [data-v="${li}"]`],`The <b>${nm}</b> line is open. Points here build this style: <b>${FSTYLE[w.st]}</b>`);}
  return null;}
function stStep(){if(!lean3()||UI.scene||UI.montage||UI.ending||UI.creator||UI.fight||UI.flq||UI.title)return null;
  const s=skLesson();if(s)return {...s,k:"st_"+s.k};if((G.season||1)>1)return null;
  for(const k of (G.lean.les||[]).slice(0,1)){if(!LES[k]||gameWeek(G)-((G.lean.lw||{})[k]||0)>6){lesDone(k);return stStep();}const r=LES[k]();return r?{...r,k:`st_${k}_${r.k}`}:null;}return null;}
{const _s=gtStep;gtStep=function(){return _s()||stStep();};}
{const _n=ACT.gtnext;ACT.gtnext=function(d){const k=d&&d.v||"";if(k==="st_sk_sl")gtMark("sk2");if(/^st_sk_ln/.test(k))stSet("sl"+k.slice(8));return _n.apply(this,arguments);};
 const _k=ACT.gtskip;ACT.gtskip=function(){if(gtCur&&/^st_/.test(gtCur.k)){if(/^st_sk_/.test(gtCur.k)){gtMark("sk1");gtMark("sk2");[0,1,2].forEach(i=>stSet("sl"+i));}else if((G.lean.les||[]).length)lesDone(G.lean.les[0]);document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};
 /* the first "อัปสกิล": two lines of story, then the page */
 const _l=ACT.lvgo;ACT.lvgo=function(d){if(lean3()&&!gtDone("sk_sc")&&d&&d.id==="kati"){gtMark("sk_sc");gtMark("lv");G.lean.skw=gameWeek(G);UI.modal=null;playScene([{n:"nar",t:"Kati throws the same kick at the mirror again and again, until the sweat makes a ring around her feet."},lsK("happy","I've almost got it. Will you pick which move I should learn first?")],()=>_l(d),{bg:"gym",look:"train"});return;}return _l.apply(this,arguments);};
 ACT.skshut=()=>{AU.sfx("ui");toast("Spend 1 more skill point and this line opens");};}
/* the first building: the child's story asks for one thing, so the sheet offers that one */
{const _u=XMODAL.upfirst;XMODAL.upfirst=function(m){if(!lean3()||m.done)return _u.apply(this,arguments);const o=upFirstOpt().classroom,c=FACILITIES.classroom.cost[0];
  return {foot:false,body:`<h2>Expand the class yard</h2><div class="upf one"><button class="actbtn" data-act="upfirst" data-v="classroom" ${G.cash<c?"disabled":""}><b>${o.ic} ${FACILITIES.classroom.name}</b><span class="upr">${o.row[0]} <i>${o.row[1]}</i> → <em class="agv">${o.row[2]}</em></span>${o.x?`<small>${o.x}</small>`:""}<span class="goldt">${fmt(c)}</span></button></div>
   <p class="meta">You have ${fmt(G.cash)}</p><div class="mfoot"><button class="btn ghost" data-act="closeModal">Later</button></div>`};};}
