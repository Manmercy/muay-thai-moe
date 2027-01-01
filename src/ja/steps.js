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
  const s=mainStyle(f),p=PR_BASE.includes(s)?s:"balanced";return {p,i:A.p==="rest"||A.p==="prep"?"light":A.i||"normal",why:`今は「${PRESETS[p].name}」を続けておけ。${TW_WHY[p]}`};};
const PR_TIP={rest:"<b>回復</b>は疲労が一番早く抜ける。ただし今週は能力が上がらない",prep:"<b>試合準備</b>は試合の週に使う。疲れにくく、試合でボーナスがつく",defense:"<b>防御・カウンター</b>は、もらう打撃が減り、反撃が増える",cond:"<b>体力づくり</b>は最後のラウンドまでもつようになる。ただし疲れやすい"};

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
 hang:{bg:"camp",s:()=>[{n:"nar",t:"練習は終わったのに、カティはまだジムの前の道を眺めて座っている"},lsK("flustered","今夜の夜市に、肉団子の新しい屋台が出てるんです。3回前を通ったけど、ひとりじゃ入れなくて"),{n:"coach",t:"ジムはワシが見とく。ほら、行ってこい"}]},
 gift:{bg:"gym",s:()=>[{n:"nar",t:"カティは古いバンテージを手に巻いている。ふちがほつれて、今にもちぎれそうだ"},lsK("happy","これ、まだ使えますよ。穴のところをちょっとよけて巻けば"),{n:"coach",t:"きつい練習をしてるやつは、小さな贈り物でも長く覚えてるもんだ"}]},
 fac:{bg:"camp_day",s:()=>[{n:"nar",t:"土曜の朝。大きすぎるグローブをぶら下げた女の子がジムの前に立っている。ムエタイを習いたいという"},lsK("surprised","すごく教えたいです！ でもうちの練習場、半分は土のままで、子どもたちは交代で立って待ってるんです"),{n:"nar",t:"女の子は待てると言って、本当にその場に座って待ちはじめた"},{n:"coach",t:"なら講習場を広げよう。あの子の場所を作ってやらんとな"}]},
 cards:{bg:"camp",s:()=>[{n:"nar",t:"クルー・デーンが食卓の真ん中に写真の箱を置いた。中には縁日で試合をするカティの写真もある"},lsK("surprised","なんでこんな変な顔なんですか！ 誰が撮ったんですか"),{n:"coach",t:"大事な日の写真はカードにしてある。選手が持ってると練習の効果も上がるぞ"}]},
 dgift:{bg:"camp_day",s:()=>[{n:"nar",t:"ドサッ！ リボンのかかった箱が庭の真ん中に落ちてきた"},lsK("surprised","誰が投げたんですか …うちのジムの名前が書いてあります")]},
 staff:{bg:"gym",s:()=>[{n:"coach",t:"昨日はふたり同時にミットを持ってな。腕がまだ震えてる"},lsK("happy","リズムを数えるのは手伝えます！ でもミット持ちはまだできなくて"),{n:"coach",t:"手伝いを探す頃合いだな"}]},
 look:{bg:"gym",s:()=>[{n:"nar",t:"カティは鏡の前に立っている。いつも試合で着ている、同じ衣装で"},lsK("flustered","この服を見ればわたしだって分かるって言われます …でも、たまには違うのも着てみたいです")]},
 merch:{bg:"market",s:()=>[{n:"nar",t:"市場の子どもが、ペンで「シリチャイジム」と手書きしたシャツを着ている"},lsK("happy","うちのジムの名前、間違ってました。でも一緒に写真撮ってもらいました"),{n:"coach",t:"うちでシャツを作って売れば、少なくとも字は合ってるな"}]},
 skb:{bg:"gym",s:()=>[lsK("sad","わたし、うちのジムの技しか使ってなくて。前に見た人には読まれはじめてます"),{n:"coach",t:"ならどこのジムでもやる技も覚えろ。「自由育成」といって、誰でも練習できる"}]},
 decor:{bg:"camp",s:()=>[lsK("flustered","新しい生徒さん、うちの前を2回通りすぎたそうです。空き家だと思ったって"),{n:"coach",t:"なら飾って、人がいるって分かるようにするか"}]},
 skp:{bg:"gym",s:()=>[{n:"nar",t:"練習の最終ラウンド。カティの脚は震えているのに、まだリングを降りない"},{n:"coach",t:"力尽きる寸前に出るその力が「潜在能力」だ。どれを使うかは選手ごとに選べる"}]},
 skr:{bg:"ring",s:()=>[{n:"nar",t:"今日は、試合が始まる前から観客がカティに拍手している"},lsK("happy","踊りに拍手してくれてます！ どの型を踊るか、自分で選んでもいいですか")]},
 hall:{bg:"gym",s:()=>[{n:"nar",t:"クルー・デーンが物置の空っぽの棚を、ぴかぴかになるまで磨いている"},{n:"coach",t:"この棚は何年も空だった。これからは、うちのジムが獲ったものをここに置く"}]},
 p_rest:{bg:"gym",s:()=>[{n:"nar",t:"カティはいつもよりゆっくり靴ひもを結んでいる。手は昨日の疲れでまだ震えている"},lsK("sad","大丈夫です …ちょっとだけ座らせてください")]},
 p_prep:{bg:"gym",s:()=>[lsK("flustered","もうすぐ試合ですね。手がすっかり冷たくなってます"),{n:"coach",t:"試合の週にきつい練習はいらん。軽く作戦をさらうだけでいい"}]},
 p_defense:{bg:"gym",s:()=>[lsK("sad","昨日、ほっぺに4発もらいました。いつ打とうかって、そればっかり考えてて"),{n:"coach",t:"打つのはもう上手い。今度はもらわんことも覚えろ"}]},
 p_cond:{bg:"camp_day",s:()=>[{n:"nar",t:"カティが走って戻ってきた。息が切れて言葉にならない"},lsK("surprised","犬が…路地の入口の…わたしより速いんです")]}};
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
 hang(){const f=stGirl();if(!f||G.freeUsed)return lesDone("hang");if(UI.modal)return null;return stTab("people","<b>カティ</b>に会いに行こう")||{k:"b",mode:"tap",sel:[`.pcard [data-act="hang"][data-id="${f.id}"]`],t:"<b>一緒に過ごす</b>のは週に1回。場所ごとに違う話がある"};},
 gift(){const f=stGirl();if(!f)return lesDone("gift");if(UI.modal)return null;if(f.giftWeek===gameWeek(G)){if(!gtDone("st_gift_ok")&&UI.tab==="people")return stInfo("ok",[`.pcard:has([data-id="${f.id}"]) .hearts`,`.pcard:has([data-id="${f.id}"]) .heart`,`.pcard:has([data-id="${f.id}"]) .pbond`,".pcard"],"<b>仲</b>が深まった ♥ 好きな物ならもっと早く上がる");return lesDone("gift");}
  return stTab("people","カティに<b>プレゼント</b>を持っていこう")||{k:"b",mode:"tap",sel:[`.pcard [data-act="giftpick"][data-id="${f.id}"]`],t:"ひとりにつき週1つまで"};},
 fac(){if((G.fac.classroom||0)>0){if(UI.modal)return null;if(!gtDone("st_fac_more")&&UI.tab==="camp")return stInfo("more",["main .fgrid","main .fcard","main .facg",'main [data-act="camplv"].pill'],"新しい子の場所ができた！ ほかの施設もこのページから建てられる。ひとつずつでいい");return lesDone("fac");}
  if(G.cash<FACILITIES.classroom.cost[0])return gameWeek(G)-((G.lean.lw||{}).fac||0)>5?lesDone("fac"):null;
  if(UI.modal)return UI.modal.type==="upfirst"&&!UI.modal.done?{k:"up",mode:"tap",sel:['.modal [data-act="upfirst"][data-v="classroom"]'],t:"<b>講習場</b>は生徒を多く受け入れられる。月謝は毎週入る"}:null;
  return stTab("camp","<b>ジム</b>ページが開いた。講習場を広げに行こう")||(()=>{UI.modal={type:"upfirst"};setTimeout(render,0);return null;})();},
 cards(){const M=UI.modal;if(M&&M.type==="gboxes"){if(!gtDone("st_cards_g"))return stInfo("g",[".modal .gbxh",".modal .gbban"],"<b>ガチャ</b>ごとに出るカードが違う。星のかけら ✦ で回せる。遊んでいるうちに貯まる");return lesDone("cards");}
  if(M&&M.type==="album"){if(!gtDone("st_cards_a"))return stInfo("a",[".modal .albhd",".modal h2"],"<b>アルバム</b>には手に入れたカードが全部入る。選手が持つと練習の効果が上がる");return {k:"go",mode:"tap",sel:['.modal [data-act="gboxes"]'],t:"新しいカードは<b>ガチャ</b>で"};}
  if(M)return null;return stTab("people","<b>カードアルバム</b>を見に行こう")||{k:"b",mode:"tap",sel:['main [data-act="album"]'],t:"<b>カードアルバム</b>をタップ"};},
 dgift(){if(UI.modal)return null;if(typeof cgReady==="function"&&!cgReady())return lesDone("dgift");return stTab("home","箱は<b>ホーム</b>に落ちている")||{k:"b",mode:"tap",sel:[".cgift"],t:"<b>箱</b>をタップして開ける。毎日新しい箱が来る"};},
 staff(){const r=stCamp("people","<b>ジム</b>ページで手伝いを探そう","<b>人材</b>はジムのために働く人たち");if(r!==null)return lsNx(r);if(!gtDone("st_staff_i"))return stInfo("i",['main [data-act="hirestaff"]',"main .cu-l"],"コーチはそれぞれ得意分野が違う。雇うときに一度払い、あとは毎週給料がかかる。お金に余裕ができてからでいい");return lesDone("staff");},
 look(){const r=stCard("look","<b>人物</b>ページへ","<b>カティ</b>の絵をタップ","<b>服</b>をタップ");if(r!==null)return lsNx(r);if(!gtDone("st_look_i"))return stInfo("i",[".modal .ogrid",".modal .otile"],"<b>服</b>をタップすると着る。鍵つきはタップで入手方法が見られる。能力は変わらない");return lesDone("look");},
 merch(){const r=stCamp("biz","<b>ジム</b>ページで売る物を作ろう","<b>ビジネス</b>はファイトマネーと月謝以外の収入");if(r!==null)return lsNx(r);return lesDone("merch");},
 decor(){if(UI.modal)return null;const r=stCamp("camp","<b>ジム</b>ページで飾りつけよう","<b>ジム</b>をタップ");if(r!==null)return lsNx(r);if(UI.csub!=="decor")return {k:"s",mode:"tap",sel:['main [data-act="csub"][data-v="decor"]'],t:"<b>飾りつけ</b>をタップ"};
  if(!gtDone("st_decor_i"))return stInfo("i",['main [data-act="decorslot"]'],"<b>どこ</b>を飾るか選び、好きな見た目をタップ。きれいになるほど習いたい人が増える");return lesDone("decor");},
 hall(){const r=stCamp("hall","<b>トロフィー室</b>を見に行こう","<b>栄誉</b>にはジムのトロフィーと賞状が並ぶ");if(r!==null)return lsNx(r);return lesDone("hall");},
 skb(){const r=stCard("skill","<b>人物</b>ページへ","<b>カティ</b>の絵をタップ","<b>スキル</b>をタップ");if(r!==null)return lsNx(r);if(!UI.skTwo||UI.skTwo.fam!=="b")return {k:"b",mode:"tap",sel:['.modal [data-act="skfam"][data-v="b"]'],t:"<b>自由育成</b>が開いた。どの選手も同じように練習できる"};
  if(!gtDone("st_skb_i"))return stInfo("i",[".modal .q-tabs"],"3種類ある。<b>KO型</b>は強打 · <b>ポイント型</b>は判定で勝つ · <b>タフ型</b>は長くもつ。スキルポイントは流派と共通");return lesDone("skb");},
 skp(){const r=stCard("skill","<b>人物</b>ページへ","<b>カティ</b>の絵をタップ","<b>スキル</b>をタップ");if(r!==null)return lsNx(r);if(UI.skSh==="pow")return lesDone("skp");return {k:"q",mode:"tap",sel:[".modal .q-pow .q-hlp"],t:"<b>潜在能力</b>は試合中に自動で働く。使えるのは1種類ずつ。<b>?</b>をタップすると違いが分かる"};},
 skr(){const r=stCard("skill","<b>人物</b>ページへ","<b>カティ</b>の絵をタップ","<b>スキル</b>をタップ");if(r!==null)return lsNx(r);if(UI.skSh==="ram")return lesDone("skr");return {k:"b",mode:"tap",sel:['.modal .q-xs [data-v="ram"]'],t:"<b>ワイクルー</b>は3つの型をリングに持っていける。型ごとに試合前の効果が違う"};}};
for(const k of Object.keys(PR_WK))LES["p_"+k]=()=>{const f=roster(G).filter(x=>!x.injury&&!trLocked(x)).sort((a,b)=>b.fatigue-a.fatigue)[0],M=UI.modal;if(!f)return lesDone("p_"+k);
  if(M){if(M.type!=="tpick")return null;const g=G.F[M.id];if(!g)return null;if(g.plan.preset!==k&&!gtDone("st_p_"+k+"_i"))return {k:"b",mode:"tap",sel:[`.modal .qh-m[data-v="${k}"]`],t:PR_TIP[k]};
    if(!gtDone("st_p_"+k+"_i"))return stInfo("i",[`.modal .qh-m[data-v="${k}"]`],k==="rest"?"もう選んである。そのまま確定でいい。疲れが抜けたら練習に戻ろう":"今週これを使ってもいいし、いつものに戻してもいい");return lesDone("p_"+k);}
  return stTab("train","<b>新しい練習メニュー</b>がある")||{k:"o",mode:"tap",sel:[`main [data-act="tpick"][data-id="${f.id}"]`],t:"<b>練習メニュー</b>をタップ"};};
/* the first skill, by hand: the move → learn it → where it goes; then one line for each line that opens */
let stFx=0,stFxT=0;
{const _l=ACT.learn;ACT.learn=function(){stFx=Date.now()+1500;return _l.apply(this,arguments);};}
function skLesson(){const M=UI.modal;if(!lean3()||!M||M.type!=="fighter"||UI.ptab!=="skill"||UI.skSh)return null;const f=G.F[M.id];if(!f||f.camp!=="player"||!hasTree(f.id))return null;
  if(!gtDone("sk1")){if(stPts(f)>0){gtMark("sk1");}else{if(f.sp<1)return null;if(document.querySelector(".modal .q-det .q-go"))return {k:"sk_go",mode:"tap",sel:[".modal .q-det .q-go"],t:"<b>スキルポイント1</b>でこの技を覚える"};
    return {k:"sk_nd",mode:"tap",sel:[".modal .q-nd.can"],t:"光っているのが今覚えられる技。次の技は、これを覚えると開く"};}}
  if(Date.now()<stFx){clearTimeout(stFxT);stFxT=setTimeout(()=>{try{gtPaint();}catch(e){}},stFx-Date.now()+60);return null;} /* the move is being shown off first */
  if(!gtDone("sk2")){const on=equipped(f).length;if(on)return stInfo("sk_sl",[".modal .q-sl"],"試合で使う技は<b>この枠</b>に入る。覚えた技が増えると枠も増える");if(document.querySelector(".modal .q-eqb:not(.on)"))return {k:"sk_eq",mode:"tap",sel:[".modal .q-eqb"],t:"<b>セットする</b>を押さないと、試合でこの技は使えない"};gtMark("sk2");}
  const O=skOrder(f);for(const li of O.slice(1))if(!gtDone("sk_l"+f.id+li)&&!stOp("sl"+li)&&skLineOn(f,li)&&UI.skTwo&&UI.skTwo.fam==="a"){const w=(styleLines(f)||[]).find(x=>x.i===li);if(!w)break;
    const nm=skShort((SK_LINES[f.id]||SK_LINES[REQ_ALIAS[f.id]]||[])[li]||"");return stInfo("sk_ln"+li,[`.modal .q-tabs [data-v="${li}"]`],`新しい系統<b>${nm}</b>が開いた。ここに振るとこのスタイルになる：<b>${FSTYLE[w.st]}</b>`);}
  return null;}
function stStep(){if(!lean3()||UI.scene||UI.montage||UI.ending||UI.creator||UI.fight||UI.flq||UI.title)return null;
  const s=skLesson();if(s)return {...s,k:"st_"+s.k};if((G.season||1)>1)return null;
  for(const k of (G.lean.les||[]).slice(0,1)){if(!LES[k]||gameWeek(G)-((G.lean.lw||{})[k]||0)>6){lesDone(k);return stStep();}const r=LES[k]();return r?{...r,k:`st_${k}_${r.k}`}:null;}return null;}
{const _s=gtStep;gtStep=function(){return _s()||stStep();};}
{const _n=ACT.gtnext;ACT.gtnext=function(d){const k=d&&d.v||"";if(k==="st_sk_sl")gtMark("sk2");if(/^st_sk_ln/.test(k))stSet("sl"+k.slice(8));return _n.apply(this,arguments);};
 const _k=ACT.gtskip;ACT.gtskip=function(){if(gtCur&&/^st_/.test(gtCur.k)){if(/^st_sk_/.test(gtCur.k)){gtMark("sk1");gtMark("sk2");[0,1,2].forEach(i=>stSet("sl"+i));}else if((G.lean.les||[]).length)lesDone(G.lean.les[0]);document.querySelectorAll(".gt-ov").forEach(e=>e.remove());gtCur=null;render();return;}return _k.apply(this,arguments);};
 /* the first "อัปสกิล": two lines of story, then the page */
 const _l=ACT.lvgo;ACT.lvgo=function(d){if(lean3()&&!gtDone("sk_sc")&&d&&d.id==="kati"){gtMark("sk_sc");gtMark("lv");G.lean.skw=gameWeek(G);UI.modal=null;playScene([{n:"nar",t:"カティは鏡の前で同じ蹴りを何度も繰り返す。足もとに汗の輪ができるまで"},lsK("happy","もう少しでできそうです。どの技を先に覚えるか、選んでもらえませんか")],()=>_l(d),{bg:"gym",look:"train"});return;}return _l.apply(this,arguments);};
 ACT.skshut=()=>{AU.sfx("ui");toast("あと1ポイント使うと、この系統が開く");};}
/* the first building: the child's story asks for one thing, so the sheet offers that one */
{const _u=XMODAL.upfirst;XMODAL.upfirst=function(m){if(!lean3()||m.done)return _u.apply(this,arguments);const o=upFirstOpt().classroom,c=FACILITIES.classroom.cost[0];
  return {foot:false,body:`<h2>講習場を広げる</h2><div class="upf one"><button class="actbtn" data-act="upfirst" data-v="classroom" ${G.cash<c?"disabled":""}><b>${o.ic} ${FACILITIES.classroom.name}</b><span class="upr">${o.row[0]} <i>${o.row[1]}</i> → <em class="agv">${o.row[2]}</em></span>${o.x?`<small>${o.x}</small>`:""}<span class="goldt">${fmt(c)}</span></button></div>
   <p class="meta">いまの所持金 ${fmt(G.cash)}</p><div class="mfoot"><button class="btn ghost" data-act="closeModal">あとで</button></div>`};};}
