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
  const s=mainStyle(f),p=PR_BASE.includes(s)?s:"balanced";return {p,i:A.p==="rest"||A.p==="prep"?"light":A.i||"normal",why:`这段时间练「${PRESETS[p].name}」。${TW_WHY[p]}`};};
const PR_TIP={rest:"<b>恢复</b>消除疲劳最快，但这周能力不会提升",prep:"<b>备战</b>用在比赛那周，疲劳少，比赛时还有加成",defense:"<b>防守和反击</b>：少挨打，反击更多",cond:"<b>体能训练</b>：后几回合也有力气，但练起来很累"};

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
 hang:{bg:"camp",s:()=>[{n:"nar",t:"训练结束了，卡蒂还坐在那里望着拳馆前的路"},lsK("flustered","今晚夜市有家新的肉丸摊。我路过三次了，还是不敢一个人进去"),{n:"coach",t:"拳馆我来看着，你们去吧"}]},
 gift:{bg:"gym",s:()=>[{n:"nar",t:"卡蒂用旧绷带缠手，边都磨得快断了"},lsK("happy","这条还能用，绕开破洞缠就行"),{n:"coach",t:"练得这么苦的人，一点小礼物也会记很久"}]},
 fac:{bg:"camp_day",s:()=>[{n:"nar",t:"星期六早上，一个小女孩背着大得离谱的拳套站在拳馆门口，说想学泰拳"},lsK("surprised","我超想教的！可我们场地有一半还是泥地，孩子们只能轮流站着等"),{n:"nar",t:"小女孩说可以等，然后真的就坐在那里等了"},{n:"coach",t:"那就扩建教学场吧，给她腾个地方"}]},
 cards:{bg:"camp",s:()=>[{n:"nar",t:"丹师傅把一盒照片放在饭桌中间，里面有卡蒂在庙会上比赛的照片"},lsK("surprised","我的表情怎么这么好笑！谁拍的"),{n:"coach",t:"重要日子的照片我都做成了卡片，拳手带着它训练效果更好"}]},
 dgift:{bg:"camp_day",s:()=>[{n:"nar",t:"咚！一个系着蝴蝶结的盒子掉在院子中央"},lsK("surprised","谁扔的呀……上面写着我们拳馆的名字")]},
 staff:{bg:"gym",s:()=>[{n:"coach",t:"昨天我同时给两个人拿靶，胳膊现在还在抖"},lsK("happy","我可以帮忙数节奏！但拿靶我还不会"),{n:"coach",t:"是时候找人帮忙了"}]},
 look:{bg:"gym",s:()=>[{n:"nar",t:"卡蒂站在镜子前，穿着每场比赛都穿的那套衣服"},lsK("flustered","观众说看到这身衣服就知道是我……可有时候我也想试试别的")]},
 merch:{bg:"market",s:()=>[{n:"nar",t:"市场上有个孩子穿着自己用笔写的衣服：“诗里猜拳馆”"},lsK("happy","他把我们拳馆的名字写错了，不过我还是跟他合了影"),{n:"coach",t:"要是我们自己做衣服卖，至少字不会写错"}]},
 skb:{bg:"gym",s:()=>[lsK("sad","我只用我们拳馆的招式，看过我比赛的人开始猜得到了"),{n:"coach",t:"那就再学学哪家拳馆都练的招式，叫“自由培养”，谁都能练"}]},
 decor:{bg:"camp",s:()=>[lsK("flustered","新学员从我们拳馆门口走过去两次，以为是没人住的房子"),{n:"coach",t:"那就装饰一下，让人知道这里有人"}]},
 skp:{bg:"gym",s:()=>[{n:"nar",t:"训练最后一回合，卡蒂腿都在抖，还是不肯下擂台"},{n:"coach",t:"快没力气时冒出来的那股劲，就叫“潜能”。用哪一种，每个人可以自己选"}]},
 skr:{bg:"ring",s:()=>[{n:"nar",t:"今天比赛还没开始，观众就在为卡蒂鼓掌"},lsK("happy","他们在为拜师舞鼓掌！我可以自己选跳哪些动作吗")]},
 hall:{bg:"gym",s:()=>[{n:"nar",t:"丹师傅把储物间的空架子擦得发亮"},{n:"coach",t:"这架子空了好多年，以后我们拳馆赢来的就放这里"}]},
 p_rest:{bg:"gym",s:()=>[{n:"nar",t:"卡蒂系鞋带比平时慢，手还在因为昨天的训练发抖"},lsK("sad","我没事……让我先坐一下就好")]},
 p_prep:{bg:"gym",s:()=>[lsK("flustered","快比赛了，我的手冰凉冰凉的"),{n:"coach",t:"比赛那周不用练太狠，轻松过一遍战术就行"}]},
 p_defense:{bg:"gym",s:()=>[lsK("sad","昨天脸上挨了四下，我光顾着想什么时候出拳了"),{n:"coach",t:"打人你已经会了，现在学学怎么不挨打"}]},
 p_cond:{bg:"camp_day",s:()=>[{n:"nar",t:"卡蒂跑回拳馆，喘得说不出完整的话"},lsK("surprised","狗……巷口的狗……跑得比我还快")]}};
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
 hang(){const f=stGirl();if(!f||G.freeUsed)return lesDone("hang");if(UI.modal)return null;return stTab("people","去找<b>卡蒂</b>吧")||{k:"b",mode:"tap",sel:[`.pcard [data-act="hang"][data-id="${f.id}"]`],t:"每周可以<b>一起度过</b>一次，每个地方都有自己的故事"};},
 gift(){const f=stGirl();if(!f)return lesDone("gift");if(UI.modal)return null;if(f.giftWeek===gameWeek(G)){if(!gtDone("st_gift_ok")&&UI.tab==="people")return stInfo("ok",[`.pcard:has([data-id="${f.id}"]) .hearts`,`.pcard:has([data-id="${f.id}"]) .heart`,`.pcard:has([data-id="${f.id}"]) .pbond`,".pcard"],"<b>亲密度</b>上升了 ♥ 送她喜欢的东西涨得更快");return lesDone("gift");}
  return stTab("people","给卡蒂送份<b>礼物</b>吧")||{k:"b",mode:"tap",sel:[`.pcard [data-act="giftpick"][data-id="${f.id}"]`],t:"每人每周可以送一件"};},
 fac(){if((G.fac.classroom||0)>0){if(UI.modal)return null;if(!gtDone("st_fac_more")&&UI.tab==="camp")return stInfo("more",["main .fgrid","main .fcard","main .facg",'main [data-act="camplv"].pill'],"新来的孩子有地方练了！其他设施也可以在这里建，慢慢来，一样一样做");return lesDone("fac");}
  if(G.cash<FACILITIES.classroom.cost[0])return gameWeek(G)-((G.lean.lw||{}).fac||0)>5?lesDone("fac"):null;
  if(UI.modal)return UI.modal.type==="upfirst"&&!UI.modal.done?{k:"up",mode:"tap",sel:['.modal [data-act="upfirst"][data-v="classroom"]'],t:"<b>教学场</b>：能收更多学员，每周都有学费进账"}:null;
  return stTab("camp","<b>拳馆</b>页面开放了，去扩建教学场吧")||(()=>{UI.modal={type:"upfirst"};setTimeout(render,0);return null;})();},
 cards(){const M=UI.modal;if(M&&M.type==="gboxes"){if(!gtDone("st_cards_g"))return stInfo("g",[".modal .gbxh",".modal .gbban"],"每个<b>卡池</b>的卡片都不同，用星屑 ✦ 抽。玩着玩着就会攒起来");return lesDone("cards");}
  if(M&&M.type==="album"){if(!gtDone("st_cards_a"))return stInfo("a",[".modal .albhd",".modal h2"],"<b>图鉴</b>收着你得到的所有卡片，拳手带上卡片训练效果更好");return {k:"go",mode:"tap",sel:['.modal [data-act="gboxes"]'],t:"新卡片在<b>抽卡</b>里"};}
  if(M)return null;return stTab("people","去看看<b>卡片图鉴</b>吧")||{k:"b",mode:"tap",sel:['main [data-act="album"]'],t:"点<b>卡片图鉴</b>"};},
 dgift(){if(UI.modal)return null;if(typeof cgReady==="function"&&!cgReady())return lesDone("dgift");return stTab("home","盒子掉在<b>主页</b>上")||{k:"b",mode:"tap",sel:[".cgift"],t:"点<b>盒子</b>打开，每天都有新的"};},
 staff(){const r=stCamp("people","去<b>拳馆</b>页面找人帮忙","<b>人手</b>就是为拳馆工作的人");if(r!==null)return lsNx(r);if(!gtDone("st_staff_i"))return stInfo("i",['main [data-act="hirestaff"]',"main .cu-l"],"每位教练擅长的不同。雇的时候付一次钱，之后每周要付工资，钱够了再雇也行");return lesDone("staff");},
 look(){const r=stCard("look","去<b>人物</b>页面","点<b>卡蒂</b>的图片","点<b>服装</b>");if(r!==null)return lsNx(r);if(!gtDone("st_look_i"))return stInfo("i",[".modal .ogrid",".modal .otile"],"点<b>服装</b>就能换上，点锁着的可以看怎么获得。服装不影响能力");return lesDone("look");},
 merch(){const r=stCamp("biz","去<b>拳馆</b>页面做点东西卖","<b>生意</b>是出场费和学费以外的收入");if(r!==null)return lsNx(r);return lesDone("merch");},
 decor(){if(UI.modal)return null;const r=stCamp("camp","去<b>拳馆</b>页面装饰一下","点<b>拳馆</b>");if(r!==null)return lsNx(r);if(UI.csub!=="decor")return {k:"s",mode:"tap",sel:['main [data-act="csub"][data-v="decor"]'],t:"点<b>装饰</b>"};
  if(!gtDone("st_decor_i"))return stInfo("i",['main [data-act="decorslot"]'],"先选要装饰<b>哪里</b>，再点喜欢的样式。拳馆越漂亮，来学的人越多");return lesDone("decor");},
 hall(){const r=stCamp("hall","去看看<b>奖杯室</b>吧","<b>荣誉</b>里收着拳馆的奖杯和证书");if(r!==null)return lsNx(r);return lesDone("hall");},
 skb(){const r=stCard("skill","去<b>人物</b>页面","点<b>卡蒂</b>的图片","点<b>技能</b>");if(r!==null)return lsNx(r);if(!UI.skTwo||UI.skTwo.fam!=="b")return {k:"b",mode:"tap",sel:['.modal [data-act="skfam"][data-v="b"]'],t:"<b>自由培养</b>开放了，每位拳手都能练"};
  if(!gtDone("st_skb_i"))return stInfo("i",[".modal .q-tabs"],"有三种：<b>KO型</b>拳重 · <b>点数型</b>靠点数赢 · <b>耐战型</b>耐打。和门派共用技能点");return lesDone("skb");},
 skp(){const r=stCard("skill","去<b>人物</b>页面","点<b>卡蒂</b>的图片","点<b>技能</b>");if(r!==null)return lsNx(r);if(UI.skSh==="pow")return lesDone("skp");return {k:"q",mode:"tap",sel:[".modal .q-pow .q-hlp"],t:"<b>潜能</b>在比赛中自动生效，一次用一种。点<b>?</b>看看有什么不同"};},
 skr(){const r=stCard("skill","去<b>人物</b>页面","点<b>卡蒂</b>的图片","点<b>技能</b>");if(r!==null)return lsNx(r);if(UI.skSh==="ram")return lesDone("skr");return {k:"b",mode:"tap",sel:['.modal .q-xs [data-v="ram"]'],t:"<b>拜师舞</b>：可以带3个动作上擂台，每个动作赛前效果不同"};}};
for(const k of Object.keys(PR_WK))LES["p_"+k]=()=>{const f=roster(G).filter(x=>!x.injury&&!trLocked(x)).sort((a,b)=>b.fatigue-a.fatigue)[0],M=UI.modal;if(!f)return lesDone("p_"+k);
  if(M){if(M.type!=="tpick")return null;const g=G.F[M.id];if(!g)return null;if(g.plan.preset!==k&&!gtDone("st_p_"+k+"_i"))return {k:"b",mode:"tap",sel:[`.modal .qh-m[data-v="${k}"]`],t:PR_TIP[k]};
    if(!gtDone("st_p_"+k+"_i"))return stInfo("i",[`.modal .qh-m[data-v="${k}"]`],k==="rest"?"已经帮你选好了，直接确认就行。疲劳消了再回去训练":"这周可以用它，也可以换回原来的");return lesDone("p_"+k);}
  return stTab("train","有<b>新的训练内容</b>")||{k:"o",mode:"tap",sel:[`main [data-act="tpick"][data-id="${f.id}"]`],t:"点<b>训练内容</b>"};};
/* the first skill, by hand: the move → learn it → where it goes; then one line for each line that opens */
let stFx=0,stFxT=0;
{const _l=ACT.learn;ACT.learn=function(){stFx=Date.now()+1500;return _l.apply(this,arguments);};}
function skLesson(){const M=UI.modal;if(!lean3()||!M||M.type!=="fighter"||UI.ptab!=="skill"||UI.skSh)return null;const f=G.F[M.id];if(!f||f.camp!=="player"||!hasTree(f.id))return null;
  if(!gtDone("sk1")){if(stPts(f)>0){gtMark("sk1");}else{if(f.sp<1)return null;if(document.querySelector(".modal .q-det .q-go"))return {k:"sk_go",mode:"tap",sel:[".modal .q-det .q-go"],t:"用 <b>1 点技能点</b>学会这招"};
    return {k:"sk_nd",mode:"tap",sel:[".modal .q-nd.can"],t:"亮着的是现在能学的招式，学会后才会开放下一招"};}}
  if(Date.now()<stFx){clearTimeout(stFxT);stFxT=setTimeout(()=>{try{gtPaint();}catch(e){}},stFx-Date.now()+60);return null;} /* the move is being shown off first */
  if(!gtDone("sk2")){const on=equipped(f).length;if(on)return stInfo("sk_sl",[".modal .q-sl"],"比赛用的招式放在<b>这个栏位</b>，学得越多栏位越多");if(document.querySelector(".modal .q-eqb:not(.on)"))return {k:"sk_eq",mode:"tap",sel:[".modal .q-eqb"],t:"按<b>带上擂台</b>，比赛时才能用这招"};gtMark("sk2");}
  const O=skOrder(f);for(const li of O.slice(1))if(!gtDone("sk_l"+f.id+li)&&!stOp("sl"+li)&&skLineOn(f,li)&&UI.skTwo&&UI.skTwo.fam==="a"){const w=(styleLines(f)||[]).find(x=>x.i===li);if(!w)break;
    const nm=skShort((SK_LINES[f.id]||SK_LINES[REQ_ALIAS[f.id]]||[])[li]||"");return stInfo("sk_ln"+li,[`.modal .q-tabs [data-v="${li}"]`],`新路线<b>${nm}</b>开放了。点数加在这里，会成为这种风格：<b>${FSTYLE[w.st]}</b>`);}
  return null;}
function stStep(){if(!lean3()||UI.scene||UI.montage||UI.ending||UI.creator||UI.fight||UI.flq||UI.title)return null;
  const s=skLesson();if(s)return {...s,k:"st_"+s.k};if((G.season||1)>1)return null;
  for(const k of (G.lean.les||[]).slice(0,1)){if(!LES[k]||gameWeek(G)-((G.lean.lw||{})[k]||0)>6){lesDone(k);return stStep();}const r=LES[k]();return r?{...r,k:`st_${k}_${r.k}`}:null;}return null;}
{const _s=gtStep;gtStep=function(){return _s()||stStep();};}
{const _n=ACT.gtnext;ACT.gtnext=function(d){const k=d&&d.v||"";if(k==="st_sk_sl")gtMark("sk2");if(/^st_sk_ln/.test(k))stSet("sl"+k.slice(8));return _n.apply(this,arguments);};
 const _k=ACT.gtskip;ACT.gtskip=function(){if(gtCur&&/^st_/.test(gtCur.k)){if(/^st_sk_/.test(gtCur.k)){gtMark("sk1");gtMark("sk2");[0,1,2].forEach(i=>stSet("sl"+i));}else if((G.lean.les||[]).length)lesDone(G.lean.les[0]);document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};
 /* the first "อัปสกิล": two lines of story, then the page */
 const _l=ACT.lvgo;ACT.lvgo=function(d){if(lean3()&&!gtDone("sk_sc")&&d&&d.id==="kati"){gtMark("sk_sc");gtMark("lv");G.lean.skw=gameWeek(G);UI.modal=null;playScene([{n:"nar",t:"卡蒂对着镜子一遍遍踢同一个动作，汗水在脚边滴成一圈"},lsK("happy","就快学会了。你帮我选选，先学哪一招好吗")],()=>_l(d),{bg:"gym",look:"train"});return;}return _l.apply(this,arguments);};
 ACT.skshut=()=>{AU.sfx("ui");toast("再用 1 点技能点，这条路线就会开放");};}
/* the first building: the child's story asks for one thing, so the sheet offers that one */
{const _u=XMODAL.upfirst;XMODAL.upfirst=function(m){if(!lean3()||m.done)return _u.apply(this,arguments);const o=upFirstOpt().classroom,c=FACILITIES.classroom.cost[0];
  return {foot:false,body:`<h2>扩建教学场</h2><div class="upf one"><button class="actbtn" data-act="upfirst" data-v="classroom" ${G.cash<c?"disabled":""}><b>${o.ic} ${FACILITIES.classroom.name}</b><span class="upr">${o.row[0]} <i>${o.row[1]}</i> → <em class="agv">${o.row[2]}</em></span>${o.x?`<small>${o.x}</small>`:""}<span class="goldt">${fmt(c)}</span></button></div>
   <p class="meta">现在有 ${fmt(G.cash)}</p><div class="mfoot"><button class="btn ghost" data-act="closeModal">以后再说</button></div>`};};}
