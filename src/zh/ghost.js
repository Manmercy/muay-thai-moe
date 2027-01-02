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
const TANI="芭蕉娘娘",LP="龙婆",MP="驱鬼师阿变";
const TN=(t,img)=>({n:"npc",who:TANI,img:"tani_"+(img||ghMood(G)),t}),N=t=>({n:"nar",t}),C=t=>({n:"coach",t}),MY=t=>({n:"me",t});
const GL=(id,f,t,l)=>({n:id,f,l:l||"casual",t});

/* ---------- ghost fighters ---------- */
Object.assign(QK,{
 tani:{fst:"counter",name:"芭蕉娘娘（梦中）",sprite:"tani",lvl:0,tilt:{speed:1.5,kick:1.5,foot:1,counter:1,dur:-1,power:-.5},color:"#3f8a4f",grp:"ghost"},
 krasue:{fst:"footwork",name:"飘头鬼",sprite:"krasue",lvl:.7,tilt:{speed:2,elbow:1.5,dur:-2,clinch:-1.5},color:"#b04fd0",grp:"ghost"},
 krahang:{fst:"pressure",name:"簸箕鬼",sprite:"krahang",lvl:-.8,tilt:{speed:1.5,kick:2,foot:1.5,power:-1},color:"#8a5a2b",grp:"ghost"},
 mabong:{fst:"power",name:"马鬼",sprite:"mabong",lvl:.8,tilt:{power:2,kick:2,dur:1.5,iq:-1.5,guard:-1},color:"#3c3550",grp:"ghost"},
 phiphong:{fst:"inside",name:"光鼻鬼",sprite:"phiphong",lvl:-.5,tilt:{clinch:2,knee:1.5,power:1,foot:-1.5},color:"#d0602a",grp:"ghost"}});
const GSK={tani:[{id:"g_t_leaf",name:"香蕉叶巴掌",k:"atk",w:"kick"},{id:"g_t_sabai",name:"丝布缠身",k:"def"},{id:"g_t_lol",name:"半夜的咯咯笑",k:"atk",w:"elbow"}],
 krasue:[{id:"g_k_fly",name:"飞头冲撞",k:"atk",w:"elbow"},{id:"g_k_glow",name:"内脏闪光",k:"def"}],
 krahang:[{id:"g_h_fan",name:"簸箕扇风",k:"atk",w:"kick"},{id:"g_h_fly",name:"飞上屋顶逃走",k:"def"}],
 mabong:[{id:"g_m_hoof",name:"马蹄踢",k:"atk",w:"kick"},{id:"g_m_neigh",name:"嘶鸣威吓",k:"rec"}],
 phiphong:[{id:"g_p_light",name:"鬼火照眼",k:"def"},{id:"g_p_grab",name:"腥臭箍颈",k:"atk",w:"knee"}]};
TIER.dream={name:"在梦里跟鬼对战",win:0,lose:0,rep:0,off:1};
TIER_BG.dream="bg_camp_night.webp";
/* the ghost is as strong as the fighter she meets, a little stronger when the camp's merit is low */
function ghFoe(G,kind,f){const K=QK[kind],S=ghSt(G),adj=(S.merit<25?1.2:S.merit<45?.5:S.merit>=70?-.5:0)-(kind!=="tani"&&S.shrine?.6:0),t=Math.min(19.2,qTarget(G,f.id)+adj+(K.lvl||0)),rng=mulberry32((G.seed^0x6a05)+gameWeek(G)*31+kind.length);const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,19.5);
  const id="q_ghost_"+kind;const o=baseFighter(id,{name:K.name,full:K.name,div:"X",camp:"quest",color:K.color,potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(Q_VET_MAX,short).toFixed(2);}
  o.sprite=K.sprite;o.kind=kind;o.grp="ghost";o.fstyle=K.fst;o.nlsk=(GSK[kind]||[]).slice(0,S.merit<30?3:2);o.lvl=clamp(Math.round(t-6),1,10);o.fatigue=0;o.morale=80;G.F[id]=o;syncFighterAges(G);return id;}

/* ---------- merit sources ---------- */
const GH_ACT={
 bigmerit:{name:"请和尚到拳馆，办一场大功德",desc:"拳馆功德 +16 · 全员士气 +4",cost:8000,merit:16},
 phapa:{name:"加入附近寺庙的布施队伍",desc:"拳馆功德 +12 · 名望 +0.3",cost:4000,merit:12,gap:6},
 kathin:{name:"主办功德衣节（供养僧衣的仪式）",desc:"拳馆功德 +30 · 全员士气 +6 · 名望 +1（每年1次，解夏后）",cost:20000,merit:30,win:GH_KATHIN,yearly:1},
 ordain:{name:"主办暑期小沙弥出家",desc:"拳馆功德 +24 · 名望 +1（每年1次，四月左右）",cost:15000,merit:24,win:GH_ORDAIN,yearly:1},
 morphi:{name:"请驱鬼师来作法",desc:"鬼会安静一阵子……如果仪式顺利的话（不保证）",cost:6000,merit:0},
 shrine:{name:"在芭蕉丛旁边盖芭蕉娘娘的神龛",desc:"神龛会一直留着 · 芭蕉娘娘会守护拳馆，给彩票提示，选手也会变强",cost:60000,merit:5},
 offer:{name:"供奉芭蕉娘娘的神龛",desc:"拳馆功德 +4 · 芭蕉娘娘的心情变好",cost:300,merit:4}};
const ghActOpen=(G,k)=>{const S=ghSt(G),A=GH_ACT[k];if(!S.on)return false;S.done=S.done||{};
  if(k==="morphi")return !S.shrine;if(k==="shrine")return S.shrineOK&&!S.shrine;if(k==="offer")return !!S.shrine;
  if(A.win&&!ghIn(G,A.win()))return false;if(A.yearly&&S.done[k]===(G.season||1))return false;if(A.gap&&S.done[k+"Abs"]!=null&&gameWeek(G)-S.done[k+"Abs"]<A.gap)return false;return true;};
for(const k of Object.keys(GH_ACT)){const A=GH_ACT[k];CAMP_ACTIONS["gh_"+k]={name:A.name,desc:A.desc,cost:A.cost,get hidden(){return typeof G==="undefined"||!G||!ghActOpen(G,k);}};}
const GH_MERIT_ACTS={merit:6,waikhru:10};
{const _d=doCampAction;doCampAction=function(G,k){const note=_d(G,k);if(note==null)return note;const S=ghSt(G);let add="";
  if(GH_MERIT_ACTS[k]){ghAdd(G,GH_MERIT_ACTS[k]);if(S.on)add=` · 拳馆功德 +${GH_MERIT_ACTS[k]}`;}
  if(k.startsWith("gh_")){const kk=k.slice(3),A=GH_ACT[kk],R=roster(G);S.done=S.done||{};S.done[kk]=G.season||1;S.done[kk+"Abs"]=gameWeek(G);if(A.merit)ghAdd(G,A.merit);
    if(kk==="bigmerit"){R.forEach(f=>f.morale=clamp(f.morale+4,0,100));add="和尚们在拳馆用了午斋，丹师傅侧坐太久，脚都麻了，不过大家一整天都面带笑容";}
    if(kk==="phapa"){G.rep+=.3;add="大家扛着布施树游行，卡蒂的长鼓从头到尾都打歪了，可是大家都好开心";}
    if(kk==="kathin"){G.rep+=1;R.forEach(f=>f.morale=clamp(f.morale+6,0,100));add="诗里猜拳馆的功德衣队伍，排了将近五百米，成了全村的话题";}
    if(kk==="ordain"){G.rep+=1;add="三个寺庙的孩子，成了暑期小沙弥，剃头的时候还在哭，学会念经之后，就笑得好开心";}
    if(kk==="morphi"){const ok=Math.random()<.55;S.mp=(S.mp||0)+1;if(ok){S.calm=gameWeek(G)+6;add="驱鬼师阿变绕着芭蕉丛跳剑舞，洒圣水，把丹师傅淋得湿透。那天晚上，一片寂静……至少，安静了一阵子";}
      else{S.mpFail=1;add="驱鬼师阿变仪式做到一半，拿着水煮鸡就从拳馆逃走了，只留下一只鞋子";}}
    if(kk==="shrine"){S.shrine=gameWeek(G);S.pendShrine=1;add="漆成绿色的小木神龛，芭蕉树上绑了三色丝布，第一个上香的，是丹师傅";}
    if(kk==="offer"){S.tb=clamp((S.tb||0)+2,0,ghCap(G));add="在神龛前，供上了椰丝糯米球、香蕉和红色汽水，风轻轻摇着香蕉叶，就像有人点了点头";}
    return add+(A.merit?` · 拳馆功德 +${A.merit}`:"");}
  return note+add;};}
/* the merit bar sits on top of the camp-activity list once Tani is awake */
{const _h=campActsHTML;campActsHTML=function(){const h=_h();if(typeof G==="undefined"||!G||UI.modal.pick)return h;const S=ghSt(G);if(!S.on)return h;
  const m=S.merit,lab=m>=70?"功德加护":m>=45?"平静":m>=25?"有点诡异":"全馆起鸡皮疙瘩";
  return h.replace("</h2>",`</h2><div class="ghbar" title="拳馆功德"><span>🪷 拳馆功德</span><i><b style="width:${m}%"></b></i><em>${m} · ${lab}</em></div>`);};}

/* ---------- Tani wakes up ---------- */
const ghReady=G=>{try{return !G.casual&&campLevel(G)>=3&&roster(G).length>=1;}catch(e){return false;}}; /* 28 Dec (Man): camp Lv.3 is enough */
EVENTS.push({id:"gh_wake",look:"casual",bg:"camp_night",pri:6,when:G=>!ghSt(G).on&&ghReady(G),steps:[
 N("诗里猜拳馆如今格外热闹，每天傍晚都有踢靶声。至于后院的芭蕉丛……也天天挨踢"),
 C("踢芭蕉树才是正宗的！我小时候哪有什么沙袋，都是踢到小腿跟木头一样硬为止"),
 N("那天晚上，从一点开始风就停了，连蟋蟀都不叫了，附近的狗远远地嚎了三声，就躲到屋子底下去了"),
 GMON(),N("在梦里睁开眼睛，身体却动不了。床边，站着一个穿绿衣服的女人，头发长到地板，身体发着淡淡的绿光"),
 TN("是谁……把妾身的……芭蕉树……踢了又踢的……","scary"),
 MY("（想要回答，嘴巴却动不了）"),
 TN("天天踢……一天三百下……还有去年水灯节……是谁拿我的芭蕉秆去做水灯！！","scary"),
 TN("还放了三盏……其中一盏，香插歪了……妾身全部都记得……","angry"),
 N("然后，那个女人坐到你的胸口上，重得像五十公斤的沙袋。半夜三点惊醒过来，枕头被汗湿透了"),
 GMOFF(),{n:"nar",t:"— 隔天早上 —",bg:"camp",show:[]},
 C("昨晚，我做了奇怪的梦，一个穿绿衣服的女人，为了芭蕉树的事来骂我……"),
 MY("……我也做了一样的梦，师傅"),
 C("……"),
 N("全馆安静了三秒，然后大家一起开始说话，全员都做了一样的梦，不一样的，只有被坐了多久"),
 C("那是芭蕉娘娘！是芭蕉树的精灵！你们每天踢人家的家，还把叶子放到河里……不快点积功德不行"),
 C("布施、拜师舞、捐给寺庙，只要是积功德的事都好。拳馆的功德累积起来，鬼也会平静下来，要是减少了……一定又会来的"),
 N("🪷 解锁“拳馆功德” — 可以在拳馆活动里查看，做功德、拜师舞和大型功德活动会增加，什么都不做的话会慢慢减少"),
 C("从今晚起，我睡前要念经……每天晚上，而且要大声念。隔壁房间的，先跟你们说声抱歉"),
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
 [N("半夜两点十五分，明明一点风都没有，却被香蕉叶互相摩擦的声音吵醒了"),N("身体动不了，棉被像铅一样重，床脚边，蹲着一个绿色的影子")],
 [N("今晚的丹师傅，经念到一半，翻开经书就睡着了"),N("在梦里，你站在一座被芭蕉树围住的拳台上，芭蕉树代替了围绳，裁判是一只真人大小的大壁虎")],
 [N("半夜三点，卧室飘来椰丝糯米球的香味，半夜三点，是谁在做糯米球呢"),N("连脚趾都动不了，长长的头发，从天花板慢慢地垂了下来")]];
const GH_TANI_LINE=[["好了……今晚，妾身来收芭蕉树的房租了","昨天又有人踢妾身的树……一百一十二下，妾身数过了！","功德就只有这么一点吗……香的味道，只闻得到一支呢"],
 ["妾身又来了……可不是因为想见你，是因为你们拳馆的功德太少了","上次输给妾身，还不够吗？还是说，输的是妾身来着……忘记了，总之今天再来一次！"],
 ["妾身还在生气，只是……比之前，稍微好了一点点","在芭蕉丛前面放红色汽水的，是谁呀……妾身不是在道谢，只是问问"]];
const GH_ENTER={kati:"卡蒂穿着小熊图案的睡衣，撞破梦的门冲了进来。“就算是鬼也打得到！经理请退后！”",
 mali:"茉莉出现在梦里，一边哭一边举起防守。“茉莉在全世界最怕鬼了……可是，碰经理的人，茉莉不会原谅！”",
 rin:"琳拿着笔记本走进梦里。“科学上来说，鬼并不存在……那，为什么我的腿在发抖？”",
 ploy:"珀洛伊在梦的正中央双手抱胸。“来打扰我们拳馆的人睡觉？上拳台，有话到那里说。”",
 fah:"珐打了一个大大的哈欠。“哼，鬼？半夜两点把珐吵醒……算了，反正都醒了。”",
 prod_B:"白钰直挺挺地出现在梦里。“侦测到经理的梦有异常，开始排除。”然后小声地说：“……开玩笑的，我不是机器人。不过，珐会高兴。”",
 _:"{f}揉着眼睛走进梦里。“经理……为什么你会在芭蕉树的拳台上？”"};
const GH_MORN={kati:{w:"昨晚我梦到跟穿绿衣服的鬼对打，而且还赢了！……经理，为什么是那种表情？难道，你也做了一样的梦！？",l:"身体好烫……昨晚梦到被鬼用香蕉叶踢，醒来就发烧了，哈啾！"},
 mali:{w:"茉莉也梦到打赢鬼了！……可是比赛的时候一直在哭，醒来枕头都湿透了",l:"茉莉……抖了一整晚，梦到输给穿绿衣服的鬼，她一直在茉莉耳边咯咯地笑……"},
 rin:{w:"我梦到打赢了……某个绿色的东西。所谓的梦，只是大脑在整理记忆……对吧，对吧？",l:"我发烧了，三十八点四度，跟鬼绝对没有关系……经理，灯可以开着吗？"},
 ploy:{w:"昨晚我梦到打赢鬼了……不准笑，我才没有害怕",l:"……只是有点不舒服，跟梦绝对没有关系，不要跟任何人说"},
 fah:{w:"珐梦到把鬼踢飞，挂在芒果树上，轻松得很。可是，为什么醒来会这么累啊",l:"哈啾！……珐才不是输给鬼，是觉得它可怜，才让它赢的！"},
 prod_B:{w:"梦的记录：赢了，对手往芭蕉丛的方向撤退……以后我会小心芭蕉树，这不是开玩笑",l:"……发烧了，休息一个星期，练习的计划往后延"},
 _:{w:"昨晚我梦到跟鬼对战，而且赢了，真不可思议",l:"身体好烫，昨晚梦到被鬼用香蕉叶打……"}};
const GH_CHEER={push:"大喊“打下去！鬼也有脸可以打！”",counter:"快速念经来加油",range:"大喊“别让她靠近！那家伙很冰啊！”",
 clinch:"大喊“抱住她！”……想了想又改口“等等！不要抱！”",defend:"大喊“防守举高！顺便拜一下也可以！”"};
const GH_SHOUT={push:["punch","揍它！鬼也有脸！"],counter:["bell","念经……念快点！"],range:["cond","别让它靠近！"],defend:["defense","举起防守！顺便拜一拜！"],clinch:["knee","抱住它！……等等，别抱！"]};
const GH_CHEER_TANI=["“妾身听得到哦！”","“安静一点，妾身现在正帅气呢”","“你的喊声，比你们师傅念经还走音”","“嘻嘻，加油也喊妾身的份，再大声一点！”"];
const GH_CHEER_BACK=["“知道了啦——！”","“经理，安静一下！”","“现在不要念什么经啦！”","“听到了！整个梦都在响！”","（一边被鬼打，一边点了点头）"];
function ghHauntDue(G,rng){const S=ghSt(G);if(!S.on||S.shrine)return false;if(gameWeek(G)-S.last<GH_CD)return false;if(S.calm&&gameWeek(G)<S.calm)return false;
  const R=roster(G).filter(f=>!f.injury);if(!R.length)return false;const p=S.merit<25?.55:S.merit<45?.38:S.merit<70?.22:.12;return rng()<p;} /* even at merit 100 she still drops by now and then */
function ghPickFighter(G){const R=roster(G).filter(f=>!f.injury);const named=R.filter(f=>GH_ENTER[f.id]);const L=named.length&&Math.random()<.8?named:R;return L[Math.floor(Math.random()*L.length)];}
function ghHaunt(done){const S=ghSt(G),f=ghPickFighter(G);if(!f){done();return;}S.last=gameWeek(G);S.haunts++;save();
  const nm=f.name,enter=(GH_ENTER[f.id]||GH_ENTER._).replace(/\{f\}/g,nm),open=GH_OPEN[S.haunts%GH_OPEN.length],tl=GH_TANI_LINE[Math.min(2,S.stage)];
  const steps=[...open,TN(tl[S.haunts%tl.length]),N(enter),MY("（想帮忙，能动的却只有嘴巴……那就只能加油了）"),
   {choice:[{t:`全力为${nm}加油 (梦中比赛)`,fx:()=>{UI.ghGo={fid:f.id,live:1};},then:[TN("好……上来吧！")]},
    {t:"快速念经，紧紧闭上眼睛（跳过比赛，只看结果）",fx:()=>{UI.ghGo={fid:f.id,live:0};},then:[N("经念到第十七次的时候，梦里乒乒乓乓的声音，慢慢安静下来了……")]}]}];
  ghPlay(steps,()=>{const go=UI.ghGo;UI.ghGo=null;if(!go){done();return;}ghFight(go.fid,go.live,done);},{bg:"dream_room",look:"casual"});}
/* with her shrine up, Nang Tani sometimes takes the dream fight herself — a little stronger than the fighter she stands in for */
function ghAlly(G,f){const K=QK.tani,t=Math.min(19.4,qTarget(G,f.id)+.8),rng=mulberry32((G.seed^0x7a11)+gameWeek(G));const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,19.5);
  const id="q_tani_ally",o=baseFighter(id,{name:TANI,full:TANI,div:"X",camp:"quest",color:K.color,potential:t+2,a});{const short=t-ovr(a);if(short>.05)o.vet=+Math.min(Q_VET_MAX,short).toFixed(2);}
  o.sprite="tani";o.kind="tani";o.grp="ghost";o.fstyle=K.fst;o.nlsk=GSK.tani.slice();o.lvl=clamp(Math.round(t-6),1,10);o.fatigue=0;o.morale=90;G.F[id]=o;syncFighterAges(G);return id;}
const GH_TANI_WIN=["妾身把它踢到田里去了，不用谢……要是你肯带红色汽水来，倒是可以道个谢","哼！这些乡下鬼，不知道这间拳馆有主人吗","鳄鱼摆尾！……妾身每天都看你们选手练习，招式全部都记住了"];
function ghFight(fid,live,done,kind,taniOn){kind=kind||"tani";const f=G.F[fid],qid=ghFoe(G,kind,f),gn=GH_NAME[kind]||"鬼的",ally=taniOn?ghAlly(G,f):null;
  if(ally){const fin=win=>{const S=ghSt(G);delete G.F[qid];delete G.F[ally];if(win){S.wins++;S.tb=clamp((S.tb||0)+2,0,ghCap(G));}else S.merit=clamp(S.merit-3,0,GH_MAX);save();
      ghPlay([N(win?`芭蕉娘娘转身挥出香蕉叶，${gn}飞了出去，消失在黑暗中`:`${gn}放声大笑，芭蕉娘娘踉跄退到拳台的角柱上`),TN(win?GH_TANI_WIN[S.wins%GH_TANI_WIN.length]:"今晚的比想象中强……再多积一点功德吧，那样妾身就有力气了",win?"angry_smile":"angry"),
        GMOFF(),{n:"nar",t:"— 隔天早上 —",bg:"camp",show:[]},GH_ENTER[f.id]?GL(f.id,"happy",`昨晚我梦到芭蕉娘娘对战${gn}，是替我们打的，超帅的！没有一个人发烧`):{n:"nar",t:`全馆的人神清气爽地醒来，没有一个人发烧`}],done,{bg:"dream",look:"casual"});};
    if(!live){const F=quickFight(G.F[ally],G.F[qid],(G.seed^0xd2eb)+gameWeek(G)*13,GH_ROUNDS);fin(dmWinFrom(F)==="A");return;}
    const bk={id:"bdream"+gameWeek(G),a:ally,b:qid,week:G.week,tier:"gnight",rounds:GH_ROUNDS,ev:1,dream:1,ctrl:ghCtrl(G,1),waiDone:true,bg:"bg_dream.webp"};ghCtrlToast(bk);
    try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;fin(!!(F&&F.result&&F.result.win==="A"));});return;}
  const fin=win=>{const S=ghSt(G);delete G.F[qid];if(win)S.wins++; /* 28 Dec (Man): a lost dream never costs a week of training */
    if(win)S.merit=clamp(S.merit+1,0,GH_MAX);save();
    const T=kind==="tani",M=T?(GH_MORN[f.id]||GH_MORN._):(GH_MORN2[f.id]||GH_MORN2._),line=pk(win?M.w:M.l).replace(/\{f\}/g,f.name).replace(/\{g\}/g,gn);
    const steps=[...(T?[N(win?`${f.name}打飞了香蕉叶，芭蕉娘娘退回芭蕉丛，留下咯咯的笑声`:`${f.name}倒在芭蕉树的拳台上，芭蕉娘娘咯咯笑着，随着一阵凉风消失了`),
      TN(win?"……今天就先退了吧……不是输了，只是困了":"嘻嘻嘻，多积点功德，再来挑战吧")]
      :[N(win?`${f.name}把${gn}打下了拳台，${GH_SOUND[kind]}的声音渐渐远去，直到安静下来`:`${gn}放声大笑，消失在黑暗中，${f.name}瘫倒在拳台中央`),...(ghSt(G).shrine?[TN(win?"走开！不准再出现在这附近":"来不及了……今晚，妾身来陪着那孩子吧",win?"angry":"neutral")]:[])]),
      GMOFF(),{n:"nar",t:"— 隔天早上 —",bg:"camp",show:[]},
      GH_ENTER[f.id]?GL(f.id,win?"happy":"sad",line):{n:"nar",t:line},
      ...(win?[C("在梦里打赢鬼了……这该怎么写进战绩")]:[])];
    ghPlay(steps,done,{bg:"dream",look:"casual"});};
  if(!live){const F=quickFight(f,G.F[qid],(G.seed^0xd2ea)+gameWeek(G)*13,GH_ROUNDS);fin(dmWinFrom(F)==="A");return;}
  const bk={id:"bdream"+gameWeek(G),a:fid,b:qid,week:G.week,tier:"gnight",rounds:GH_ROUNDS,ev:1,dream:1,ctrl:ghCtrl(G,0),waiDone:true,bg:"bg_dream.webp"};ghCtrlToast(bk);
  try{document.body.classList.add("dreamfx");}catch(e){}
  openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;fin(!!(F&&F.result&&F.result.win==="A"));});}
/* in a dream fight the manager can only shout — the corner becomes a row of (useless, loud) cheers */
{const _c=cornerHTML;cornerHTML=function(F){const U=UI.fight;if(!U||!U.b||!U.b.dream)return _c(F);if(U.b.ctrl)return _c(F).replace(/src="[^"]*q_tani_ally[^"]*"/g,`src="${taniFace()}"`);
  /* v1.91.578 (Man: "the ghost corner isn't pretty"): five speech buttons with a picture, short words, nothing stretched */
  return `<div class="corner px ghc"><div class="ghc-h"><b>回合休息 ${F.round}</b><em>命中 ${F.A.rlanded}–${F.B.rlanded}</em></div><p>梦里动不了，只能在台角大喊帮忙</p>
   <div class="ghc-l">${Object.entries(GH_SHOUT).map(([k,[ic,t]])=>`<button data-act="ghcheer" data-v="${k}">${PIC(ic)}<span>“${t}”</span></button>`).join("")}</div><p class="meta">拳馆功德到60或建了神龛，就能像醒着一样下指令</p></div>`;};}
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
  if(S.mpFail===1){S.mpFail=2;save();playScene([N("仪式三天后，一封字迹潦草的信寄到拳馆"),{n:"npc",who:MP,img:"morphi",t:"你们拳馆有很强的东西，我已经没办法了。仪式的费用，我就当作给自己心灵的慰问金收下了。还有……左脚的鞋子，可以邮寄给我吗？"},C("我就说吧……还是积功德吧，那样也比较便宜")],done,{bg:"camp",look:"casual"});return true;}
  if(S.shrineOK===1){S.shrineOK=2;S.sq=1;S.sqAbs=gameWeek(G);save();playScene([N("佛日的下午，拳馆隔壁寺庙的龙婆（住持和尚）路过，停下脚步，盯着芭蕉丛看了好久"),
    {n:"npc",who:LP,img:"luangpho",t:"这间拳馆很会积功德啊，贫僧都看在眼里……不过，这芭蕉丛里，好像住着哪一位呢"},C("龙婆您也看得到吗！"),
    {n:"npc",who:LP,img:"luangpho",t:"不是坏的那种，只是在闹别扭而已，家里每天被踢，又没有人道歉……给她盖一座神龛吧，她会守护这里的"},
    C("芭蕉娘娘的神龛啊……我觉得不错，经理。绑上三色丝布，供上椰丝糯米球，还有……神龛附近的树，就别踢了吧"),
    N("🏮 芭蕉娘娘神龛任务开始 — 第一阶段：寻找神龛的位置（故事下周会自动推进）")],done,{bg:"temple",look:"casual"});return true;}
  if(S.pendShrine){S.pendShrine=0;S.stage=3;save();playScene([N("神龛盖好后的第一个夜晚，吹着凉凉的风，没有狗嚎，也没有半夜三点的糯米球香味"),
    N("可是，又梦到了她……这次不是在胸口上，而是坐在木神龛的边缘，晃着双脚"),
    TN("……绿色的神龛，三色丝布，糯米球也还是热的","shy"),TN("妾身才没有感动！只是……会为妾身盖家的人，以前一个都没有","angry_smile"),
    MY("芭蕉树的事，对不起，踢了你，也把你做成了水灯"),
    TN("哼……迟了好多年的道歉。不过，总比不道歉好吧","neutral"),
    TN("好，从今以后，妾身来守护这间拳馆。不管什么鬼要来闹，都要先过妾身这一关。妾身会看着拳馆的孩子们，不让他们受伤生病","smile"),
    TN("还有，你们师傅要买彩票的话……可以先偷偷来问妾身。不敢保证，不过，妾身常看到数字浮在朝露里","smile"),
    TN("对了对了，神龛旁边的树，绝对不准踢！其他的树可以，要轻一点","angry_smile"),
    N("🏮 芭蕉娘娘的神龛盖好了：芭蕉娘娘守护拳馆 · 选手的疲劳每周恢复得更快 · 丹师傅买彩票时有提示 · 可以在拳馆活动里供奉神龛")],done,{bg:"camp_night",look:"casual"});return true;}
  return false;}

/* ---------- the shrine whispers a lottery number ---------- */
{const _p=lottoPickHTML;lottoPickHTML=function(i){const h=_p(i);const S=G&&G.gh;if(!S||!S.shrine)return h;const k=ghLottoK(G,i);
  return h.replace('<div class="ltgrid">',`<p class="ghhint"><img src="${taniFace()}" alt="">丹师傅在神龛前上香时，芭蕉娘娘悄悄说：“第${k+1}张……妾身今早看到这个数字，浮在朝露里。”</p><div class="ltgrid">`).replace(`data-v="${k}"`,`data-v="${k}" style="outline:3px solid #6fcf7f;outline-offset:2px"`);};}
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
const GH_NAME={krasue:"飘头鬼",krahang:"簸箕鬼",mabong:"马鬼",phiphong:"光鼻鬼",tani:"芭蕉娘娘"};
const GH_SOUND={krasue:"咯咯……咯咯……咯咯……",krahang:"啪嗒！啪嗒！啪嗒！啪嗒！",mabong:"嘶——！",phiphong:"嗅嗅……嗅嗅……发酵鱼的味道……"};
EVENTS.push({id:"gh_lp_go",annual:true,look:"casual",bg:"temple",pri:3,when:G=>ghSt(G).on&&ghIn(G,GH_SEASON()),steps:[
 N("入夏的那天，全馆的人把大蜡烛捐给隔壁的寺庙，龙婆送大家到门口"),
 {n:"npc",who:LP,img:"luangpho",t:"从现在起三个月，贫僧得待在寺里，也不能在外面过夜。晚上要是有什么来闹，贫僧没办法出去帮你们哦"},
 C("三个月啊，龙婆……我会一天念两次经"),
 {n:"npc",who:LP,img:"luangpho",t:"念经很好，不过要念对的经，上次你睡前念的，是喜事的经啊……这个时节，不好的东西知道和尚不出寺，常常会来散步。积着功德的话，心就不会动摇了吧"},
 N("🌙 守夏节期间（七月底至十月底）龙婆留在寺里，鬼来得更勤。先给芭蕉娘娘供奉吧")]});
EVENTS.push({id:"gh_lp_back",annual:true,look:"casual",bg:"temple",pri:2,when:G=>{const S=ghSt(G),L=GH_LENT();return S.on&&G.seenY&&G.seenY.gh_lp_go===(G.season||1)&&G.week>L[1]&&G.week<=L[1]+6;},steps:[
 N("解夏的那天，清早的托钵，龙婆笑得比平常更开心"),
 {n:"npc",who:LP,img:"luangpho",t:"解夏了，已经可以走到任何地方了……听说这三个月，有好多东西来拜访拳馆呢"},
 C("来了一大堆啊，龙婆，托它们的福，我把整本经书都背下来了")]});
const ghSight={
 krasue:f=>[N(`半夜一点，${f}起来上厕所，看到紫色的火球，低低地飘在拳馆后面的鸡舍附近`),{n:"_f",t:"经理！有一盏迷路的灯笼……等等，灯笼为什么会有脸！"},
   N("火球转过头来，微微一笑，长长的头发散开，底下挂着某种亮晶晶的东西，然后往黑暗中飞走了"),C("是飘头鬼！水缸全部盖上盖子，衣服收进屋子里！……我的腰布还晾着，谁去帮我拿进来")],
 krahang:f=>[N("拳馆的屋顶上，整晚啪嗒啪嗒地响，好像有人拿着两个簸箕在扇风"),{n:"_f",t:"经理……有人在天上飞！拿簸箕当翅膀，还骑着一根杵！"},
   C("是簸箕鬼！不要把簸箕和杵放在屋子外面！……一定是借走了阿黛姨的"),N("隔天早上，阿黛姨来抱怨，说少了两个簸箕和一根杵")],
 mabong:f=>[N("半夜，拳馆后面的田里传来“嘶——！”的一声，接着，马蹄声绕着拳馆跑了三圈"),{n:"_f",t:"半夜两点在跑的马是什么啊？清迈哪来的马？"},
   C("马鬼……货真价实的北部的鬼，被附身的话，整晚都会像马一样嘶叫着跑来跑去……昨晚绕着拳馆跑的，举手"),N("没有人举手，可是晨间班的两个学生，腿软得像刚跑完马拉松")],
 phiphong:f=>[N("水沟附近，橘色的光一闪一闪地飘着，鱼腥味像浪一样涌过来"),{n:"_f",t:"好大一只的萤火虫……为什么有鼻子？为什么鼻子会发光？"},
   C("是光鼻鬼！鼻孔会发光的家伙，喜欢腥的东西，把厨房的发酵鱼盖紧！"),N("到了早上，拳馆小瓮里的发酵鱼少了一半，盖子上还沾着油腻腻的手指印")]};
const GH_GOPEN={krasue:[N("你梦到站在田中央的拳台上，一颗女人的头绕着拳台飘来飘去，内脏像灯串一样闪闪发光")],
 krahang:[N("梦里的拳台，在拳馆的屋顶上，瘦瘦的男人把两个簸箕张在双臂上，飞了下来，站到蓝角")],
 mabong:[N("梦里，马蹄咚咚地踏着拳台的地板，红眼睛的黑马，用两只脚站着，举起了防守")],
 phiphong:[N("梦里，会场的灯全部熄灭了，只剩下蓝角某个人的鼻子里，漏出的橘色光")]};
const GH_MORN2={kati:{w:"我梦到跟{g}对打，把它赶走了！冬天的鬼，我才不怕",l:"哈啾……梦到输给{g}，醒来就发烧了，好狡猾！"},
 mali:{w:"茉莉也打赢{g}了！……不过今晚，也可以睡在丹师傅的房间吗？",l:"茉莉不舒服……整晚都在做{g}的梦"},
 rin:{w:"我梦到打赢{g}了，特征都写下来了，说不定研究用得上",l:"三十八点二度，跟{g}绝对没有关系……经理，请关窗户"},
 ploy:{w:"昨晚，我打赢{g}了，不要跟任何人说",l:"只是有点不舒服……{g}只是梦而已"},
 fah:{w:"珐把{g}踢飞了两块田，轻松",l:"哈啾！珐才不是输给{g}，只是困了而已！"},
 prod_B:{w:"在梦里把{g}赶走了……那个招式，我已经记住了",l:"……发烧了，第一次遇到{g}，所以没挡住"},
 _:{w:"昨晚，我梦到打赢{g}",l:"身体好烫，昨晚梦到输给{g}"}};
function ghOtherDue(G,rng){const S=ghSt(G);if(!S.on||!ghIn(G,GH_SEASON()))return null;S.og=S.og||{};const yr=G.season||1;
  if(gameWeek(G)-(S.lastO??-99)<3)return null;S.ogSeen=S.ogSeen||{};const fresh=GH_OTHER.filter(k=>S.ogSeen[k]!==yr),left=fresh.length&&rng()<.5?fresh:GH_OTHER;
  const p=(S.merit<40?.6:S.merit<70?.45:.3)*(S.shrine?.6:1)*((S.th||0)>=3?.75:1);if(rng()>=p)return null;return left[Math.floor(rng()*left.length)];} /* v1.91.144 (Man): often, all Lent long, and never quite gone even at merit 100 */
function ghOther(kind,done){const S=ghSt(G),yr=G.season||1;S.lastO=gameWeek(G);S.og=S.og||{};S.ogSeen=S.ogSeen||{};const seen=S.ogSeen[kind]===yr;
  const R=roster(G).filter(f=>!f.injury);if(!R.length){done();return;}const named=R.filter(f=>GH_ENTER[f.id]),f=(named.length?named:R)[Math.floor(Math.random()*(named.length?named:R).length)];
  if(!seen){S.ogSeen[kind]=yr;save();const st=ghSight[kind](f.name).map(s=>s.n==="_f"?(GH_ENTER[f.id]?GL(f.id,"surprised",s.t):{n:"nar",t:`${f.name}: ${s.t}`}):s);
    ghPlay([N("— 半夜的不可思议故事 —"),...st,...(S.shrine?[TN("哼……守夏时节的那些家伙来了呢，妾身去看看","angry_smile")]:[])],done,{bg:"camp_night",look:"casual"});return;}
  S.og[kind]=yr;save();const enter=(GH_ENTER[f.id]||GH_ENTER._).replace(/\{f\}/g,f.name),tani=S.shrine&&Math.random()<.45;
  const steps=[pk(GH_GOPEN[kind]),{n:"npc",who:GH_NAME[kind],t:GH_SOUND[kind]},
   ...(tani?[TN("大家退后，今晚，由妾身来收拾！","angry"),N("绿光降到拳台正中央，芭蕉娘娘把裙摆往上折，塞在腰间，摆出了每天偷看的选手们的架势")]
     :[N(enter),...(S.shrine?[TN("到此为止！这间拳馆已经有主人了……就是妾身！","angry"),TN("选手啊，上吧，妾身会压住拳台，那家伙会自己变弱的","angry_smile")]:[])]),
   MY("（又动不了了……那就只能大喊）"),
   {choice:[{t:tani?"全力为芭蕉娘娘加油（梦中的比赛）":`全力为${f.name}加油 (梦中比赛)`,fx:()=>{UI.ghGo={fid:f.id,live:1,tani};}},{t:"快速念经（跳过比赛，只看结果）",fx:()=>{UI.ghGo={fid:f.id,live:0,tani};},then:[N("经念到第十二次，梦里的声音，慢慢安静下来了……")]}]}];
  ghPlay(steps,()=>{const go=UI.ghGo;UI.ghGo=null;if(!go){done();return;}ghFight(go.fid,go.live,done,kind,go.tani);},{bg:"dream_room",look:"casual"});}

/* ---------- the girls' ghost stories (one each, once Tani is awake) ---------- */
const ghGirl=(id,b=12)=>G=>{const S=ghSt(G);return S.on&&inCamp(G,id)&&(G.F[id].bond||0)>=b&&gameWeek(G)-(S.wakeAbs||0)>=3;};
const BOND=(id,v)=>({inject:G=>{add(G,id,"bond",v);return [];}});
EVENTS.push(
 {id:"gh_kati",look:"casual",bg:"camp_night",when:ghGirl("kati"),steps:[
  N("半夜一点，你遇到正在巡逻拳馆的卡蒂，武器是椰子扫把，头上戴着头灯"),
  GL("kati","happy","经理！拳馆由我来守！鬼来了，我就用这支扫把，给它一记鳄鱼摆尾！"),
  MY("鬼可以用扫把打吗？"),GL("kati","flustered","我不知道，可是奶奶说，鬼怕扫把……还是说，怕的是女巫来着……是哪一个啊？"),
  N("明明没有风，拳馆后面的香蕉叶，却沙沙地晃了起来，卡蒂猛地回头，举起扫把"),TN("……你说要用那支扫把，打谁呀？","angry_smile"),
  GL("kati","surprised","……经、经、经理，快逃！！"),N("卡蒂跑了三步又回来，拉着你的手臂一起跑，扫把就掉在广场正中央"),
  N("隔天早上，那支扫把端端正正地靠在卡蒂的房门上，柄上还绑着一条绿色的缎带"),GL("kati","flustered","……她帮我送回来了，好温柔哦，之前想打你，对不起！"),BOND("kati",2)]},
 {id:"gh_mali",look:"casual",bg:"camp_night",when:ghGirl("mali"),steps:[
  N("晚上十一点，茉莉抱着抱枕来敲房门"),GL("mali","sad","经理……茉莉睡不着，芭蕉丛那边，听得到咯咯的笑声"),
  MY("会不会听错了？可能是猫哦"),GL("mali","sad","猫会“嘻嘻嘻”地笑吗……"),
  N("茉莉跟你一起看漫画看到半夜，在椅子上头一歪就睡着了，只有嘴巴，还在喃喃地念着经"),
  TN("……这孩子，这么怕妾身吗","neutral"),N("一条薄毯子轻飘飘地飞来，自己盖在茉莉的肩上，用眼睛去找，却没有任何人"),
  GL("mali","happy","（早上醒来）是经理帮茉莉盖毯子的吗？谢谢～！"),MY("……嗯，对对"),BOND("mali",2)]},
 {id:"gh_rin",look:"casual",bg:"camp_night",when:ghGirl("rin"),steps:[
  GL("rin","happy","我在芭蕉丛周围装了三台红外线摄像机，如果真的有鬼，就是证据，如果没有，大家就不用害怕了"),
  N("隔天早上，琳把大家召集起来看影像"),GL("rin","surprised","……一整晚，拍到的只有一个"),
  N("画面里，丹师傅穿着大象图案的睡衣，拿着香，绕着芭蕉丛走了七圈，嘴里喃喃地念着经，时间是半夜两点十五分"),C("……我是在积功德，半夜两点积功德也可以吧"),
  GL("rin","flustered","不过，第三台摄像机……从三点到早上，有人用香蕉叶遮住了镜头，还有绿色的手指印"),N("整个房间都安静了，琳在大家面前，把那个档案删掉了"),
  GL("rin","sad","没有证据，没有鬼，以上……经理，今晚可以送我回房间吗？"),BOND("rin",2)]},
 {id:"gh_ploy",look:"casual",bg:"camp_night",when:ghGirl("ploy"),steps:[
  N("路过的时候，你才第一次发现，珀洛伊的房间，整晚都亮着微弱的灯"),GL("ploy","angry","只是有点灯光比较好睡，跟鬼没有关系"),
  N("突然，田里传来“嘶——！！”的一声巨响，珀洛伊抓住你的手臂，紧到指甲都陷进去了"),MY("……珀洛伊，手臂"),
  GL("ploy","flustered","我只是……在帮经理把脉，想看看你有没有吓到……你吓得很厉害呢，脉搏很快"),
  N("声音的真相，是邻居绿叔从马棚逃走的马，不是马鬼"),GL("ploy","pout","这件事不要跟任何人说，说了，我就说是经理在尖叫"),BOND("ploy",2)]},
 {id:"gh_fah",look:"casual",bg:"camp_night",when:ghGirl("fah"),steps:[
  GL("fah","happy","珐要在芭蕉树底下睡一晚，如果没有鬼，全部的人都要请珐喝奶茶哦"),N("半夜一点，珐在芭蕉树底下的草席上滑手机，你从窗户偷偷看着"),
  TN("……你在做什么呀，把妾身的脸照得这么刺眼","angry"),GL("fah","surprised","……哇，真的鬼耶。那件衣服不错嘛，可以一起拍照吗？"),TN("妾身，照得进照片里吗……","neutral"),
  N("两个人聊到三点，珐教芭蕉娘娘玩珠子消除的游戏，芭蕉娘娘教珐怎么选彩票号码"),
  GL("fah","happy","（早上）打赌是珐输了，因为真的有鬼……不过，交到新朋友了，那个人，玩游戏比珐还厉害，气死了"),BOND("fah",2)]},
 {id:"gh_baiyok",look:"casual",bg:"camp_night",when:G=>ghGirl("prod_B",10)(G)&&ghSt(G).shrine,steps:[
  {n:"npc",who:"白钰",t:"我守了芭蕉娘娘的神龛三个晚上，神龛周围比别的地方冷……连跟奶奶也没办法解释"},
  TN("这个机器人丫头，盯着妾身看了三个晚上……","angry_smile"),{n:"npc",who:"白钰",t:"……有人的声音，可是，没有人"},
  N("白钰的马尾，在眼前自己松开，慢慢变成了两条麻花辫，白钰站着，一动也不动"),{n:"npc",who:"白钰",t:"……错误，错误……这次不是开玩笑，我真的怕"},
  TN("嘻嘻，好可爱呀，头发又长又漂亮，妾身只是帮你编起来而已","smile"),
  {n:"npc",who:"白钰",t:"（早上，白钰还绑着麻花辫）……不解开……感觉，还不错"}]});

/* ---------- odd happenings (light, every so often; more of them when merit is low) ---------- */
const GH_ODD=[
 f=>[N("半夜两点，三色闪烁的光，在拳馆后面的田上，一动不动地停了将近一个小时"),{n:"_f",t:"是UFO！经理，UFO！"},C("那是拍绿叔家出家仪式的无人机……大概吧，我也没把握，不过，出家仪式会在晚上办吗？")],
 f=>[N("半夜，隐约听得到木琴的老曲子，明明这附近没有庙会"),C("……是我的手机，忘记关闹钟了，抱歉")],
 f=>[N("今天早上，厨房的天花板上有小小的脚印，从房间角落，一直走到饭锅"),{n:"_f",t:"一定是小孩子的鬼！"},N("一只手臂那么粗的大壁虎，从架子后面探出头，看了大家一圈，叫了一声“笃给！”")],
 f=>[N("丹师傅开始在睡前念经，已经三个星期了，今晚比平常更大声"),C("伊迪比梭，帕嘎哇……谁开了我房间的电风扇！我还没开啊！阿拉汉！"),N("那台电风扇，两个月前就坏了")],
 f=>[N("阿黛姨的鸡半夜叫了三声，附近的狗嚎了两声回应，猫什么都没说"),C("听说半夜鸡叫不吉利……还是说，是鸡调错了闹钟")],
 f=>[N("有人在拳馆门前的香蕉叶上，用白色的粉写了三位数的数字"),C("几号……先抄下来，不是要买哦，只是抄一下"),N("全馆的人也抄，阿黛姨也抄，绿叔拍了照，上传到村里的群组")],
 f=>[N("黑猫坐在拳馆拳台的正中央，一整个下午都坐着，不管谁赶，都不动"),{n:"_f",t:"它是想当选手才来的吗？"},C("能打的话就收，酬劳是一天一条鲹鱼")],
 f=>[N("厨房的地方电台早上四点自己响了起来，同一首乡村歌，重复放到早上"),{n:"_f",t:"这首歌……“蝴蝶的眼泪”？"},C("原来鬼喜欢悲伤的歌啊，我觉得换开心一点的歌比较好")],
 f=>[N("傍晚班的学生说，晚上九点看到和尚走过拳馆门前，龙婆明明因为守夏，待在寺里才对"),C("……是别的寺庙的和尚吧，不然就是远方寺庙的，搞错时间来托钵了，别在意。还有……今晚，大家一起睡吧")]];
function ghOdd(G,rng){const S=ghSt(G);if(!S.on||gameWeek(G)-(S.lastOdd??-99)<3)return false;if(rng()>=(S.merit<30?.16:S.merit<60?.09:.05))return false;return true;}
function ghOddPlay(done){const S=ghSt(G);S.lastOdd=gameWeek(G);S.oddI=((S.oddI??-1)+1)%GH_ODD.length;save();const R=roster(G).filter(f=>GH_ENTER[f.id]),f=R[Math.floor(Math.random()*R.length)];
  const st=GH_ODD[S.oddI](f?f.name:"").map(s=>s.n==="_f"?(f?GL(f.id,"surprised",s.t):{n:"nar",t:"班上学生："+s.t}):s);ghPlay([N("— 拳馆的不可思议故事 —"),...st],done,{bg:"camp_night",look:"casual"});}


/* ================= Phase 3: sitting with Nang Tani at her shrine (friendship, not romance) ================= */
/* once a week, in place of spending time with a fighter; topics never repeat until all are heard; heart scenes at 20/40/70 */
const TT=[
 {k:"green",o:[TN("为什么一直盯着妾身的衣服看……这绿色是从出生就有的，妾身可是从芭蕉树生出来的，难不成你叫妾身穿红色的衣服？","angry_smile")],
  c:[["绿色很适合你",3,"……嘴巴真甜，妾身可不会上当。不过，谢谢","shy"],["偶尔换个颜色怎么样？",0,"穿什么黄色，会被当成香蕉果实的鬼，妾身才不要","angry"],["头发那么长，怎么洗啊？",2,"用每天早上的朝露，免费的，连洗发精也不用，人类真可怜呢","smile"]]},
 {k:"lotto",o:[TN("妾身一直觉得奇怪……为什么人类要摩擦妾身的树找数字呀？很痛的","angry")],
  c:[["我代替大家道歉",3,"哼……代替别人道歉的，你是第一个，真是奇怪的人","shy"],["那，下一期的中奖号码是？",-1,"你看吧！满脑子都是数字！……后两位里面有七。好了，走开","angry_smile"],["我来立一块“请勿摩擦”的牌子",2,"字要写大一点哦，还要写上“树的主人很可怕”","smile"]]},
 {k:"daeng",o:[TN("你们师傅啊……每天晚上都念经，可是有一半是错的，昨晚睡前，念的是超度的经呢","neutral")],
  c:[["他只是害怕而已",2,"妾身知道，所以才帮他开电风扇呀，嘻嘻……哎呀，是不是不该说？","angry_smile"],["教他念对的经吧",3,"妾身是鬼，又不是和尚！……不过算了，今晚去他耳边悄悄说吧","smile"],["不要捉弄师傅啦",1,"不捉弄他……只是帮他开电风扇，让他凉快一点","neutral"]]},
 {k:"snack",o:[TN("昨天供给妾身的椰丝糯米球……是谁做的呀？有一点太甜，不过妾身全部吃掉了","smile")],
  c:[["最喜欢什么点心？",2,"椰丝糯米球、香蕉粽、椰奶香蕉甜汤……等等，香蕉甜汤不行，那就像在吃亲戚","angry"],["下次我带炸香蕉来",-2,"……要不要拿你的骨头去炸炸看呀？","scary"],["红色汽水呢？",2,"红色汽水要冰的，加一大堆冰块，鬼也是会热的","smile"]]},
 {k:"radio",o:[TN("昨晚，妾身在厨房的地方电台听了问答节目，听说第二题就答错的人，也有药膏可以拿，笑到树都摇起来了","smile")],
  c:[["我参加过那个节目哦",3,"真的吗！听说第七个石臼会自己动，是真的吗！……不要说，妾身不想知道，想继续相信","shy"],["鬼也会听电台啊？",1,"会听呀，可是没办法转台，只好一整晚都听乡村歌","neutral"],["下次我打电话向你求救",2,"打来吧……妾身没有电话，不过，会去你耳边悄悄告诉你","angry_smile"]]},
 {k:"girls",o:[TN("你们拳馆的女孩子……妾身一直看着呢，也有孩子在练习的时候偷看你，妾身全都看得一清二楚","angry_smile")],
  c:[["你在说谁？",1,"不告诉你，妾身是鬼，不是媒婆……不过，绑着红白绳子的那个孩子，看得最多呢","smile"],["不要捉弄大家哦",2,"不捉弄，只是在她们睡着的时候盖毯子……偶尔，也帮她们编头发","shy"],["你怕寂寞吗？",3,"……你啊，问得太直接了","shy"]]},
 {k:"fear",o:[TN("你猜，妾身最怕的是什么？","neutral")],
  c:[["念经的声音？",0,"不是，反而喜欢听呢，虽然你们师傅念得走音","smile"],["白蚁？",2,"……没错！会把妾身的树吃掉！什么鬼都没有一大群白蚁可怕","scary"],["电锯",3,"不要说那个词……妾身都起鸡皮疙瘩了，明明是鬼","angry"]]},
 {k:"moon",o:[TN("满月的晚上，是妾身最强的时候，那天晚上要是有鬼在闲晃，妾身就把它踢到田里去","smile")],
  c:[["你也会踢啊？",2,"被选手踢了一百年，招式全部都记住了！鳄鱼摆尾……咻！","angry_smile"],["教教大家吧",3,"可以教，不过那些孩子，会三个晚上睡不着哦","smile"],["不要踢太重哦",1,"不重，只是到下辈子也忘不掉的程度而已","neutral"]]},
 {k:"slang",o:[TN("班上的孩子们说什么“绝绝子”啊，“女王”啊的……是什么意思呀？妾身也想用用看","neutral")],
  c:[["“女王”就是在那件事上最厉害的人的意思",3,"那妾身，就是清迈芭蕉精灵的女王了！……用对了吗？绝绝子吗？","smile"],["还是不要用比较好，不适合鬼",0,"啧，现在的人，连鬼都拿来做表情包，妾身也不能落后呀","angry"],["“绝绝子”就是非常好的意思",2,"妾身的神龛……绝绝子！嘻嘻","shy"]]},
 {k:"kicks",o:[TN("今天，拳馆的孩子踢了里面那棵树……不过她先来拜过神龛，妾身就什么都没说","smile")],
  c:[["我跟大家说过了，踢之前要先拜托你",3,"……谢谢。只要先来拜托，整片芭蕉丛都借给你们","shy"],["也可以踢别的树吗？",1,"可以呀，不过正在开花的树不行，会吓到孩子","neutral"],["还是多添几个沙袋比较好呢",2,"那很好！钱就花在沙袋上吧，树们才能过得安稳","smile"]]}];
const TH=[
 {at:20,steps:()=>[N("今晚，你在神龛边坐得比平常久，芭蕉娘娘坐在神龛的屋顶上，晃着双脚"),
  TN("你知道吗……这片芭蕉丛，是谁种的？","neutral"),MY("完全不知道"),
  TN("是你爷爷呀，那时他还年轻，没有拳馆，也没有沙袋，只有芭蕉树和梦想","smile"),
  TN("每天早上踢之前，他都会合掌说：“姑娘，借用你的树，今天请让我踢三百下。”然后到了傍晚，就来浇水","shy"),
  TN("那个人过世之后……就再也没有人来拜托妾身了，只是踢，还拿去放水流","neutral"),
  MY("那，你让大家被鬼压床是因为……"),TN("只是希望你们记得，这里还有人在……像妾身这样的鬼，也是会寂寞的","shy"),
  N("风轻轻摇着香蕉叶，就像有人在点头"),N("💚 与芭蕉娘娘的羁绊加深了")]},
 {at:40,steps:()=>{const f=roster(G).find(x=>x.injury>0)||roster(G)[0];const nm=f?f.name:"拳馆的孩子";return [
  N(`那天晚上，${nm}发着烧躺在床上，你深夜走过去看看`),N("床铺旁边，芭蕉娘娘端正地坐着，用香蕉叶做的扇子，慢慢地扇着风"),
  TN("嘘……小声点，才刚睡着呢","neutral"),MY("一开始让大家发烧的，明明是你"),
  TN("妾身知道……那时候在生气嘛，所以现在来照顾她，还这笔债","shy"),TN("烧退了，早上就可以吃粥，不准让她练得太辛苦哦，不然，下次就换你被鬼压床","angry_smile"),
  N(`隔天早上，${nm}神清气爽地醒来，说梦到穿绿衣服的女人唱了一整晚的摇篮曲，歌声有一点走音`),N("💚 与芭蕉娘娘的羁绊加深了")];}},
 {at:70,steps:()=>[N("水灯节的夜晚，大家都去河边的庆典了，你拿着一盏面包水灯，回到神龛来"),
  TN("……面包水灯，不是香蕉叶做的呢","shy"),MY("今年我请大家都用面包的，鱼也可以吃"),
  TN("嘻嘻嘻……你真的是，奇怪的人呢","smile"),N("芭蕉娘娘轻飘飘地降下来，坐到你旁边，坐得这么近，还是第一次，她的身体，像朝露一样凉凉的"),
  TN("妾身是鬼，你是人，妾身还会在这里一百年，你只剩几十年","neutral"),
  TN("就算这样……妾身觉得，当朋友还是可以的，一起守着这间拳馆的朋友，直到你老了，再也踢不动芭蕉树","smile"),
  MY("我们是朋友"),TN("好！那当朋友的，每个佛日都要带红色汽水来，不准忘记哦！","angry_smile"),
  N("远方的烟火在河面上升起，淡绿色的光从芭蕉丛升起来，混进了烟火的光里"),N("💚 芭蕉娘娘成了你的好朋友 — 会更加用力地守护拳馆")]}];
/* v1.91.331 (Man): Tani's own route past "best friend" — never the harem, the girls never learn of it, no clash with anyone.
   Two more heart scenes (85, 100) end in a status of its own: คู่บุญ (souls bound by merit made together). */
const TH_KB=[
 {at:85,steps:()=>[N("夜深了，全馆的人都睡了，只听得到蟋蟀的声音，你像平常一样，在神龛边坐了下来"),
  TN("把手伸出来，左手腕","neutral"),MY("要做什么？"),
  N("芭蕉娘娘从肩上的布边，抽出一条白线，是旧了、变成柔和黄色的线"),
  TN("这是你爷爷绑在妾身树上的，最后一条圣线，妾身收了五十年","shy"),
  TN("绑上去，别的鬼也会知道，这个人……有守护的主人，不准碰","angry_smile"),
  N("她的手像朝露一样冰凉，可是，绑得非常慢，就像不想绑完一样"),
  MY("被大家问起来，怎么办？"),TN("说是去寺庙就好啦！这座神龛的事，是只属于两个人的，活着的人，没必要什么都知道","shy"),
  TN("……你每天晚上都这样来坐，妾身都习惯了，你不来的日子，妾身就数着香蕉叶等你","neutral"),
  N("手腕上的圣线，亮了一阵子淡淡的绿光，然后变回普通的线"),N("💚 芭蕉娘娘为你绑上了圣线")]},
 {at:100,steps:()=>[N("满月的佛日夜晚，你带着水壶和莲花来到神龛，早上，也已经在寺庙做过功德了"),
  TN("水壶……你是要把功德送给妾身吗？","neutral"),
  MY("希望这一年积下的功德，拳馆的份，还有我自己的份，都能送到你那里"),
  TN("真傻呀……你知道吗？收到够多功德的鬼，是可以去投胎的","shy"),
  N("水从壶里慢慢流到芭蕉树的树根，包围着芭蕉娘娘的绿光越来越亮，整片芭蕉丛都亮了起来"),
  MY("……你要走了吗？"),
  TN("可以选的，而且，妾身已经选好了","neutral"),
  TN("妾身要留在这里，你给的功德，先留着吧，就像这样，每年都一起做功德，直到你变老","smile"),
  TN("以前的人叫做“功德缘”，一起积过功德的人，不管出生在哪一世，都会再相遇","shy"),
  TN("下辈子，不管你出生在哪里，妾身都会当你家门前的芭蕉树，不准踢哦！……踢也可以，不过，要先拜托妾身","angry_smile"),
  MY("约好了，功德缘"),
  N("全馆的人都睡得很熟，没有人知道，今晚，后面的芭蕉丛亮了一整夜"),
  N("🪷 你和芭蕉娘娘，结下了“功德缘”"),{inject:G=>{ghSt(G).kb=1;return [];}}]}];
/* after คู่บุญ, a talk at the shrine can be one of these */
const TT_KB=[
 {k:"kb_thread",o:[TN("圣线还在吗？让妾身看看","neutral")],
  c:[["还在，一次都没有拿下来过",3,"……好，不准拿下来哦。虽然妾身打了五重结，是拿不下来的，嘻嘻","shy"],["洗澡的时候掉了",1,"你说什么！……过来，妾身帮你重绑，这次要打七重结","angry"],["大家问我，是谁帮我绑的",2,"那你怎么回答呀……寺庙？嗯，也算对了一半","smile"]]},
 {k:"kb_next",o:[TN("下辈子想当什么？","neutral")],
  c:[["世界冠军的选手",2,"好，那妾身就来当沙袋吧……不，会痛，还是算了，还是芭蕉树好","smile"],["当现在的自己就好",3,"……回答得太好了，妾身都不知道该怎么回了","shy"],["你旁边的芭蕉树",3,"不准学妾身！……不过，要是种在附近的话，妾身没有意见","shy"]]},
 {k:"kb_merit",o:[TN("明天是佛日呢，要去寺庙吗？","neutral")],
  c:[["会去，我会把功德的水倒给你",3,"妾身在树根等你，妾身喜欢冰的水","smile"],["可以请丹师傅代替我去吗？",1,"你们师傅每次都把水倒到自己脚上，不行，你去","angry_smile"],["要不要一起去？",2,"鬼只能进到寺庙的大门口……不过，坐在门边等你，倒是可以","shy"]]}];
function ghTalk(back){const S=ghSt(G);if(!S.shrine||S.mindW===gameWeek(G))return;S.mindW=gameWeek(G);const end=()=>back?back():render();/* v1.91.578 (Man): a mind link, once a week, no longer in place of time with a fighter */S.tb=S.tb||0;S.th=S.th||0;S.tt=S.tt||[];
  const heart=TH.find((h,i)=>i>=S.th&&S.tb>=h.at);
  /* คู่บุญ route: its own counter (S.kh), opens once she is a best friend (3 hearts, the last on Loy Krathong night) */
  if(!heart&&S.th>=3){const kh=TH_KB.find((h,i)=>i>=(S.kh||0)&&S.tb>=h.at);if(kh){S.kh=TH_KB.indexOf(kh)+1;S.tb=clamp(S.tb+3,0,ghCap(G));save();playScene([N("去芭蕉娘娘的神龛坐了坐"),...kh.steps()],end,{bg:"camp_night",look:"casual",tf:1});return;}}
  if(heart){S.th=TH.indexOf(heart)+1;S.tb=clamp(S.tb+3,0,ghCap(G));save();playScene([N("去芭蕉娘娘的神龛坐了坐"),...heart.steps()],end,{bg:"camp_night",look:"casual",tf:1});return;}
  const TTx=S.kb?[...TT,...TT_KB]:TT;let pool=TTx.filter(t=>!S.tt.includes(t.k));if(!pool.length){S.tt=[];pool=TTx;}const T=pool[Math.floor(Math.random()*pool.length)];S.tt.push(T.k);save();
  playScene([N("去芭蕉娘娘的神龛坐下，上了一炷香，绿光慢慢降下来，坐到神龛的边缘"),...T.o,
   {choice:T.c.map(([t,v,r,img])=>({t,fx:()=>{S.tb=clamp((S.tb||0)+2+v,0,ghCap(G));save();},then:[TN(r,img)]}))},
   {inject:()=>[N(`💚 与芭蕉娘娘的亲密度 ${S.tb}`)]}],end,{bg:"camp_night",look:"casual",tf:1});}
Object.assign(ACT,{ghtalk:()=>{UI.modal=null;ghTalk();}});
/* she sits at the end of the people list once the shrine stands */
{const _p=peopleHTML;peopleHTML=function(){const h=_p();const S=G&&G.gh;if(!S||!S.shrine)return h;const tb=S.tb||0;
  return h+`<div class="pcard ghcard"><img class="face" src="${taniFace()}" alt=""><div><b>芭蕉娘娘</b><small>拳馆的守护神 · 亲密度 ${tb}/100${S.kb?" · 🪷 功德缘":S.th>=3?" · 好朋友":""}</small></div>
   <button class="btn sm primary" data-act="ghtalk" ${S.mindW===gameWeek(G)?"disabled":""}>去神龛聊聊</button></div>`;};}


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
 [N("半夜三点整，厨房时钟的指针倒转了两圈，然后就停住了"),N("棉被一点一点、一点一点地被往下拉，像是有人希望你醒来一样")],
 [N("下了一整夜的小雨，可是窗户上的雨滴，是往上流的"),N("映在房间墙上的香蕉叶影子，慢慢伸长，变成了女人手的形状")],
 [N("你梦到跟丹师傅一起吃糯米饭，师傅回过头来笑，脸却越来越绿"),N("“嘻嘻，开玩笑的，是妾身啦。”丹师傅的嘴里，传出女人的声音")],
 [N("冷风拂过后颈，窗户明明关得紧紧的，天花板的吊扇，插头还拔着，就慢慢地转了起来"),N("床脚边，排着三片芭蕉鞘，用白色的粉写着“3……2……1……”")]);
GH_TANI_LINE[0].push("白天，妾身都看到了哦……你穿着拖鞋走过妾身的芭蕉丛前面，却连合掌都没有呢","今晚的月亮还没满，不过妾身的心情，是满分");
GH_TANI_LINE[1].push("你的选手踢了妾身的树三百下，今晚，还你们三百零一下","你们师傅每天晚上念经……把“帕嘎哇”念成“帕嘎哇呜”，妾身笑到差点从树上掉下来");
GH_TANI_LINE[2].push("功德增加了，妾身知道……不过，这是工作，还是要来，鬼也是有工作的","今晚来，是因为……你可能会寂寞，不是妾身寂寞哦");
const GH_SULK=["神龛的灰积了三寸厚！最后一颗糯米球，都硬得像石头了，妾身在闹别扭呢！","拳馆的功德少了，妾身肚子饿了，饿肚子的鬼是很可怕的","不是生气才来压床的哦……是想念椰丝糯米球，才来的"];
const MORE_W={kati:["又做梦了！这次，穿绿衣服的鬼拜托我跟她交换踢技，我就教她鳄鱼摆尾了……","打赢鬼，这是第几次啊？多到数不清，经理帮我写下来吧！"],
 mali:["是茉莉赢了！结果鬼姐姐回去之前，摸了茉莉的头……该高兴，还是该害怕呢","茉莉梦到打赢鬼，然后请她喝奶茶，她说太甜了"],
 rin:["又赢了，目前为止，对鬼的胜场比较多，说不定可以写成论文……开玩笑的，没有期刊会收","在梦里用了保持距离的战术，鬼完全无法应对，是非常好的数据，我写下来了"],
 ploy:["赢了，鬼对我低头行礼……我也回了礼，这是礼貌","又来了……赢了就是赢了，让我再睡一个小时"],
 fah:["又打赢鬼了，好无聊，清迈没有更强的鬼吗？","珐在梦里跟鬼一起拍了照，醒来手机却没电了，气死了"],
 prod_B:["又赢了……开始觉得好玩了，没想到鬼的故事这么好玩","套用新算法，一回合打赢鬼，效率提升34%……出拳数是我自己数的，没有运算"],
 _:["又打赢鬼了，已经不怕了，只是很困"]};
const MORE_L={kati:"哈啾……会输是因为被搔痒！太狡猾了！",mali:"茉莉不舒服……梦到被鬼编麻花辫，头发缠了一整晚",rin:"发烧了……在梦里，战术被鬼看穿了，我得重看自己的影片",
 ploy:"不舒服，不要问我理由",fah:"哈啾……不用同情珐，只是在梦里稍微失手而已",prod_B:"……系统，切换到维护模式……不是，是真的发烧，让我休息一个星期",_:"发烧了……梦到一个踢得很轻却很准的鬼"};
const MORE2={kati:["昨晚，我打到{g}求饶命为止！……鬼有命吗？","{g}好狡猾！一直逃来逃去，我都追不上，哈啾"],mali:["茉莉打赢{g}了！可是一直闭着眼睛打，不知道打中哪里了","茉莉发烧了……{g}比想象中还可怕"],
 rin:["{g}的弱点是左边的防守，我写下来了","{g}的分析，我弄错了……还发烧了，双重失败"],ploy:["{g}，不是我的对手","……{g}运气好，因为我还没吃晚饭"],
 fah:["{g}？连名字都不记得，太轻松了","珐才不是输给{g}，只是想休息而已"],prod_B:["已排除{g}，加进数据库了……数据库，是指我的素描本","错误……{g}超出预期范围……那个招式，真的很难记"],
 _:["打赢{g}了，不想再遇到了","输给{g}了，身体好烫"]};
for(const k of Object.keys(GH_MORN)){const M=GH_MORN[k];M.w=[M.w,...(MORE_W[k]||[])];M.l=[M.l,MORE_L[k]].filter(Boolean);}
for(const k of Object.keys(GH_MORN2)){const M=GH_MORN2[k],X=MORE2[k];if(X){M.w=[M.w,X[0]];M.l=[M.l,X[1]];}}
GH_GOPEN.krasue.push(N("梦里，拳台浮在空中，笑眯眯的女人头停在蓝角的柱子上，内脏像庙会的灯串一样闪闪发亮"),N("梦里，飘浮的头咯咯笑着，绕着你的头飞了三圈，然后降到蓝角……与其说降，不如说是飘着"));
GH_GOPEN.krahang.push(N("梦里，两个簸箕飞落到拳台上，一根杵像旗子一样，插在正中央"),N("梦里，瘦瘦的男人拍着簸箕，扬起拳台上的灰尘，“啪嗒！啪嗒！”，好像是在热身"));
GH_GOPEN.mabong.push(N("梦里，黑马绕着拳台跑了三圈，跳过围绳，举起了防守"),N("梦里，“嘶——！”的声音震得围绳直抖，马鬼举起前脚，学着跳拜师舞"));
GH_GOPEN.phiphong.push(N("梦里，还没看到身影，就先闻到发酵鱼的味道，从鼻孔漏出的橘色光，像手电筒一样照亮拳台"),N("梦里，蓝角一片漆黑，只有两个橘色的光点在闪……不对，那是鼻孔"));
const ghSight2={
 krasue:[f=>[N("今晚，紫色的火球停在拳馆后面的晾衣绳上，很有兴趣地照着丹师傅的腰布"),{n:"_f",t:"经理……飘头鬼是来挑衣服的吗？"},C("不准拿走我的腰布！我用了十年了！"),N("到了早上，丹师傅的腰布不见了，晾衣绳上，留下心形的焦痕")],
  f=>[N("紫色的火球绕着芭蕉丛转了三圈，停了下来，像在等人邀请"),{n:"_f",t:"有两个女人在为晾衣绳吵架的声音……是鬼跟鬼在吵架吗？"},C("今年好多了，至少鬼跟鬼在吵，不会来压我们的床")]],
 krahang:[f=>[N("半夜，一个簸箕飞落到拳馆的广场，上面写着“谢谢你借我”"),{n:"_f",t:"还会好好还回来……比附近的人还有礼貌呢"},C("阿黛姨的簸箕还回来了，杵可还没还哦！")],
  f=>[N("今晚屋顶上啪嗒啪嗒的声音，是泰拳伴奏曲的节奏"),{n:"_f",t:"簸箕鬼在配着笛子和鼓，练习飞行……还是说，是来学泰拳的？"},C("来学就得付学费，一个课程一千五")]],
 mabong:[f=>[N("今晚的马蹄声只绕了拳馆两圈，就停在练习场前面"),{n:"_f",t:"是来看我们跑步的吗？今天早上，我一直觉得后面有人在跟着跑"},C("马鬼跑得快嘛，要不是鬼，我就找它来陪跑了")],
  f=>[N("早上的练习场满是蹄印，排起来变成字，读得出是“来比赛跑吗？”"),{n:"_f",t:"鬼下的跑步战书……谁要接啊？"},C("谁都不准接！……不，让我想一下，奖金多少？")]],
 phiphong:[f=>[N("明明把厨房的发酵鱼瓮藏到架子上，到了早上，果然还是少了一半"),{n:"_f",t:"原来光鼻鬼，也会爬架子啊……"},C("明年腌两瓮吧，一瓮给鬼，一瓮给人")],
  f=>[N("小小的橘色光停在厨房前面，在门口放下一个小小的发酵鱼瓮"),{n:"_f",t:"是来还发酵鱼的吗……还是说，是伴手礼？比我们的还香哦"},C("光鼻鬼竟然腌得比我好……不可原谅，明年一决胜负")]]};
GH_ODD.push(
 f=>[N("阿黛姨说，半夜三点有人影在踢芭蕉树，她用灯一照，发现是芭蕉树在踢那个人影"),C("……阿黛姨，你喝了几杯米酒啊？")],
 f=>[N("今天早上，全馆选手的鞋子，鞋尖都朝外，排得整整齐齐"),{n:"_f",t:"是谁排的？好漂亮"},C("听说鞋子朝外，是赶客人的意思……不过，说不定只是个勤快的家伙")],
 f=>[N("正中央的沙袋，一整晚都自己轻轻摇着，像有人很有节奏地在打"),C("鬼要练习的话，也得收器材使用费")],
 f=>[N("今天早上，按摩油的罐子里，浮着三片茉莉花瓣"),{n:"_f",t:"好香哦，是谁放的？"},C("没有人放……嗯，抹吧，味道那么香")],
 f=>[N("休息室的电视半夜一点自己打开，播起了从前的泰拳重播"),C("这场比赛，不是有我在打吗！想看我年轻样子的，举手")],
 f=>[N("附近的狗朝着芭蕉丛坐着，整晚都在摇尾巴"),{n:"_f",t:"它是看得见谁吗？"},C("狗是知道的，对温柔的人，才会摇尾巴")],
 f=>[N("厕所的灯，短、长、短地闪了几下"),{n:"_f",t:"是摩斯密码吗？"},C("我看不懂，不过大概是“换灯泡”吧")],
 f=>[N("今天早上的糯米饭包，每一包的香蕉叶，都折成了鸟的形状"),C("……不知道是谁做的，谢啦，很漂亮。不过，糯米饭少了一包哦")],
 f=>[N("晨间班的学生说，有穿绿衣服的姐姐帮她拿手靶，怎么踢，她的手都一动也不动"),C("我们这里没有穿绿衣服的女老师……算了，记得跟她道谢")],
 f=>[N("半夜，拳馆门前响起了脚踏车的铃声，却没有一辆脚踏车"),{n:"_f",t:"好晚的邮差哦"},C("邮差才不会半夜来……快去睡觉")],
 f=>[N("更衣室的镜子上，用绿色口红写着“防晒也要擦”"),{n:"_f",t:"鬼姐姐，连茉莉们的皮肤都在担心吗～"},C("我们的鬼很温柔的，只是嘴巴坏")]);

/* --- Luang Pho's Lent visits change with the years --- */
{const go=EVENTS.find(e=>e.id==="gh_lp_go"),bk=EVENTS.find(e=>e.id==="gh_lp_back");const g1=go.steps,b1=bk.steps;
 go.steps=[{inject:G=>{const y=ghYear(G);return y<=1?g1:y===2?[N("又到了守夏的季节，龙婆从远处对着你们笑"),LPS("今年积了不少功德呢，贫僧都看到了……不过，不好的东西应该还是会来吧，因为它们记得去年的路"),C("龙婆，我买了新的经书，字很大的那种"),LPS("很好，这样就不用再在睡前念喜事的经了"),N("🌙 守夏节：龙婆待在寺里，其他的鬼会常常来")]
   :y===3?[N("今年的守夏，龙婆在芭蕉娘娘的神龛前，站得比往年都久"),LPS("这个守夏，贫僧已经不担心了，因为这间拳馆，有很好的守护者"),C("龙婆比我们还了解她呢"),LPS("贫僧从经理的爷爷年轻时，就在看着了……那时候，他是个很爱笑的人"),N("🌙 守夏节：其他的鬼会常常来")]
   :[N("又过了一年，到了守夏，全馆的人像往常一样，把大蜡烛扛到寺庙"),LPS(pk(["功德就像按摩油，每天抹就会温暖，停下来不抹，就会冷掉","贫僧要在寺里待三个月，这三个月，要守好拳馆的功德，因为不好的东西，都知道和尚不出寺的时期","今年也请跟丹师傅说，念经很好，不过半夜以后不可以大声，村里的人来抱怨了"])),N("🌙 守夏节：其他的鬼会常常来")];}}];
 bk.steps=[{inject:G=>{const y=ghYear(G),S=ghSt(G);return y<=1?b1:[N("守夏结束，清早的托钵开始了"),LPS(S.shrine?pk(["守夏这段时间，芭蕉丛的神龛很热闹呢，每天晚上，都听得到笑声","听说你们的守护神，把光鼻鬼打进水沟两次了……很好，这样发酵鱼就不会不见了"]):(S.merit>=50?"解夏了，这下可以出寺了……过几天，贫僧会去拳馆，关于芭蕉丛的事，有话要说":"解夏了，芭蕉丛的事，贫僧很想帮忙，可是拳馆的功德还不够，积到五十吧，那时贫僧就去拜访")),C("好的，龙婆")];}}];}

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
GH_ACT.wood={name:"向帕府的木匠订购神龛用的柚木",desc:"芭蕉娘娘的神龛任务 第2阶段",cost:15000,merit:3};
CAMP_ACTIONS.gh_wood={name:GH_ACT.wood.name,desc:GH_ACT.wood.desc,cost:15000,get hidden(){return typeof G==="undefined"||!G||!ghSt(G).on||ghSt(G).sq!==2;}};
{const A=CAMP_ACTIONS.gh_shrine;Object.defineProperty(A,"hidden",{get(){if(typeof G==="undefined"||!G)return true;const S=ghSt(G);return !S.on||S.shrine||(S.sq||0)<4;}});}
{const _d=doCampAction;doCampAction=function(G,k){const n=_d(G,k);if(n!=null&&k==="gh_wood"){const S=ghSt(G);S.sq=3;S.sqAbs=gameWeek(G);save();return "帕府的木匠送来一整车的柚木，丹师傅杀价杀到木匠快哭出来 · 下一阶段：芭蕉娘娘会到梦里，考验你的心意";}return n;};}

/* --- a generic dream duel for the big nights --- */
function ghDuel(o,cb){const f=G.F[o.fid];const S=ghSt(G),save0=S.merit;if(o.adj)S.merit=clamp(S.merit-(o.adj*20),0,GH_MAX);const qid=ghFoe(G,o.kind,f);S.merit=save0;
  const a=o.tani?ghAlly(G,f):f.id,clean=()=>{delete G.F[qid];if(o.tani)delete G.F[a];};
  if(!o.live){const F=quickFight(G.F[a],G.F[qid],(G.seed^0x5ee)+gameWeek(G)*17+o.kind.length,o.rounds||GH_ROUNDS);clean();cb(dmWinFrom(F)==="A");return;}
  const bk={id:"bduel"+gameWeek(G)+o.kind,a,b:qid,week:G.week,tier:"gnight",rounds:o.rounds||GH_ROUNDS,ev:1,dream:1,ctrl:o.tani?true:ghCtrl(G,0),waiDone:true,bg:o.bg||"bg_dream.webp"};ghCtrlToast(bk);
  try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;clean();cb(!!(F&&F.result&&F.result.win==="A"));});}
const CHOOSE=(t1,t2)=>({choice:[{t:t1,fx:()=>{UI.ghLive=1;}},{t:t2,fx:()=>{UI.ghLive=0;}}]});
const MORNING=()=>({n:"nar",t:"— 隔天早上 —",bg:"camp",show:[]});

/* --- story beats across the three years (weekly extras) --- */
{const _s=ghStory;ghStory=function(done){const S=ghSt(G);if(!S.on)return false;const y=ghYear(G),L=GH_LENT(),R=roster(G).filter(f=>!f.injury);
  /* year 1 finale: the dark-moon brawl after Lent */
  if(!S.f1&&!S.shrine&&S.haunts>=2&&G.week>L[1]&&(y>=2||Object.keys(S.ogSeen||{}).length>=1)&&R.length){S.f1=1;save();const f=ghPickFighter(G)||R[0];
    ghPlay([N("解夏后的新月之夜，半夜，拳馆的灯同时熄灭了"),{n:"nar",t:"梦里，全馆的人站在芭蕉树的拳台上，周围是紫色的光、橘色的光、马蹄声、啪嗒啪嗒的翅膀声……四只鬼到齐了",bg:"dream"},
     {n:"npc",who:"马鬼",t:"嘶——！这间拳馆的功德太多了！我们要把它踩得扁扁的！"},TN("……你说谁，要踩扁什么？","scary"),
     N("绿光插进拳台正中央，芭蕉娘娘双手抱胸站着，长长的头发铺满整座拳台"),TN("在这里压人家的床，是只有妾身才有的权利！乡下来的，到别的地方去！","angry"),
     MY("（……她又站到我们前面了）"),TN(`我才不是在保护谁！我只是护着自己的地盘！……那匹疯马我来对付。${f.name}，帮我看住那些小的`,"angry_smile"),
     CHOOSE("站到芭蕉娘娘的角落，对战马鬼","念经，只看结果")],()=>{const live=UI.ghLive;UI.ghLive=null;
      gnBout({k:"mabong",adj:.4,live,bg:"bg_dream.webp"},win=>{S.stage=Math.max(S.stage,2);save();
        ghPlay([N(win?"马鬼嘶嘶叫着逃出了拳馆，剩下三只，也四散跟了上去":"马鬼把芭蕉娘娘踢飞，可她爬起来又抽了一记芭蕉茎，把它吓跑了"),
          TN(win?"哼……这块地是我的，给我记住":"你看吧，要是没有妾身，你们就危险了",win?"angry_smile":"angry"),
          TN("别以为妾身是在帮你们……不过，明年你们要是积了够多功德，搬到有屋顶的地方，倒是可以考虑考虑","shy"),
          GMOFF(),MORNING(),C("昨晚，我梦到芭蕉娘娘来救我们……明年得认真积功德了"),
          N("📜 与芭蕉娘娘的第一年结束了 — 明年：撑过第二年的守夏。解夏后如果拳馆功德有50，龙婆就会来帮忙神龛的事")],done,{bg:"dream",look:"casual"});});},{bg:"dream_room",look:"casual"});return true;}
  /* year 2: the shrine quest — Luang Pho (old beat, now sq=1), the spot, the teak (camp action), Tani's test */
  if(S.sq===1&&gameWeek(G)-(S.sqAbs||0)>=1){S.sq=2;S.sqAbs=gameWeek(G);save();
    playScene([N("丹师傅从早上就拿着卷尺，在拳馆四周走来走去，寻找神龛的位置"),C("经理，你觉得哪里好？也得问问屋主才行……"),
     {choice:[{t:"芭蕉丛旁边，最大的那棵树底下",nk:1,then:[N("明明没有风，整片芭蕉丛的叶子却轻轻摇了起来"),C("……刚才，她点头了吧")]},
      {t:"拳台旁边，这样每天都看得到比赛",nk:1,then:[N("丹师傅的卷尺自己啪的一声卷了回来，紧紧夹住他的手指"),C("好痛！……拳台还是算了，就在芭蕉丛旁边吧")]},
      {t:"厨房旁边，这样供品还热着就能送到",nk:1,then:[N("厨房飘来炸香蕉的香味，然后，一个锅子自己翻了过来"),C("……厨房里有炸香蕉，她不会喜欢吧，就在芭蕉丛旁边吧")]}]},
     N("🏮 芭蕉娘娘的神龛任务：位置决定了 — 下一阶段是订购帕府的柚木（拳馆活动）")],done,{bg:"camp",look:"casual"});return true;}
  if(S.sq===3&&gameWeek(G)-(S.sqAbs||0)>=1){S.sqAbs=gameWeek(G);let ok=0;const Q=(_,o)=>({choice:o.map(([t,good,reply,img])=>({t,fx:()=>{if(good)ok++;},then:[TN(reply,img)]}))});save();
    ghPlay([N("柚木送到拳馆的那天晚上，梦里，芭蕉娘娘跷着脚，坐在木材堆上"),TN("要帮妾身盖家吗……在那之前，要先看看你有多了解妾身，回答三题吧","angry_smile"),
     TN("第一题，妾身最喜欢的供品是？","neutral"),Q(0,[["椰丝糯米球",1,"答对了……甜度要低一点哦","smile"],["炸香蕉",0,"……你是想再被鬼压床三年吧？","scary"],["披萨",0,"披萨是什么呀……好像不是鬼的食物","angry"]]),
     TN("第二题，绑在妾身树上的布，哪种好？","neutral"),Q(1,[["三色丝布",1,"没错……绿色、黄色和粉红色，最漂亮了","shy"],["丹师傅的腰布",0,"那条有十年份的按摩油味，妾身拒绝！","angry"],["爱心图案的粉红色缎带",0,"……还不错呢，不过，答错了","angry_smile"]]),
     TN("最后一题了……为什么，你想为妾身盖神龛呢？","neutral"),Q(2,[["因为想道谢，也想为芭蕉树的事道歉",1,"……比妾身想的，还要好的答案呢","shy"],["因为想要中奖号码",0,"妾身就知道！全村都是这样想的","angry"],["因为怕鬼",0,"怕鬼还帮鬼盖家……人类的道理，真奇怪呢","angry_smile"]]),
     {inject:()=>{if(ok>=2){S.sq=4;save();return [TN(`答对 ${ok} 题……合格！可以帮妾身盖神龛了，不过要漆成绿色哦，不准别的颜色`,"smile"),GMOFF(),N("🏮 通过考验 — 拳馆活动解锁“盖芭蕉娘娘的神龛”")];}
       return [TN(`只答对 ${ok} 题……去多了解妾身一点，再来吧`,"angry"),GMOFF(),N("几个星期后，芭蕉娘娘会再来考你")];}}],done,{bg:"dream",look:"casual"});
    S.sqAbs=gameWeek(G)+1;return true;} /* sq stays 3 unless she passes you inside the scene; a retry comes two weeks on */
  /* the shrine is neglected: she sulks, then makes up once merit comes back */
  if(S.sulk===2){S.sulk=0;S.lowW=0;save();playScene([N("神龛的灰尘擦得亮晶晶，新的糯米球还热着，红色汽水里加了满满的冰块"),TN("……哼，嗯，好多了呢","angry_smile"),TN("心情变好，不是因为糯米球哦，是因为，你又想起妾身了","shy"),N("🏮 芭蕉娘娘的心情好了 — 会像以前一样守护拳馆")],done,{bg:"camp_night",look:"casual"});return true;}
  /* year 3 finale: the Lent truce — your fighter, then Tani against the phi phong elder */
  if(!S.f3&&S.shrine&&y>=3&&G.week>L[1]&&R.length){S.f3=1;S.f3Abs=gameWeek(G);save();const f=ghPickFighter(G)||R[0];let w1=false;
    ghPlay([N("第三年的解夏，那天晚上风特别大，整片芭蕉丛的叶子，发出像好几百人同时低语的声音"),{n:"nar",t:"梦里，四个外地来的鬼在擂台上站成一排。中间是个从没见过的大光鼻鬼，鼻子的光亮得刺眼",bg:"dream"},
     {n:"npc",who:"光鼻鬼长老",t:"呼哧……三年了，这拳馆让全区的鬼都不吓人了，我们的名声全毁了！今晚做个了断，你们赢两场，我们就不再来闹"},
     TN("应战！两场都由我上。我要是倒了，再让这家的拳手接着打","angry"),MY("（这次不用别人说……只管喊到没声音，拼命加油）"),
     CHOOSE("站到芭蕉娘娘的角落，对战飘头鬼","念经，只看结果")],()=>{const live=UI.ghLive;UI.ghLive=null;
      gnBout({k:"krasue",adj:.6,live,bg:"bg_dream.webp"},win=>{w1=win;
        ghPlay([N(win?"飘头鬼打着转飞过稻田，把自己缠成了一团":"飘头鬼咯咯笑着，绕拳台飘了一圈就不见了"),TN(win?"解决一个！下一个！":"没关系……下一场我讨回来",win?"smile":"angry"),
          CHOOSE("站到芭蕉娘娘的角落，对战光鼻鬼长老","念经，只看结果")],()=>{const live2=UI.ghLive;UI.ghLive=null;
          gnBout({k:"phiphong",name:"光鼻鬼长老",adj:1,live:live2,bg:"bg_ghost_ruin.webp"},win2=>{const both=w1&&win2;S.truce=win2?1:0;S.tb=clamp((S.tb||0)+(win2?6:2),0,ghCap(G));save();
            ghPlay([N(win2?"芭蕉茎啪地一声抽过去，光鼻鬼长老滚进水沟，橘光一下子灭了":"芭蕉娘娘被光鼻鬼长老逼退到角柱，可是，她还站着"),
              {n:"npc",who:"光鼻鬼长老",t:win2?"嗅嗅……认输了，认输了，说好的就是说好的，以后老夫只偶尔来……在厨房前面，放一碗发酵鱼就好":"嗅嗅……这家的守护神，很有骨气嘛。老夫不认输，不过，来的次数就少一点吧"},
              TN(win2?"听到了吗！这家可是有守护神的！":"……明年，妾身会更努力练习",win2?"angry_smile":"angry"),
              TN("已经三年了呢，你来到这里，踢树，吵闹，积功德，跟妾身聊天……这么不寂寞的三年，以前从来没有过","shy"),
              GMOFF(),MORNING(),C(both?"昨晚，我梦到连赢鬼两场……我写在战绩本的最后一页，写在谁都不会看的那页":"昨晚又做了奇怪的梦……可是醒来，心里不知道为什么很轻松"),
              N("📜 芭蕉娘娘三年的故事完结 — 以后也要守好拳馆的功德，功德少了，神龛就会积灰，她会闹别扭。守夏的鬼，偶尔也会来串门子")],done,{bg:"dream",look:"casual"});});},{bg:"dream",look:"casual"});});},{bg:"dream_room",look:"casual"});return true;}
  return _s(done);};}
/* once the truce stands, the Lent ghosts drop by less */
{const _o=ghOtherDue;ghOtherDue=function(G,rng){const S=ghSt(G);if(S.truce&&rng()<.3)return null;if(S.sulk===1)return _o(G,()=>rng()*.8);return _o(G,rng);};}

/* --- year-by-year sightings and the haunt lines while she sulks --- */
{const _h=ghHaunt;ghHaunt=function(done){const S=ghSt(G);if(S.shrine&&S.sulk===1){const keep=GH_TANI_LINE[2];GH_TANI_LINE[2]=GH_SULK;const st=S.stage;S.stage=2;try{_h(done);}finally{GH_TANI_LINE[2]=keep;S.stage=st;}return;}_h(done);};}
{const s0=Object.assign({},ghSight);for(const k of Object.keys(ghSight))ghSight[k]=f=>{const y=ghYear(G);return y<=1?s0[k](f):ghSight2[k][Math.min(y,3)-2](f);};}

/* --- Tani's year-3 talks, hearts gated by year, and her yearly days --- */
const TT3=[
 {k:"fights",o:[TN("一百年前，这附近每个月都有庙会，拳头缠着麻绳的人们，在寺庙广场对打，妾身从芭蕉丛里，全部都看到了","smile")],
  c:[["以前的泰拳，跟现在不一样吗？",3,"没有回合，也没有拳套，打到对方认输为止，然后一起去吃饭……妾身啊，最喜欢那个部分","smile"],["到现在为止看过的人里，最强的是谁？",2,"有人把妾身的树踢断了一半，妾身很生气……不过，强是承认的","angry_smile"],["你喜欢泰拳吗？",1,"妾身可是出生在拳台旁边的，怎么可能不喜欢","neutral"]]},
 {k:"name",o:[TN("妾身没有真正的名字，“芭蕉娘娘”是人们叫的……要是你帮妾身取名，会取什么？","shy")],
  c:[["叫芭蕉娘娘就很美了",3,"……那，妾身就决定，比以前更喜欢这个名字","shy"],["翡翠",1,"好像市场前面的金店呢，不过……不坏","angry_smile"],["小香蕉",-1,"……你是想再被鬼压床吗？","scary"]]},
 {k:"future",o:[TN("昨天，有穿西装的人来量拳馆隔壁的地……芭蕉丛会被砍掉吗？","neutral")],
  c:[["这片芭蕉丛，我不会让任何人砍",4,"……跟你爷爷一模一样，一字不差，说着一样的话","shy"],["只是来量隔壁而已啦",1,"妾身不要，就算是隔壁也不要","angry"],["要是被砍，就跟神龛一起搬家吧",3,"跟你一起搬啊……听起来，还不错呢","smile"]]},
 {k:"jealous",o:[TN("才不是吃醋，鬼不会吃醋的……只是想知道，你最近常跟谁出门","angry_smile")],
  c:[["拳馆的孩子们啦",2,"那就好，要好好珍惜她们，妾身会看着的","neutral"],["我最常来聊天的，是这里哦",3,"……又在说好听的话了，不过，是真的呢","shy"],["为什么想知道？",1,"妾身可是守护神！家里的事，什么都得知道！","angry"]]},
 {k:"sleep",o:[TN("鬼不睡觉，不过也有闭上眼睛，听你们打呼的夜晚……你们师傅的，是乡村歌的调子呢","smile")],
  c:[["你会做梦吗？",3,"白天会做……梦到自己踢沙袋","smile"],["拳馆里打呼最大声的是谁？",2,"是丹师傅，第二名，是绑着红白绳子的那孩子……别告诉她哦","angry_smile"],["晚上不会寂寞吗？",2,"会寂寞呀……不过现在，有打呼声可以数，没有以前那么寂寞了","shy"]]},
 {k:"grandpa",o:[TN("你爷爷啊，年轻的时候，在庙会输了比赛，在妾身的树旁边哭了一整晚","neutral")],
  c:[["然后呢？你怎么做？",3,"帮他盖了香蕉叶……隔天，他踢了妾身的树五百下，妾身就让他踢了","shy"],["原来爷爷也爱哭啊",1,"输了的话，谁都会哭，你也是，妾身看到了哦","angry_smile"],["谢谢你看着爷爷",4,"……这家的人，妾身全部都看着，你也是","smile"]]},
 {k:"scared",o:[TN("现在还怕妾身吗？老实说","neutral")],
  c:[["已经不怕了",2,"很好……不过，压床妾身还是会的，别忘了哦","angry_smile"],["只有半夜三点，有一点怕",3,"嘻嘻，三点的时候，连妾身自己都有点怕自己呢","smile"],["怕你有一天会不见",4,"……哪里都不去，只要还有人记得妾身","shy"]]},
 {k:"promise",o:[TN("可以答应妾身一件事吗？","neutral")],
  c:[["什么约定我都答应",3,"每个佛日带红色汽水来，还有，跟那些孩子说，踢之前要合掌……就这样，很简单吧？","smile"],["看是什么约定",1,"这么谨慎的地方，妾身喜欢","angry_smile"],["如果是彩票号码的事，我不答应",2,"哼！妾身才没有要拜托那种事……不过，给点线索，倒是可以","shy"]]}];
for(const t of TT3)t.y=3;TT.push(...TT3);
TH[0].need=G=>!!ghSt(G).shrine;TH[1].need=G=>ghYear(G)>=3;TH[1].at=35;TH.splice(2,1); /* the third heart now plays on Loy Krathong night */
{const _t=ghTalk;ghTalk=function(){const S=ghSt(G),y=ghYear(G),keepTT=TT.slice(),keepTH=TH.slice();
  const tt=TT.filter(t=>(t.y||2)<=y),th=TH.map(h=>h.need&&!h.need(G)?{...h,at:999}:h);TT.length=0;TT.push(...tt);TH.length=0;TH.push(...th);
  try{_t();}finally{TT.length=0;TT.push(...keepTT);TH.length=0;TH.push(...keepTH);}};}
const GH_SONG=()=>[ghWk(12,3),ghWk(16,3)],GH_BLOSSOM=()=>[ghWk(10,7),ghWk(17,7)],GH_LOY=()=>[ghWk(20,10),ghWk(28,10)];
EVENTS.push(
 {id:"gh_songkran",annual:true,look:"casual",bg:"camp",pri:2,when:G=>{const S=ghSt(G);return S.on&&S.shrine&&ghYear(G)>=2&&ghIn(G,GH_SONG());},steps:[{inject:G=>{const S=ghSt(G),first=!S.songN;S.songN=(S.songN||0)+1;S.merit=clamp(S.merit+5,0,GH_MAX);S.tb=clamp((S.tb||0)+2,0,ghCap(G));
   return first?[N("泼水节，全馆的人带着香水来，淋在芭蕉娘娘的神龛上，丹师傅慢慢地、用心地淋着水"),N("这时，卡蒂哗啦一声，把一整桶水泼了出去……泼到神龛，泼到芭蕉树，还泼到丹师傅"),TN("嘻嘻嘻嘻！好凉快呀！再来一桶！","smile"),C("为什么我觉得，芭蕉丛那边有人把水泼回来……"),N("🪷 拳馆功德 +5 · 与芭蕉娘娘的亲密度 +2")]
    :[N("又过了一年，到了泼水节，全馆的人像往常一样，为芭蕉娘娘的神龛淋水"),TN(pk(["今年香水多放一点，妾身喜欢这个味道","别像去年那样乱泼哦，丝布三天都没干","一到泼水节，就觉得像洗了一年一次的澡……开玩笑的"]),"smile"),N("🪷 拳馆功德 +5")];}}]},
 {id:"gh_blossom",annual:true,look:"casual",bg:"camp_night",pri:2,when:G=>{const S=ghSt(G);return S.on&&S.shrine&&ghYear(G)>=3&&ghIn(G,GH_BLOSSOM());},steps:[{inject:G=>{const S=ghSt(G),first=!S.bloN;S.bloN=(S.bloN||0)+1;S.tb=clamp((S.tb||0)+3,0,ghCap(G));
   return first?[N("神龛旁边的树，长出今年第一个紫红色的花苞，丹师傅说，这是好兆头"),TN("……今天是妾身的生日哦，每年第一个花苞长出来的那天，妾身就算多一岁","shy"),MY("那，现在几岁了？"),TN("问女人的年纪……就算对方是鬼，也很失礼！","angry"),
     N("那天晚上，大家在神龛四周点起小蜡烛，茉莉做了满满一盘糯米球，卡蒂从头到尾走音地唱了生日歌"),TN("……谢谢你们，各位","smile"),N("💚 与芭蕉娘娘的亲密度 +3")]
    :[N("今年也长出了第一个花苞，芭蕉娘娘的生日，又到了"),TN(pk(["今年的糯米球甜度刚刚好，合格","又老了一岁……不过，不准数哦！","今年的蜡烛比去年多呢，妾身看到了，因为数过了"]),"smile"),N("💚 与芭蕉娘娘的亲密度 +3")];}}]},
 {id:"gh_loy",annual:true,look:"casual",bg:"camp_night",pri:3,when:G=>{const S=ghSt(G);return S.on&&S.shrine&&ghYear(G)>=3&&ghIn(G,GH_LOY());},steps:[{inject:G=>{const S=ghSt(G);
   if(!S.loyHeart&&(S.tb||0)>=55){S.loyHeart=1;S.th=Math.max(S.th||0,3);S.tb=clamp(S.tb+5,0,ghCap(G));return [GMON(),N("水灯节的夜晚，大家都去河边的庆典了，你拿着一盏面包水灯，回到神龛来"),
     TN("……面包水灯，不是香蕉叶做的呢","shy"),MY("今年我请大家都用面包的，鱼也可以吃"),TN("嘻嘻嘻……你真的是，奇怪的人呢","smile"),
     N("芭蕉娘娘轻飘飘地降下来，坐到你旁边，坐得这么近，还是第一次，她的身体，像朝露一样凉凉的"),TN("妾身是鬼，你是人，妾身还会在这里一百年，你只剩几十年","neutral"),
     TN("就算这样……妾身觉得，当朋友还是可以的，一起守着这间拳馆的朋友，直到你老了，再也踢不动芭蕉树","smile"),MY("我们是朋友"),
     TN("好！那当朋友的，每个佛日都要带红色汽水来，不准忘记哦！","angry_smile"),N("远方的烟火在河面上升起，淡绿色的光从芭蕉丛升起来，混进了烟火的光里"),GMOFF(),N("💚 芭蕉娘娘成了你的好朋友 — 会更加用力地守护拳馆")];}
   return [N("水灯节的夜晚，大家放的是面包水灯，没有一个人碰香蕉叶"),TN(pk(["今年最快沉下去的，是卡蒂的面包水灯，嘻嘻","托你们的福，河里的鱼一年比一年胖了","今年妾身也放了水灯……哪一盏，不告诉你"]),"smile")];}}]});


/* ================= Phase 5 (v1.91.144, Man): a side story that guides the player and never crowds the main game =================
   - ghost scenes of every kind at most once every 3 weeks, after the main quests
   - fevers capped per season; Kru Daeng nudges a player who lets merit sink
   - closeness capped by year (the friendship belongs to year 3)
   - with merit (or the shrine) you command your fighter's corner in a dream; from heart 2 you command Tani's
   - after the story, Tani now and then brings a wandering ghost to fight; offerings at her card like gifts */
const GH_GAP=3,GH_FEVER_MAX=6,GH_ROUNDS=3; /* v1.91.144 (Man): dream fights go three rounds */
const ghCapY=G=>{const y=ghYear(G);return y>=3?100:y===2?40:20;},ghCap=G=>Math.max(ghCapY(G),ghSt(G).tb||0); /* never takes back closeness an older save already has */
const ghCtrl=(G,tani)=>{const S=ghSt(G);return tani?(S.th||0)>=2:(S.merit>=60||!!S.shrine);};
const ghCtrlToast=bk=>{try{if(bk.ctrl)setTimeout(()=>toast(bk.a==="q_tani_ally"?"💚 芭蕉娘娘会听你的话 — 可以下全部的指示":"🪷 拳馆功德足够，在梦里身体也能动 — 可以下全部的指示"),400);}catch(e){}};

/* what to do next — shown on the merit bar, in the help and in Kru Daeng's tips */
function ghGoal(G){const S=ghSt(G),y=ghYear(G);if(!S.on)return "";
  if(S.shrine&&S.sulk===1)return "芭蕉娘娘在闹别扭，神龛积了灰 — 做功德，把拳馆功德提高到45吧";
  if(y<=1)return S.f1?"明年：撑过守夏。解夏后功德有50的话，龙婆会为了神龛的事而来":"第一年：积功德，并在芭蕉丛边的小桌供奉，让芭蕉娘娘有力气赶鬼";
  if(!S.shrine){if(!S.sq)return y===2&&G.week<=GH_LENT()[1]?"等守夏结束，把拳馆功德维持在50 — 龙婆会告诉你神龛的事":"做功德，把拳馆功德提高到50 — 龙婆会告诉你神龛的事";
    return ["","等丹师傅找神龛的位置（下周）","订购帕府的柚木 — 在拳馆活动","等芭蕉娘娘来梦里考你","盖芭蕉娘娘的神龛 ฿60,000 — 在拳馆活动"][S.sq]||"";}
  if(y===2)return "去神龛聊天，或供奉 — 角色分页（今年亲密度上限40）";
  if(!S.f3)return "第三年：跟芭蕉娘娘变亲近，一起放水灯，为解夏后的挑战做准备";
  return "别让拳馆功德低于25 — 低于的话，神龛会积灰，芭蕉娘娘会闹别扭";}
const GH_HELP=G=>{const S=ghSt(G);return [N("🪷 拳馆功德是什么？"),
  N(`目前拳馆功德 ${S.merit}/100 · 可以在首页（拳馆活动按钮）和拳馆活动列表上方查看。功德在50以上会保持不变，低于50时，没有做功德的周会减少1`),
  N("功德高：鬼变弱，芭蕉娘娘变强 · 低于25：鬼变强，芭蕉娘娘变弱，还可能闹别扭"),
  N("可以在“拳馆活动”（每周1项）做功德：早晨布施 +6 · 拜师仪式 +10 · 供奉神龛 +4 · 布施队伍 +12（每6周） · 大功德 +16 · 暑期小沙弥出家 +24（四月） · 功德衣节 +30（解夏后）"),
  N("鬼夜大约每六周一次。守夏节期间（七月底至十月底）龙婆留在寺里，鬼来得更勤。解夏节之夜，每年会有一个大家伙来挑战"),
  N(` 🎯 目前：${ghGoal(G)}`)];};
Object.assign(ACT,{ghhelp:()=>{UI.modal=null;playScene(GH_HELP(G),()=>render(),{bg:"temple",look:"casual"});}});
{const _h=campActsHTML;campActsHTML=function(){const h=_h();if(typeof G==="undefined"||!G||UI.modal.pick)return h;const S=ghSt(G);if(!S.on)return h;
  return h.replace(/(<div class="ghbar"[^]*?<\/div>)/,`$1<div class="ghgoal"><span>🎯 ${ghGoal(G)}</span><button class="btn sm" data-act="ghhelp">拳馆功德是什么？</button></div>`);};}
{const _h=homeHTML;homeHTML=function(){const h=_h();try{const S=G&&G.gh;if(!S||!S.on)return h;const m=S.merit,c=m<25?"ghlow":"";
  return h.replace("<small>本周的拳馆活动",`<small><em class="ghm ${c}">🪷 拳馆功德 ${m}</em> · 本周的拳馆活动`);}catch(e){return h;}};}
{const _t=coachTips;coachTips=function(force){const T=_t(force);try{const S=G&&G.gh;if(!S||!S.on||(!coachOn()&&!force))return T;
  if(S.merit<25)T.push({p:7,t:`拳馆功德剩 ${S.merit}。鬼会变强，芭蕉娘娘会变弱。经理，在拳馆活动里选晨间布施或拜师吧`,act:{k:"campacts",label:"选活动"}});
  else if(S.sq===2||(S.sq===4&&!S.shrine))T.push({p:5,t:`芭蕉娘娘神龛的事：${ghGoal(G)}`,act:{k:"campacts",label:"拳馆活动"}});
  return T.sort((a,b)=>b.p-a.p);}catch(e){return T;}};}
/* the camp actions that make merit say so */
for(const [k,v] of [["merit",6],["waikhru",10]]){const A=CAMP_ACTIONS[k];if(!A)continue;const d0=A.desc;Object.defineProperty(A,"desc",{configurable:true,get(){try{return G&&G.gh&&G.gh.on?`${d0} · 🪷 拳馆功德 +${v}`:d0;}catch(e){return d0;}}});}
{const _w=ghWeekly;ghWeekly=function(G){const S=ghSt(G),m0=S.merit;_w(G);if(!S.on)return;
  S.lowRun=S.merit<25?(S.lowRun||0)+1:0;
  if(m0>=25&&S.merit<25)try{setTimeout(()=>toast("🪷 拳馆功德低于25，鬼会变强。在拳馆活动里查看积功德的方法"),600);}catch(e){}};}

/* Kru Daeng's nudge, and the loop's wandering ghosts */
{const _s=ghStory;ghStory=function(done){const S=ghSt(G);if(!S.on)return false;
  if(S.lowRun>=8&&gameWeek(G)-(S.nudge??-99)>=20){S.nudge=gameWeek(G);save();
    playScene([C("经理……关于拳馆的功德，我有话要说"),C(`现在我们的拳馆功德只剩 ${S.merit}了，鬼一个月比一个月强，师傅念经念得嗓子都哑了`),
      C("不用办什么大功德，隔周做一次早晨布施就够了，三百铢，便宜。拜师仪式就更好了"),C("在拳馆活动就看得到，上面有 🪷 拳馆功德的计量条"),
      {choice:[{t:"知道了，师傅",nk:1,then:[C("好！我明天五点起床，去买供品")]},{t:"拳馆功德是什么来着",nk:1,then:GH_HELP(G)}]}],done,{bg:"camp",look:"casual"});return true;}
  return _s(done);};}
const GH_WANDER=[["krasue","邦蓬的飘头鬼姑娘","听说这间拳馆有很强的守护神，请跟我切磋一场！"],["krahang","大城的流浪簸箕鬼","飞了三天三夜才到……拜托打一回合，还有，也给口饭吃"],
 ["mabong","呵叻的暴走马鬼","嘶——！是谁说我只会跑得快不会打的？来试试看啊！"],["phiphong","乌汶的年轻光鼻鬼","嗅嗅……隔着三个府，都闻得到你们这里的发酵鱼，用一场比赛来换"]];
/* offerings at her card, like gifts — once a week, does not use the week's free time */
const GH_GIFTS=[{k:"tom",n:"低甜度的椰丝糯米球",c:200,tb:4,m:3,img:"smile",r:["椰丝糯米球！……甜度也刚刚好，你越来越懂妾身的口味了呢","嘻嘻，又是糯米球呢，不会腻哦，永远都不会腻"]},
 {k:"red",n:"加冰块的红色汽水",c:100,tb:3,m:2,img:"smile",r:["红色汽水……活过来了，鬼也是会热的呀","对，就是要这么多冰块，妾身喜欢"]},
 {k:"jas",n:"茉莉花环",c:150,tb:3,m:2,img:"shy",r:["茉莉花……好香呢，妾身要戴一整晚","才没有害羞！……不过，很漂亮呢"]},
 {k:"silk",n:"新的三色丝布",c:800,tb:6,m:4,img:"shy",r:["新的布！比之前的鲜艳多了……谢谢你","绿色、黄色、粉红色……你越来越会选颜色了嘛"]},
 {k:"boba",n:"珍珠奶茶",c:120,tb:2,m:1,img:"neutral",r:["这个黑色的颗粒是什么呀……软软QQ的，喜不喜欢，妾身还没决定","现在的人喝的东西真奇怪……可以再来一杯吗？"]},
 {k:"fry",n:"炸香蕉",c:80,tb:-2,m:0,img:"angry",r:["……炸香蕉。拿来供芭蕉精灵，你到底在想什么呀","你是打算让妾身吃亲戚吗！"]}];
Object.assign(ACT,{ghgift:()=>{UI.modal=null;ACT.ghshrine({});}});
{const _p=peopleHTML;peopleHTML=function(){const h=_p();try{const S=G&&G.gh;if(!S||!S.shrine)return h;
  return h.replace(/(data-act="ghtalk"[^>]*>[^<]*<\/button>)/,`$1<button class="btn sm" data-act="ghgift">供奉</button>`).replace(/(ความสนิท|closeness) (\d+)\/100/,(a,w,n)=>w+" "+n+"/"+(+n>ghCapY(G)?100:ghCapY(G)));}catch(e){return h;}};}

/* ================= Phase 6 (Man, 3 Dec 2026): the shrine grows with money, Tani gets her own skills, a ritual corner, and ghosts come in waves =================
   - shrine Lv.1–5 (money): Tani a little stronger each level, more rituals per fight, small camp perks
   - Tani's skills: points from closeness (every 10 = 1), three branches, used whenever she fights a ghost
   - in her fights the break is a ritual at the shrine (incense, khanom tom, red soda, chanting, sacred thread) — one a break, as many a fight as the shrine level
   - with the shrine up, the Lent ghosts no longer haunt one by one: they come as a wave every ~11 weeks (every ~4 in Lent) and Tani fights them back to back */
const W4=["punch","kick","knee","elbow"];
const GH_SLV=[null,
 {n:"小小的柚木神龛",c:0,d:"芭蕉娘娘会代替拳馆跟鬼对战 · 回合休息的仪式每场1次（上香、供糯米球）"},
 {n:"有木廊和前院的神龛",c:40000,d:"芭蕉娘娘变强 · 仪式每场2次 · 解锁供红色汽水的仪式"},
 {n:"两层楼的神龛，竹篱围着芭蕉丛",c:90000,d:"芭蕉娘娘更强 · 仪式每场3次 · 解锁念经仪式 · 选手的疲劳恢复得更快"},
 {n:"雕着香蕉叶的木神龛，还有七色丝布",c:160000,d:"芭蕉娘娘更强 · 仪式每场4次 · 解锁圣线仪式 · 拳馆功德不再减少"},
 {n:"美丽的泰式神龛，前面的花永不凋谢",c:250000,d:"芭蕉娘娘全力全开 · 仪式每场5次 · 鬼来袭的奖励变成1.5倍"}];
const GH_SLV_UP=[null,null,
 ["新的木廊！……可以晃脚了呢，终于不用再坐在别人头上了","smile"],
 ["两层楼！上面睡觉，下面招待客人……鬼客人就谢绝了哦","angry_smile"],
 ["香蕉叶的雕刻……竟然雕得比妾身真正的叶子还漂亮，哼，才没有嫉妒","shy"],
 ["一整间房子……你真的是，奇怪的人呢，就算一百年，妾身也会守护这间拳馆","smile"]];
const ghSlv=G=>{const S=ghSt(G);return S.shrine?clamp(S.slv||1,1,5):0;};
/* --- Tani's own skills --- */
const GH_TREE=[
 {k:"leaf1",b:0,c:1,n:"香蕉叶击",d:"踢威力 +6% · 踢命中 +2%",fx:{dmg:{kick:.06},hit:{kick:.02}}},
 {k:"leaf2",b:0,c:1,pre:"leaf1",n:"叶子缠绕",d:"闪避 +2.5% · 起始体力 +6",fx:{evade:.025},hp:6},
 {k:"leaf3",b:0,c:2,pre:"leaf2",n:"围住拳台的芭蕉丛",d:"所有攻击威力 +5% 命中 +1%",fx:{dmg:{punch:.05,kick:.05,knee:.05,elbow:.05},hit:{punch:.01,kick:.01,knee:.01,elbow:.01}}},
 {k:"dew1",b:1,c:1,n:"朝露",d:"交手之间恢复耐力",fx:{regen:.1}},
 {k:"dew2",b:1,c:1,pre:"dew1",n:"香蕉叶的凉意",d:"上香和糯米球仪式的效果变成1.5倍",rit:1.5},
 {k:"dew3",b:1,c:2,pre:"dew2",n:"召唤整片田的朝露",d:"起始体力 +10 · 仪式次数每场 +1次",hp:10,ch:1},
 {k:"ex1",b:2,c:1,n:"随身的圣线",d:"鬼的闪避 −3%",gfx:{evade:-.03}},
 {k:"ex2",b:2,c:1,pre:"ex1",n:"知道鬼的弱点",d:"鬼的命中 −2.5%",gfx:{hit:-.025}},
 {k:"ex3",b:2,c:2,pre:"ex2",n:"龙婆的驱魔经",d:"鬼的威力 −6%",gfx:{dmg:-.06}}];
const GH_BR=["🍃 芭蕉树 · 进攻","💧 朝露 · 恢复","🧵 驱魔 · 对策"];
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
 {k:"incense",lv:1,n:"上香",ic:"🕯️",d:"芭蕉娘娘恢复耐力",t:"香的味道……疲劳都飞走了",fx:(F,m)=>{staAddPts(F.A,22*m);}},
 {k:"tom",lv:1,n:"供糯米球",ic:"🍡",d:"芭蕉娘娘恢复体力",t:"糯米球！甜度也刚刚好，还能再站十个回合",fx:(F,m)=>{F.A.hp=clamp(F.A.hp+Math.round(12*m),0,Math.max(100,F.A.hp0||100));}},
 {k:"red",lv:2,n:"供红色汽水",ic:"🥤",d:"直到比赛结束，芭蕉娘娘威力上升",t:"冰凉的红色汽水！这次要认真打了哦",fx:F=>{for(const w of W4)F.A.sk.dmg[w]=(F.A.sk.dmg[w]||0)+.12;}},
 {k:"chant",lv:3,n:"念经",ic:"📿",d:"直到比赛结束，鬼更容易打空",t:"听到念经声了，那家伙的耳朵，已经什么都听不到了",fx:F=>{for(const w of W4)F.B.sk.hit[w]=(F.B.sk.hit[w]||0)-.06;}},
 {k:"thread",lv:4,n:"拉圣线",ic:"🧵",d:"鬼更难闪避，耐力也会减少",t:"妾身用圣线把拳台围起来了，已经逃不掉了！",fx:F=>{F.B.sk.evade-=.08;staAddPts(F.B,-15);}}];
const ghRitLeft=F=>{const R=F.rit||{used:[]};return ghSlv(G)+ghTk(G).ch-R.used.length;};
{const _c=cornerHTML;cornerHTML=function(F){const U=UI.fight;if(!U||!U.b||!U.b.dream||!F||F.A.f.id!=="q_tani_ally"||typeof G==="undefined"||!G||!ghSlv(G))return _c(F);
  if(U.care&&!U.care.done){U.care.mode="off";U.care.done=true;U.care.q=0;}
  const R=F.rit||(F.rit={used:[],r:-1,now:null});if(R.r!==F.round)R.now=null;const h=_c(F),lv=ghSlv(G),left=ghRitLeft(F),cur=R.now&&GH_RIT.find(r=>r.k===R.now);
  const btns=GH_RIT.map(r=>{const lock=lv<r.lv,used=R.used.includes(r.k);return `<button data-act="ghrit" data-v="${r.k}" ${lock||used||left<=0||R.now?"disabled":""} class="${R.now===r.k?"picked":""}"><span>${r.ic}</span><small>${lock?`🔒 神龛 Lv.${r.lv}`:r.n}</small></button>`;}).join("");
  const blk=`<div class="care ghrit"><div class="need"><img class="face sm" src="${taniFace()}" alt=""><span>${cur?`${cur.n}完成 · ${cur.d}`:left>0?`神龛仪式，每回合1种 · 本场还剩 ${left} 次`:"本场的仪式已全部用完"}</span></div><div class="carebtns five">${btns}</div></div>`;
  return h.includes('<div class="ohead">')?h.replace('<div class="ohead">',blk+'<div class="ohead">'):h.replace('<div class="opts">',blk+'<div class="opts">');};}
Object.assign(ACT,{ghrit:d=>{const U=UI.fight,F=U&&U.F;if(!F||!F.rit||F.rit.now||ghRitLeft(F)<=0)return;const r=GH_RIT.find(x=>x.k===d.v);if(!r||ghSlv(G)<r.lv||F.rit.used.includes(r.k))return;
  r.fx(F,r.lv===1?ghTk(G).rit:1);F.rit.used.push(r.k);F.rit.now=r.k;F.rit.r=F.round;U.caption={text:`${TANI}: “${r.t}”`,side:"A"};try{AU.sfx("skillup");}catch(e){}render();}});
Object.assign(ACT,{
 ghslvup:()=>{const S=ghSt(G),lv=ghSlv(G),nx=GH_SLV[lv+1];if(!nx||G.cash<nx.c)return;G.cash-=nx.c;S.slv=lv+1;save();UI.modal=null;const L=GH_SLV_UP[lv+1];
   playScene([N(`木匠花了一整个星期来整修神龛 · ${nx.n}`),TN(L[0],L[1]),N(`🏮 神龛 Lv.${lv+1} · ${nx.d}`)],()=>{UI.modal={type:"ghshrine"};render();},{bg:"camp_night",look:"casual"});}});
{const _p=peopleHTML;peopleHTML=function(){const h=_p();try{if(!G||!ghSlv(G))return h;return h.replace(/(<button class="btn sm primary" data-act="ghtalk")/,`<button class="btn sm gold" data-act="ghshrine">🏮 神龛 Lv.${ghSlv(G)}</button>$1`);}catch(e){return h;}};}
/* --- camp perks of the higher shrine --- */
{const _w=ghWeekly;ghWeekly=function(G){_w(G);const S=ghSt(G);if(!S.on||!S.shrine)return;if(ghSlv(G)>=3)for(const f of roster(G))f.fatigue=clamp(f.fatigue-1,0,100);};}
/* --- ghost waves --- */
const ghWaveDue=G=>{const S=ghSt(G),L=GH_LENT();return !!(S.on&&S.shrine&&S.sulk!==1&&!S.pendShrine&&ghIn(G,L)&&G.week>=L[0]+6&&S.wvY!==(G.season||1)&&gameWeek(G)-S.shrine>=3);}; /* 28 Dec: one procession a Lent, in the middle of it; the other nights are single bouts (Phase 7) */
{const _o=ghOtherDue;ghOtherDue=function(G,rng){const S=ghSt(G);if(S.shrine&&S.sulk!==1)return null;return _o(G,rng);};} /* with the shrine up, the Lent ghosts come as waves */
const GH_WV_IN=[["半夜两点，神龛的绿光闪了三下，在梦里睁开眼睛，芭蕉娘娘在芭蕉树的拳台上等着","快起来！今晚，它们排成一列来了，来角落帮忙做仪式吧"],
 ["没有月亮的夜晚，门明明全都关着，冷风却吹过芭蕉丛，梦里，神龛的铃铛响个不停","不请自来的客人，在敲你们拳馆的门了……一只一只赶回去吧，香要拿稳哦"],
 ["附近三只狗同时嚎叫，然后突然安静。梦里，你站在神龛旁边，看见田边排着好几道影子","哼……来了好多呢，以为这间拳馆没有守护神吗？来吧！准备好了哦"]];
const GH_WV_NEXT=["下一个！糯米球也拜托了，妾身肚子饿","还有呢……还有一只，双手抱胸在等着","还能打！再大声一点帮妾身加油"];
const GH_WV_WIN=["队伍到此为止！也去告诉你们的同伴，这间拳馆，是妾身在守护的","嘻嘻嘻，一整晚都是妾身赢！明天红色汽水要两瓶哦","拳馆的孩子们睡得很熟呢……你也去睡吧，妾身来守夜"];
const GH_WV_LOSE=["还剩一只……没能赶走，跑去吓拳馆的孩子了，对不起呢","今晚力气不够……把神龛盖得更气派一点吧，积功德也可以，妾身会变得比以前更强再回来"];
function ghWave(done){const S=ghSt(G),R=roster(G).filter(f=>!f.injury).sort((a,b)=>ovr(b.a)-ovr(a.a)),ref=R[0];S.wvAbs=gameWeek(G);S.wvY=G.season||1;save();if(!ref){done();return;}
  const lent=ghIn(G,GH_LENT()),n=lent?3:2,pool=GH_OTHER.slice().sort(()=>Math.random()-.5),kinds=pool.slice(0,n),wv=S.wvN=(S.wvN||0)+1;
  const I=GH_WV_IN[wv%GH_WV_IN.length],W={k:0,hp:100,sta:100,beat:0,live:1};
  const intro=[N(I[0]),TN(I[1],"angry_smile"),N(`👻 鬼来袭 ${n} 只${lent?"（守夏节期间）":""}: ${kinds.map(k=>GH_NAME[k]).join(" → ")} · 芭蕉娘娘会连续对战，中间体力和耐力不会全部恢复`),
   ...(ghSlv(G)?[N(`🏮 神龛 Lv.${ghSlv(G)}：回合休息可做仪式，每只 ${ghSlv(G)+ghTk(G).ch} 次`)]:[]),
   {choice:[{t:"站在芭蕉娘娘旁边，在角落做仪式（梦中的比赛）",fx:()=>{W.live=1;}},{t:"交给芭蕉娘娘（只看结果）",fx:()=>{W.live=0;},then:[N("你在神龛前上着香，听着遥远梦里乒乒乓乓的声音……")]}]}];
  const foe=k=>{const qid=ghFoe(G,kinds[k],ref),o=G.F[qid],d=.15*k+(lent?.2:0)+Math.min(.6,(wv-1)*.05)+(k===n-1?.2:0);for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+d,3,19.8);o.name=(k===n-1?"头目 · ":"")+GH_NAME[kinds[k]];o.gn={k:kinds[k],kn:1};if(k===n-1)o.sprite="boss_"+kinds[k];return qid;};
  const end=()=>{const S2=ghSt(G),all=W.beat===n,boost=ghSlv(G)>=5?1.5:1,cash=Math.round((W.beat*1500+(all?3000:0))*boost);G.cash+=cash;S2.tb=clamp((S2.tb||0)+W.beat*2+(all?3:0),0,ghCap(G));S2.merit=clamp(S2.merit+W.beat*2-(all?0:3),0,GH_MAX);if(all)S2.wvWin=(S2.wvWin||0)+1;
    S2.sh=(S2.sh||0)+W.beat*3+(all?4:0);S2.pl=[];S2.lastAny=gameWeek(G);
    save();ghPlay([TN(pk(all?GH_WV_WIN:GH_WV_LOSE),all?"smile":"neutral"),N(`👻 击退了鬼 ${W.beat}/${n} 只 · ฿${cash.toLocaleString()} · 💚 亲密度 +${W.beat*2+(all?3:0)}${all?"":" · 🪷 拳馆功德 −3"}`),GMOFF(),MORNING(),
      N(`获得鬼贝 ${W.beat*3+(all?4:0)} 枚`),(all?C("昨晚是今年睡得最好的一次……不过，神龛的糯米球怎么全部不见了"):N("拳馆的人静静地起床，昨晚的梦，没有人提起"))],()=>gnShop(done),{bg:"dream",look:"casual"});};
  const bout=()=>{const k=W.k,qid=foe(k),a=ghAlly(G,ref),rounds=k===n-1?3:2,clean=()=>{delete G.F[qid];delete G.F[a];};
    const after=win=>{const LF=LASTF;clean();if(!win&&W.live&&!W.sub){W.sub=1;ghSub(LF,k===n-1?"bg_ghost_banyan.webp":"bg_dream.webp",w=>{if(w){W.hp=70;W.sta=75;after(true);}else end();});return;}if(!win){end();return;}W.beat++;W.k++;if(W.k>=n){end();return;}ghPlay([TN(pk(GH_WV_NEXT),"angry_smile"),{n:"npc",who:GH_NAME[kinds[W.k]],t:GH_SOUND[kinds[W.k]]}],bout,{bg:W.k===n-1?"ghost_banyan":"dream",look:"casual"});};
    if(!W.live){const F=quickFight(G.F[a],G.F[qid],(G.seed^0x3a7e)+gameWeek(G)*19+k,rounds);after(dmWinFrom(F)==="A");return;}
    const bk={id:"bwave"+gameWeek(G)+k,a,b:qid,week:G.week,tier:"gnight",rounds,ev:1,dream:1,ctrl:true,waiDone:true,carry:{hp:W.hp,sta:W.sta},bg:k===n-1?"bg_ghost_banyan.webp":"bg_dream.webp"};ghCtrlToast(bk);
    try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF,win=!!(F&&F.result&&F.result.win==="A");if(F){W.hp=Math.min(100,Math.round(F.A.hp)+18);W.sta=Math.min(100,Math.round(F.A.sta)+25);}after(win);});};
  ghPlay(intro,()=>bout(),{bg:"dream_room",look:"casual"});}
{const _q=questExtra;questExtra=function(done,rng){if(_q(done,rng))return true;try{if(G&&!G.ended){const S=ghSt(G);if(ghWaveDue(G)&&gameWeek(G)-(S.lastAny??-99)>=GH_GAP){S.lastAny=gameWeek(G);ghWave(done);return true;}}}catch(e){console.error("ghost wave",e);}return false;};}
{const _g=ghGoal;ghGoal=function(G){const S=ghSt(G),g=_g(G);return S.shrine&&S.sulk!==1?`${g} · 点拳馆画面里的神龛，可以供奉和升级`:g;};}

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
 krasue:{ans:"counter",tip:"飘头鬼飘得高，腿和膝够不着。等它冲下来时反击",say:"它飘在头顶，踢不到，得等它冲下来！",fx:{ah:{kick:-.24,knee:-.24}}},
 krahang:{ans:"range",tip:"簸箕鬼从屋顶俯冲，打得更重。保持距离它就会滑空落空",say:"它不停地俯冲过来，别让它靠近！",fx:{bd:.26,ae:-.05}},
 mabong:{ans:"clinch",tip:"马鬼冲撞后用后腿踢。箍住脖子它就跑不起来",say:"哎哟，后腿好重！要是能箍住它的脖子……",fx:{bdk:.55}},
 phiphong:{ans:"push",tip:"光鼻鬼的鼻光晃眼。逼近进攻，光就跟不上",say:"眼睛好刺！离得越远越看不见！",fx:{ah:{punch:-.11,kick:-.11,knee:-.11,elbow:-.11}}}};
const GN_KS=Object.keys(GN);
/* offerings: ordinary ones cost baht, the others come from the market. e: hp, dmg, hit, ev, regen on her side · gh: the ghost's aim · safe: its trick never works · xp: twice what she learns */
const GN_OFF={
 tom:{n:"椰丝糯米球",c:200,d:"初始血量 +12",e:{hp:12}},red:{n:"红汽水",c:100,d:"威力 +9%",e:{dmg:.09}},jas:{n:"茉莉花环",c:150,d:"闪避 +4%",e:{ev:.04}},
 silk:{n:"三色丝布",c:800,d:"命中 +5%",e:{hit:.05}},boba:{n:"珍珠奶茶",c:120,d:"体力恢复更快",e:{regen:.1}},fry:{n:"炸香蕉",c:80,d:"发怒！威力 +16%，闪避 −3%",e:{dmg:.16,ev:-.03}},
 dew:{n:"午夜露水",s:6,d:"整场比赛鬼的把戏无效",e:{safe:1}},lotus:{n:"发光莲花",s:5,d:"初始血量 +20，体力恢复更快",e:{hp:20,regen:.1}},moon:{n:"瓶装月光",s:7,d:"双倍经验",e:{xp:1}},
 fire:{n:"飘头鬼火",s:5,from:"krasue",d:"鬼的失误率 +6%",e:{gh:-.06}},pest:{n:"舂米杵",s:5,from:"krahang",d:"威力 +15%",e:{dmg:.15}},shoe:{n:"马蹄铁",s:5,from:"mabong",d:"闪避 +5%，体力恢复更快",e:{ev:.05,regen:.12}},herb:{n:"发光草药",s:5,from:"phiphong",d:"命中 +7%",e:{hit:.07}}};
/* the rest of the market. col = keeps for good, only to look at */
const GN_SHOP={seed:{n:"百年芭蕉籽",d:"种在她身边，芭蕉娘娘永久变强",max:5,cost:n=>10+4*n},
 sleep:{n:"安眠符布",s:4,d:"全馆疲劳 −12",use:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue-12,0,100))},dream:{n:"好梦糕",s:4,d:"全馆士气 +5",use:G=>roster(G).forEach(f=>f.morale=clamp(f.morale+5,0,100))},
 k1:{n:"辟邪贝",s:10,col:1,d:"古人随身带着辟邪。芭蕉娘娘闻了闻，说是真货"},k2:{n:"迷你鬼脸面具",s:10,col:1,d:"来自丹赛的节庆，全城人都爱的鬼"},
 k3:{n:"报纸护身符",s:6,col:1,d:"卖家说很灵，芭蕉娘娘笑个不停"},k4:{n:"旧七色丝布",s:8,col:1,d:"曾系在这家拳馆的第一棵芭蕉上"},
 k5:{n:"飘头鬼灯",s:12,col:1,from:"krasue",d:"柔和的光，带着一丝酸咖喱味"},k6:{n:"会飞的簸箕",s:12,col:1,from:"krahang",d:"真的会飞，不过只能飞一拃高"},
 k7:{n:"银马蹄铁",s:12,col:1,from:"mabong",d:"还是热的，像刚跑到一样"},k8:{n:"光鼻鬼之光",s:12,col:1,from:"phiphong",d:"放床头睡得香，前提是闻不到味儿"}};
const GN_COL=Object.keys(GN_SHOP).filter(k=>GN_SHOP[k].col),GN_REL={r1:"荒寺铜钟",r2:"千年蜡烛",r3:"断裂的界碑",r4:"不灭的天灯"};
/* Kru Daeng's notebook: what people used to say, and what it was good for */
const GN_BOOK={tani:["住在野芭蕉丛里，身穿绿衣。她住的树不能砍，老人会供上甜点、香和鲜花","她教人：用之前先谢谢树。一棵芭蕉，既是食物、用具，又能练踢腿"],
 krasue:["夜里飘着头出来觅食，爱腥怕刺，所以刚生孩子的人家会在屋底堆上带刺的树枝","它教人：把家收拾干净，好好照顾刚生产的母亲"],
 krahang:["飘头鬼的男版：学了法术却犯了禁忌的男人。拿簸箕当翅膀，骑着舂米杵飞","它教人：每门本事都有禁忌，懂得越多越要谨慎"],
 mabong:["北部的鬼，半人半马，爱追赶深夜去找姑娘的小伙子","它教人：别太晚回家，也别一个人走夜路"],
 phiphong:["鼻子会发光，气味很重，住在潮湿的草丛里，爱吃腥的","它教人：清理屋边的杂草，别跟着陌生的光走"]};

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
  const h=_c(F);if(!T||!U||!U.b||!U.b.dream)return h;if(!F.gnOn)(F.gnSaid=F.gnSaid||{})[T.K.ans]=1;const N2=gnNext(F),kn=T.q.kn||F.gnSaid&&F.gnSaid[N2.ans],t=F.gnSafe?"你的露水起作用了！它的把戏对我没用":F.gnOn?T.K.say:"就是这样！它没招了";
  const b=`<div class="gnh"><img class="face sm" src="${taniFace()}" alt=""><span>“${t}”</span>${gnSt(G).pl.length?`<b class="gnhp">${gnSt(G).pl.map(k=>`<i class="gni">${PIC("gn_"+k)}</i>`).join("")}</b>`:""}</div>`;
  let r=h.replace('<div class="ohead">',b+'<div class="ohead">');if(kn&&!F.gnSafe)r=r.replace(new RegExp(`(data-v="${N2.ans}"[^>]*>)`),"$1<em class=\"gnk\">破解</em>");return r;};}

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
  if(!(S.om=S.om||{})[S.nk]&&!S.kn[S.nk]&&S.wd==null&&w>=S.nw-2){S.om[S.nk]=1;S.nw=Math.max(S.nw,w+2);save();const f=ghPickFighter(G)||gnRef(G);ghPlay([N("— 半夜的不可思议故事 —"),...ghSight[S.nk](f.name).map(s=>s.n==="_f"?(GH_ENTER[f.id]?GL(f.id,"surprised",s.t):{n:"nar",t:`${f.name}: ${s.t}`}):s)],done,{bg:"camp_night",look:"casual"});return true;}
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
    ghPlay([...(win==null?[MY("芭蕉树的事对不起……明天我让大家轻一点"),TN("……还知道道歉，比我想的好","neutral")]:[TN(by?pk(GH_SUB_W).replace("{f}",by.name):win?"嘻嘻，你在角落指挥得不错嘛……树租给你减一半":"我只是踩到芭蕉叶滑倒了！……不过，谢谢你站在那儿陪我",win?"smile":"shy")]),
      GMOFF(),MORNING(),C("今早师傅把旧木桌和红汽水摆到芭蕉丛边了，咱们也该赔个不是"),{n:"nar",t:"那天夜里，红汽水少了半杯",bg:"camp_night"},
      TN("我可不是要帮你们。不过哪个鬼敢踩我的地盘，我自己会赶走","angry_smile"),N("点拳馆画面里芭蕉丛边的小桌，可以查看芭蕉娘娘的本领，并在下一个鬼夜前供奉")],done,{bg:"dream",look:"casual"});};
  ghPlay([...GH_OPEN[1],TN("每天踢我的树三百下……今晚我来收芭蕉树的租金","angry_smile"),N("话还没说完，一道黑影从屋顶滑下来，落在拳台中央"),{n:"npc",who:GH_NAME.krahang,t:GH_SOUND.krahang},
    TN("……谁准你踏上我的地盘","scary"),TN("那边的人，来给我当角落助手。从来没有人站过我的角落","shy"),
    {choice:[{t:"站到芭蕉娘娘的角落",fx:()=>{W.go=1;}},{t:"向芭蕉娘娘道歉，然后继续睡",fx:()=>{W.go=0;}}]}],()=>{if(W.go)gnBout({k:"krahang",adj:-1.6,live:1,bg:"bg_dream.webp"},end);else end(null);},{bg:"dream_room",look:"casual"});}

/* ---------- a ghost night ---------- */
const GN_IN=["隔壁三条狗一齐嚎叫，随即鸦雀无声。梦里，芭蕉林中央立着一座擂台","凌晨两点，飘来没人点过的香味。梦里你站在芭蕉林的擂台边","窗户都关着，芭蕉丛却吹过一阵冷风。林子里，擂台的灯一盏盏自己亮了起来"];
const GN_GO=["又来一个，你来当我的场边","这拳馆已经有主了，谁准你进来的？","我正好饿了，赶紧解决，然后去逛鬼市"];
const GN_W=["走开！告诉你的同伙，这里有人守着","嘻嘻，我又变强了，看见没？","你在角落指挥得不错嘛"],GN_L=["今晚这家伙比我想的强，下次先给我供点吃的","我只是滑了一下！……别跟别人说","记住它的把戏，下次讨回来"];
/* v1.91.634 (Man, 3 Jan 2027: "make Nang Tani fight first, before our fighters"): she opens every ghost bout. If she goes down, the camp's best one may climb in once, against what is left of the ghost.
   cb(win, F, by): by = the fighter who finished it, or null when she did */
const GH_SUB_T=["让我歇一小会儿……谁替我上去","它只剩一点点了，帮我一把","我的脚缠到披帛了！先别让它跑了"];
const GH_SUB_W=["{f}还不错嘛……不过是我先把它打累的，记住了","你们馆的人踢得真重，所以我才天天抱怨啊","谢谢你，{f}……明天准你踢我的树五下，算送的"];
function ghSub(F,bg,cb){const f=gnRef(G),q=F&&F.B&&F.B.f;if(!f||!q){cb(false,F,null);return;}const W={go:0},left=clamp((F.B.hp||50)/(F.B.hp0||100),.3,.85);
  ghPlay([TN(pk(GH_SUB_T),"angry"),N((GH_ENTER[f.id]||GH_ENTER._).replace(/\{f\}/g,f.name)),{choice:[{t:`${f.name}接着上场`,fx:()=>{W.go=1;}},{t:"今晚就到这里",fx:()=>{W.go=0;}}]}],()=>{if(!W.go){cb(false,F,null);return;}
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
  const l1=gnLv(G)[0],nw=GN_AUTO.filter(([k,v])=>v>l0&&v<=l1).map(([k])=>GH_TREE.find(n=>n.k===k).n);return [N(`获得鬼贝 ${sh} 枚${ko?" · 含击倒奖励 2 枚":""}`),...(l1>l0?[N(`芭蕉娘娘升到 Lv.${l1}${nw.length?` · 新招式：${nw.join(" ")}`:""}`)]:[])];}
function gnNight(done){const S=gnSt(G),k=S.nk,wd=S.wd!=null?GH_WANDER[S.wd]:null,nm=wd?wd[1]:GH_NAME[k],kn=(S.kn[k]||0)>0,W={live:1};(S.ogSeen=S.ogSeen||{})[k]=G.season||1;
  ghPlay([N(pk(GN_IN)),{n:"npc",who:nm,t:wd?wd[2]:GH_SOUND[k]},TN(pk(GN_GO),"angry_smile"),...(kn?[N(`红师傅的鬼怪簿：${GN[k].tip}`)]:[]),
    {choice:[{t:"站到芭蕉娘娘的角落",fx:()=>{W.live=1;}},{t:"继续睡，交给芭蕉娘娘处理",fx:()=>{W.live=0;}}]}],()=>
    gnBout({k,name:nm,kn,live:W.live,adj:wd?.35:0,bg:"bg_dream.webp"},(win,F,by)=>{if(win)S.kn[k]=(S.kn[k]||0)+1;gnPlan(G);const g=gnGain(S,win,F),fr=win&&!wd&&!S.fr[k]&&S.kn[k]>=3;
      ghPlay([TN(by?pk(GH_SUB_W).replace("{f}",by.name):pk(win?GN_W:GN_L),win?"smile":"angry"),...g],()=>fr?gnFree(k,()=>gnShop(done)):gnShop(done),{bg:"dream",look:"casual"});}),{bg:"dream",look:"casual"});}
TIER.gnight={...TIER.dream,name:"鬼夜"};TIER_BG.gnight="bg_dream.webp";BGIMG.ghost_banyan="bg_ghost_banyan.webp";BGIMG.ghost_ruin="bg_ghost_ruin.webp";

/* ---------- three wins: what still ties it here ---------- */
const GN_KNOT={
 krasue:{who:"飘头鬼",a:["活着的时候，我给全村人做饭，人人都吃饱了……却没有一个人问过我吃了没有","所以我一直饿到现在"],o:"一起吃饭吧？我多煮了一份",z:["……“吃饭了吗”，这句话我等了一百年","我饱了……下次换我做给你吃"]},
 krahang:{who:"簸箕鬼",a:["我学法术，是为了每晚飞回家看看孩子。可是飞得太高……从上面看，每家的屋顶都一样","我已经认不出自己的家了"],o:"那我每晚都在拳馆屋顶为你点一盏灯",z:["有一盏灯在等我……这样就像有家了","大妙姨的簸箕，我会还回去的"]},
 mabong:{who:"马鬼",a:["我答应过一个姑娘，天亮前一定赶到……所以我每晚都跑，一次也没赶上","她一定很生我的气"],o:"龙婆说过，有位老奶奶每个佛日都为没能赶到的恋人做功德，一直到去世",z:["……她一直在等我？没生气？","咴……我可以不用再跑了吧？"]},
 phiphong:{who:"光鼻鬼",a:["这光不是用来吓人的，我在找东西……我的结婚戒指掉进你们拳馆边的水沟里了","我照着找了几十年了"],o:"明天全拳馆一起下去帮你找",z:["呼哧……我没哭，我鼻子本来就这样","金子还是原来的颜色……谢谢。以后换我打着灯帮你们找东西"]}};
function gnFree(k,done){const S=gnSt(G),X=GN_KNOT[k],n=t=>({n:"npc",who:X.who,t});S.fr[k]=G.season||1;S.merit=clamp(S.merit+6,0,GH_MAX);S.tb=clamp((S.tb||0)+2,0,ghCap(G));gnPlan(G);save();
  ghPlay([N(`${X.who}这次没有逃走，而是在擂台边坐了下来`),MY("你还放不下什么吗？"),...X.a.map(n),{choice:[{t:X.o,then:[]},{t:"双手合十，为它回向",then:[N("你双手合十，芭蕉娘娘也跟着合十。整片芭蕉林第一次这样安静")]}]},...X.z.map(n),TN("你啊……根本不会赶鬼，只会请鬼来住","shy"),
    N(`${X.who}不再吓人，改去凌晨三点的鬼市摆摊了 · 拳馆功德 +6`)],done,{bg:"dream",look:"casual"});}

/* ---------- the big one, once a year, the night Lent ends ---------- */
const GN_BOSS=[["krahang","mabong","寺院的老簸箕鬼","你曾祖父出生以前，我就在这寺上盘旋了"],["mabong","krasue","红眼马鬼","我的蹄声七个村子都听得见，你跑不掉的"],["krasue","phiphong","千年飘头鬼","佛塔还没建的时候，我就飘在塔尖上了"],["phiphong","krahang","照野光鼻鬼","今晚整片田野都由我的鼻子来照亮"]];
function gnBoss(done){const S=gnSt(G),B=GN_BOSS[((S.bn||0))%4],W={go:0};S.bs=G.season||1;save();
  ghPlay([N("解夏节之夜，月圆。梦里荒寺的院中立着一座旧擂台，观众全是影子"),{n:"npc",who:B[2],t:B[3]},TN("这家伙是真货……它有两种把戏，每回合轮换。打不打？听你的","angry"),
    {choice:[{t:"应战，站到芭蕉娘娘的角落",fx:()=>{W.go=1;}},{t:"今年先不要",fx:()=>{W.go=0;},then:[TN("行吧，反正它明年还来。去睡吧","neutral")]}]}],()=>{if(!W.go){done();return;}S.bn=(S.bn||0)+1;
    gnBout({k:B[0],k2:B[1],name:B[2],live:1,adj:1.1,hp:12,kn:(S.kn[B[0]]||0)>0&&(S.kn[B[1]]||0)>0,bg:"bg_ghost_ruin.webp"},(win,F,by)=>{const g=gnGain(S,win,F,win?10:3),r=win?gnRelic(S):null;if(win)S.bw=(S.bw||0)+1;save();
      ghPlay([TN(by?"赢了！……就算是一起赢的吧，分你一半":win?"赢了！我赢了那个家伙！你看见了吧？快说你看见了！":"差一点……就差一点点。明年我一定讨回来",win?"smile":"angry"),...g,...(r?[N(`发现“${GN_REL[r]}”掉在擂台中央，已交给芭蕉娘娘保管`)]:[])],()=>gnShop(done),{bg:"ghost_ruin",look:"casual"});});},{bg:"ghost_ruin",look:"casual"});}

/* ---------- the 3 a.m. market: open only now ---------- */
const gnPic=k=>`<i class="gni">${PIC("gn_"+k)}</i>`,gnSh=n=>`<span class="gnc">${PIC("gn_shell")}<b class="num">${n}</b></span>`;
const gnCost=(S,k)=>{const o=GN_OFF[k]||GN_SHOP[k];return o.cost?o.cost(S.it[k]||0):o.s;};
const gnStock=S=>[...Object.keys(GN_OFF).filter(k=>GN_OFF[k].s),...Object.keys(GN_SHOP)].filter(k=>{const o=GN_OFF[k]||GN_SHOP[k];return (!o.from||S.fr[o.from])&&!(o.col&&S.it[k])&&!(o.max&&(S.it[k]||0)>=o.max);});
function gnShop(done){UI.gnDone=done;UI.gnW=gameWeek(G);UI.gnSay=null;UI.modal={type:"ghmkt"};render();} /* v1.91.634: the market has its own tune (ghostmus.js) */
const GN_HI=["鬼市三点开张，鸡叫收摊，快挑吧","鬼贝白天花不出去，青木瓜沙拉摊不收","这儿没有收据，不过没人敢骗我"];
XMODAL.ghmkt=()=>{const S=gnSt(G),L=gnStock(S),fr=GN_KS.filter(k=>S.fr[k]),row=k=>{const o=GN_OFF[k]||GN_SHOP[k],c=gnCost(S,k),h=S.it[k]||0;return `<button class="gnr" data-act="gnbuy" data-v="${k}" ${S.sh<c?"disabled":""}>${gnPic(k)}<span><b>${o.n}${h&&!o.col?` <em>持有 ${h}</em>`:""}</b><small>${o.d}</small></span>${gnSh(c)}</button>`;},
  sec=(t,A)=>A.length?`<h3>${t}</h3><div class="gnl">${A.map(row).join("")}</div>`:"";
  return {foot:false,body:`<div class="gnm"><div class="gnmh"><h2>凌晨三点的鬼市</h2>${gnSh(S.sh)}</div><div class="gnh"><img class="face sm" src="${taniFace()}" alt=""><span>“${UI.gnSay||GN_HI[(S.haunts||0)%GN_HI.length]}”</span></div>
   ${fr.length?`<p class="meta">摆摊的：${fr.map(k=>GH_NAME[k]).join(" · ")}</p>`:""}${sec("给芭蕉娘娘的供品",L.filter(k=>GN_OFF[k]||k==="seed"))}${sec("给拳馆的",L.filter(k=>GN_SHOP[k]&&GN_SHOP[k].use))}${sec("收藏品",L.filter(k=>GN_SHOP[k]&&GN_SHOP[k].col))}
   <button class="btn primary gnbye" data-act="gnbye">鸡叫了，回去睡</button></div>`};};
const gnBye=()=>{const d=UI.gnDone;UI.gnDone=null;UI.modal=null;try{AU.startMusic("hub");}catch(e){}save();if(d)d();else render();};
{const _x=ACT.closeModal,_b=ACT.closeModalBg;ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="ghmkt")return gnBye();return _x.apply(this,arguments);};ACT.closeModalBg=function(){if(UI.modal&&UI.modal.type==="ghmkt")return;return _b.apply(this,arguments);};}
Object.assign(ACT,{gnbye:gnBye,gnbuy:d=>{const S=gnSt(G),k=d.v,o=GN_OFF[k]||GN_SHOP[k];if(!UI.gnDone||!o||!gnStock(S).includes(k))return;const c=gnCost(S,k);if(S.sh<c)return;S.sh-=c;if(o.use){o.use(G);UI.gnSay=k==="sleep"?"每间屋的床头都挂上":"明早大家都会莫名其妙地笑";}else{S.it[k]=(S.it[k]||0)+1;UI.gnSay=o.col?GN_COL.every(x=>S.it[x])?"全集齐了！我去请萤火虫来住下":"放我这儿，我替你看着":k==="seed"?"一百年……这颗种子比红师傅还老":"好东西！鬼夜之前别忘了供给我";}try{AU.sfx("coin");}catch(e){}save();render();}});

/* ---------- her table, later her shrine ---------- */
const gnHas=G=>{const S=G&&G.gh;return !!(S&&S.on&&(S.shrine||gnSt(G).alt));};
function gnStats(G){const r=gnRef(G);if(!r)return null;const id=ghAlly(G,r),a={...G.F[id].a};delete G.F[id];return a;}

/* ---------- v1.91.578 (Man: "I can't talk to Nang Tani any more; a mind link at her shrine, she could come and thank us in a dream if we give often, or ask for something") ----------
   Once a week the player can reach her from her table (before the shrine) or her shrine: free, and it does not use up the week. Now and then she asks for one thing; it is marked on the
   offerings until it is given. Every few weeks of giving she comes into a dream to say thank you, with something small. */
const GN_WISH={tom:["妾身梦见椰丝糯米球了……鬼也会做梦的","椰丝糯米球！妾身只是随口念叨，你竟然记得"],red:["好热……来杯红汽水，多加冰","真痛快！妾身说过吧，鬼也会热的"],jas:["旧花环枯了。妾身不是抱怨，只是告诉你一声","新花环！……妾身不会摘下来，直到它又枯了"],
 silk:["这块绸子褪色了，别人家的鬼每年都有新的","颜色真鲜艳！今晚妾身要慢慢走过别人家门口"],boba:["那种有黑珠珠的杯子……你家孩子每天傍晚都吸得好大声","是这样大声吸对吧……咕噜！嘻嘻，妾身懂孩子们了"]};
const gnAsk=S=>{const a=S.ask;if(!a)return null;if(gameWeek(G)-a.w>5){S.ask=null;S.askN=gameWeek(G)+4;return null;}return a.k;};
const GN_IDLE=["今天妾身的芭蕉叶特别漂亮，你发现了吗","昨晚妾身数星星数到天亮，数到三千就忘了","听见沙袋声了吗？那就是妾身的闹钟","有七只蚂蚁走过妾身的盘子，妾身放过它们了，今天心情好","谁凌晨两点煮泡面？香味都飘到妾身这里了"];
function gnMindHTML(S){const k=gnAsk(S),used=S.mindW===gameWeek(G),sulk=S.sulk===1;return `<div class="gnmd${k?" ask":""}"><p>“${sulk?"……（背过身去）":k?GN_WISH[k][0]:GN_IDLE[gameWeek(G)%GN_IDLE.length]}”</p><button class="btn sm ${used||sulk?"":"gold"}" data-act="gnmind" ${used||sulk?"disabled":""}>${used?"聊过了":"心灵相通"}</button></div>`;}
/* before the shrine: eight talks of her table days, then the ones that fit anywhere */
const TT0=[
 {k:"t_table",o:[TN("这桌子有条腿短了点，妾身的红汽水每晚都是歪的","neutral")],c:[["我拿块木头垫一下",3,"……从来没有人为妾身弯腰看过桌腿","shy"],["歪着才帅",1,"帅和洒只差一点点","angry_smile"],["我给你买张新桌子",2,"不要，妾身刚习惯这张","smile"]]},
 {k:"t_cat",o:[TN("有只猫每天下午在妾身树下睡觉，它看得见妾身，就是不理","angry")],c:[["猫就是这样",2,"百年的鬼，输给三岁的猫……别告诉别人","shy"],["说明它信任你",3,"……真的吗？那明天妾身给它遮太阳","smile"],["我去赶走它",0,"不许赶！妾身只是念叨","angry"]]},
 {k:"t_wifi",o:[TN("你家孩子每晚拿着一块扁扁的板子站在妾身树下，说“这里信号好”。妾身给他送了什么信号？","neutral")],c:[["你是拳馆的信号塔",3,"妾身是塔……最漂亮的塔对吧？快回答","smile"],["他在看拳赛视频",2,"妾身也在后面偷看，昨晚给蓝角加油，结果输了","angry_smile"],["我叫他换个地方站",0,"不用……深夜很安静，有人站着也好","shy"]]},
 {k:"t_punch",o:[TN("昨晚妾身照你家师傅教的偷偷练直拳，芭蕉叶破了三片","angry_smile")],c:[["可以给我看吗？",3,"嘿！……刚才吹到你脸上的风，就是妾身的拳","smile"],["要转胯哦",2,"妾身不确定有没有胯……但会试试","neutral"],["可怜的芭蕉叶",1,"妾身已经向它们道歉了，它们就像妾身的头发","shy"]]},
 {k:"t_name",o:[TN("你叫妾身芭蕉娘娘，你家师傅叫仙姑，孩子们叫“那棵树”……妾身最喜欢第一个","neutral")],c:[["还有别的名字吗",2,"以前有……等更熟了再告诉你，如果妾身还记得的话","shy"],["可以叫你芭蕉小姐吗",3,"芭蕉小姐……太客气了。再叫一次","smile"],["那棵树",-1,"……今晚你往左侧睡吧，妾身会坐在右边","scary"]]},
 {k:"t_rain",o:[TN("一下雨孩子们都跑到屋檐下，没人给妾身撑伞","neutral")],c:[["鬼也会淋湿吗",1,"不会，但这是心意的问题","angry_smile"],["我去给你插把伞",3,"……要绿色的。妾身可以选吧？","shy"],["芭蕉树不是喜欢雨吗",2,"喜欢啊，但还是希望有人问一声","smile"]]},
 {k:"t_shrine",o:[TN("寺庙旁的菩提树有一整座神龛，还有台阶。妾身不是羡慕，只是说说","angry_smile")],c:[["我也给你盖一座",3,"妾身没要求！……要有能坐着晃脚的门廊哦","shy"],["要怎样才能有呢",2,"多为拳馆做功德，龙婆自然会路过","smile"],["桌子就很好了",0,"……也好，就是短了一条腿而已","neutral"]]},
 {k:"t_door",o:[TN("进别人的梦就像敲门，有人锁着，有人敞着。你的敞着，还很乱","angry_smile")],c:[["怎么个乱法",2,"全是数字和饭菜，妾身被收据绊倒三次","smile"],["下次我会收拾好",3,"给妾身放把椅子就行","shy"],["我要锁门了",0,"锁吧，妾身走窗户","scary"]]}];
function gnMind(){const S=gnSt(G),w=gameWeek(G);if(!gnHas(G)||S.mindW===w||S.sulk===1)return;const back=()=>{UI.modal={type:"ghshrine"};render();};UI.modal=null;if(S.shrine){ghTalk(back);return;}
  S.mindW=w;S.tt=S.tt||[];const first=!S.mind1;S.mind1=1;const ok=TT.filter(t=>["green","lotto","daeng","radio","girls","fear","moon","slang"].includes(t.k));let pool=TT0.filter(t=>!S.tt.includes(t.k));if(!pool.length)pool=ok.filter(t=>!S.tt.includes(t.k));if(!pool.length){S.tt=[];pool=TT0;}
  const T=pool[Math.floor(Math.random()*pool.length)];S.tt.push(T.k);save();
  playScene([...(first?[N("你把手放在木桌上，闭上眼，在心里呼唤。芭蕉丛旁的风停了"),TN("……喂，谁敲妾身的头","angry"),MY("是我，经理"),TN("人也会传心？……敲轻点，妾身也会吓到的","shy")]:[N("你把手放在木桌上，闭上眼在心里呼唤。绿光慢慢从芭蕉丛里飘出来")]),...T.o,
   {choice:T.c.map(([t,v,r,img])=>({t,fx:()=>{S.tb=clamp((S.tb||0)+2+v,0,ghCap(G));save();},then:[TN(r,img)]}))},{inject:()=>[N(`与芭蕉娘娘的亲密度 ${S.tb}`)]}],back,{bg:"camp_night",look:"casual",tf:1});}
Object.assign(ACT,{gnmind:()=>{AU.sfx("bell1");gnMind();}});
const GN_THX=[
 {at:3,sh:3,s:()=>[N("今晚没有狗嚎。梦里有那张旧木桌，每个盘子都干干净净"),TN("妾身自己洗的。看，鬼也会洗盘子","smile"),TN("……谢谢你没有忘记妾身","shy")]},
 {at:8,sh:5,s:()=>[N("梦里，枕头上放着一只用芭蕉叶折的小拳套"),TN("妾身折的。你送了妾身八次东西，妾身数着呢","shy"),TN("这些鬼贝也拿去，妾身在树下捡的，不是偷的","angry_smile")]},
 {at:15,sh:3,rest:6,s:()=>[N("你梦见走进厨房，芭蕉娘娘背对着你搅着锅"),TN("香蕉糯米粽，妾身亲手包了十五个，和你送的次数一样","smile"),MY("鬼也会做饭？"),TN("会，但只能在梦里吃，趁鸡叫前快吃","angry_smile"),N("第二天早上，全馆都说醒来莫名地饱")]},
 {at:24,sh:8,s:()=>[N("梦里，芭蕉娘娘坐在床边扳着手指数数"),TN("二十四次……你爷爷都没送过妾身这么多","shy"),TN("别告诉他，不然他会难过的","angry_smile"),N("远处传来老人轻轻的笑声")]},
 {at:36,sh:10,s:()=>[N("你梦见黎明前的拳馆，整片芭蕉同时开花"),TN("妾身平时一棵一棵地开，今晚想炫耀一下","smile"),TN("这些全是你的……不许拿去煮咖喱","angry_smile")]}];
const GN_THX2={sh:4,s:()=>[N("一阵凉风吹过床边，带着淡淡的茉莉香"),TN("没事，妾身只是来说声谢谢，接着睡吧","smile")]};
/* thanks first, then a wish; at most one of them, and never on top of another ghost scene */
const gnVisit=G=>{const S=gnSt(G),w=gameWeek(G);if(!S.on||!gnHas(G)||S.sulk===1||w-(S.lastAny??-99)<2||w-(S.visAbs??-99)<3)return null;const i=S.thx||0,T=GN_THX[i];if(T?(S.gv||0)>=T.at:(S.gv||0)>=36+14*(i-GN_THX.length+1))return {k:"thx",T:T||GN_THX2};
  if(S.askN==null)S.askN=w+2;return !gnAsk(S)&&w>=S.askN?{k:"ask"}:null;};
function gnVisitPlay(V,done){const S=gnSt(G),w=gameWeek(G);S.visAbs=w;S.lastAny=w;
  if(V.k==="thx"){const T=V.T;S.thx=(S.thx||0)+1;S.sh=(S.sh||0)+T.sh;if(T.rest)for(const f of roster(G))f.fatigue=clamp(f.fatigue-T.rest,0,100);save();ghPlay([...T.s(),N(`获得鬼贝 ${T.sh} 枚${T.rest?` · 全馆疲劳 −${T.rest}`:""}`)],done,{bg:"dream_room",look:"casual",tf:1});return;}
  const L=Object.keys(GN_WISH).filter(k=>k!==S.askL&&!S.pl.includes(k)),k=L[Math.floor(Math.random()*L.length)]||"tom";S.ask={k,w};S.askL=k;save();ghPlay([N("凌晨两点，床头传来轻轻的敲击声"),TN(GN_WISH[k][0],k==="jas"||k==="silk"?"shy":"neutral"),N(`芭蕉娘娘想要${GN_OFF[k].n}，可以供在${S.shrine?"神龛":"芭蕉丛边的小桌"}`)],done,{bg:"dream_room",look:"casual",tf:1});}
{const _q=questExtra;questExtra=function(done,rng){if(_q(done,rng))return true;try{if(G&&!G.ended&&!G.casual){const V=gnVisit(G);if(V){gnVisitPlay(V,done);return true;}}}catch(e){console.error("tani visit",e);}return false;};}
/* v1.91.587 (Man): the first thing she is given each week is what brings her closer; the rows say so until it has been given */
const gnTb=k=>(GH_GIFTS.find(q=>q.k===k)||{tb:4}).tb;
const GN_TABS=[["o","供奉"],["s","本领"],["b","鬼怪簿"]];
function ghShrineHTML(){const S=gnSt(G),t=UI.gnTab||"o",[l,x,n]=gnLv(G),lv=ghSlv(G),a=gnStats(G)||{},wk=S.nw==null?null:Math.max(1,S.nw-gameWeek(G)),used=S.giftW===gameWeek(G);
  const bar=(k,v)=>`<div class="gnb"><span>${k}</span><i><b style="width:${Math.min(100,v*5)}%"></b></i><em class="num">${v.toFixed(1)}</em></div>`;
  const head=`<h2>${lv?"芭蕉娘娘的神龛":"芭蕉丛边的小桌"}</h2><div class="gnt"><img class="face" src="${taniFace()}" alt=""><div><b>${TANI} Lv.${l}</b><i class="gnx" role="img" aria-label="${x}/${n}"><b style="width:${l>=GN_LV?100:x/n*100}%"></b></i><small>亲密度 ${S.tb||0} · 功德 ${S.merit}</small></div>${taniFitBtn(gnSh(S.sh))}</div>
   ${gnMindHTML(S)}<div class="seg gntabs" role="group">${GN_TABS.map(([k,v])=>`<button data-act="gntab" data-v="${k}" aria-pressed="${t===k}">${v}</button>`).join("")}</div>`;
  let b="";
  if(t==="o"){const pl=[0,1,2].map(i=>{const k=S.pl[i];return k?`<div class="gnp">${gnPic(k)}<small>${GN_OFF[k].n}</small></div>`:`<div class="gnp no"><small>空盘</small></div>`;}).join("");
    const wn=gnAsk(S),row=k=>{const o=GN_OFF[k],h=S.it[k]||0,on=S.pl.includes(k),no=on||S.pl.length>=3&&wn!==k||(o.s?!h:G.cash<o.c);return `<button class="gnr${wn===k&&!on?" want":""}" data-act="gnoff" data-v="${k}" ${no?"disabled":""}>${gnPic(k)}<span><b>${o.n}</b><small>${o.d}</small></span><em>${on?"已摆上":o.s?`持有 ${h}`:fmt(o.c)}${hb&&!no&&gnTb(k)>0?` <i class="gnhh">♥+${gnTb(k)}</i>`:""}</em></button>`;},hb=!used&&S.sulk!==1&&(S.tb||0)<ghCap(G);
    b=`<p class="gnw">${S.sulk===1?"芭蕉娘娘在闹别扭，先把拳馆功德恢复到45":wk==null?"":`下一个鬼夜：${S.wd!=null?GH_WANDER[S.wd][1]:S.kn[S.nk]||S.om&&S.om[S.nk]?GH_NAME[S.nk]:"还不知道谁会来"} · 约 ${wk} 周`}</p><div class="gnpl">${pl}</div>
     <div class="gnl of">${Object.keys(GN_OFF).filter(k=>!GN_OFF[k].s||S.it[k]||S.pl.includes(k)).map(row).join("")}</div>`;}
  else if(t==="s"){const T=gnTk(G),nx=GH_SLV[lv+1];
    b=`<p class="meta">她每晚偷看我们训练。拳馆变强，她也会自己变强</p>${bar("拳",a.punch||0)}${bar("腿",a.kick||0)}${bar("膝肘",((a.knee||0)+(a.elbow||0))/2)}${bar("防守",((a.guard||0)+(a.counter||0))/2)}${bar("韧性",((a.stamina||0)+(a.dur||0))/2)}
     ${lv?(nx?`<div class="ghup"><div><b>神龛 Lv.${lv} ▸ ${nx.n}</b><small>${nx.d}</small></div><button class="btn primary" data-act="ghslvup" ${G.cash<nx.c?"disabled":""}>强化 ${fmt(nx.c)}</button></div>`:`<p class="meta">神龛 Lv.5，已满级</p>`):""}
     <h3>她的招式</h3><div class="gnl two">${GN_AUTO.map(([k,v])=>{const m=GH_TREE.find(q=>q.k===k),on=T[k];return `<div class="gnv${on?" on":""}"><b>${m.n}</b><small>${on?m.d:`Lv.${v}`}</small></div>`;}).join("")}</div>`;}
  else{const own=GN_COL.filter(k=>S.it[k]),rel=Object.keys(GN_REL).filter(k=>S.it[k]);
    b=`${["tani",...GN_KS].map(k=>{const w=S.kn[k]||0,on=k==="tani"||w||S.om&&S.om[k];return `<div class="gnk2${on?"":" no"}"><b>${on?GH_NAME[k]:"???"}</b>${k==="tani"?"":`<em>${S.fr[k]?"已成朋友":`已赢 ${Math.min(3,w)}/3`}</em>`}${on?`<p>${GN_BOOK[k][0]}</p><p class="v">${GN_BOOK[k][1]}</p>${w?`<p class="t">${GN[k].tip}</p>`:""}`:""}</div>`;}).join("")}
     <h3>收藏品 ${own.length+rel.length}/${GN_COL.length+4}</h3><div class="gncol">${own.map(k=>`<div>${gnPic(k)}<small>${GN_SHOP[k].n}</small></div>`).join("")}${rel.map(k=>`<div>${gnPic(k)}<small>${GN_REL[k]}</small></div>`).join("")||(own.length?"":"<p class=\"meta\">在凌晨三点的鬼市购买，只在鬼赛结束后开张</p>")}</div>`;}
  return `<div class="gnm">${head}${b}</div>`;}
Object.assign(ACT,{ghshrine:()=>{if(!gnHas(G))return;UI.modal={type:"ghshrine"};UI.gnTab="o";AU.sfx("ui");render();},gntab:d=>{UI.gnTab=d.v;AU.sfx("ui");render();},
 gnoff:d=>{const S=gnSt(G),k=d.v,o=GN_OFF[k];if(!o||S.pl.includes(k)||S.pl.length>=3&&gnAsk(S)!==k)return;if(o.s){if(!S.it[k])return;S.it[k]--;}else{if(G.cash<o.c)return;G.cash-=o.c;}if(S.pl.length<3)S.pl.push(k);
   if(S.giftW!==gameWeek(G)){S.giftW=gameWeek(G);const g=GH_GIFTS.find(q=>q.k===k)||{tb:4,m:2,r:["鬼市的稀罕物……你挺会挑嘛"]};S.tb=clamp((S.tb||0)+g.tb,0,ghCap(G));S.merit=clamp(S.merit+g.m,0,GH_MAX);S.gv=(S.gv||0)+1;if(gnAsk(S)!==k)toast(`${TANI}: “${pk(g.r)}”`);}if(gnAsk(S)===k){S.ask=null;S.askN=gameWeek(G)+6+Math.floor(Math.random()*4);S.tb=clamp((S.tb||0)+3,0,ghCap(G));S.sh=(S.sh||0)+2;toast(`${TANI}: “${GN_WISH[k][1]}” · 鬼贝 +2`);}try{AU.sfx("bell1");}catch(e){}save();render();}});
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
GSK.morphi=[{id:"g_mp_water",name:"七寺圣水洒",k:"atk",w:"punch"},{id:"g_mp_rice",name:"驱邪撒米",k:"atk",w:"elbow"},{id:"g_mp_chant",name:"念驱魔的经",k:"def"}];
GH_NAME.morphi=MP;TIER.mpduel={...TIER.dream,name:"驱鬼师来挑战"};TIER_BG.mpduel="bg_camp_night.webp";GH_SOUND.morphi="叮铃铃……叮铃铃……";
const MPS=(t,e)=>({n:"npc",who:MP,img:e?"morphi_"+e:"morphi",t});
const MP_AGAIN=[
 [N("佛日的夜晚，拳馆门前又传来铃声，驱鬼师阿变带着比上次更大的圣水钵回来了"),MPS("我去考艾的师父那里修行过了，这次绝对不会让你跑掉！","confident"),{tani:["又是你呀……妾身正要睡呢","neutral"]}],
 [N("半夜一点，小小的米粒打在房间窗户上，叩、叩、叩"),MPS("起来！经理，我又来挑战芭蕉娘娘了，叫她出来","confident"),{tani:["又是那个驱鬼的，他没有别的工作吗","angry_smile"]}],
 [N("练习结束后，驱鬼师阿变从太阳下山前，就蹲在芭蕉丛旁边等着，放了两串香蕉"),MPS("这不是供品！是用来引诱……不是，是带来打招呼的，今晚，再比一场吧","confident"),{tani:["……香蕉妾身就收下了，你呢，上拳台吧","smile"]}],
 [N("雨刚停，驱鬼师阿变踩着泥巴走进拳馆，穿着左右颜色不一样的拖鞋"),MPS("不准看我的脚！之前的，从你这里逃走的时候两只都弄丢了，今晚是来要回来的！","confident"),{tani:["嘻嘻，你的鞋子啊，喏，挂在那棵芭蕉树上呢，打赢妾身，就自己去拿吧","angry_smile"]}]];
const MP_SHRINE=[N("驱鬼师阿变在神龛前合掌了好久，然后慢慢地卷起袖子"),MPS("有神龛，就得有试炼，让我来看看，这间拳馆的守护神有多少本事","confident"),{tani:["来到神龛，拜一拜回去就好了，为什么要卷袖子呀","smile"]}];
const MP_LOSE=["圣水用完了！刚才的不算！下次我把整个水缸搬来！","等等！米受潮了，因为今天下雨，不算，不算！","哪有踢得比选手还重的鬼啊……我先回去，重新来过","认输了……不过，只有今晚哦！"];
const MP_FLEE=["驱鬼师阿变抓起钵跑出拳馆，又留下了一只拖鞋","驱鬼师阿变拼命逃走，逃到腰布都掉了，回来捡起来，又跑了","护身铃的声音叮铃铃地远去，最后听不到了"];
const MP_TWIN=["嘻嘻嘻，那个人的圣水凉凉的，很舒服呢","你给的指示，比想象中好呢，下次也站在妾身的角落吧","那个人一定还会再来，妾身知道……也好，反正刚好无聊"];
const MP_WIN=["看到了吧！我的法术是真的！明天我要去告诉整个市场","哈哈哈，芭蕉精灵也不过如此嘛！……不要用那种眼神看我"];
const MP_TLOSE=["只是想睡而已！明天晚上会强得多","……输给绑发髻的男人这种事，不准告诉任何人哦","下次妾身会认真的，你也要喊得更大声"];
const ghMpDue=G=>{const S=ghSt(G);if(!S.on||S.pendShrine||S.sulk===1)return false;const w=gameWeek(G);if(w-(S.wakeAbs||0)<4)return false;return !!S.alt&&w-(S.mpdW??-99)>=(S.mpd?17:6);};
function ghMp(done){const S=ghSt(G),R=roster(G).filter(f=>!f.injury).sort((a,b)=>ovr(b.a)-ovr(a.a)),ref=R[0];if(!ref){done();return;}
  const n=S.mpd=(S.mpd||0)+1;S.mpdW=gameWeek(G);save();const W={live:1};
  const tl=([t,m])=>TN(t,m),open=n===1?[N("晚上十一点，拳馆门前传来叮铃铃的护身铃声，一个头发花白、绑着发髻的男人，拿着圣水钵站在路灯下"),
     MPS("这里是诗里猜拳馆吧，我是驱鬼师阿变，听说这里的芭蕉精灵在吓拳馆的孩子","confident"),
     S.mp?MPS("上次只是稍微失手而已，左脚的鞋子也还没还我，今晚我是来讨回名誉的","confident"):MPS("今晚我免费帮你们驱鬼，不收钱……只要在市场帮我打响名声就行了","confident"),
     N("明明没有风，整片芭蕉丛的叶子却同时摇了起来"),TN("都这么晚了，是谁在妾身的芭蕉丛前面大喊呀","angry"),
     MPS("出来了！芭蕉娘娘，我要跟你一对一决斗，输的人离开这间拳馆","confident"),
     TN("哼……好呀，那边的你，站在妾身的角落，喊出指示吧，跟活着的人打，妾身还是第一次呢","angry_smile")]
   :(S.shrine&&n%2===0?MP_SHRINE:MP_AGAIN[(n-2)%MP_AGAIN.length]).map(x=>x.tani?tl(x.tani):x);
  const intro=[...open,N(`🔔 驱鬼师阿变来决斗 第${n}次 · 芭蕉娘娘已赢 ${S.mpW||0} 次`),
   {choice:[{t:"站在芭蕉娘娘的角落，喊出指示（自己操作）",fx:()=>{W.live=1;}},
     {t:"站远一点看（只看结果）",fx:()=>{W.live=0;},then:[N("你从柱子后面看着，水花声和香蕉叶互相拍打的声音，持续了好一阵子……")]}]}];
  const qid=ghFoe(G,"morphi",ref),o=G.F[qid],m0=S.merit,d=Math.min(.6,.12*(n-1))-(m0<25?1.2:m0<45?.5:m0>=70?-.5:0); /* he is no ghost: camp merit does not feed him */for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+d,3,19.8);o.name=MP;
  let a=null;const clean=()=>{delete G.F[qid];if(a)delete G.F[a];};
  const end=win=>{clean();const S2=ghSt(G);if(win){S2.mpW=(S2.mpW||0)+1;G.cash+=1000;S2.tb=clamp((S2.tb||0)+3,0,ghCap(G));S2.merit=clamp(S2.merit+1,0,GH_MAX);}save();
    const steps=win?[MPS(pk(MP_LOSE),"scared"),N(pk(MP_FLEE)),TN(pk(MP_TWIN),"smile"),
        ...(S2.mpW===3?[MPS("……我承认，你是我遇过最强的守护神，不过，在我赢之前，不管几次都会来的！","confident"),TN("那妾身等你……别忘了带香蕉哦","shy")]:[]),
        N("💚 与芭蕉娘娘的亲密度 +3 · 🪷 拳馆功德 +1 · 捡到驱鬼师掉的钱 ฿1,000")]
      :[MPS(pk(MP_WIN),"confident"),N("驱鬼师阿变像个赢家一样走出拳馆……然后在大门口被芭蕉根绊倒，脸朝下摔了一跤"),TN(pk(MP_TLOSE),"angry"),
        N("没有人受伤，也没有人发烧，只有芭蕉娘娘，闹了一整晚的别扭")];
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
const TS_GAP=4,LV="卖炸香蕉的阿姨",tsOK=(G,n,at,more)=>{const S=ghSt(G);return S.on&&S.shrine&&(S.tb||0)>=at&&(n===1||G.seen["gh_ts"+(n-1)])&&gameWeek(G)-(S.tsW??-99)>=TS_GAP&&gameWeek(G)-(S.lastAny??-99)>=1&&(!more||more(S));},
 TSEND=n=>({inject:G=>{const S=ghSt(G);S.tsW=gameWeek(G);S.tb=clamp((S.tb||0)+2,0,ghCap(G));return [N("💚 与芭蕉娘娘的亲密度 +2")];}});
EVENTS.push(
 /* 1 · funny · Kru Daeng's chanting */
 {id:"gh_ts1",look:"casual",bg:"camp_night",pri:2,when:G=>tsOK(G,1,15),steps:[
  N("晚上九点，丹师傅像往常一样，在芭蕉娘娘的神龛前念经，低沉的声音响遍整个拳馆"),
  C("伊迪比梭，帕嘎哇……阿拉汉……三玛……三玛……"),N("丹师傅卡住了，皱起眉头，后面的想不起来"),
  TN("……三玛三菩陀","neutral"),C("三玛三菩陀！谢啦……"),
  N("丹师傅僵了三秒，然后慢慢地转过头来看你"),C("刚才的……是你告诉我的吧？"),MY("我一直都只是站在这里啊，师傅"),
  C("……"),N("丹师傅用比平常快两倍的速度，大三倍的声音，把剩下的经念完了"),
  TN("那个人每天晚上都漏掉那一句，妾身已经忍不住了","angry_smile"),MY("明天他一定会带经书来"),
  TN("很好！还有，跟他说走音也没有关系，妾身喜欢听","smile"),TSEND(1)]},
 /* 2 · funny · Mor Phi Plian comes to "save" the manager */
 {id:"gh_ts2",look:"casual",bg:"camp_day",pri:2,when:G=>tsOK(G,2,30),steps:[
  N("快中午的时候，驱鬼师阿变背着布袋来到拳馆，表情难得地认真"),
  {n:"npc",who:MP,img:"morphi_confident",t:"那边那位！昨晚我帮你算了一卦，有个女鬼缠在你身边，缠得牢牢的"},
  MY("是穿绿衣服、喜欢红色汽水的女人吧"),{n:"npc",who:MP,img:"morphi",t:"……你怎么知道"},
  MY("因为昨晚，我也听她抱怨白蚁抱怨了两个小时"),
  {n:"npc",who:MP,img:"morphi_confident",t:"太危险了！得做断缘的仪式，抓三把咒米……"},
  N("阿变的布袋轻飘飘的，伸手进去，拿出来的是一串香蕉"),
  {n:"npc",who:MP,img:"morphi_scared",t:"米跑哪去了！！是谁把它变成香蕉的！"},
  TN("咒米啊，妾身拿去喂附近的鸡了，养得很肥呢","angry_smile"),
  {n:"npc",who:MP,img:"morphi_scared",t:"……这只鬼，不用断也罢，我断不了，改成由我来跟这间拳馆断缘好了"},
  N("驱鬼师阿变快步离开了，不过，那串香蕉，他没有忘记带走"),TSEND(2)]},
 /* 3 · community · the banana-fritter vendor and the missing bananas */
 {id:"gh_ts3",look:"casual",bg:"market_morning",pri:2,when:G=>tsOK(G,3,45),steps:[
  N("佛日早上，你去寺庙旁边的早市，常去的那家卖炸香蕉的阿姨向你招手"),
  {n:"npc",who:LV,img:"vendor_red",t:"泰拳馆的老板！最近啊，每到佛日，我的香蕉就会少一串，谁拿走的，没有人看到"},
  {n:"npc",who:LV,img:"vendor_red",t:"可是到了早上，篮子旁边会放着零钱，是非常旧的钱，也看不出是哪个年代的"},
  MY("……到现在为止的香蕉钱，我来付"),{n:"npc",who:LV,img:"vendor_red",t:"为什么是老板付啊？又不是老板拿走的"},
  MY("因为我认识拿走的人，她……白天不太方便出来买东西"),
  N("那天晚上的神龛，放着两串香蕉，其中一串贴着纸条，“老板的份　钱已付清”"),
  TN("妾身有好好付钱！那些零钱，是第一间拳馆开张的时候捡到的，比香蕉值钱多了","angry"),
  MY("现在，那种钱已经不能用了"),TN("……真的吗？那从现在起，要用什么付才好呀","shy"),
  MY("我帮你付吧，每个月一串，在佛日"),TN("……那妾身，就欠你一笔债了呢，鬼的债是一定要还的，该用什么还好呢","smile"),TSEND(3)]},
 /* 4 · gentle · Luang Pho on people and spirits */
 {id:"gh_ts4",look:"casual",bg:"temple",pri:2,when:G=>tsOK(G,4,60,S=>S.th>=3),steps:[
  N("佛日下午，你在寺庙帮忙洗钵，在菩提树下休息的龙婆，叫你一起坐下"),
  {n:"npc",who:LP,img:"luangpho",t:"你每天晚上都坐在那座神龛呢，贫僧在行禅的时候，看得到手电筒的光一闪一闪的"},
  MY("会被您骂吗，龙婆"),
  {n:"npc",who:LP,img:"luangpho",t:"为什么要骂？人跟鬼当朋友，也没有什么不好，只要不互相折磨"},
  {n:"npc",who:LP,img:"luangpho",t:"不过，有一件事要告诉你，鬼会留在这世上，是因为被某样东西牵住了，有的被愤怒牵住，有的被挂念牵住"},
  {n:"npc",who:LP,img:"luangpho",t:"你的芭蕉娘娘，以前是被寂寞牵住的，现在看来……好像是被别的东西牵住了"},
  MY("别的东西，是什么呢？"),{n:"npc",who:LP,img:"luangpho",t:"那就去问她本人吧，贫僧是和尚，不是媒人啊"},
  N("那天晚上，你在神龛把这件事告诉了芭蕉娘娘"),TN("龙婆，说了那种话……","shy"),
  TN("妾身不回答！快去睡，明天早上，孩子们还要练习呢","angry"),
  N("回房间的路上，你回头一看，神龛的绿光还没有熄灭，就像有人，一个人在微笑一样"),TSEND(4)]},
 /* 5 · sweet · a blackout in the rain */
 {id:"gh_ts5",look:"casual",bg:"camp_rain",pri:2,when:G=>tsOK(G,5,80,S=>S.th>=3),steps:[
  N("晚上十一点，暴风雨来了，全村停电，你拿着手电筒出去看拳馆的屋顶，雨大到看不见前面"),
  N("手电筒闪了两下，熄灭了"),
  N("这时，身边慢慢亮起柔和的绿光，看得见脚下的路了"),
  TN("你又买了便宜的手电筒呢","angry_smile"),MY("……会淋湿的，为什么要出来？"),
  TN("鬼不会淋湿的，雨只会穿过身体……不过，你淋湿了","neutral"),
  N("芭蕉娘娘摘下芭蕉丛里最大的一片叶子，举在你头上。一片香蕉叶，对两个人来说，宽度刚刚好"),
  TN("小心脚下，那里很滑","shy"),N("屋顶全部看过了一遍，回去的路上，雨明明变大了，两个人却走得比来的时候还慢"),
  MY("谢谢你"),TN("……不用谢，你是妾身的人，妾身当然要照顾","shy"),
  N("电力在半夜一点恢复了，早上，那片香蕉叶靠在你的房门前，一点都还没有枯"),TSEND(5)]},
 /* 6 · funny + warm · the village rumour, after คู่บุญ */
 {id:"gh_ts6",look:"casual",bg:"camp_day",pri:2,when:G=>tsOK(G,6,90,S=>S.kb),steps:[
  N("丹师傅走进办公室，关上门，在对面坐下，表情像大比赛之前一样严肃"),
  C("村里都在传，说诗里猜拳馆的老板，每天晚上都跟芭蕉树说话，还一个人在笑"),MY("……"),
  C("卖青木瓜沙拉的说，她看到你把红色汽水递给芭蕉树，然后就少了一半"),
  C("所以我跟大家说了，你是在练广播剧，剧名叫《芭蕉丛之恋》，结局很悲伤的那种"),
  MY("师傅什么时候变得这么会编故事了？"),C("从你爷爷跟同一棵树说话的时候开始，我替你爷爷编故事，编了四十年"),
  N("丹师傅站起来，在门口停下了脚步"),
  C("……傍晚，我也去供一杯红色汽水，帮我跟她说，谢谢她看顾拳馆"),
  N("那天晚上的神龛，有两杯红色汽水，一杯是你的，另一杯贴着字迹潦草的纸条，“丹 敬上”"),
  TN("你们师傅，一直都知道吗……","shy"),TN("这是妾身这一百年来最害羞的一次！……不过，汽水很好喝呢","smile"),TSEND(6)]});
/* v1.91.595 (Man: "the ghosts' lines after a fight" — a krahang was talking about his mother watching the live stream): every ghost has its own parting words, in the bubble over the ring.
   chief = the last one of a procession · big_* = the once-a-year ones. The green banana grove (bg_dream) is the ordinary ghosts' ring, the red ones only for these two. */
const GH_BUB={
 krasue:{lose:["我的头发缠在围绳上了！谁来帮我解开！","我只有一颗头，打哪儿都是打脸啊！","我认输，认输。我没有手可以合十，点个头代替吧","我的光灭了……借个手电筒让我回家吧","打输了好饿，你们拳馆的厨房还剩什么吃的吗"],win:["咯咯……我连一个拳头都没有，还是赢了你","踢得再高也够不着我，咯咯","赢了，先吃饭吧。厨房在哪边？","先别开灯，我正发着好看的光呢"],draw:["平手？那我就飘在这儿等下一晚"]},
 krahang:{lose:["我的簸箕破了个洞！今晚我怎么飞回去啊","簸箕的主人要是知道它破了，我肯定得再死一回","啪嗒……啪嗒……哎哟，翅膀扭了，有药膏吗","是风太大！我自己没站稳，跟你没关系","我的杵掉哪儿了……让我收拾一下，自己会飞走"],win:["啪嗒啪嗒！你还没看清我从屋顶下来吧","我就两个簸箕一根杵，照样赢你","我赢了！今晚绕着拳馆屋顶飞一圈给你看","谁家有米要扬？我心情好，免费帮忙"],draw:["平手……那谁先上屋顶谁赢，怎么样？"]},
 mabong:{lose:["嘶……我的腿软了，四条全软了","我掉了一只蹄铁，不然才不会输！","嘶！我只是跑过了头，不是掉下擂台","输就输吧，要是赛跑，你绝对追不上我","给我一把草……不对，给我一杯水"],win:["嘶嘶！你只看见我扬起的灰吧","一只蹄子就够了，另外三只还没用呢","先去练练跑步，再来跟马打","你看，我的鬃毛都没乱，嘶！"],draw:["嘶……平手。要不绕拳馆跑一圈定胜负？"]},
 phiphong:{lose:["嗅嗅……我的鼻子！你碰到电灯开关了！","谁开电扇把我的味道吹走了！这不公平！","输就输吧，但让我带碗发酵鱼回家","你整场都憋着气打？……我很受伤的","让我先吃只青蛙，等会儿自己起来"],win:["嗅嗅……刺眼吧？下次戴副墨镜来","闻到我就晕了吧？我还没用力呢","赢了！快舀发酵鱼来庆祝！","我的光比擂台的灯还亮，看见没？"],draw:["平手……嗅嗅。那发酵鱼一人一半"]},
 chief:{lose:["撤！整队都撤！","当了一百年头目，今晚头一回在手下面前输","小的们！…都跑哪儿去了"],win:["看见没，小的们，这间拳馆的主人也不过如此","走，今晚整间拳馆随便吓！","排好队！咱们要像赢家一样回家"],draw:["平手……谁说出去就赶出队伍"]},
 big_krahang:{lose:["我绕着这座寺飞了几百年，从没落过地……直到今晚","这簸箕在你出生之前就编好了…今晚却碎了","风停了…我从没听过这样的寂静"],win:["抬头看清楚，那不是云，是我的翅膀","这个区的每一座屋顶，我都落过脚","刚才的风声…是我在笑"]},
 big_mabong:{lose:["我的蹄声停了……今晚七个村子都能睡个好觉","从没有人追得上我…可你没有追，你站在那里等","够了…我的腿几百年前就想歇歇了"],win:["跑吧……我让你先跑","听见身后的蹄声了吗…我已经在你前面了","别眨眼，我已经跑过去三趟了"]},
 big_krasue:{lose:["一千年了，今晚我才头一次觉得疼……","我的光头一回暗了下来…别告诉别的村子","帮我把灯关了…今晚我也想睡一觉"],win:["别闭眼……我就在那里等着","你一路跟着的那道光…就是我","一千年了，我还没吃饱"]},
 big_phiphong:{lose:["整片田野的火都灭了……从来没人做到过","我的气味没了…只剩雨后泥土的味道","把我的火灭了，那就摸黑回家吧"],win:["要是在田里看见光，千万别跟过去……那就是我","这片田野里只有一盏光…你以为是谁点的","憋着气吧…我比你更能等"]},
 big:{draw:["还没完……我可以再等一百年","天快亮了…算你走运"]},
 tani:{lose:["妾身的披肩全皱了！你得帮妾身熨平","妾身的头发全乱了！谁教你这么打的"],win:["嘻嘻，一片芭蕉鞘就够了","醒了别忘了去跟妾身的树道歉"],draw:["平手？那今晚就各睡各的吧"]},
 morphi:{lose:["等等等等！让我先翻翻书！","我的咒语只念错了一个字而已！","我的腰布要掉了！先停，先停！"],win:["看见没！七座寺的圣水可是真货！","我赢了！……我是真的赢了吧？"],draw:["平手？那这次的谢礼收一半就好"]}};
{const _p=postBubble,last={};postBubble=function(op,res,seed){if(op&&op.grp==="ghost"){const big=op.gn&&op.gn.k2,k=big?"big_"+op.kind:/^boss_/.test(op.sprite||"")?"chief":op.kind,L=(GH_BUB[k]||{})[res]||(big?GH_BUB.big[res]:null);
  if(L){let i=Math.abs(seed|0)%L.length;if(L.length>1&&last[k+res]===i)i=(i+1)%L.length;last[k+res]=i;return L[i];}}return _p.apply(this,arguments);};}

try{window.GHX={ghMp,ghMpDue,ghAlly,ghFoeT:ghFoe,ghSt,ghAdd,ghHaunt,ghFight,ghStory,ghWeekly,ghHauntDue,ghReady,ghOther,ghOtherDue,ghOddPlay,ghTalk,TT,TH,gnMind,gnVisit,gnVisitPlay,gnHas,GN_WISH,GN_THX,TT0,ghYear,ghDuel,ghOddDue:ghOdd,ghGoal,ghCap,ghWave,ghWaveDue,gnSt,gnPlan,gnLv,gnBout,gnNight,gnBoss,gnShop,gnFree,gnFirst,gnTk,gnBossDue,GN,GN_OFF,GN_SHOP,GH_BUB,ghTk,ghSlv,ghShrineHTML,GH_TREE,GN_AUTO,GN_COL,GN_REL,GN_BOOK,GN_KS,GN_HI,GN_IDLE,GH_NAME,GH_WANDER,GH_SLV,GN_LV,gnAsk,gnStats,gnCost,gnStock,gnTb,ghSub,gnDone:()=>UI.gnDone};}catch(e){}
})();
