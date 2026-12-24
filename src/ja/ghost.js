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
{const _fs=fightStart;fightStart=function(q){_fs(q);try{if(UI.fight&&UI.fight.b&&UI.fight.b.dream)AU.startMusic("ghost");}catch(e){}};}
const TANI="ナーン・ターニー",LP="ルアンポー",MP="悪霊祓いのプリアン";
const TN=(t,img)=>({n:"npc",who:TANI,img:"tani_"+(img||ghMood(G)),t}),N=t=>({n:"nar",t}),C=t=>({n:"coach",t}),MY=t=>({n:"me",t});
const GL=(id,f,t,l)=>({n:id,f,l:l||"casual",t});

/* ---------- ghost fighters ---------- */
Object.assign(QK,{
 tani:{fst:"counter",name:"ナーン・ターニー（夢の中）",sprite:"tani",lvl:0,tilt:{speed:1.5,kick:1.5,foot:1,counter:1,dur:-1,power:-.5},color:"#3f8a4f",grp:"ghost"},
 krasue:{fst:"pressure",name:"クラスー",sprite:"krasue",lvl:.3,tilt:{speed:2,elbow:1.5,dur:-2,clinch:-1.5},color:"#b04fd0",grp:"ghost"},
 krahang:{fst:"footwork",name:"クラハン",sprite:"krahang",lvl:.3,tilt:{speed:1.5,kick:2,foot:1.5,power:-1},color:"#8a5a2b",grp:"ghost"},
 mabong:{fst:"power",name:"ピーマーボン",sprite:"mabong",lvl:.5,tilt:{power:2,kick:2,dur:1.5,iq:-1.5,guard:-1},color:"#3c3550",grp:"ghost"},
 phiphong:{fst:"inside",name:"ピーポーン",sprite:"phiphong",lvl:.4,tilt:{clinch:2,knee:1.5,power:1,foot:-1.5},color:"#d0602a",grp:"ghost"}});
const GSK={tani:[{id:"g_t_leaf",name:"バナナの葉のビンタ",k:"atk",w:"kick"},{id:"g_t_sabai",name:"絹の布で巻きつけ",k:"def"},{id:"g_t_lol",name:"真夜中のクスクス笑い",k:"atk",w:"elbow"}],
 krasue:[{id:"g_k_fly",name:"飛ぶ生首の体当たり",k:"atk",w:"elbow"},{id:"g_k_glow",name:"内臓のちらつく光",k:"def"}],
 krahang:[{id:"g_h_fan",name:"ざるの風打ち",k:"atk",w:"kick"},{id:"g_h_fly",name:"屋根へ飛んで逃げる",k:"def"}],
 mabong:[{id:"g_m_hoof",name:"ひづめのキック",k:"atk",w:"kick"},{id:"g_m_neigh",name:"ヒヒーンと威嚇",k:"rec"}],
 phiphong:[{id:"g_p_light",name:"目を照らす鬼火",k:"def"},{id:"g_p_grab",name:"生臭い首相撲",k:"atk",w:"knee"}]};
TIER.dream={name:"夢の中で幽霊と戦う",win:0,lose:0,rep:0,off:1};
TIER_BG.dream="bg_camp_night.webp";
/* the ghost is as strong as the fighter she meets, a little stronger when the camp's merit is low */
function ghFoe(G,kind,f){const K=QK[kind],S=ghSt(G),adj=(S.merit<25?1.2:S.merit<45?.5:S.merit>=70?-.5:0)-(kind!=="tani"&&S.shrine?.6:0),t=Math.min(19.2,qTarget(G,f.id)+adj+(K.lvl||0)),rng=mulberry32((G.seed^0x6a05)+gameWeek(G)*31+kind.length);const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,19.5);
  const id="q_ghost_"+kind;const o=baseFighter(id,{name:K.name,full:K.name,div:"X",camp:"quest",color:K.color,potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(Q_VET_MAX,short).toFixed(2);}
  o.sprite=K.sprite;o.kind=kind;o.grp="ghost";o.fstyle=K.fst;o.nlsk=(GSK[kind]||[]).slice(0,S.merit<30?3:2);o.lvl=clamp(Math.round(t-6),1,10);o.fatigue=0;o.morale=80;G.F[id]=o;syncFighterAges(G);return id;}

/* ---------- merit sources ---------- */
const GH_ACT={
 bigmerit:{name:"ジムにお坊さんを招いて大きなタンブン",desc:"ジムの功徳 +16 · 全員の士気 +4",cost:8000,merit:16},
 phapa:{name:"近くのお寺の寄進の列に加わる",desc:"ジムの功徳 +12 · 名声 +0.3",cost:4000,merit:12,gap:6},
 kathin:{name:"カティン祭（僧衣を贈る儀式）の主催者になる",desc:"ジムの功徳 +30 · 全員の士気 +6 · 名声 +1（年1回、雨安居明け）",cost:20000,merit:30,win:GH_KATHIN,yearly:1},
 ordain:{name:"夏の少年僧の出家を主催する",desc:"ジムの功徳 +24 · 名声 +1（年1回、4月頃）",cost:15000,merit:24,win:GH_ORDAIN,yearly:1},
 morphi:{name:"悪霊祓いを雇って儀式をしてもらう",desc:"幽霊がしばらく静かになる…儀式がうまくいけば（保証なし）",cost:6000,merit:0},
 shrine:{name:"バナナの木立の横にナーン・ターニーの祠を建てる",desc:"祠はずっと残る · ナーン・ターニーがジムを守り、宝くじのヒントをくれ、選手が強くなる",cost:60000,merit:5},
 offer:{name:"ナーン・ターニーの祠にお供えをする",desc:"ジムの功徳 +4 · ナーン・ターニーのごきげんアップ",cost:300,merit:4}};
const ghActOpen=(G,k)=>{const S=ghSt(G),A=GH_ACT[k];if(!S.on)return false;S.done=S.done||{};
  if(k==="morphi")return !S.shrine;if(k==="shrine")return S.shrineOK&&!S.shrine;if(k==="offer")return !!S.shrine;
  if(A.win&&!ghIn(G,A.win()))return false;if(A.yearly&&S.done[k]===(G.season||1))return false;if(A.gap&&S.done[k+"Abs"]!=null&&gameWeek(G)-S.done[k+"Abs"]<A.gap)return false;return true;};
for(const k of Object.keys(GH_ACT)){const A=GH_ACT[k];CAMP_ACTIONS["gh_"+k]={name:A.name,desc:A.desc,cost:A.cost,get hidden(){return typeof G==="undefined"||!G||!ghActOpen(G,k);}};}
const GH_MERIT_ACTS={merit:6,waikhru:10};
{const _d=doCampAction;doCampAction=function(G,k){const note=_d(G,k);if(note==null)return note;const S=ghSt(G);let add="";
  if(GH_MERIT_ACTS[k]){ghAdd(G,GH_MERIT_ACTS[k]);if(S.on)add=` · ジムの功徳 +${GH_MERIT_ACTS[k]}`;}
  if(k.startsWith("gh_")){const kk=k.slice(3),A=GH_ACT[kk],R=roster(G);S.done=S.done||{};S.done[kk]=G.season||1;S.done[kk+"Abs"]=gameWeek(G);if(A.merit)ghAdd(G,A.merit);
    if(kk==="bigmerit"){R.forEach(f=>f.morale=clamp(f.morale+4,0,100));add="お坊さんたちがジムで昼の食事をとった。クルー・デーンは長く横座りしすぎて足がしびれたけれど、みんな一日中笑顔だった";}
    if(kk==="phapa"){G.rep+=.3;add="みんなで寄進の木をかついで行列した。カティの長太鼓は最初から最後までずれていたけれど、みんな楽しそうだった";}
    if(kk==="kathin"){G.rep+=1;R.forEach(f=>f.morale=clamp(f.morale+6,0,100));add="シリチャイジムのカティンの行列は五百メートル近くも続き、村中の話題になった";}
    if(kk==="ordain"){G.rep+=1;add="お寺の子ども三人が、夏の少年僧になった。髪をそられて泣いていたのに、お経を覚えたら満面の笑みになった";}
    if(kk==="morphi"){const ok=Math.random()<.55;S.mp=(S.mp||0)+1;if(ok){S.calm=gameWeek(G)+6;add="悪霊祓いのプリアンがバナナの木立の周りで剣の舞を踊り、聖水をまいて、クルー・デーンをずぶ濡れにした。その夜は、しんと静かだった…少なくとも、しばらくの間は";}
      else{S.mpFail=1;add="悪霊祓いのプリアンは儀式の途中で、ゆで鶏を持ったままジムから逃げ出した。片方だけの靴を残して";}}
    if(kk==="shrine"){S.shrine=gameWeek(G);S.pendShrine=1;add="緑に塗った小さな木の祠。バナナの木には三色の絹布を巻いた。最初に線香をあげたのはクルー・デーンだった";}
    if(kk==="offer"){S.tb=clamp((S.tb||0)+2,0,ghCap(G));add="祠の前に、ココナッツ団子とバナナと赤いジュースを供えた。風がバナナの葉をそっと揺らす。まるで誰かがうなずいたように";}
    return add+(A.merit?` · ジムの功徳 +${A.merit}`:"");}
  return note+add;};}
/* the merit bar sits on top of the camp-activity list once Tani is awake */
{const _h=campActsHTML;campActsHTML=function(){const h=_h();if(typeof G==="undefined"||!G||UI.modal.pick)return h;const S=ghSt(G);if(!S.on)return h;
  const m=S.merit,lab=m>=70?"功徳の加護":m>=45?"おだやか":m>=25?"少し不気味":"ジム中が鳥肌";
  return h.replace("</h2>",`</h2><div class="ghbar" title="ジムの功徳"><span>🪷 ジムの功徳</span><i><b style="width:${m}%"></b></i><em>${m} · ${lab}</em></div>`);};}

/* ---------- Tani wakes up ---------- */
const ghReady=G=>{try{return G.week>=6&&roster(G).length>=4&&students(G)>=15&&facTotal(G)>=8;}catch(e){return false;}};
EVENTS.push({id:"gh_wake",look:"casual",bg:"camp_night",pri:6,when:G=>!ghSt(G).on&&ghReady(G),steps:[
 N("今のシリチャイジムは、これまででいちばんにぎやかだ。部屋は満室、教室には毎日夕方、子どもたちがミットを蹴りに来る。そしてジムの裏のバナナの木立は…やっぱり毎日蹴られている"),
 C("バナナの木を蹴るのが本物だ！ワシが子どもの頃はサンドバッグなんてなかった。すねが木みたいに硬くなるまで蹴ったもんだ"),
 N("その夜は、一時から風がやんだ。コオロギも黙り、近所の犬は三回遠ぼえして、縁の下に逃げ込んだ"),
 GMON(),N("夢の中で目を開けると、体が動かない。ベッドの横に、緑の服の女が立っていた。髪は床まで届き、体は淡い緑に光っている"),
 TN("誰だい…わらわの…バナナの木を…蹴っているのは…","scary"),
 MY("（答えようとしたが、口が動かない）"),
 TN("毎日…毎日三百回も…しかもロイクラトンの時…わらわの葉で灯籠を作ったのは、誰だい！！","scary"),
 TN("三つも流して…一つは線香が曲がって立っておった…全部覚えておるぞ…","angry"),
 N("そして女は、あなたの胸の上に座った。五十キロのサンドバッグのように重い。夜中の三時に飛び起きると、枕は汗でびっしょりだった"),
 GMOFF(),{n:"nar",t:"― 次の日の朝 ―",bg:"camp",show:[]},
 C("ゆうべ、変な夢を見た。緑の服の女が、バナナの木のことでワシを叱りに来て…"),
 MY("…同じ夢を見ました、クルー"),
 C("……"),
 N("ジム中が三秒静まり返り、それからみんなが一斉に話し始めた。全員が同じ夢。違うのは、どれだけ長く上に座られていたかだけ"),
 C("そりゃナーン・ターニーだ！バナナの木の霊だ！毎日家を蹴って、おまけに葉っぱを川に流したんだぞ…こりゃ早くタンブンしねえと"),
 C("托鉢でも、ワイクルーでも、お寺への寄進でも、功徳になることなら何でもいい。ジムの功徳がたまれば、幽霊も落ち着く。もし減ったら…きっとまた来るぞ"),
 N("🪷「ジムの功徳」が解放 ― ジム活動で見られる。タンブンやワイクルー、大きな功徳の行事で増える。何もしないと少しずつ減っていく"),
 C("今夜からワシは寝る前にお経を唱える…毎晩だ。大声でな。隣の部屋のやつには、先に謝っておく"),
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
 [N("夜中の二時十五分。少しも風がないのに、バナナの葉がこすれ合う音で目が覚めた"),N("体が動かない。毛布は鉛のように重く、ベッドの足元に緑の影がしゃがんでいた")],
 [N("今夜のクルー・デーンはお経を半分まで唱えて、経本を開いたまま寝てしまった"),N("夢の中で、ロープの代わりにバナナの木に囲まれたリングに立っていた。審判は人間サイズのトッケイヤモリだ")],
 [N("夜中の三時、寝室にココナッツ団子の匂いが漂ってきた。夜中の三時に団子を作るのは誰だろう"),N("足の指も動かせない。長い髪が、天井からゆっくりと流れ落ちてきた")]];
const GH_TANI_LINE=[["さて…今夜は、バナナの木の家賃をもらいに来たよ","昨日もまた、わらわの木を蹴った者がおる…百十二回。数えたぞ！","タンブンはこれだけかい…線香の匂いが一本しかせぬよ"],
 ["また来たよ…会いたかったからではないぞ。そなたのジムの功徳が少ないからじゃ","この前わらわに負けたのでは足りぬのか。それとも、わらわが負けたのだったか…もう忘れたが、今日はもう一度じゃ！"],
 ["まだ怒っておるよ。ただ…ほんの少しだけ、ましになった","バナナの木立の前に赤いジュースを置いたのは誰だい…礼を言っているのではないよ。聞いただけじゃ"]];
const GH_ENTER={kati:"カティがくま柄のパジャマで夢のドアを破って入ってきた。「幽霊だって殴れます！マネージャーは下がってください！」",
 mali:"マリが夢に現れ、泣きながらガードを構えた。「マリ、世界でいちばん幽霊が怖いです…でも、マネージャーに触る人は許しません！」",
 rin:"リンがノートを持って夢に入ってきた。「科学的に、幽霊は存在しません…では、どうして私の脚は震えているんですか」",
 ploy:"プロイが夢の真ん中で腕を組んでいる。「うちのジムの人の眠りを邪魔しに来たの？リングに上がって。話はそこで」",
 fah:"ファーが大きなあくびをした。「ふん、幽霊？夜中の二時にファーを起こすなんて…まあいいわ。もう目が覚めた」",
 prod_B:"バイヨックが夢の中に直立して現れた。「マネージャーの夢に異常を検知。排除を開始する」そしてささやいた。「…冗談。私はロボットじゃない。でも、ファーが喜ぶから」",
 _:"{f}が目をこすりながら夢に入ってきた。「マネージャー…どうしてバナナの木のリングにいるんですか」"};
const GH_MORN={kati:{w:"ゆうべ、緑の服の幽霊と戦う夢を見ました。しかも勝ったんです！…マネージャー、どうしてそんな顔をしてるんですか。まさか、同じ夢を！？",l:"体がかっかします…ゆうべ、幽霊にバナナの葉で蹴られる夢を見て、起きたら熱が出てました。はくしょん！"},
 mali:{w:"マリも幽霊に勝つ夢を見ました！…でも試合中ずっと泣いてたので、起きたら枕がびしょびしょでした",l:"マリ…一晩中震えてました。緑の服の幽霊に負ける夢で、耳元でずっとクスクス笑われて…"},
 rin:{w:"何か…緑色のものに勝つ夢を見ました。夢とは、脳が記憶を整理しているだけで…そうですよね。そうですよね？",l:"熱があります。38.4度です。幽霊とは絶対に関係ありません…マネージャー、明かりをつけたままにしてもらえますか"},
 ploy:{w:"ゆうべ、幽霊に勝つ夢を見た…笑うのはやめて。怖がってなんかいなかったから",l:"…少し具合が悪いだけ。夢とは絶対に関係ない。誰にも言わないで"},
 fah:{w:"幽霊を蹴り飛ばして、マンゴーの木に引っかける夢を見た。楽勝。でも、起きたらなんでこんなに疲れてるの",l:"はくしょん！…ファーは幽霊に負けたんじゃない。かわいそうだから、勝たせてあげたの！"},
 prod_B:{w:"夢の記録：勝ち。相手はバナナの木立の方向へ退却…これからはバナナの木に気をつける。これは冗談じゃない",l:"…熱が出た。一週間休む。練習の予定はあとに回す"},
 _:{w:"ゆうべ、幽霊と戦う夢を見ました。しかも勝ちました。不思議ですね",l:"体が熱いです。ゆうべ、幽霊にバナナの葉でたたかれる夢を見て…"}};
const GH_CHEER={push:"「やっちまえ！幽霊にだって殴る顔はある！」と叫ぶ",counter:"お経を早口で唱えて応援する",range:"「近づけるな！あいつ、冷たいぞー！」と叫ぶ",
 clinch:"「組みつけ！」と叫び…考え直して「待った！組むな！」",defend:"「ガードを上げて！ついでに拝んでもいい！」と叫ぶ"};
const GH_CHEER_TANI=["「聞こえておるよ！」","「少し静かにしておくれ。今、かっこいいところなのだから」","「そなたの叫びは、先生のお経よりも調子っぱずれじゃ」","「ひひ、わらわをもっと大きな声で応援しておくれ！」"];
const GH_CHEER_BACK=["「わかってるーー！」","「マネージャー、ちょっと静かにして！」","「今お経なんて唱えないで！」","「聞こえてる！夢中に響いてる！」","（幽霊にたたかれながら、うなずいた）"];
function ghHauntDue(G,rng){const S=ghSt(G);if(!S.on||S.shrine)return false;if(gameWeek(G)-S.last<GH_CD)return false;if(S.calm&&gameWeek(G)<S.calm)return false;
  const R=roster(G).filter(f=>!f.injury);if(!R.length)return false;const p=S.merit<25?.55:S.merit<45?.38:S.merit<70?.22:.12;return rng()<p;} /* even at merit 100 she still drops by now and then */
function ghPickFighter(G){const R=roster(G).filter(f=>!f.injury);const named=R.filter(f=>GH_ENTER[f.id]);const L=named.length&&Math.random()<.8?named:R;return L[Math.floor(Math.random()*L.length)];}
function ghHaunt(done){const S=ghSt(G),f=ghPickFighter(G);if(!f){done();return;}S.last=gameWeek(G);S.haunts++;save();
  const nm=f.name,enter=(GH_ENTER[f.id]||GH_ENTER._).replace(/\{f\}/g,nm),open=GH_OPEN[S.haunts%GH_OPEN.length],tl=GH_TANI_LINE[Math.min(2,S.stage)];
  const steps=[...open,TN(tl[S.haunts%tl.length]),N(enter),MY("（助けたいのに、動くのは口だけ…なら応援するしかない）"),
   {choice:[{t:`応援する：${nm}全力で（夢の中の試合）`,fx:()=>{UI.ghGo={fid:f.id,live:1};},then:[TN("よし…上がっておいで！")]},
    {t:"早口でお経を唱えて、ぎゅっと目をつぶる（試合をとばして結果だけ見る）",fx:()=>{UI.ghGo={fid:f.id,live:0};},then:[N("お経が十七回目に入った頃、夢の中のドタバタという音が、少しずつ静かになっていった…")]}]}];
  ghPlay(steps,()=>{const go=UI.ghGo;UI.ghGo=null;if(!go){done();return;}ghFight(go.fid,go.live,done);},{bg:"dream_room",look:"casual"});}
/* with her shrine up, Nang Tani sometimes takes the dream fight herself — a little stronger than the fighter she stands in for */
function ghAlly(G,f){const K=QK.tani,t=Math.min(19.4,qTarget(G,f.id)+.8),rng=mulberry32((G.seed^0x7a11)+gameWeek(G));const a={};
  for(const [x] of ATTRS)a[x]=clamp(t+(K.tilt[x]||0)+(rng()*1.2-.6),3,19.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,19.5);
  const id="q_tani_ally",o=baseFighter(id,{name:TANI,full:TANI,div:"X",camp:"quest",color:K.color,potential:t+2,a});{const short=t-ovr(a);if(short>.05)o.vet=+Math.min(Q_VET_MAX,short).toFixed(2);}
  o.sprite="tani";o.kind="tani";o.grp="ghost";o.fstyle=K.fst;o.nlsk=GSK.tani.slice();o.lvl=clamp(Math.round(t-6),1,10);o.fatigue=0;o.morale=90;G.F[id]=o;syncFighterAges(G);return id;}
const GH_TANI_WIN=["田んぼまで蹴り落としておいたよ。礼はいらぬ…赤いジュースを持ってくるなら、礼を言ってくれてもよいがね","ふん！田舎の幽霊どもめ、このジムに主がおることも知らぬのか","ワニの尾打ち！…そなたの選手の練習を毎日見ておるから、技は全部覚えたよ"];
function ghFight(fid,live,done,kind,taniOn){kind=kind||"tani";const f=G.F[fid],qid=ghFoe(G,kind,f),gn=GH_NAME[kind]||"幽霊の",ally=taniOn?ghAlly(G,f):null;
  if(ally){const fin=win=>{const S=ghSt(G);delete G.F[qid];delete G.F[ally];if(win){S.wins++;S.tb=clamp((S.tb||0)+2,0,ghCap(G));}else S.merit=clamp(S.merit-3,0,GH_MAX);save();
      ghPlay([N(win?`ナーン・ターニーがくるりと回り、バナナの葉で打ちつけた。${gn}は闇の中へ吹き飛んで消えた`:`${gn}が大笑いし、ナーン・ターニーはよろめいてコーナーの柱にもたれた`),TN(win?GH_TANI_WIN[S.wins%GH_TANI_WIN.length]:"今夜のは思ったより強い…もう少しタンブンしておくれ。そうすれば力が出る",win?"angry_smile":"angry"),
        GMOFF(),{n:"nar",t:"― 次の日の朝 ―",bg:"camp",show:[]},GH_ENTER[f.id]?GL(f.id,"happy",`ゆうべ、ナーン・ターニーが戦ってくれる夢を見ました。相手は${gn}。すっごくかっこよかったです！誰も熱を出してません`):{n:"nar",t:`ジム中がすっきり目を覚ました。熱を出した人は一人もいない`}],done,{bg:"dream",look:"casual"});};
    if(!live){const F=quickFight(G.F[ally],G.F[qid],(G.seed^0xd2eb)+gameWeek(G)*13,GH_ROUNDS);fin(dmWinFrom(F)==="A");return;}
    const bk={id:"bdream"+gameWeek(G),a:ally,b:qid,week:G.week,tier:"dream",rounds:GH_ROUNDS,ev:1,dream:1,ctrl:ghCtrl(G,1),waiDone:true,bg:"bg_dream.webp"};ghCtrlToast(bk);
    try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;fin(!!(F&&F.result&&F.result.win==="A"));});return;}
  const fin=win=>{const S=ghSt(G);delete G.F[qid];let sick=0;if(win)S.wins++;else if(!S.sick&&((S.fy&&S.fy[G.season||1])||0)<GH_FEVER_MAX){sick=S.merit<20?2:1;S.fy=S.fy||{};S.fy[G.season||1]=(S.fy[G.season||1]||0)+sick;f.injury=Math.max(f.injury||0,sick);S.sick=f.id;G.log.push(`${f.name}幽霊の金縛りで発熱、練習を休む ${sick}週`);}
    if(win)S.merit=clamp(S.merit+1,0,GH_MAX);save();
    const T=kind==="tani",M=T?(GH_MORN[f.id]||GH_MORN._):(GH_MORN2[f.id]||GH_MORN2._),line=pk(win?M.w:M.l).replace(/\{f\}/g,f.name).replace(/\{g\}/g,gn);
    const steps=[...(T?[N(win?`${f.name}がバナナの葉を打ち払った。ナーン・ターニーは木立へ退き、クスクス笑いだけを残していった`:`${f.name}がバナナの木のリングに倒れた。ナーン・ターニーはクスクス笑い、冷たい風とともに消えた`),
      TN(win?"…今日は引いてやろう…負けたのではないよ。眠いだけじゃ":"ひひひ。たんとタンブンしてから、また挑んでおいで")]
      :[N(win?`${f.name}の一撃！${gn}がリングの外へ吹き飛んだ。声は${GH_SOUND[kind]}少しずつ遠ざかり、やがて静かになった`:`${gn}は大笑いして闇の中へ消えた。${f.name}はリングの真ん中に崩れ落ちた`),...(ghSt(G).shrine?[TN(win?"お行き！二度とこのあたりに姿を見せるでない":"間に合わなかった…今夜はわらわが、あの子に付き添ってやろう",win?"angry":"neutral")]:[])]),
      GMOFF(),{n:"nar",t:"― 次の日の朝 ―",bg:"camp",show:[]},
      GH_ENTER[f.id]?GL(f.id,win?"happy":"sad",line):{n:"nar",t:line},
      ...(sick?[C(`${f.name}は発熱。クルーから休養の指示：${sick>1?"二週間":"一週間"} …それと、そろそろタンブンしねえとな。ジムの功徳は今 ${S.merit}しかねえぞ`)]:[C(win?"夢の中で幽霊に勝った…記録にどう書けばいいんだ":"")].filter(s=>s.t))];
    ghPlay(steps,done,{bg:"dream",look:"casual"});};
  if(!live){const F=quickFight(f,G.F[qid],(G.seed^0xd2ea)+gameWeek(G)*13,GH_ROUNDS);fin(dmWinFrom(F)==="A");return;}
  const bk={id:"bdream"+gameWeek(G),a:fid,b:qid,week:G.week,tier:"dream",rounds:GH_ROUNDS,ev:1,dream:1,ctrl:ghCtrl(G,0),waiDone:true,bg:"bg_dream.webp"};ghCtrlToast(bk);
  try{document.body.classList.add("dreamfx");}catch(e){}
  openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;fin(!!(F&&F.result&&F.result.win==="A"));});}
/* in a dream fight the manager can only shout — the corner becomes a row of (useless, loud) cheers */
{const _c=cornerHTML;cornerHTML=function(F){const U=UI.fight;if(!U||!U.b||!U.b.dream)return _c(F);if(U.b.ctrl)return _c(F).replace(/src="[^"]*q_tani_ally[^"]*"/g,`src="${ASSET+"npc_tani_face.webp"}"`);
  return `<div class="corner px"><div class="chead"><b>夢の中のインターバル ${F.round}</b><span class="chip">命中 ${F.A.rlanded}–${F.B.rlanded}</span><span class="chip warn">体が動かない。叫ぶことしかできない</span><span class="chip">🪷 功徳60以上か祠があれば、自分で指示を出せる</span></div>
   <div class="opts">${Object.entries(GH_CHEER).map(([k,t])=>`<button data-act="ghcheer" data-v="${k}">${t}</button>`).join("")}</div></div>`;};}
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
  if(S.mpFail===1){S.mpFail=2;save();playScene([N("儀式の三日後、走り書きの手紙がジムに届いた"),{n:"npc",who:MP,img:"morphi",t:"そちらのジムには強いものがおります。私にはもう無理です。儀式の代金は、自分の心のお見舞いにいただいておきますね。それから…左の靴を、郵便で送っていただけますか"},C("ワシの言った通りだろう…タンブンしようや。そのほうが安いしな")],done,{bg:"camp",look:"casual"});return true;}
  if(S.shrineOK===1){S.shrineOK=2;S.sq=1;S.sqAbs=gameWeek(G);save();playScene([N("仏日の午後。ジムの隣のお寺のルアンポー（和尚さん）が通りかかり、足を止めてバナナの木立を長いこと見つめていた"),
    {n:"npc",who:LP,img:"luangpho",t:"このジムはよく功徳を積んでおるな。いつも見ておるよ…だが、このバナナの木立には、どなたかおられるのう"},C("ルアンポーにも見えるんですか！"),
    {n:"npc",who:LP,img:"luangpho",t:"悪いお方ではない。すねておられるだけじゃ。毎日家を蹴られて、誰も謝ってくれんからのう…祠を一つ建てておあげなさい。ここを守ってくださるよ"},
    C("ナーン・ターニーの祠…いいと思うぞ、マネージャー。三色の絹布を結んで、ココナッツ団子を供えて、それから…祠の近くの木を蹴るのはやめような"),
    N("🏮 ナーン・ターニーの祠クエスト開始 ― 最初の段階：祠の場所を探す（話は来週に自動で進む）")],done,{bg:"temple",look:"casual"});return true;}
  if(S.pendShrine){S.pendShrine=0;S.stage=3;save();playScene([N("祠を建てて最初の夜。涼しい風が吹いて、犬の遠ぼえも、夜中三時の団子の匂いもしなかった"),
    N("それでも、また彼女の夢を見た…今度は胸の上ではなく、木の祠の縁に座って、足をぶらぶらさせている"),
    TN("…緑の祠、三色の絹布、団子もまだ温かい","shy"),TN("感動してなどおらぬよ！ただ…わらわに家を建ててくれた者は、今まで一人もおらなんだ","angry_smile"),
    MY("バナナの木のこと、ごめんなさい。蹴ったことも、灯籠にしたことも"),
    TN("ふん…何年も遅い詫びじゃ。だが、詫びぬよりはましかね","neutral"),
    TN("よし、これからはわらわがこのジムを守ろう。どんな幽霊が騒ぎに来ても、まずわらわを通ってもらう。ジムの子らが、けがも病気もせぬように見ていてあげる","smile"),
    TN("それと、そなたの先生が宝くじを買うなら…先にわらわにこっそり聞いてもよいよ。約束はせぬが、朝露の中に数字が浮かぶのを、よう見るのでな","smile"),
    TN("そうそう、祠の隣の木は、絶対に蹴ってはならぬ！ほかの木はよい。そっとな","angry_smile"),
    N("🏮 ナーン・ターニーの祠が建った：ナーン・ターニーがジムを守る · 選手の疲労が毎週早く回復 · クルー・デーンが宝くじを買う時にヒント · ジム活動で祠にお供えができる")],done,{bg:"camp_night",look:"casual"});return true;}
  return false;}

/* ---------- the shrine whispers a lottery number ---------- */
{const _p=lottoPickHTML;lottoPickHTML=function(i){const h=_p(i);const S=G&&G.gh;if(!S||!S.shrine)return h;const k=ghLottoK(G,i);
  return h.replace('<div class="ltgrid">',`<p class="ghhint"><img src="${ASSET+"npc_tani_face.webp"}" alt="">クルー・デーンが祠で線香をあげていると、ナーン・ターニーがささやいた。「…番目：${k+1}…けさ、朝露にこの数字が浮かんでおったよ」</p><div class="ltgrid">`).replace(`data-v="${k}"`,`data-v="${k}" style="outline:3px solid #6fcf7f;outline-offset:2px"`);};}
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
const GH_NAME={krasue:"クラスー",krahang:"クラハン",mabong:"ピーマーボン",phiphong:"ピーポーン",tani:"ナーン・ターニー"};
const GH_SOUND={krasue:"くすくす…くすくす…くすくす…",krahang:"バサッ！バサッ！バサッ！バサッ！",mabong:"ヒヒヒヒーン！",phiphong:"くんくん…くんくん…発酵魚の匂い…"};
EVENTS.push({id:"gh_lp_go",annual:true,look:"casual",bg:"temple",pri:3,when:G=>ghSt(G).on&&ghIn(G,GH_SEASON()),steps:[
 N("雨安居に入る日。ジムのみんなで隣のお寺に大きなろうそくを納めた。ルアンポーが門まで見送ってくれた"),
 {n:"npc",who:LP,img:"luangpho",t:"これから三か月は寺にこもらねばならん。外に泊まることもできんのじゃ。夜に何かが騒ぎに来ても、助けには出られんぞ"},
 C("三か月もですか、ルアンポー…ワシは一日二回お経を唱えます"),
 {n:"npc",who:LP,img:"luangpho",t:"唱えるのはよいが、正しいお経をな。この前は寝る前に、お祝いのお経を唱えておったぞ…この時期、よくないものたちは坊主が寺から出ないのを知っていて、よく散歩に来る。功徳を積んでおけば、心も揺れんじゃろう"},
 N("🌙 雨安居の間（7月末～10月末）、ルアンポーはお寺にこもる。ほかの幽霊がよく出るようになる ― ジムの功徳が高いか、ナーン・ターニーの祠があると大きく助かる")]});
EVENTS.push({id:"gh_lp_back",annual:true,look:"casual",bg:"temple",pri:2,when:G=>{const S=ghSt(G),L=GH_LENT();return S.on&&G.seenY&&G.seenY.gh_lp_go===(G.season||1)&&G.week>L[1]&&G.week<=L[1]+6;},steps:[
 N("雨安居が明ける日。朝早くの托鉢で、ルアンポーはいつもより大きな笑顔だった"),
 {n:"npc",who:LP,img:"luangpho",t:"安居が明けたぞ。もうどこへでも歩いていける…この三か月、ジムにいろいろ訪ねてきたそうじゃな"},
 C("たくさん来ましたよ、ルアンポー。おかげでワシは経本を丸ごと覚えました")]});
const ghSight={
 krasue:f=>[N(`夜中の一時。${f}がトイレに起きると、ジム裏の鶏小屋のあたりに、紫の火の玉が低く浮かんでいた`),{n:"_f",t:"マネージャー！迷子のランタンが…待って、なんでランタンに顔があるの！"},
   N("火の玉は振り返ってにっこり笑った。長い髪が広がり、その下に何かきらきらしたものがぶら下がっている。そして闇の中へ飛び去った"),C("クラスーだ！水がめには全部ふたをして、洗濯物は家に入れろ！…ワシの腰布がまだ干してある。誰か取ってきてくれ")],
 krahang:f=>[N("ジムの屋根で一晩中バサバサと音がした。誰かがざる二枚であおいでいるみたいに"),{n:"_f",t:"マネージャー…空を飛ぶ人がいます！ざるを羽にして、杵に乗ってます！"},
   C("クラハンだ！ざると杵を家の外に置くな！…テーウおばさんのを借りていったに違いねえ"),N("次の朝、テーウおばさんが、ざるが二枚と杵が一本なくなったと文句を言いに来た")],
 mabong:f=>[N("真夜中、ジム裏の田んぼから「ヒヒーン！」という声。続いて、ひづめの音がジムの周りを三周した"),{n:"_f",t:"夜中の二時に走る馬って何ですか。チェンマイに馬なんています？"},
   C("ピーマーボン…正真正銘、北部の幽霊だ。取りつかれると一晩中、馬みたいにいなないて走り回る…ゆうべジムの周りを走ったやつ、手を上げろ"),N("誰も手を上げなかった。でも朝の教室の生徒が二人、マラソンのあとのように脚がくたくただった")],
 phiphong:f=>[N("水路のあたりでオレンジの光がちらちらと漂い、魚の生臭さが波のように流れてきた"),{n:"_f",t:"ずいぶん大きいホタルだね…なんで鼻があるの。なんで鼻から光が出てるの"},
   C("ピーポーンだ！鼻の穴から光が出るやつで、生臭い物が好きなんだ。台所の発酵魚にしっかりふたをしろ！"),N("朝になると、ジムの小さなかめの発酵魚が半分なくなっていて、ふたには脂ぎった指の跡がついていた")]};
const GH_GOPEN={krasue:[N("田んぼの真ん中のリングに立つ夢を見た。女の生首がリングの周りを漂い、内臓が電飾のように光っている")],
 krahang:[N("夢の中のリングはジムの屋根の上。やせた男がざるを両腕に広げて舞い降り、青コーナーに立った")],
 mabong:[N("夢の中、ひづめがリングの床をドンドンと踏み鳴らす。赤い目の黒い馬が、二本足で立ってガードを構えていた")],
 phiphong:[N("夢の中、会場の明かりが全部消えた。残ったのは、青コーナーの誰かの鼻からもれるオレンジの光だけ")]};
const GH_MORN2={kati:{w:"{g}と戦って、追い払う夢を見ました！冬の幽霊なんて怖くないです",l:"はくしょん…{g}に負ける夢を見て、起きたら熱が出てました。ずるいです！"},
 mali:{w:"マリも{g}に勝ちました！…でも今夜も、クルー・デーンの部屋で寝ていいですか",l:"マリ、具合が悪いです…一晩中{g}の夢を見てました"},
 rin:{w:"{g}に勝つ夢を見ました。特徴は書いておきました。研究に使えるかもしれないので",l:"38.2度です。{g}とは絶対に関係ありません…マネージャー、窓を閉めてください"},
 ploy:{w:"ゆうべ、{g}に勝った。誰にも言わないで",l:"少し具合が悪いだけ…{g}はただの夢よ"},
 fah:{w:"{g}を田んぼ二枚分蹴り飛ばした。余裕",l:"はくしょん！ファーは{g}に負けたんじゃない。眠かっただけ！"},
 prod_B:{w:"夢の中で{g}を追い払った…あの技は、もう覚えた",l:"…熱が出た。{g}に会ったのは初めてだったから、防げなかった"},
 _:{w:"ゆうべ、{g}に勝つ夢を見ました",l:"体が熱いです。ゆうべ、{g}に負ける夢を見て"}};
function ghOtherDue(G,rng){const S=ghSt(G);if(!S.on||!ghIn(G,GH_SEASON()))return null;S.og=S.og||{};const yr=G.season||1;
  if(gameWeek(G)-(S.lastO??-99)<3)return null;S.ogSeen=S.ogSeen||{};const fresh=GH_OTHER.filter(k=>S.ogSeen[k]!==yr),left=fresh.length&&rng()<.5?fresh:GH_OTHER;
  const p=(S.merit<40?.6:S.merit<70?.45:.3)*(S.shrine?.6:1)*((S.th||0)>=3?.75:1);if(rng()>=p)return null;return left[Math.floor(rng()*left.length)];} /* v1.91.144 (Man): often, all Lent long, and never quite gone even at merit 100 */
function ghOther(kind,done){const S=ghSt(G),yr=G.season||1;S.lastO=gameWeek(G);S.og=S.og||{};S.ogSeen=S.ogSeen||{};const seen=S.ogSeen[kind]===yr;
  const R=roster(G).filter(f=>!f.injury);if(!R.length){done();return;}const named=R.filter(f=>GH_ENTER[f.id]),f=(named.length?named:R)[Math.floor(Math.random()*(named.length?named:R).length)];
  if(!seen){S.ogSeen[kind]=yr;save();const st=ghSight[kind](f.name).map(s=>s.n==="_f"?(GH_ENTER[f.id]?GL(f.id,"surprised",s.t):{n:"nar",t:`${f.name}: ${s.t}`}):s);
    ghPlay([N("― 真夜中の不思議な話 ―"),...st,...(S.shrine?[TN("ふん…安居の時期の連中が来たね。わらわが見てこよう","angry_smile")]:[])],done,{bg:"camp_night",look:"casual"});return;}
  S.og[kind]=yr;save();const enter=(GH_ENTER[f.id]||GH_ENTER._).replace(/\{f\}/g,f.name),tani=S.shrine&&Math.random()<.45;
  const steps=[pk(GH_GOPEN[kind]),{n:"npc",who:GH_NAME[kind],t:GH_SOUND[kind]},
   ...(tani?[TN("みんな下がっておいで。今夜はわらわが片づけるよ！","angry"),N("緑の光がリングの真ん中に降りてきた。ナーン・ターニーは腰布の裾をまくって腰にはさみ、毎日こっそり見ていた選手たちの構えを取った")]
     :[N(enter),...(S.shrine?[TN("そこまでじゃ！このジムにはもう主がおる…このわらわがね！","angry"),TN("選手や、やっておしまい。リングはわらわが抑えておく。あやつは勝手に弱っていくよ","angry_smile")]:[])]),
   MY("（また動けない…なら叫ぶしかない）"),
   {choice:[{t:tani?"ナーン・ターニーを全力で応援する（夢の中の試合）":`応援する：${f.name}全力で（夢の中の試合）`,fx:()=>{UI.ghGo={fid:f.id,live:1,tani};}},{t:"早口でお経を唱える（試合をとばして結果だけ見る）",fx:()=>{UI.ghGo={fid:f.id,live:0,tani};},then:[N("お経が十二回目に入ると、夢の中の音が少しずつ静かになっていった…")]}]}];
  ghPlay(steps,()=>{const go=UI.ghGo;UI.ghGo=null;if(!go){done();return;}ghFight(go.fid,go.live,done,kind,go.tani);},{bg:"dream_room",look:"casual"});}

/* ---------- the girls' ghost stories (one each, once Tani is awake) ---------- */
const ghGirl=(id,b=12)=>G=>{const S=ghSt(G);return S.on&&inCamp(G,id)&&(G.F[id].bond||0)>=b&&gameWeek(G)-(S.wakeAbs||0)>=3;};
const BOND=(id,v)=>({inject:G=>{add(G,id,"bond",v);return [];}});
EVENTS.push(
 {id:"gh_kati",look:"casual",bg:"camp_night",when:ghGirl("kati"),steps:[
  N("夜中の一時、ジムを見回っているカティに会った。武器はココナッツのほうき、頭にはライト"),
  GL("kati","happy","マネージャー！ジムはわたしが見張ります。幽霊が来たら、このほうきでワニの尾打ちです！"),
  MY("幽霊ってほうきでたたけるの？"),GL("kati","flustered","わかりません。でも、幽霊はほうきが怖いっておばあちゃんが…それとも、怖がるのは魔女だったかな…どっちでしたっけ"),
  N("風もないのに、ジム裏のバナナの葉がざわりと揺れた。カティはさっと振り向き、ほうきを構えた"),TN("…そのほうきで、誰をたたくって？","angry_smile"),
  GL("kati","surprised","…マ、マ、マネージャー、逃げて！！"),N("カティは三歩走ってから戻ってきて、あなたの腕も引っぱっていった。ほうきは広場の真ん中に落ちたまま"),
  N("次の朝、そのほうきはカティの部屋のドアにきちんと立てかけてあった。柄には緑のリボンが一つ結んである"),GL("kati","flustered","…返してくれたんだ。優しいですね。たたこうとして、ごめんなさい！"),BOND("kati",2)]},
 {id:"gh_mali",look:"casual",bg:"camp_night",when:ghGirl("mali"),steps:[
  N("夜の十一時、マリが抱き枕を抱えて部屋のドアをたたいた"),GL("mali","sad","マネージャー…眠れません。バナナの木立から、クスクス笑う声が聞こえるんです"),
  MY("聞き間違いじゃない？猫かもしれないよ"),GL("mali","sad","猫って「ひひひ」って笑うんですか…"),
  N("マリは真夜中まで一緒に漫画を読ませてもらい、椅子の上でこてんと眠ってしまった。口だけは、まだもごもごとお経を唱えている"),
  TN("…この子は、そんなにわらわが怖いのかい","neutral"),N("薄い毛布がふわりと飛んできて、ひとりでにマリの肩にかかった。目で追っても、誰もいない"),
  GL("mali","happy","（朝起きて）マネージャーが毛布をかけてくれたんですか？ありがとうございます！"),MY("…うん、そうそう"),BOND("mali",2)]},
 {id:"gh_rin",look:"casual",bg:"camp_night",when:ghGirl("rin"),steps:[
  GL("rin","happy","バナナの木立の周りに赤外線カメラを三台つけました。幽霊が本当にいれば証拠になります。いなければ、みんなが怖がらなくて済みます"),
  N("次の朝、リンはみんなを集めて映像を見せた"),GL("rin","surprised","…一晩中、映っていたのは一つだけです"),
  N("画面の中、象柄のパジャマのクルー・デーンが線香を持って、バナナの木立の周りを七周していた。口ではぶつぶつお経を唱えている。時刻は夜中の二時十五分"),C("…タンブンだ。夜中の二時にタンブンしたっていいだろうが"),
  GL("rin","flustered","でも、三台目のカメラが…三時から朝まで、誰かがバナナの葉でレンズをふさいでいました。緑色の指の跡もあります"),N("部屋中が静まり返った。リンはみんなの前でそのファイルを消した"),
  GL("rin","sad","証拠なし。幽霊なし。以上です…マネージャー、今夜は部屋まで送ってもらえますか"),BOND("rin",2)]},
 {id:"gh_ploy",look:"casual",bg:"camp_night",when:ghGirl("ploy"),steps:[
  N("通りかかって初めて気づいた。プロイの部屋は、一晩中薄い明かりがついている"),GL("ploy","angry","薄い明かりのほうが寝つきがいいだけ。幽霊とは関係ない"),
  N("突然、田んぼから「ヒヒーン！！」と大きな声がした。プロイはつめが食い込むほど強く、あなたの腕をつかんだ"),MY("…プロイ、腕"),
  GL("ploy","flustered","私はただ…マネージャーの脈を診てるの。驚いてないかと思って…すごく驚いてるわね。脈が速い"),
  N("声の正体は、小屋から逃げた近所のキアオおじさんの馬だった。ピーマーボンではなかった"),GL("ploy","pout","このことは誰にも言わないで。言ったら、マネージャーが悲鳴を上げたって言うから"),BOND("ploy",2)]},
 {id:"gh_fah",look:"casual",bg:"camp_night",when:ghGirl("fah"),steps:[
  GL("fah","happy","ファー、バナナの木の下で一晩寝る。幽霊が出なかったら、全員ファーにミルクティーおごりね"),N("夜中の一時。ファーはバナナの木の下のござでスマホをいじっている。あなたは窓からこっそり見ていた"),
  TN("…何をしておるのだい。わらわの顔をまぶしく照らして","angry"),GL("fah","surprised","…うわ、本物の幽霊だ。その服いいじゃん。一緒に写真撮っていい？"),TN("わらわは写真に写るのだろうか…","neutral"),
  N("二人は三時まで話し込んだ。ファーはナーン・ターニーに玉をそろえるゲームを教え、ナーン・ターニーはファーに宝くじの数字の選び方を教えた"),
  GL("fah","happy","（朝）賭けはファーの負け。本物が出たから…でも、新しい友達ができた。あの人、ファーよりゲームがうまいの。腹立つ"),BOND("fah",2)]},
 {id:"gh_baiyok",look:"casual",bg:"camp_night",when:G=>ghGirl("prod_B",10)(G)&&ghSt(G).shrine,steps:[
  {n:"npc",who:"バイヨック",t:"ナーン・ターニーの祠を三晩見張った。祠の周りはほかより寒い…ばあちゃんにも説明できない"},
  TN("このロボット娘、三晩もわらわを見つめておる…","angry_smile"),{n:"npc",who:"バイヨック",t:"…人の声がした。でも、人はいない"},
  N("バイヨックのポニーテールが、目の前でひとりでにほどけ、二本の三つ編みになっていく。バイヨックはじっと立ったまま動かない"),{n:"npc",who:"バイヨック",t:"……エラー、エラー…今回は冗談じゃない。本当に怖い"},
  TN("ひひ、かわいいねえ。髪が長くてきれいだから、編んであげただけだよ","smile"),
  {n:"npc",who:"バイヨック",t:"（朝、バイヨックはまだ三つ編みのまま）…ほどかない…いい感じだから"}]});

/* ---------- odd happenings (light, every so often; more of them when merit is low) ---------- */
const GH_ODD=[
 f=>[N("夜中の二時。三色にまたたく光が、ジム裏の田んぼの上に一時間近くじっと浮かんでいた"),{n:"_f",t:"UFOです！マネージャー、UFO！"},C("あれはキアオおじさんの家の出家式を撮るドローンだ…たぶんな。ワシも自信はねえが、出家式って夜にやるもんか？")],
 f=>[N("真夜中、木琴の古い調べがかすかに聞こえてきた。このあたりでお寺の祭りはないはずなのに"),C("…ワシのスマホだ。目覚ましを止め忘れてた。すまん")],
 f=>[N("今朝、台所の天井に小さな足跡があった。部屋の隅から、ご飯の釜まで続いている"),{n:"_f",t:"絶対、子どもの幽霊です！"},N("腕ほどもあるトッケイヤモリが棚の後ろから顔を出し、みんなを見回して「トッケー！」と一声鳴いた")],
 f=>[N("クルー・デーンが寝る前にお経を唱えるようになって三週間。今夜はいつもより声が大きい"),C("イティピソー、パガワー…誰だ、ワシの部屋の扇風機をつけたのは！まだつけてねえぞ！アラハン！"),N("その扇風機は、二か月前から壊れている")],
 f=>[N("テーウおばさんの鶏が真夜中に三回鳴き、近所の犬が二回遠ぼえで答えた。猫は何も言わなかった"),C("真夜中に鶏が鳴くのは縁起が悪いって言うぞ…それとも、鶏が時計を合わせ間違えたのか")],
 f=>[N("誰かがジムの前のバナナの葉に、白い粉で三桁の数字を書いていった"),C("何番だ…とりあえず書いておこう。買うんじゃねえぞ。書くだけだ"),N("ジムのみんなも書き写し、テーウおばさんも書き写し、キアオおじさんは写真を撮って村のグループに投稿した")],
 f=>[N("黒猫がジムのリングの真ん中に座り込んだ。午後の間ずっと座っていて、誰が追い払っても動かない"),{n:"_f",t:"選手になりたくて来たんでしょうか"},C("戦えるなら入れてやる。ギャラは一日アジ一匹だ")],
 f=>[N("台所の地域ラジオが朝四時に勝手に鳴り出し、同じルークトゥンの曲を朝まで繰り返した"),{n:"_f",t:"この曲…「蝶々の涙」？"},C("幽霊は悲しい歌が好きなんだな。もっと楽しい曲に変えたほうがいいと思うが")],
 f=>[N("夕方の教室の生徒が、夜九時にジムの前を通るお坊さんを見たという。ルアンポーは雨安居でお寺にこもっているはずなのに"),C("…ほかの寺のお坊さんだろ。それか、遠くの寺から時間を間違えて托鉢に来たんだ。気にするな。それと…今夜はみんなで一緒に寝ような")]];
function ghOdd(G,rng){const S=ghSt(G);if(!S.on||gameWeek(G)-(S.lastOdd??-99)<3)return false;if(rng()>=(S.merit<30?.16:S.merit<60?.09:.05))return false;return true;}
function ghOddPlay(done){const S=ghSt(G);S.lastOdd=gameWeek(G);S.oddI=((S.oddI??-1)+1)%GH_ODD.length;save();const R=roster(G).filter(f=>GH_ENTER[f.id]),f=R[Math.floor(Math.random()*R.length)];
  const st=GH_ODD[S.oddI](f?f.name:"").map(s=>s.n==="_f"?(f?GL(f.id,"surprised",s.t):{n:"nar",t:"教室の生徒："+s.t}):s);ghPlay([N("― ジムの不思議な話 ―"),...st],done,{bg:"camp_night",look:"casual"});}


/* ================= Phase 3: sitting with Nang Tani at her shrine (friendship, not romance) ================= */
/* once a week, in place of spending time with a fighter; topics never repeat until all are heard; heart scenes at 20/40/70 */
const TT=[
 {k:"green",o:[TN("なぜわらわの服をじっと見る…この緑は生まれた時からじゃ。わらわはバナナの木から生まれたのだよ。赤い服でも着ろと言うのかえ","angry_smile")],
  c:[["緑がよく似合ってるよ",3,"…口が上手だねえ。だまされはせぬよ。でも、ありがとう","shy"],["たまには色を変えてみない？",0,"黄色なぞ着たら、バナナの実の幽霊だと思われる。まっぴらじゃ","angry"],["そんなに長い髪、どうやって洗うの？",2,"毎朝の朝露だよ。ただで、シャンプーもいらぬ。人間は気の毒だねえ","smile"]]},
 {k:"lotto",o:[TN("前から不思議だったのだが…なぜ人間は、わらわの木をこすって数字を探すのだい。痛いのだよ","angry")],
  c:[["みんなの代わりに謝るよ",3,"ふん…ほかの者の代わりに詫びたのは、そなたが初めてだよ。変わった人だ","shy"],["それで、次の当たり番号は？",-1,"ほら見い！数字のことばかり！…下二桁に七が入る。もうお行き","angry_smile"],["「こすらないで」って看板を立てるよ",2,"大きな字で頼むよ。それから「木の主は怖い」と書いておくれ","smile"]]},
 {k:"daeng",o:[TN("そなたの先生は…毎晩お経を唱えておるが、半分は間違っておるよ。ゆうべは寝る前に、供養のお経を唱えておった","neutral")],
  c:[["怖いだけなんだよ",2,"知っておるよ。だから扇風機をつけてやったのさ。ひひ…おや、言わぬほうがよかったかえ","angry_smile"],["正しいお経を教えてあげてよ",3,"わらわは幽霊だよ。坊さんではない！…だがまあ、今夜耳元でささやいてあげよう","smile"],["クルーをからかわないでよ",1,"からかわぬよ…涼しいように、扇風機をつけてあげるだけさ","neutral"]]},
 {k:"snack",o:[TN("昨日供えてくれたココナッツ団子…誰が作ったのだい。ちと甘すぎたが、全部いただいたよ","smile")],
  c:[["いちばん好きなお菓子は？",2,"ココナッツ団子、バナナのちまき、バナナのココナッツ煮…待っておくれ。バナナの煮物はだめだ。親戚を食べるようなものだからね","angry"],["今度は揚げバナナを持ってくるよ",-2,"……そなたの骨を揚げてみるかえ？","scary"],["赤いジュースは？",2,"赤いジュースは冷たく、氷をたっぷり。幽霊だって暑いのだよ","smile"]]},
 {k:"radio",o:[TN("ゆうべ、台所の地域ラジオでクイズ番組を聞いたよ。二問目で間違えた人にも、軟膏がもらえるのだと。笑いすぎて木が揺れてしまった","smile")],
  c:[["その番組に出たことがあるよ",3,"本当かえ！七番目の石臼がひとりでに動くというのは本当か！…言わないでおくれ。知りたくない。信じていたいのだ","shy"],["幽霊もラジオを聞くの？",1,"聞くとも。だが局が変えられぬから、一晩中ルークトゥンを聞くはめになる","neutral"],["次はあなたに電話して助けてもらうよ",2,"かけておいで…電話は持っておらぬが、耳元でささやきに行ってあげる","angry_smile"]]},
 {k:"girls",o:[TN("そなたのジムの娘たち…ずっと見ておるよ。練習中にそなたをこっそり見ておる子もいる。全部お見通しさ","angry_smile")],
  c:[["誰のこと？",1,"言わぬよ。わらわは幽霊で、縁結びの婆ではないからね…だが、赤と白のひもを結んだ子が、いちばんよく見ておるねえ","smile"],["みんなをからかわないでね",2,"からかわぬよ。寝ておる時に毛布をかけてやるだけさ…たまに髪も編んでやるがね","shy"],["寂しがり屋なの？",3,"……そなたは、まっすぐ聞きすぎるよ","shy"]]},
 {k:"fear",o:[TN("わらわがいちばん怖いものは何だと思う？","neutral")],
  c:[["お経の声？",0,"いいや、むしろ聞くのは好きだよ。そなたの先生のは調子っぱずれだがね","smile"],["シロアリ？",2,"…そうだよ！わらわの木を食べてしまう！どんな幽霊も、シロアリの大群ほど怖くはない","scary"],["チェーンソー",3,"その言葉を言わないでおくれ…鳥肌が立った。幽霊なのに","angry"]]},
 {k:"moon",o:[TN("満月の夜は、わらわがいちばん強いのだよ。その夜にうろつく幽霊がおったら、田んぼまで蹴り落としてやるさ","smile")],
  c:[["キックもできるの？",2,"百年も選手に蹴られてきたのだ。技は全部覚えておるよ！ワニの尾打ち…ひゅっ！","angry_smile"],["みんなに教えてあげてよ",3,"教えられるが、あの子らは三晩眠れなくなるよ","smile"],["強く蹴りすぎないでね",1,"強くはないさ。来世まで忘れぬ程度にね","neutral"]]},
 {k:"slang",o:[TN("教室の子らが「神ってる」だの「女王」だのと言っておった…どういう意味だい。わらわも使ってみたい","neutral")],
  c:[["「女王」は、そのことでいちばんすごい人って意味だよ",3,"ではわらわは、チェンマイのバナナの霊の女王だね！…合っておるかえ？神ってるかえ？","smile"],["使わないほうがいいよ。幽霊には似合わない",0,"ちぇっ。今どきの人間は、幽霊までネタ画像にするのだよ。わらわも遅れてはおれぬ","angry"],["「神ってる」は、すごくいいって意味だよ",2,"わらわの祠は…神ってる！ひひ","shy"]]},
 {k:"kicks",o:[TN("今日、ジムの子が奥の木を蹴っておった…だが先に祠を拝みに来たので、何も言わなかったよ","smile")],
  c:[["蹴る前にお願いするように、みんなに言っておいたよ",3,"…ありがとう。先に頼んでくれさえすれば、木立を丸ごと貸してやるとも","shy"],["ほかの木を蹴ってもいい？",1,"よいとも。だが、花芽が出ておる木はだめだよ。子どもがびっくりするからね","neutral"],["サンドバッグを増やしたほうがいいね",2,"それはよい！サンドバッグにお金を使っておくれ。木たちが穏やかに暮らせる","smile"]]}];
const TH=[
 {at:20,steps:()=>[N("今夜はいつもより長く、祠の縁に座っていた。ナーン・ターニーは祠の屋根に座って、足をぶらぶらさせている"),
  TN("知っておるかえ…この木立を、誰が植えたのか","neutral"),MY("全然知らない"),
  TN("そなたの祖父だよ。まだ若くて、ジムもサンドバッグもなく、バナナの木と夢だけがあった頃のことさ","smile"),
  TN("毎朝蹴る前に手を合わせて、こう言うのだ。「木をお借りします、お嬢さん。今日は三百回蹴らせてください」。そして夕方には、水をやりに来てくれた","shy"),
  TN("あの人が亡くなってから…誰も、わらわに頼んでくれなくなった。ただ蹴って、おまけに川に流すだけ","neutral"),
  MY("じゃあ、みんなを金縛りにしたのは…"),TN("ここに誰かがおると、覚えていてほしかっただけさ…わらわのような幽霊だって、寂しくなるのだよ","shy"),
  N("風がバナナの葉をそっと揺らした。まるで誰かがうなずいているように"),N("💚 ナーン・ターニーとの絆が深まった")]},
 {at:40,steps:()=>{const f=roster(G).find(x=>x.injury>0)||roster(G)[0];const nm=f?f.name:"ジムの子";return [
  N(`その夜、${nm}は熱で寝込んでいた。夜更けに様子を見に行くと`),N("布団の横にナーン・ターニーがきちんと座り、バナナの葉のうちわでゆっくりとあおいでいた"),
  TN("しーっ…静かに。今眠ったところだよ","neutral"),MY("最初にみんなに熱を出させたのは、あなたなのにね"),
  TN("わかっておるよ…あの時は怒っていたのさ。だから今は、借りを返しに看病しておる","shy"),TN("熱は下がったよ。朝にはおかゆが食べられる。きつい練習をさせるでないよ。さもないと、今度はそなたを金縛りにするからね","angry_smile"),
  N(`次の朝、${nm}はすっきり目を覚まし、緑の服の女の人が一晩中子守歌を歌ってくれる夢を見たと言った。ちょっと調子っぱずれだったらしい`),N("💚 ナーン・ターニーとの絆が深まった")];}},
 {at:70,steps:()=>[N("ロイクラトンの夜。みんなは川辺の祭りに出かけた。あなたはパンの灯籠を一つ持って、祠へ戻ってきた"),
  TN("…パンの灯籠。バナナの葉ではないのだね","shy"),MY("今年はみんなパンにしてもらったんだ。魚も食べられるしね"),
  TN("ひひひ…そなたは本当に、おかしな人だねえ","smile"),N("ナーン・ターニーがふわりと降りてきて隣に座った。こんなに近くに座ったのは初めてだ。その体は、朝露のようにひんやりしている"),
  TN("わらわは幽霊で、そなたは人間。わらわはここにあと百年おるが、そなたはあと何十年かだ","neutral"),
  TN("それでも…友達にはなれると思うよ。このジムを一緒に見守っていく友達さ。そなたが年を取って、バナナの木を蹴れなくなるまで","smile"),
  MY("友達だよ"),TN("よし！では友達は、仏日のたびに赤いジュースを持ってくること。忘れるでないよ！","angry_smile"),
  N("遠くで花火が川の上に上がった。淡い緑の光が木立から立ちのぼり、花火の光に混ざっていった"),N("💚 ナーン・ターニーがあなたの親友になった ― ジムをもっと強く守ってくれる")]}];
/* v1.91.331 (Man): Tani's own route past "best friend" — never the harem, the girls never learn of it, no clash with anyone.
   Two more heart scenes (85, 100) end in a status of its own: คู่บุญ (souls bound by merit made together). */
const TH_KB=[
 {at:85,steps:()=>[N("夜も更けて、ジムのみんなは眠っている。聞こえるのはコオロギの声だけ。いつものように、祠の縁に腰を下ろした"),
  TN("手をお出し。左の手首だよ","neutral"),MY("何をするの？"),
  N("ナーン・ターニーは肩の布の端から、白い糸を一本抜き取った。古びて、やわらかい黄色になった糸だ"),
  TN("そなたの祖父が、わらわの木に結んでくれた最後の聖糸だよ。五十年しまっておいた","shy"),
  TN("結んでおけば、ほかの幽霊にもわかる。この人には…守り主がおる、触れてはならぬ、とね","angry_smile"),
  N("その手は朝露のように冷たい。けれど、結ぶのはとてもゆっくりだった。終わらせたくないみたいに"),
  MY("みんなに聞かれたらどうしよう？"),TN("寺に行ったと言えばよい！この祠でのことは、二人だけのものさ。生きた人間が何もかも知る必要はないよ","shy"),
  TN("…そなたが毎晩こうして座ってくれるから、慣れてしまったよ。来ない日には、バナナの葉を数えて待っておる","neutral"),
  N("手首の聖糸がしばらく淡い緑に光り、それから普通の糸に戻った"),N("💚 ナーン・ターニーが聖糸を結んでくれた")]},
 {at:100,steps:()=>[N("満月の仏日の夜。水の器と蓮の花を持って祠へ来た。朝のうちに、お寺でタンブンも済ませてある"),
  TN("水の器…わらわに功徳を送ってくれるのかえ","neutral"),
  MY("この一年積んだ功徳が、ジムの分も自分の分も、あなたに届きますように"),
  TN("ばかだねえ…知っておるかえ。十分に功徳をもらった幽霊は、生まれ変われるのだよ","shy"),
  N("水が器からバナナの根元へゆっくり流れた。ナーン・ターニーを包む緑の光がだんだん明るくなり、木立全体が輝き出した"),
  MY("……行ってしまうの？"),
  TN("選べるのだよ。そして、もう選んだ","neutral"),
  TN("ここに残るよ。そなたのくれた功徳は、取っておこう。こうして毎年、一緒にタンブンしていこう。そなたが年を取るまで","smile"),
  TN("昔の人は「クーブン」と呼んだ。一緒に功徳を積んだ者同士は、どの世に生まれてもまためぐり会うのさ","shy"),
  TN("来世でそなたがどこに生まれても、わらわは家の前のバナナの木になってあげる。蹴ってはだめだよ！…蹴ってもよいが、先に頼むこと","angry_smile"),
  MY("約束する。クーブンだね"),
  N("ジムのみんなはぐっすり眠っていて、今夜、裏のバナナの木立が一晩中輝いていたことを、誰も知らない"),
  N("🪷 あなたとナーン・ターニーは、功徳で結ばれた「クーブン」になった"),{inject:G=>{ghSt(G).kb=1;return [];}}]}];
/* after คู่บุญ, a talk at the shrine can be one of these */
const TT_KB=[
 {k:"kb_thread",o:[TN("聖糸はまだあるかえ。見せておくれ","neutral")],
  c:[["あるよ。一度も外してない",3,"…よし。外すでないよ。五重に結んだから外れはせぬがね。ひひ","shy"],["お風呂で取れちゃった",1,"何だって！…こっちへおいで。結び直してあげる。今度は七重だよ","angry"],["誰に結んでもらったのって、みんなに聞かれたよ",2,"それで何と答えたのだい…お寺？まあ、半分は当たりだね","smile"]]},
 {k:"kb_next",o:[TN("来世は何に生まれたい？","neutral")],
  c:[["世界チャンピオンの選手",2,"よし、ではわらわはサンドバッグになってあげよう…いや、痛いからやめた。やっぱりバナナの木がよい","smile"],["今のままの自分がいい",3,"…答えが上手すぎるよ。何と返せばよいかわからぬ","shy"],["あなたの隣のバナナの木",3,"まねをするでない！…だが、近くに植わるなら、文句は言わぬよ","shy"]]},
 {k:"kb_merit",o:[TN("明日は仏日だね。お寺へ行くかえ","neutral")],
  c:[["行くよ。功徳の水を注いであげる",3,"根元で待っておるよ。冷たい水が好きだからね","smile"],["クルー・デーンに代わりに行ってもらっていい？",1,"そなたの先生は、いつも自分の足に水をこぼすからね。だめだ。そなたがお行き","angry_smile"],["一緒に行かない？",2,"幽霊が入れるのは寺の門までだよ…だが、門のところに座って待っていてもよいがね","shy"]]}];
function ghTalk(){const S=ghSt(G);if(!S.shrine||G.freeUsed)return;G.freeUsed=true;S.tb=S.tb||0;S.th=S.th||0;S.tt=S.tt||[];
  const heart=TH.find((h,i)=>i>=S.th&&S.tb>=h.at);
  /* คู่บุญ route: its own counter (S.kh), opens once she is a best friend (3 hearts, the last on Loy Krathong night) */
  if(!heart&&S.th>=3){const kh=TH_KB.find((h,i)=>i>=(S.kh||0)&&S.tb>=h.at);if(kh){S.kh=TH_KB.indexOf(kh)+1;S.tb=clamp(S.tb+3,0,ghCap(G));save();playScene([N("ナーン・ターニーの祠へ行って座った"),...kh.steps()],()=>render(),{bg:"camp_night",look:"casual"});return;}}
  if(heart){S.th=TH.indexOf(heart)+1;S.tb=clamp(S.tb+3,0,ghCap(G));save();playScene([N("ナーン・ターニーの祠へ行って座った"),...heart.steps()],()=>render(),{bg:"camp_night",look:"casual"});return;}
  const TTx=S.kb?[...TT,...TT_KB]:TT;let pool=TTx.filter(t=>!S.tt.includes(t.k));if(!pool.length){S.tt=[];pool=TTx;}const T=pool[Math.floor(Math.random()*pool.length)];S.tt.push(T.k);save();
  playScene([N("ナーン・ターニーの祠へ行って座り、線香を一本あげた。緑の光がゆっくり降りてきて、祠の縁に腰かけた"),...T.o,
   {choice:T.c.map(([t,v,r,img])=>({t,fx:()=>{S.tb=clamp((S.tb||0)+2+v,0,ghCap(G));save();},then:[TN(r,img)]}))},
   {inject:()=>[N(`💚 ナーン・ターニーとの親密度 ${S.tb}`)]}],()=>render(),{bg:"camp_night",look:"casual"});}
Object.assign(ACT,{ghtalk:()=>{UI.modal=null;ghTalk();}});
/* she sits at the end of the people list once the shrine stands */
{const _p=peopleHTML;peopleHTML=function(){const h=_p();const S=G&&G.gh;if(!S||!S.shrine)return h;const tb=S.tb||0;
  return h+`<div class="pcard ghcard"><img class="face" src="${ASSET+"npc_tani_face.webp"}" alt=""><div><b>ナーン・ターニー</b><small>ジムの守り神 · 親密度 ${tb}/100${S.kb?" · 🪷 クーブン":S.th>=3?" · 親友":""}</small></div>
   <button class="btn sm primary" data-act="ghtalk" ${G.freeUsed?"disabled":""}>祠へ行って話す</button></div>`;};}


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
 [N("夜中の三時ちょうど。台所の時計の針が二回さかのぼり、それきり止まった"),N("毛布が少しずつ、少しずつ、下へ引っぱられていく。誰かが起きてほしがっているみたいに")],
 [N("一晩中小雨が降っている。でも窓の雨粒は、上に向かって流れていた"),N("部屋の壁に映ったバナナの葉の影がゆっくり伸びて、女の手の形になった")],
 [N("クルー・デーンともち米を食べる夢を見た。クルーが振り向いて笑うと、顔がだんだん緑色になっていく"),N("「ひひ、冗談だよ。わらわさ」。クルー・デーンの口から、女の声がした")],
 [N("首筋を冷たい風がなでた。窓はしっかり閉まっている。天井の扇風機は、コンセントを抜いたままゆっくり回っていた"),N("ベッドの足元に、バナナの葉の皮が三枚並んでいた。白い粉で「3… 2… 1…」と書いてある")]);
GH_TANI_LINE[0].push("昼間、見ておったよ…サンダルでわらわの木立の前を通ったのに、手も合わせなんだね","今夜の月はまだ満ちておらぬが、わらわの機嫌は満点さ");
GH_TANI_LINE[1].push("そなたの選手がわらわの木を三百回蹴った。今夜は三百一回にして返すよ","そなたの先生は毎晩お経を唱えておるが…「パガワー」を「パガワーウ」と言うのでね。笑いすぎて木から落ちるところだったよ");
GH_TANI_LINE[2].push("タンブンが増えたね、わかっておるよ…それでも勤めだから来るのさ。幽霊にも仕事があるのでね","今夜来たのは…そなたが寂しいかもしれぬからだよ。わらわが寂しいのではないからね");
const GH_SULK=["祠に埃が三寸も積もっておる！最後の団子は石のように固くなった。わらわはすねておるよ！","ジムの功徳が減って、お腹がすいた。腹ぺこの幽霊は怖いのだよ","怒って金縛りに来たのではないよ…ココナッツ団子が恋しくて来たのさ"];
const MORE_W={kati:["また夢を見ました！今度は緑の服の幽霊に、蹴り技の交換をしてって頼まれて、ワニの尾打ちを教えてあげちゃいました…","幽霊に勝つの、これで何回目でしたっけ。数えきれないので、マネージャーが書いておいてください！"],
 mali:["マリの勝ちです！そしたら幽霊さん、帰る前にマリの頭をなでてくれました…喜べばいいんでしょうか、怖がればいいんでしょうか","幽霊に勝って、そのあとミルクティーをおごってあげる夢を見ました。甘すぎるって言われました"],
 rin:["また勝ちました。今のところ、幽霊には勝ち越しています。論文にできそうです…冗談です。受け付ける雑誌がありません","夢の中で距離を保つ作戦を使ったら、幽霊は対応できませんでした。とても良いデータです。書いておきました"],
 ploy:["勝った。幽霊が頭を下げてきたから…私も下げ返した。礼儀よ","またなの…勝ちは勝ち。あと一時間寝かせて"],
 fah:["また幽霊に勝った。つまんない。チェンマイにはもっと強い幽霊いないの？","夢の中で幽霊と一緒に写真撮ったのに、起きたらスマホの電池切れ。最悪"],
 prod_B:["また勝った…楽しくなってきた。幽霊の話がこんなに楽しいなんて","新アルゴリズムを適用。1ラウンドで幽霊に勝利。効率34パーセント向上…パンチは自分で数えた。計算処理はしてない"],
 _:["また幽霊に勝ちました。もう怖くないです。眠いだけです"]};
const MORE_L={kati:"はくしょん…負けたのは、くすぐられたからです！ずるいです！",mali:"マリ、具合が悪いです…幽霊に三つ編みにされる夢で、一晩中髪が絡まってました",rin:"熱が出ました…夢の中で、幽霊に作戦を読まれました。自分の映像を見直さなければ",
 ploy:"具合が悪い。理由は聞かないで",fah:"はくしょん…同情しなくていいから。夢の中でちょっとドジっただけ",prod_B:"…システム、整備モードに移行…じゃなくて、本当に熱がある。一週間休ませて",_:"熱が出ました…軽いのに正確なキックをする幽霊の夢でした"};
const MORE2={kati:["ゆうべ、{g}が命乞いするまでパンチしました！…幽霊に命ってあるんでしたっけ","{g}はずるいです！ずっと逃げ回って、追いつけませんでした。はくしょん"],mali:["{g}に勝ちました！でもずっと目をつぶって戦ってたので、どこに当たったのかわかりません","マリ、熱が出ました…{g}は思ったより怖かったです"],
 rin:["{g}の弱点は左のガードです。書いておきました","{g}の分析を間違えました…熱も出ました。二重の失敗です"],ploy:["{g}は、私の相手じゃない","…{g}は運がよかった。私がまだ夕飯を食べてなかったから"],
 fah:["{g}？名前も覚えてない。楽勝すぎて","{g}に負けたんじゃない。休みたかっただけ"],prod_B:["{g}を排除。データベースに追加した…データベースっていうのは、私のスケッチブックのこと","エラー…{g}は想定範囲外…あの技は、本当に覚えにくい"],
 _:["{g}に勝ちました。もう会いたくないです","{g}に負けました。体がすごく熱いです"]};
for(const k of Object.keys(GH_MORN)){const M=GH_MORN[k];M.w=[M.w,...(MORE_W[k]||[])];M.l=[M.l,MORE_L[k]].filter(Boolean);}
for(const k of Object.keys(GH_MORN2)){const M=GH_MORN2[k],X=MORE2[k];if(X){M.w=[M.w,X[0]];M.l=[M.l,X[1]];}}
GH_GOPEN.krasue.push(N("夢の中、リングは空に浮かんでいる。にっこり笑った女の生首が青コーナーの柱に止まり、内臓がお祭りの電飾のようにきらめいた"),N("夢の中、漂う生首がクスクス笑いながらあなたの頭の周りを三周し、それから青コーナーに降り…たというより、浮かんだ"));
GH_GOPEN.krahang.push(N("夢の中、二枚のざるがリングに舞い降り、杵が旗のように真ん中に突き立った"),N("夢の中、やせた男がざるをはばたかせて、リングの埃を舞い上げる。「バサッ！バサッ！」。準備運動らしい"));
GH_GOPEN.mabong.push(N("夢の中、黒い馬がリングの周りを三周して、ロープを跳び越え、ガードを構えた"),N("夢の中、「ヒヒーン！」という声でロープが震えた。ピーマーボンは前足を上げ、ワイクルーのまねをしている"));
GH_GOPEN.phiphong.push(N("夢の中、姿より先に発酵魚の匂いがした。鼻の穴からもれるオレンジの光が、懐中電灯のようにリングを照らす"),N("夢の中、青コーナーは真っ暗。オレンジの光が二つだけ、またたいている…いや、あれは鼻の穴だ"));
const ghSight2={
 krasue:[f=>[N("今夜は紫の火の玉が、ジム裏の物干しに止まって、クルー・デーンの腰布を興味深そうに照らしていた"),{n:"_f",t:"マネージャー…クラスーは服を選びに来たんですか？"},C("ワシの腰布を持っていくな！十年使ってるんだぞ！"),N("朝になるとクルー・デーンの腰布は消えていて、物干しにはハート形の焦げ跡が残っていた")],
  f=>[N("紫の火の玉がバナナの木立の周りを三周して、招かれるのを待つように止まった"),{n:"_f",t:"物干しのことで言い争う、女の人二人の声がしました…幽霊同士でけんかしてるんでしょうか"},C("今年はましだな。少なくとも幽霊同士でもめてて、ワシらを金縛りにしに来ねえ")]],
 krahang:[f=>[N("真夜中、ざるが一枚ジムの広場に舞い降りてきた。「貸してくれてありがとう」と書いてある"),{n:"_f",t:"ちゃんと返してくれるなんて…その辺の人間より礼儀正しいですね"},C("テーウおばさんのざるは戻ったが、杵はまだ返してもらってねえぞ！")],
  f=>[N("今夜の屋根のバサバサという音は、ムエタイの伴奏曲のリズムだった"),{n:"_f",t:"クラハンが笛と太鼓に合わせて飛ぶ練習を…それとも、ムエタイを習いに来たんでしょうか"},C("習いに来るなら受講料を払えよ。一コース千五百だ")]],
 mabong:[f=>[N("今夜のひづめの音はジムの周りを二周だけして、練習場の前で止まった"),{n:"_f",t:"わたしたちのランニングを見に来たんでしょうか。今朝、ずっと後ろから誰かが走ってくる気がしたんです"},C("ピーマーボンは足が速いからな。幽霊じゃなきゃ、ランニングの相手に誘うんだが")],
  f=>[N("朝の練習場はひづめの跡だらけ。並びが文字になっていて「競走する？」と読めた"),{n:"_f",t:"幽霊からランニングの挑戦状…誰が受けるんですか"},C("誰も受けるな！…いや、少し考えさせろ。賞金はいくらだ")]],
 phiphong:[f=>[N("台所の発酵魚のかめを棚の上に隠したのに、朝になるとやっぱり半分なくなっていた"),{n:"_f",t:"ピーポーンって、棚にも登れるんだ…"},C("来年はかめを二つ漬けるか。一つは幽霊用、一つは人間用だ")],
  f=>[N("小さなオレンジの光が台所の前で止まり、ちっちゃな発酵魚のかめを入り口に置いていった"),{n:"_f",t:"発酵魚を返しに来たんでしょうか…それともお土産？うちのよりいい匂いですよ"},C("ピーポーンのほうがワシより漬けるのがうまい…許せん。来年は勝負だ")]]};
GH_ODD.push(
 f=>[N("テーウおばさんの話では、夜中の三時に人影がバナナの木を蹴っていて、明かりで照らしてみたら、バナナの木が人影を蹴り返していたそうだ"),C("…テーウおばさん、焼酎を何杯飲んだんですか")],
 f=>[N("今朝、ジム中の選手の靴が、つま先を外に向けてきれいに並べてあった"),{n:"_f",t:"誰が並べたんですか？すごくきれいです"},C("靴を外に向けるのは客を追い返す意味だって言うが…ただの働き者かもしれねえな")],
 f=>[N("真ん中のサンドバッグが一晩中、ひとりでにそっと揺れていた。誰かがリズムよく打っているように"),C("幽霊も練習するなら、道具の使用料をもらうからな")],
 f=>[N("今朝、マッサージオイルの缶にジャスミンの花びらが三枚浮かんでいた"),{n:"_f",t:"いい匂いですね。誰が入れたんですか"},C("誰も入れてねえ…まあ塗っておけ。いい匂いだしな")],
 f=>[N("休憩室のテレビが夜中の一時に勝手につき、昔のムエタイの再放送が流れた"),C("この試合、ワシが出てるじゃねえか！若い頃のワシを見たいやつ、手を上げろ")],
 f=>[N("近所の犬がバナナの木立のほうを向いて座り、一晩中しっぽを振っていた"),{n:"_f",t:"誰かが見えてるんでしょうか"},C("犬にはわかるんだ。優しい相手には、しっぽを振る")],
 f=>[N("トイレの電気が、短く、長く、短く、とまたたいた"),{n:"_f",t:"モールス信号ですか？"},C("ワシには読めねえが、たぶん「電球を替えろ」だな")],
 f=>[N("今朝のもち米の包みは、どれもバナナの葉が鳥の形に折ってあった"),C("…誰の仕業か知らねえが、ありがとよ。きれいだ。でも、もち米が一包みなくなってるぞ")],
 f=>[N("朝の教室の生徒が、緑の服のお姉さんがミットを持ってくれたと言う。蹴っても手がびくともしなかったそうだ"),C("うちに緑の服の女の先生はいねえ…まあいい。礼を言っておけ")],
 f=>[N("真夜中、ジムの前で自転車のベルが鳴った。自転車は一台もない"),{n:"_f",t:"ずいぶん遅い配達だね"},C("郵便は真夜中には来ねえ…もう寝ろ")],
 f=>[N("更衣室の鏡に、緑の口紅で「日焼け止めも塗ること」と書いてあった"),{n:"_f",t:"幽霊さん、マリたちのお肌まで心配してくれるんですか"},C("うちの幽霊は優しいからな。口が悪いだけだ")]);

/* --- Luang Pho's Lent visits change with the years --- */
{const go=EVENTS.find(e=>e.id==="gh_lp_go"),bk=EVENTS.find(e=>e.id==="gh_lp_back");const g1=go.steps,b1=bk.steps;
 go.steps=[{inject:G=>{const y=ghYear(G);return y<=1?g1:y===2?[N("また雨安居の季節。ルアンポーは遠くから笑いかけてくれた"),LPS("今年はよく功徳を積んでおるな。見えておるよ…だが、よくないものたちはまだ来るじゃろう。去年の道を覚えておるからの"),C("ルアンポー、ワシは新しい経本を買いました。字の大きいやつです"),LPS("よろしい。もう寝る前にお祝いのお経を唱えんで済むのう"),N("🌙 雨安居：ルアンポーはお寺にこもる。ほかの幽霊がよく来るようになる")]
   :y===3?[N("今年の雨安居、ルアンポーはナーン・ターニーの祠の前に、いつもの年より長く立っていた"),LPS("この安居は、もう心配しておらんよ。このジムには良い守り手がおるからの"),C("ルアンポーのほうが、ワシらより彼女をよくご存じですね"),LPS("マネージャーのおじいさんが若い頃から見ておるよ…あの頃は、よく笑うお方じゃった"),N("🌙 雨安居：ほかの幽霊がよく来るようになる")]
   :[N("また一年たって雨安居。ジムのみんなで、いつものように大きなろうそくをお寺へ運んだ"),LPS(pk(["功徳はマッサージオイルのようなものじゃ。毎日塗れば温かい。塗るのをやめれば冷えてしまう","わしは三か月寺にこもる。その三か月、ジムの功徳を守りなさい。よくないものたちは、坊主が寺を出ない時期を知っておるからの","今年はクルー・デーンにも言っておくれ。お経はよいが、真夜中過ぎに大声はいかん。村の人から苦情が来ておる"])),N("🌙 雨安居：ほかの幽霊がよく来るようになる")];}}];
 bk.steps=[{inject:G=>{const y=ghYear(G),S=ghSt(G);return y<=1?b1:[N("雨安居が明けて、朝早くから托鉢が始まった"),LPS(S.shrine?pk(["この安居の間、バナナの木立の祠はにぎやかだったのう。毎晩、笑い声が聞こえたよ","そちらの守り神がピーポーンを二度も水路に落としたそうじゃな…よろしい。発酵魚がなくならずに済む"]):(S.merit>=50?"安居が明けた。これで寺を出られる…何日かしたらジムに寄ろう。バナナの木立のことで話がある":"安居が明けたぞ。バナナの木立のことを助けてあげたいが、ジムの功徳がまだ足りん。五十まで積みなさい。そうしたら訪ねていこう")),C("はい、ルアンポー")];}}];}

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
GH_ACT.wood={name:"プレーの大工に祠のチーク材を注文",desc:"ナーン・ターニーの祠クエスト 第2段階",cost:15000,merit:3};
CAMP_ACTIONS.gh_wood={name:GH_ACT.wood.name,desc:GH_ACT.wood.desc,cost:15000,get hidden(){return typeof G==="undefined"||!G||!ghSt(G).on||ghSt(G).sq!==2;}};
{const A=CAMP_ACTIONS.gh_shrine;Object.defineProperty(A,"hidden",{get(){if(typeof G==="undefined"||!G)return true;const S=ghSt(G);return !S.on||S.shrine||(S.sq||0)<4;}});}
{const _d=doCampAction;doCampAction=function(G,k){const n=_d(G,k);if(n!=null&&k==="gh_wood"){const S=ghSt(G);S.sq=3;S.sqAbs=gameWeek(G);save();return "プレーの大工からトラックいっぱいのチーク材が届いた。クルー・デーンは大工が泣きそうになるまで値切った · 次の段階：ナーン・ターニーが夢であなたの心を試しに来る";}return n;};}

/* --- a generic dream duel for the big nights --- */
function ghDuel(o,cb){const f=G.F[o.fid];const S=ghSt(G),save0=S.merit;if(o.adj)S.merit=clamp(S.merit-(o.adj*20),0,GH_MAX);const qid=ghFoe(G,o.kind,f);S.merit=save0;
  const a=o.tani?ghAlly(G,f):f.id,clean=()=>{delete G.F[qid];if(o.tani)delete G.F[a];};
  if(!o.live){const F=quickFight(G.F[a],G.F[qid],(G.seed^0x5ee)+gameWeek(G)*17+o.kind.length,o.rounds||GH_ROUNDS);clean();cb(dmWinFrom(F)==="A");return;}
  const bk={id:"bduel"+gameWeek(G)+o.kind,a,b:qid,week:G.week,tier:"dream",rounds:o.rounds||GH_ROUNDS,ev:1,dream:1,ctrl:ghCtrl(G,o.tani?1:0),waiDone:true,bg:"bg_dream.webp"};ghCtrlToast(bk);
  try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;clean();cb(!!(F&&F.result&&F.result.win==="A"));});}
const CHOOSE=(t1,t2)=>({choice:[{t:t1,fx:()=>{UI.ghLive=1;}},{t:t2,fx:()=>{UI.ghLive=0;}}]});
const MORNING=()=>({n:"nar",t:"― 次の日の朝 ―",bg:"camp",show:[]});

/* --- story beats across the three years (weekly extras) --- */
{const _s=ghStory;ghStory=function(done){const S=ghSt(G);if(!S.on)return false;const y=ghYear(G),L=GH_LENT(),R=roster(G).filter(f=>!f.injury);
  /* year 1 finale: the dark-moon brawl after Lent */
  if(!S.f1&&!S.shrine&&S.haunts>=2&&G.week>L[1]&&(y>=2||Object.keys(S.ogSeen||{}).length>=1)&&R.length){S.f1=1;save();const f=ghPickFighter(G)||R[0];
    ghPlay([N("雨安居明けの新月の夜。真夜中、ジムの明かりがいっせいに消えた"),{n:"nar",t:"夢の中、ジムのみんながバナナの木のリングに立っていた。周りには紫の光、オレンジの光、ひづめの音、バサバサという羽音…四人の幽霊が勢ぞろいしていた",bg:"dream"},
     {n:"npc",who:"ピーマーボン",t:"ヒヒーン！このジムは功徳が多すぎる。オレたちがぺしゃんこに踏みつぶしてやる！"},TN("…誰が、何を踏みつぶすと？","scary"),
     N("緑の光がリングの真ん中に割って入った。ナーン・ターニーが腕を組んで立ち、長い髪がリングいっぱいに広がる"),TN("ここで金縛りにするのは、わらわだけの権利だよ！田舎者はよそでやりな！","angry"),
     MY("（…かばってくれてるの？）"),TN(`かばってなどおらぬ！縄張りを譲りたくないだけさ！…${f.name}、小さいのはわらわが片づける。そなたはあの馬を頼むよ`,"angry_smile"),
     CHOOSE(`応援する：${f.name}対ピーマーボン（夢の中の試合）`,"お経を唱えて、結果だけ見る")],()=>{const live=UI.ghLive;UI.ghLive=null;
      ghDuel({fid:f.id,kind:"mabong",adj:.4,live},win=>{S.stage=Math.max(S.stage,2);save();
        ghPlay([N(win?"ピーマーボンはヒヒーンといななきながらジムの外へ逃げていった。残りの三人も、散り散りに後を追う":"ピーマーボンに選手が蹴り飛ばされた。でもナーン・ターニーが飛び込み、バナナの葉でたたいて追い払ってくれた"),
          TN(win?"ふん…まあまあだね":"ほらね。わらわがおらねば、そなたたちは危なかったよ",win?"angry_smile":"angry"),
          TN("助けたと思うでないよ…だが来年、そなたたちが十分に功徳を積んだら、屋根のあるところに移るのを考えてもよいがね","shy"),
          GMOFF(),MORNING(),C("ゆうべ、ナーン・ターニーが助けてくれる夢を見た…来年は本気でタンブンしねえとな"),
          N("📜 ナーン・ターニーとの一年目が終わった ― 来年：二年目の雨安居を乗り切ろう。安居明けにジムの功徳が50あれば、ルアンポーが祠のことで助けに来てくれる")],done,{bg:"dream",look:"casual"});});},{bg:"dream_room",look:"casual"});return true;}
  /* year 2: the shrine quest — Luang Pho (old beat, now sq=1), the spot, the teak (camp action), Tani's test */
  if(S.sq===1&&gameWeek(G)-(S.sqAbs||0)>=1){S.sq=2;S.sqAbs=gameWeek(G);save();
    playScene([N("クルー・デーンは朝から巻き尺を持ってジムの周りを歩き、祠の場所を探している"),C("マネージャー、どこがいいと思う？家主にも聞かねえとな…"),
     {choice:[{t:"バナナの木立の横、いちばん大きな木の下",then:[N("風もないのに、木立中の葉がそっと揺れた"),C("…今、うなずいたよな")]},
      {t:"リングの横。毎日試合が見られるように",then:[N("クルー・デーンの巻き尺がひとりでにパチンと巻き戻り、指をしっかりはさんだ"),C("いてっ！…リングはやめておこう。バナナの木立の横だな")]},
      {t:"台所の横。お供えが温かいうちに届くように",then:[N("台所から揚げバナナの匂いが漂ってきた。すると、鍋が一つひとりでにひっくり返った"),C("…台所には揚げバナナがある。気に入らねえだろうな。バナナの木立の横にしよう")]}]},
     N("🏮 ナーン・ターニーの祠クエスト：場所が決まった ― 次の段階はプレーのチーク材を注文（ジム活動）")],done,{bg:"camp",look:"casual"});return true;}
  if(S.sq===3&&gameWeek(G)-(S.sqAbs||0)>=1){S.sqAbs=gameWeek(G);let ok=0;const Q=(_,o)=>({choice:o.map(([t,good,reply,img])=>({t,fx:()=>{if(good)ok++;},then:[TN(reply,img)]}))});save();
    ghPlay([N("チーク材がジムに届いた夜。夢の中で、ナーン・ターニーが材木の山の上に脚を組んで座っていた"),TN("わらわに家を建ててくれるのかえ…その前に、そなたがわらわをどれだけ知っておるか確かめるよ。三つ答えておくれ","angry_smile"),
     TN("一つ目。わらわがいちばん好きなお供えは？","neutral"),Q(0,[["ココナッツ団子",1,"正解…甘さは控えめにね","smile"],["揚げバナナ",0,"……あと三年、金縛りになりたいのだね？","scary"],["ピザ",0,"ピザとは何だい…幽霊の食べ物ではなさそうだね","angry"]]),
     TN("二つ目。わらわの木に結ぶとよい布は？","neutral"),Q(1,[["三色の絹布",1,"そうとも…緑と黄色と桃色。いちばんきれいだよ","shy"],["クルー・デーンの腰布",0,"あれは十年分のマッサージオイルの匂いがする。お断りだよ！","angry"],["ハート柄のピンクのリボン",0,"…悪くはないね。だが、違うよ","angry_smile"]]),
     TN("最後の問いだよ…なぜ、わらわに祠を建てたいのだい","neutral"),Q(2,[["お礼を言いたいし、バナナの木のことを謝りたいから",1,"…思っていたより、よい答えだね","shy"],["当たり番号がほしいから",0,"わかっておったよ！村中がそう思っておるのだから","angry"],["幽霊が怖いから",0,"怖いのに幽霊の家を建てるとは…人間の理屈は変わっておるねえ","angry_smile"]]),
     {inject:()=>{if(ok>=2){S.sq=4;save();return [TN(`正解は${ok}問…合格だよ！祠を建ててよろしい。ただし緑に塗ること。ほかの色はだめだよ`,"smile"),GMOFF(),N("🏮 試験に合格 ― ジム活動で「ナーン・ターニーの祠を建てる」が解放")];}
       return [TN(`正解はたったの${ok}問…もっとわらわのことを知ってから、出直しておいで`,"angry"),GMOFF(),N("数週間後、ナーン・ターニーがまた試しに来る")];}}],done,{bg:"dream",look:"casual"});
    S.sqAbs=gameWeek(G)+1;return true;} /* sq stays 3 unless she passes you inside the scene; a retry comes two weeks on */
  /* the shrine is neglected: she sulks, then makes up once merit comes back */
  if(S.sulk===2){S.sulk=0;S.lowW=0;save();playScene([N("祠の埃はぴかぴかにふき取られ、新しい団子はまだ温かく、赤いジュースには氷がたっぷり入っている"),TN("…ふん。まあ、ましになったね","angry_smile"),TN("団子で機嫌が直ったのではないよ。そなたが、またわらわを思い出してくれたからさ","shy"),N("🏮 ナーン・ターニーの機嫌が直った ― また今まで通りジムを守ってくれる")],done,{bg:"camp_night",look:"casual"});return true;}
  /* year 3 finale: the Lent truce — your fighter, then Tani against the phi phong elder */
  if(!S.f3&&S.shrine&&y>=3&&G.week>L[1]&&R.length){S.f3=1;S.f3Abs=gameWeek(G);save();const f=ghPickFighter(G)||R[0];let w1=false;
    ghPlay([N("三年目の雨安居明け。その夜はいつになく風が強く、木立中の葉が、何百人もの人がいっせいにささやくような音を立てた"),{n:"nar",t:"夢の中、四人の幽霊がリングに横一列に並んでいた。真ん中にいるのは、これまででいちばん大きなピーポーン。鼻の光がまぶしくて目が痛い",bg:"dream"},
     {n:"npc",who:"ピーポーンの長老",t:"くんくん…三年間、このジムのせいで発酵魚にありつけなかった。今夜で決着じゃ。二試合勝ったら、もう騒ぎには来ん"},
     TN("受けて立つよ！一試合目はこの家の選手、二試合目はわらわじゃ","angry"),MY("（今度は言われるまでもない…声の限り応援するだけ）"),
     CHOOSE(`応援する：${f.name}対クラスー（夢の中の試合）`,"お経を唱えて、結果だけ見る")],()=>{const live=UI.ghLive;UI.ghLive=null;
      ghDuel({fid:f.id,kind:"krasue",adj:.6,live},win=>{w1=win;
        ghPlay([N(win?`${f.name}の一撃で、クラスーはくるくる回りながら田んぼの向こうへ飛んでいった`:`クラスーはクスクス笑った。${f.name}はリングの真ん中に崩れ落ちた`),TN(win?"見事だよ！次はわらわの番だね":"気にするでない…次の試合で、わらわが取り返してあげる",win?"smile":"angry"),
          CHOOSE("ナーン・ターニー対ピーポーンの長老を応援する（夢の中の試合）","お経を唱えて、結果だけ見る")],()=>{const live2=UI.ghLive;UI.ghLive=null;
          ghDuel({fid:f.id,kind:"phiphong",adj:1,live:live2,tani:1},win2=>{const both=w1&&win2;S.truce=win2?1:0;S.tb=clamp((S.tb||0)+(win2?6:2),0,ghCap(G));save();
            ghPlay([N(win2?"ナーン・ターニーがくるりと回ってバナナの葉で力いっぱい打つと、ピーポーンの長老は水路に転げ落ち、オレンジの光がふっと消えた":"ピーポーンの長老に押されて、ナーン・ターニーはコーナーの柱まで下がった。それでも、まだ立っている"),
              {n:"npc",who:"ピーポーンの長老",t:win2?"くんくん…参った、参った。約束は約束じゃ。これからはたまにしか寄らん…台所の前に、発酵魚を一杯置いてくれればよい":"くんくん…この家の守り神は根性があるのう。負けは認めんが、来る回数は少し減らしてやろう"},
              TN(win2?"聞いたかえ！この家には守り神がおるのだよ！":"…来年はもっと稽古するよ",win2?"angry_smile":"angry"),
              TN("もう三年だね。そなたがここへ来て、蹴って、騒いで、タンブンして、わらわと話して…こんなに寂しくない三年は、今までなかったよ","shy"),
              GMOFF(),MORNING(),C(both?"ゆうべ、幽霊に二試合続けて勝つ夢を見た…記録ノートの最後のページに書いておく。誰も見ないページにな":"ゆうべもまた変な夢を見た…でも起きたら、なんだか心が軽いんだ"),
              N("📜 ナーン・ターニーの三年の物語が完結 ― これからもジムの功徳を守ろう。功徳が減ると祠に埃が積もって彼女がすねる。雨安居の幽霊も、ときどき立ち寄る")],done,{bg:"dream",look:"casual"});});},{bg:"dream",look:"casual"});});},{bg:"dream_room",look:"casual"});return true;}
  return _s(done);};}
/* once the truce stands, the Lent ghosts drop by less */
{const _o=ghOtherDue;ghOtherDue=function(G,rng){const S=ghSt(G);if(S.truce&&rng()<.3)return null;if(S.sulk===1)return _o(G,()=>rng()*.8);return _o(G,rng);};}

/* --- year-by-year sightings and the haunt lines while she sulks --- */
{const _h=ghHaunt;ghHaunt=function(done){const S=ghSt(G);if(S.shrine&&S.sulk===1){const keep=GH_TANI_LINE[2];GH_TANI_LINE[2]=GH_SULK;const st=S.stage;S.stage=2;try{_h(done);}finally{GH_TANI_LINE[2]=keep;S.stage=st;}return;}_h(done);};}
{const s0=Object.assign({},ghSight);for(const k of Object.keys(ghSight))ghSight[k]=f=>{const y=ghYear(G);return y<=1?s0[k](f):ghSight2[k][Math.min(y,3)-2](f);};}

/* --- Tani's year-3 talks, hearts gated by year, and her yearly days --- */
const TT3=[
 {k:"fights",o:[TN("百年前、このあたりでは毎月お寺の祭りがあってね。麻ひもを拳に巻いた者たちが境内で戦うのを、わらわは木立から全部見ておったよ","smile")],
  c:[["昔のムエタイは今と違った？",3,"ラウンドもグローブもなく、相手が参ったと言うまで戦って、それから一緒に飯を食べに行くのさ…わらわは、そこがいちばん好きだった","smile"],["今まで見た中で、いちばん強かった人は？",2,"わらわの木を半分に蹴り折った者がおった。腹が立ったよ…だが、強いのは認めた","angry_smile"],["ムエタイが好きなの？",1,"リングのそばで生まれたのだよ。好きにならぬわけがなかろう","neutral"]]},
 {k:"name",o:[TN("わらわには本当の名がない。「ナーン・ターニー」は人が呼ぶ名さ…そなたが名をくれるなら、何とつける？","shy")],
  c:[["ターニーのままできれいだよ",3,"…ではこの名を、今までより好きになることにしよう","shy"],["エメラルド",1,"市場の前の金屋みたいだね。だが…悪くない","angry_smile"],["バナナちゃん",-1,"……また金縛りに来てほしいのかえ？","scary"]]},
 {k:"future",o:[TN("昨日、背広の者がジムの隣の土地を測りに来ておった…木立は切られるのかえ","neutral")],
  c:[["この木立は誰にも切らせないよ",4,"…そなたの祖父とそっくりだ。一字一句、同じことを言う","shy"],["隣を測りに来ただけだよ",1,"わらわは嫌だよ。隣だって嫌だ","angry"],["切られるなら、祠と一緒に引っ越そう",3,"そなたと引っ越すのかえ…悪くない響きだね","smile"]]},
 {k:"jealous",o:[TN("やきもちではないよ。幽霊は妬かぬ…ただ、近頃そなたが誰とよく出かけておるのか、知りたいだけさ","angry_smile")],
  c:[["ジムの子たちだよ",2,"それならよい。大事にしておやり。見ておるからね","neutral"],["いちばんよく話しに来るのはここだよ",3,"…また口が上手だねえ。だが、本当のことだ","shy"],["どうして知りたいの？",1,"わらわは守り神だよ！家のことは何でも知っておらねば！","angry"]]},
 {k:"sleep",o:[TN("幽霊は眠らぬが、目を閉じてそなたたちのいびきを聞く夜もある…そなたの先生のは、ルークトゥンの節回しだね","smile")],
  c:[["夢は見られるの？",3,"昼間に見るよ…サンドバッグを蹴ってみる夢さ","smile"],["ジムでいちばんいびきが大きいのは誰？",2,"クルー・デーンだね。次は、赤と白のひもを結んだ子…あの子には言わないでおくれ","angry_smile"],["夜は寂しくない？",2,"寂しいさ…だが今は、数えるいびきがある。前ほど寂しくはないよ","shy"]]},
 {k:"grandpa",o:[TN("そなたの祖父はね、若い頃、祭りの試合に負けて、わらわの木の横で一晩中泣いておったよ","neutral")],
  c:[["それで、どうしたの？",3,"バナナの葉をかけてやったよ…次の日、わらわの木を五百回蹴ったが、蹴らせてやった","shy"],["じいちゃんも泣き虫だったんだね",1,"負ければ誰だって泣くさ。そなたもね。見ておったよ","angry_smile"],["じいちゃんを見守ってくれてありがとう",4,"…この家の者は、みんな見守っておるよ。そなたもね","smile"]]},
 {k:"scared",o:[TN("今でもわらわが怖いかえ。正直にお言い","neutral")],
  c:[["もう怖くないよ",2,"よろしい…だが、金縛りはまだできるからね。お忘れでないよ","angry_smile"],["夜中の三時だけ、ちょっと怖い",3,"ひひ、三時には、わらわも自分が少し怖いよ","smile"],["いつかいなくなっちゃうのが怖い",4,"……どこへも行かぬよ。わらわを覚えていてくれる人がおる限りはね","shy"]]},
 {k:"promise",o:[TN("一つ、約束してくれるかえ","neutral")],
  c:[["どんな約束でもするよ",3,"仏日のたびに赤いジュースを持ってきて、あの子らに、蹴る前に手を合わせるよう言っておくれ…それだけさ。簡単だろう？","smile"],["約束の中身によるよ",1,"そうやって用心するところ、好きだよ","angry_smile"],["宝くじの番号のことなら約束しないよ",2,"ふん！そんなことを頼むつもりはないよ…だが、手がかりくらいはあげてもよいがね","shy"]]}];
for(const t of TT3)t.y=3;TT.push(...TT3);
TH[0].need=G=>!!ghSt(G).shrine;TH[1].need=G=>ghYear(G)>=3;TH[1].at=35;TH.splice(2,1); /* the third heart now plays on Loy Krathong night */
{const _t=ghTalk;ghTalk=function(){const S=ghSt(G),y=ghYear(G),keepTT=TT.slice(),keepTH=TH.slice();
  const tt=TT.filter(t=>(t.y||2)<=y),th=TH.map(h=>h.need&&!h.need(G)?{...h,at:999}:h);TT.length=0;TT.push(...tt);TH.length=0;TH.push(...th);
  try{_t();}finally{TT.length=0;TT.push(...keepTT);TH.length=0;TH.push(...keepTH);}};}
const GH_SONG=()=>[ghWk(12,3),ghWk(16,3)],GH_BLOSSOM=()=>[ghWk(10,7),ghWk(17,7)],GH_LOY=()=>[ghWk(20,10),ghWk(28,10)];
EVENTS.push(
 {id:"gh_songkran",annual:true,look:"casual",bg:"camp",pri:2,when:G=>{const S=ghSt(G);return S.on&&S.shrine&&ghYear(G)>=2&&ghIn(G,GH_SONG());},steps:[{inject:G=>{const S=ghSt(G),first=!S.songN;S.songN=(S.songN||0)+1;S.merit=clamp(S.merit+5,0,GH_MAX);S.tb=clamp((S.tb||0)+2,0,ghCap(G));
   return first?[N("ソンクラーン。ジムのみんなが香り水を持ってきて、ナーン・ターニーの祠にかけた。クルー・デーンはゆっくりと、心を込めて水を注ぐ"),N("そこへカティが、桶いっぱいの水をざばっとかけた…祠に、バナナの木に、そしてクルー・デーンに"),TN("ひひひひ！涼しいねえ！もう一杯！","smile"),C("なんで木立のほうから水をかけ返された気がするんだ…"),N("🪷 ジムの功徳 +5 · ナーン・ターニーとの親密度 +2")]
    :[N("また一年たってソンクラーン。ジムのみんなで、いつものようにナーン・ターニーの祠に水をかけた"),TN(pk(["今年は香り水を多めにしておくれ。この匂いが好きなのだよ","去年みたいに乱暴にかけないでおくれ。絹布が三日も乾かなかったよ","ソンクラーンになると、年に一度の風呂に入った気分だよ…冗談さ"]),"smile"),N("🪷 ジムの功徳 +5")];}}]},
 {id:"gh_blossom",annual:true,look:"casual",bg:"camp_night",pri:2,when:G=>{const S=ghSt(G);return S.on&&S.shrine&&ghYear(G)>=3&&ghIn(G,GH_BLOSSOM());},steps:[{inject:G=>{const S=ghSt(G),first=!S.bloN;S.bloN=(S.bloN||0)+1;S.tb=clamp((S.tb||0)+3,0,ghCap(G));
   return first?[N("祠の横の木が、今年最初の赤紫の花芽をつけた。縁起がいい、とクルー・デーンが言った"),TN("…今日はわらわの誕生日だよ。毎年、最初の花芽が出る日に、一つ年を取ると数えておる","shy"),MY("それで、今いくつなの？"),TN("女に年を聞くとは…幽霊相手でも失礼だよ！","angry"),
     N("その夜、みんなは祠の周りに小さなろうそくを灯した。マリはお盆いっぱいの団子を作り、カティは最初から最後まで音の外れた誕生日の歌を歌った"),TN("…ありがとうね。みんな","smile"),N("💚 ナーン・ターニーとの親密度 +3")]
    :[N("今年も最初の花芽が出た。ナーン・ターニーの誕生日が、また巡ってきた"),TN(pk(["今年の団子は甘さがちょうどよい。合格だよ","また一つ年を取ったよ…だが、数えるでないよ！","今年のろうそくは去年より多いね。見ておるよ。数えたからね"]),"smile"),N("💚 ナーン・ターニーとの親密度 +3")];}}]},
 {id:"gh_loy",annual:true,look:"casual",bg:"camp_night",pri:3,when:G=>{const S=ghSt(G);return S.on&&S.shrine&&ghYear(G)>=3&&ghIn(G,GH_LOY());},steps:[{inject:G=>{const S=ghSt(G);
   if(!S.loyHeart&&(S.tb||0)>=55){S.loyHeart=1;S.th=Math.max(S.th||0,3);S.tb=clamp(S.tb+5,0,ghCap(G));return [GMON(),N("ロイクラトンの夜。みんなは川辺の祭りに出かけた。あなたはパンの灯籠を一つ持って、祠へ戻ってきた"),
     TN("…パンの灯籠。バナナの葉ではないのだね","shy"),MY("今年はみんなパンにしてもらったんだ。魚も食べられるしね"),TN("ひひひ…そなたは本当に、おかしな人だねえ","smile"),
     N("ナーン・ターニーがふわりと降りてきて隣に座った。こんなに近くに座ったのは初めてだ。その体は、朝露のようにひんやりしている"),TN("わらわは幽霊で、そなたは人間。わらわはここにあと百年おるが、そなたはあと何十年かだ","neutral"),
     TN("それでも…友達にはなれると思うよ。このジムを一緒に見守っていく友達さ。そなたが年を取って、バナナの木を蹴れなくなるまで","smile"),MY("友達だよ"),
     TN("よし！では友達は、仏日のたびに赤いジュースを持ってくること。忘れるでないよ！","angry_smile"),N("遠くで花火が川の上に上がった。淡い緑の光が木立から立ちのぼり、花火の光に混ざっていった"),GMOFF(),N("💚 ナーン・ターニーがあなたの親友になった ― ジムをもっと強く守ってくれる")];}
   return [N("ロイクラトンの夜。みんながパンの灯籠を流し、バナナの葉には誰も触れなかった"),TN(pk(["今年いちばん早く沈んだのは、カティのパンの灯籠だね。ひひ","そなたたちのおかげで、川の魚が毎年太っていくよ","今年はわらわも灯籠を流したよ…どれかは教えてあげない"]),"smile")];}}]});


/* ================= Phase 5 (v1.91.144, Man): a side story that guides the player and never crowds the main game =================
   - ghost scenes of every kind at most once every 3 weeks, after the main quests
   - fevers capped per season; Kru Daeng nudges a player who lets merit sink
   - closeness capped by year (the friendship belongs to year 3)
   - with merit (or the shrine) you command your fighter's corner in a dream; from heart 2 you command Tani's
   - after the story, Tani now and then brings a wandering ghost to fight; offerings at her card like gifts */
const GH_GAP=3,GH_FEVER_MAX=6,GH_ROUNDS=3; /* v1.91.144 (Man): dream fights go three rounds */
const ghCapY=G=>{const y=ghYear(G);return y>=3?100:y===2?40:20;},ghCap=G=>Math.max(ghCapY(G),ghSt(G).tb||0); /* never takes back closeness an older save already has */
const ghCtrl=(G,tani)=>{const S=ghSt(G);return tani?(S.th||0)>=2:(S.merit>=60||!!S.shrine);};
const ghCtrlToast=bk=>{try{if(bk.ctrl)setTimeout(()=>toast(bk.a==="q_tani_ally"?"💚 ナーン・ターニーはあなたの言葉を聞いてくれる ― 指示を全部出せる":"🪷 ジムの功徳が十分ある。夢の中でも体が動く ― 指示を全部出せる"),400);}catch(e){}};

/* what to do next — shown on the merit bar, in the help and in Kru Daeng's tips */
function ghGoal(G){const S=ghSt(G),y=ghYear(G);if(!S.on)return "";
  if(S.shrine&&S.sulk===1)return "ナーン・ターニーがすねて、祠に埃が積もっている ― タンブンしてジムの功徳を45まで戻そう";
  if(y<=1)return S.f1?"来年：雨安居を乗り切ろう。安居明けに功徳が50あれば、ルアンポーが祠のことで来てくれる":"一年目：タンブンしてジムの功徳を高く保とう。幽霊が来にくくなり、選手も熱を出しにくい";
  if(!S.shrine){if(!S.sq)return y===2&&G.week<=GH_LENT()[1]?"雨安居が明けるのを待ち、ジムの功徳を50に保とう ― ルアンポーが祠のことを教えてくれる":"タンブンしてジムの功徳を50にしよう ― ルアンポーが祠のことを教えてくれる";
    return ["","クルー・デーンが祠の場所を探すのを待つ（来週）","プレーのチーク材を注文 ― ジム活動で","ナーン・ターニーが夢で試しに来るのを待つ","ナーン・ターニーの祠を建てる ฿60,000 ― ジム活動で"][S.sq]||"";}
  if(y===2)return "祠へ話しに行くか、お供えをする ― キャラのタブ（今年の親密度は40まで）";
  if(!S.f3)return "三年目：ナーン・ターニーと仲良くなり、一緒に灯籠を流し、安居明けの挑戦に備えよう";
  return "ジムの功徳を25より下げないこと ― 下がると祠に埃が積もり、ナーン・ターニーがすねる";}
const GH_HELP=G=>{const S=ghSt(G);return [N("🪷 ジムの功徳って何？"),
  N(`今のジムの功徳 ${S.merit}/100 · ホーム（ジム活動のボタン）とジム活動の一覧の上で見られる。50以上なら変わらない。50未満だと、タンブンしなかった週に1減る`),
  N("功徳が高い：幽霊が来にくく弱くなり、選手も熱を出しにくい · 60以上：夢の試合で自分から指示を出せる · 25未満：幽霊がよく来て強くなり、熱も長引く"),
  N("「ジム活動」（週に1つ）でタンブンできる：朝の托鉢 +6 · ワイクルー +10 · 祠へのお供え +4 · 寄進の列 +12（6週間ごと） · 大きなタンブン +16 · 夏の少年僧の出家 +24（4月） · カティン祭 +30（雨安居明け）"),
  N("雨安居の間（7月末～10月末）、ルアンポーはお寺にこもり、ほかの幽霊がよく出るようになる"),
  N(`🎯 今は： ${ghGoal(G)}`)];};
Object.assign(ACT,{ghhelp:()=>{UI.modal=null;playScene(GH_HELP(G),()=>render(),{bg:"temple",look:"casual"});}});
{const _h=campActsHTML;campActsHTML=function(){const h=_h();if(typeof G==="undefined"||!G||UI.modal.pick)return h;const S=ghSt(G);if(!S.on)return h;
  return h.replace(/(<div class="ghbar"[^]*?<\/div>)/,`$1<div class="ghgoal"><span>🎯 ${ghGoal(G)}</span><button class="btn sm" data-act="ghhelp">ジムの功徳って何？</button></div>`);};}
{const _h=homeHTML;homeHTML=function(){const h=_h();try{const S=G&&G.gh;if(!S||!S.on)return h;const m=S.merit,c=m<25?"ghlow":"";
  return h.replace("<small>今週のジム活動",`<small><em class="ghm ${c}">🪷 ジムの功徳 ${m}</em> · 今週のジム活動`);}catch(e){return h;}};}
{const _t=coachTips;coachTips=function(force){const T=_t(force);try{const S=G&&G.gh;if(!S||!S.on||(!coachOn()&&!force))return T;
  if(S.merit<25)T.push({p:7,t:`ジムの功徳が残り ${S.merit}。幽霊がよく来て、選手が熱を出すぞ ― ジム活動で朝の托鉢かワイクルーを選んでくれ、マネージャー`,act:{k:"campacts",label:"活動を選ぶ"}});
  else if(S.sq===2||(S.sq===4&&!S.shrine))T.push({p:5,t:`ナーン・ターニーの祠： ${ghGoal(G)}`,act:{k:"campacts",label:"ジム活動"}});
  return T.sort((a,b)=>b.p-a.p);}catch(e){return T;}};}
/* the camp actions that make merit say so */
for(const [k,v] of [["merit",6],["waikhru",10]]){const A=CAMP_ACTIONS[k];if(!A)continue;const d0=A.desc;Object.defineProperty(A,"desc",{configurable:true,get(){try{return G&&G.gh&&G.gh.on?`${d0} · 🪷 ジムの功徳 +${v}`:d0;}catch(e){return d0;}}});}
{const _w=ghWeekly;ghWeekly=function(G){const S=ghSt(G),m0=S.merit;_w(G);if(!S.on)return;
  S.lowRun=S.merit<25?(S.lowRun||0)+1:0;
  if(m0>=25&&S.merit<25)try{setTimeout(()=>toast("🪷 ジムの功徳が25未満 ― 幽霊がよく来るようになる。タンブンのやり方はジム活動で"),600);}catch(e){}};}

/* Kru Daeng's nudge, and the loop's wandering ghosts */
{const _s=ghStory;ghStory=function(done){const S=ghSt(G);if(!S.on)return false;
  if(S.lowRun>=8&&gameWeek(G)-(S.nudge??-99)>=20){S.nudge=gameWeek(G);save();
    playScene([C("マネージャー…ジムの功徳のことで話がある"),C(`今のうちの功徳は残り ${S.merit}しかねえ。幽霊は毎月来るし、みんな次々に熱を出してる。ワシはお経の唱えすぎで声がかれちまった`),
      C("大きなタンブンじゃなくていい。朝の托鉢を一週おきにするだけで十分だ。三百バーツと安いしな。ワイクルーならもっといい"),C("ジム活動で見られるぞ。上のほうに 🪷 ジムの功徳のゲージがある"),
      {choice:[{t:"わかりました、クルー",then:[C("よし！ワシは明日五時に起きて、お供えの買い物に行ってくる")]},{t:"ジムの功徳って何だっけ",then:GH_HELP(G)}]}],done,{bg:"camp",look:"casual"});return true;}
  const y=ghYear(G);
  if(y>=4&&S.shrine&&S.f3&&!S.sulk&&!ghIn(G,GH_LENT())&&gameWeek(G)-(S.chAbs??(S.f3Abs||-99))>=16&&Math.random()<.2){S.chAbs=gameWeek(G);save();ghWander(done);return true;}
  return _s(done);};}
const GH_WANDER=[["krasue","バーンポーンのクラスー娘","このジムには強い守り神がいるって聞いたわ。手合わせをお願い！"],["krahang","アユタヤのさすらいクラハン","三日三晩飛んできた…一ラウンド頼む。それと、飯も食わせてくれ"],
 ["mabong","コラートの暴走ピーマーボン","ヒヒーン！足が速いだけで戦えないなんて言ったのは誰だ。試してみろ！"],["phiphong","ウボンの若いピーポーン","くんくん…三つの県の向こうから、ここの発酵魚が匂ってきた。一試合と交換だ"]];
function ghWander(done){const S=ghSt(G),R=roster(G).filter(f=>!f.injury);if(!R.length){done();return;}const [kind,name,taunt]=GH_WANDER[Math.floor(Math.random()*GH_WANDER.length)],f=R[Math.floor(Math.random()*R.length)];
  ghPlay([N("夜中の二時、ナーン・ターニーの祠が緑にぱっと光った。夢の中で、彼女がバナナの木のリングの前に立って待っている",),{n:"nar",t:"その隣には、見慣れない客が腕を組んで立っていた",bg:"dream"},{n:"npc",who:name,t:taunt},
   TN(pk(["流れ者の幽霊が勝負を挑みに来たよ…受けるかえ。おもしろそうだと思うがね","また客が来たよ。誰を出すのだい。それとも、わらわがやろうか","ちょうど退屈しておったところさ…受けるかえ。勝てば、たいていよい物を置いていくよ"]),"angry_smile"),
   {choice:[{t:`派遣：${f.name}が出る`,fx:()=>{UI.ghW={who:"f"};}},{t:"ナーン・ターニーに任せる",fx:()=>{UI.ghW={who:"t"};}},{t:"断って寝直す",fx:()=>{UI.ghW=null;},then:[TN("ふん、つまらないねえ…では、わらわが追い返しておくよ","neutral")]}]}],()=>{
   const w=UI.ghW;UI.ghW=null;if(!w){done();return;}
   ghDuel({fid:f.id,kind,adj:.4,live:1,tani:w.who==="t"},win=>{const gift=win?1500+Math.floor(Math.random()*4)*500:0;if(win){G.cash+=gift;S.merit=clamp(S.merit+4,0,GH_MAX);S.tb=clamp((S.tb||0)+3,0,ghCap(G));}save();
     ghPlay([N(win?`${name}は降参して大笑いし、リングの真ん中に古い布袋を置いていった`:`${name}が勝ち、一度お辞儀をして闇の中へ消えていった`),
       TN(win?pk(["見事だよ！このジムはただものではないと言っただろう","ひひ、今回の流れ者はただの準備運動だね","土産までもらって…全部宝くじに使うでないよ"]):pk(["気にするでない。流れ者には本当に強いのもおる","次は取り返そう","負けても楽しかったね。誰も熱は出さぬよ。わらわが見ておくから"]),win?"smile":"neutral"),
       GMOFF(),MORNING(),N(win?`朝起きると、祠の前に古い布袋が置いてあった。中にはお金が ฿${gift.toLocaleString()} · ジムの功徳 +4 · 親密度 +3`:"朝起きると、みんなすっきりしていて、誰も熱を出していない。ただ、知らない幽霊に負ける夢を見ただけだ")],done,{bg:"dream",look:"casual"});});},{bg:"dream_room",look:"casual"});}

/* offerings at her card, like gifts — once a week, does not use the week's free time */
const GH_GIFTS=[{k:"tom",n:"甘さ控えめのココナッツ団子",c:200,tb:4,m:3,img:"smile",r:["ココナッツ団子！…甘さもちょうどよい。わらわの好みがわかってきたね","ひひ、また団子だね。飽きないよ。飽きる日など来ないさ"]},
 {k:"red",n:"氷入りの赤いジュース",c:100,tb:3,m:2,img:"smile",r:["赤いジュース…生き返るよ。幽霊だって暑いのさ","そう、これくらい氷をたっぷりね。好きだよ"]},
 {k:"jas",n:"ジャスミンの花輪",c:150,tb:3,m:2,img:"shy",r:["ジャスミン…いい香りだね。一晩中かけておこう","照れてなどおらぬよ！…だが、きれいだね"]},
 {k:"silk",n:"新しい三色の絹布",c:800,tb:6,m:4,img:"shy",r:["新しい布！前のよりずっと鮮やかだ…ありがとうね","緑、黄色、桃色…色の選び方がわかってきたじゃないか"]},
 {k:"boba",n:"タピオカミルクティー",c:120,tb:2,m:1,img:"neutral",r:["この黒い粒は何だい…もちもちしておる。好きかどうか、まだ決めかねるね","今どきの人間は変わった物を飲むねえ…もう一杯くれるかえ"]},
 {k:"fry",n:"揚げバナナ",c:80,tb:-2,m:0,img:"angry",r:["……揚げバナナ。バナナの霊に供えるとは、何を考えておるのだい","わらわに親戚を食べさせる気かえ！"]}];
function ghGift(){const S=ghSt(G);if(!S.shrine||S.giftW===gameWeek(G))return;
  playScene([N("ナーン・ターニーの祠へ行った。何を供えよう"),{choice:[...GH_GIFTS.map(g=>({t:`${g.n} · ฿${g.c}`,fx:()=>{if(G.cash<g.c){UI.ghG=-1;return;}G.cash-=g.c;S.giftW=gameWeek(G);S.tb=clamp((S.tb||0)+g.tb,0,ghCap(G));S.merit=clamp(S.merit+g.m,0,GH_MAX);UI.ghG=g;save();},
     then:[{inject:()=>{const x=UI.ghG;UI.ghG=null;if(x===-1)return [N("お金が足りない…また今度")];return [TN(pk(x.r),x.img),N(`💚 親密度 ${x.tb>0?"+":""}${x.tb}${x.m?` · 🪷 ジムの功徳 +${x.m}`:""}`)];}}]})),{t:"また今度",then:[]}]}],()=>render(),{bg:"camp_night",look:"casual"});}
Object.assign(ACT,{ghgift:()=>{UI.modal=null;ghGift();}});
{const _p=peopleHTML;peopleHTML=function(){const h=_p();try{const S=G&&G.gh;if(!S||!S.shrine)return h;const used=S.giftW===gameWeek(G);
  return h.replace(/(data-act="ghtalk"[^>]*>[^<]*<\/button>)/,`$1<button class="btn sm" data-act="ghgift" ${used?"disabled":""}>${used?"今週はお供え済み":"お供えをする"}</button>`).replace(/(ความสนิท|closeness) (\d+)\/100/,(a,w,n)=>w+" "+n+"/"+(+n>ghCapY(G)?100:ghCapY(G)));}catch(e){return h;}};}

/* ================= Phase 6 (Man, 3 Dec 2026): the shrine grows with money, Tani gets her own skills, a ritual corner, and ghosts come in waves =================
   - shrine Lv.1–5 (money): Tani a little stronger each level, more rituals per fight, small camp perks
   - Tani's skills: points from closeness (every 10 = 1), three branches, used whenever she fights a ghost
   - in her fights the break is a ritual at the shrine (incense, khanom tom, red soda, chanting, sacred thread) — one a break, as many a fight as the shrine level
   - with the shrine up, the Lent ghosts no longer haunt one by one: they come as a wave every ~11 weeks (every ~4 in Lent) and Tani fights them back to back */
const W4=["punch","kick","knee","elbow"];
const GH_SLV=[null,
 {n:"小さなチークの祠",c:0,d:"ナーン・ターニーがジムの代わりに幽霊と戦う · インターバルの儀式は1試合1回（線香をあげる・団子を供える）"},
 {n:"木の縁側と前庭のある祠",c:40000,d:"ナーン・ターニーが強くなる · 儀式は1試合2回 · 赤いジュースを供える儀式が解放"},
 {n:"二階建ての祠。竹垣が木立を囲む",c:90000,d:"ナーン・ターニーがさらに強くなる · 儀式は1試合3回 · お経の儀式が解放 · 選手の疲労回復がもっと早くなる"},
 {n:"バナナの葉を彫った木の祠と、七色の絹布",c:160000,d:"ナーン・ターニーがさらに強くなる · 儀式は1試合4回 · 聖糸の儀式が解放 · ジムの功徳が減らなくなる"},
 {n:"美しいタイ様式の祠。前の花は決してしおれない",c:250000,d:"ナーン・ターニーが全開 · 儀式は1試合5回 · 幽霊襲来の報酬が1.5倍"}];
const GH_SLV_UP=[null,null,
 ["新しい縁側！…足をぶらぶらできるね。もう誰かの頭の上に座らずにすむ","smile"],
 ["二階建て！上は寝る所、下は客を迎える所…幽霊の客はお断りだよ","angry_smile"],
 ["バナナの葉の彫刻…本物のわらわの葉よりきれいに彫るとは。ふん、妬いてなどおらぬよ","shy"],
 ["家を丸ごと一軒…そなたは本当に、おかしな人だねえ。百年でもこのジムを守ってあげるよ","smile"]];
const ghSlv=G=>{const S=ghSt(G);return S.shrine?clamp(S.slv||1,1,5):0;};
/* --- Tani's own skills --- */
const GH_TREE=[
 {k:"leaf1",b:0,c:1,n:"バナナの葉打ち",d:"キック威力 +6% · キック精度 +2%",fx:{dmg:{kick:.06},hit:{kick:.02}}},
 {k:"leaf2",b:0,c:1,pre:"leaf1",n:"葉の巻きつけ",d:"回避 +2.5% · 開始体力 +6",fx:{evade:.025},hp:6},
 {k:"leaf3",b:0,c:2,pre:"leaf2",n:"リングを囲む木立",d:"全攻撃の威力 +5% 精度 +1%",fx:{dmg:{punch:.05,kick:.05,knee:.05,elbow:.05},hit:{punch:.01,kick:.01,knee:.01,elbow:.01}}},
 {k:"dew1",b:1,c:1,n:"朝露",d:"打ち合いの間にスタミナ回復",fx:{regen:.1}},
 {k:"dew2",b:1,c:1,pre:"dew1",n:"バナナの葉の冷気",d:"線香と団子の儀式の効果が1.5倍",rit:1.5},
 {k:"dew3",b:1,c:2,pre:"dew2",n:"田んぼ中の朝露を呼ぶ",d:"開始体力 +10 · 儀式の回数 1試合 +1回",hp:10,ch:1},
 {k:"ex1",b:2,c:1,n:"身につけた聖糸",d:"幽霊の回避 −3%",gfx:{evade:-.03}},
 {k:"ex2",b:2,c:1,pre:"ex1",n:"幽霊の弱みを知る",d:"幽霊の精度 −2.5%",gfx:{hit:-.025}},
 {k:"ex3",b:2,c:2,pre:"ex2",n:"ルアンポーの魔よけの経",d:"幽霊の威力 −6%",gfx:{dmg:-.06}}];
const GH_BR=["🍃 バナナの木 · 攻め","💧 朝露 · 回復","🧵 魔よけ · 対策"];
const ghTkPts=G=>Math.floor((ghSt(G).tb||0)/10),ghTkSpent=G=>GH_TREE.reduce((s,n)=>s+((ghSt(G).tk||{})[n.k]?n.c:0),0);
const ghTk=G=>{const S=ghSt(G),T=S.tk||{},o={fx:{hit:{},dmg:{},evade:0,regen:0},g:{hit:0,dmg:0,evade:0},hp:0,ch:0,rit:1};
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
 {k:"incense",lv:1,n:"線香をあげる",ic:"🕯️",d:"ナーン・ターニーのスタミナ回復",t:"線香の匂い…疲れが飛んだよ",fx:(F,m)=>{staAddPts(F.A,22*m);}},
 {k:"tom",lv:1,n:"団子を供える",ic:"🍡",d:"ナーン・ターニーの体力回復",t:"団子！甘さもちょうどよい。あと十ラウンドは立てるよ",fx:(F,m)=>{F.A.hp=clamp(F.A.hp+Math.round(12*m),0,Math.max(100,F.A.hp0||100));}},
 {k:"red",lv:2,n:"赤いジュースを供える",ic:"🥤",d:"試合終了までナーン・ターニーの威力アップ",t:"冷たい赤いジュース！今度は本気で打つからね",fx:F=>{for(const w of W4)F.A.sk.dmg[w]=(F.A.sk.dmg[w]||0)+.12;}},
 {k:"chant",lv:3,n:"お経を唱える",ic:"📿",d:"試合終了まで幽霊が外しやすくなる",t:"お経が聞こえたよ。あやつの耳は、もう何も聞こえておらぬさ",fx:F=>{for(const w of W4)F.B.sk.hit[w]=(F.B.sk.hit[w]||0)-.06;}},
 {k:"thread",lv:4,n:"聖糸を張る",ic:"🧵",d:"幽霊が避けにくくなり、スタミナも減る",t:"リングを聖糸で囲んだよ。もう逃げられはせぬ！",fx:F=>{F.B.sk.evade-=.08;staAddPts(F.B,-15);}}];
const ghRitLeft=F=>{const R=F.rit||{used:[]};return ghSlv(G)+ghTk(G).ch-R.used.length;};
{const _c=cornerHTML;cornerHTML=function(F){const U=UI.fight;if(!U||!U.b||!U.b.dream||!F||F.A.f.id!=="q_tani_ally"||typeof G==="undefined"||!G||!ghSlv(G))return _c(F);
  if(U.care&&!U.care.done){U.care.mode="off";U.care.done=true;U.care.q=0;}
  const R=F.rit||(F.rit={used:[],r:-1,now:null});if(R.r!==F.round)R.now=null;const h=_c(F),lv=ghSlv(G),left=ghRitLeft(F),cur=R.now&&GH_RIT.find(r=>r.k===R.now);
  const btns=GH_RIT.map(r=>{const lock=lv<r.lv,used=R.used.includes(r.k);return `<button data-act="ghrit" data-v="${r.k}" ${lock||used||left<=0||R.now?"disabled":""} class="${R.now===r.k?"picked":""}"><span>${r.ic}</span><small>${lock?`🔒 祠 Lv.${r.lv}`:r.n}</small></button>`;}).join("");
  const blk=`<div class="care ghrit"><div class="need"><img class="face sm" src="${ASSET}npc_tani_face.webp" alt=""><span>${cur?`${cur.n}済み · ${cur.d}`:left>0?`祠の儀式は1ラウンド1つ · 残り ${left}回（この試合）`:"この試合の儀式は全部使った"}</span></div><div class="carebtns five">${btns}</div></div>`;
  return h.includes('<div class="ohead">')?h.replace('<div class="ohead">',blk+'<div class="ohead">'):h.replace('<div class="opts">',blk+'<div class="opts">');};}
Object.assign(ACT,{ghrit:d=>{const U=UI.fight,F=U&&U.F;if(!F||!F.rit||F.rit.now||ghRitLeft(F)<=0)return;const r=GH_RIT.find(x=>x.k===d.v);if(!r||ghSlv(G)<r.lv||F.rit.used.includes(r.k))return;
  r.fx(F,r.lv===1?ghTk(G).rit:1);F.rit.used.push(r.k);F.rit.now=r.k;F.rit.r=F.round;U.caption={text:`${TANI}: “${r.t}”`,side:"A"};try{AU.sfx("skillup");}catch(e){}render();}});
/* --- the shrine panel: level, upgrade, Tani's skills --- */
function ghShrineHTML(){const S=ghSt(G),lv=ghSlv(G),L=GH_SLV[lv],nx=GH_SLV[lv+1],pts=ghTkPts(G),sp=ghTkSpent(G),T=S.tk||{};
  const node=n=>{const on=!!T[n.k],ok=!n.pre||T[n.pre],can=!on&&ok&&pts-sp>=n.c;return `<button class="ghnode ${on?"on":""}" data-act="ghtk" data-v="${n.k}" ${can?"":"disabled"}><b>${n.n}</b><small>${n.d}</small><i>${on?"✓ 習得済み":`${n.c}pt`}</i></button>`;};
  const wk=S.wvAbs!=null?Math.max(0,ghWaveGap(G)-(gameWeek(G)-S.wvAbs)):null;
  return `<h2>🏮 ナーン・ターニーの祠</h2>
  <div class="ghsh"><img class="face" src="${ASSET}npc_tani_face.webp" alt=""><div><b>${L.n}</b><small>祠 Lv.${lv}/5 · 💚 親密度 ${S.tb||0}${S.kb?" · クーブン":""} · 🪷 ジムの功徳 ${S.merit}</small><small>${L.d}</small></div></div>
  ${nx?`<div class="ghup"><div><b>次の段階： ${nx.n}</b><small>${nx.d}</small></div><button class="btn primary" data-act="ghslvup" ${G.cash<nx.c?"disabled":""}>アップグレード ${fmt(nx.c)}</button></div>`:`<p class="meta">祠は最大まで成長した</p>`}
  <h3>ナーン・ターニーの技 · 残りポイント ${pts-sp}/${pts}</h3><p class="meta">ポイントは親密度10ごとに1つもらえる · ナーン・ターニーが幽霊と戦うたびに使われる · 祠が立派なほど、ナーン・ターニー自身も強くなる</p>
  <div class="ghtree">${GH_BR.map((b,i)=>`<div class="ghbr"><h4>${b}</h4>${GH_TREE.filter(n=>n.b===i).map(node).join("")}</div>`).join("")}</div>
  ${wk!=null?`<p class="meta">👻 次の幽霊襲来まで約 ${wk}週${ghIn(G,GH_LENT())?"（雨安居の間は頻繁）":""} · 撃退した回数：${S.wvWin||0}</p>`:`<p class="meta">👻 雨安居の間は幽霊がよく襲来する。ナーン・ターニーが何人もの幽霊と連戦する</p>`}
  ${sp?`<div class="center endbtns"><button class="btn ghost" data-act="ghtkreset">ポイントを全部戻す</button></div>`:""}`;}
Object.assign(ACT,{
 ghshrine:()=>{if(!ghSlv(G))return;UI.modal={type:"ghshrine"};render();},
 ghtk:d=>{const S=ghSt(G),n=GH_TREE.find(x=>x.k===d.v);if(!n)return;S.tk=S.tk||{};if(S.tk[n.k]||(n.pre&&!S.tk[n.pre])||ghTkPts(G)-ghTkSpent(G)<n.c)return;S.tk[n.k]=1;try{AU.sfx("skillup");}catch(e){}save();render();},
 ghtkreset:()=>{ghSt(G).tk={};save();render();},
 ghslvup:()=>{const S=ghSt(G),lv=ghSlv(G),nx=GH_SLV[lv+1];if(!nx||G.cash<nx.c)return;G.cash-=nx.c;S.slv=lv+1;save();UI.modal=null;const L=GH_SLV_UP[lv+1];
   playScene([N(`大工が一週間かけて祠を直した · ${nx.n}`),TN(L[0],L[1]),N(`🏮 祠 Lv.${lv+1} · ${nx.d}`)],()=>{UI.modal={type:"ghshrine"};render();},{bg:"camp_night",look:"casual"});}});
{const _p=peopleHTML;peopleHTML=function(){const h=_p();try{if(!G||!ghSlv(G))return h;return h.replace(/(<button class="btn sm primary" data-act="ghtalk")/,`<button class="btn sm gold" data-act="ghshrine">🏮 祠 Lv.${ghSlv(G)}</button>$1`);}catch(e){return h;}};}
/* --- camp perks of the higher shrine --- */
{const _w=ghWeekly;ghWeekly=function(G){_w(G);const S=ghSt(G);if(!S.on||!S.shrine)return;if(ghSlv(G)>=3)for(const f of roster(G))f.fatigue=clamp(f.fatigue-1,0,100);};}
/* --- ghost waves --- */
const ghWaveGap=G=>ghIn(G,GH_LENT())?4:11;
const ghWaveDue=G=>{const S=ghSt(G);if(!S.on||!S.shrine||S.sulk===1||S.pendShrine)return false;const w=gameWeek(G);if(w-S.shrine<3)return false;return w-(S.wvAbs??S.shrine)>=ghWaveGap(G);};
{const _o=ghOtherDue;ghOtherDue=function(G,rng){const S=ghSt(G);if(S.shrine&&S.sulk!==1)return null;return _o(G,rng);};} /* with the shrine up, the Lent ghosts come as waves */
const GH_WV_IN=[["夜中の二時、祠の緑の光が三回またたいた。夢の中で目を開けると、バナナの木のリングでナーン・ターニーが待っている","起きておくれ！今夜はあやつらが行列で来るよ。コーナーで儀式を手伝っておくれ"],
 ["月のない夜。戸は全部閉まっているのに、冷たい風が木立を吹き抜けた。夢の中で、祠の鈴が鳴りやまない","招かれざる客が、そなたのジムの戸をたたいておる…一人ずつ追い返してやろう。線香をしっかり持っておいで"],
 ["近所の犬が三匹いっせいに遠ぼえし、ぴたりと黙った。夢の中、祠の横に立つと、田んぼの端に影がいくつも並んでいるのが見えた","ふん…ずいぶん大勢で来たね。このジムに守り神がおらぬとでも思ったのかえ。おいで！準備はできておるよ"]];
const GH_WV_NEXT=["次！団子も頼むよ。お腹がすいた","まだおるね…もう一人、腕を組んで待っておる","まだいけるよ！もっと大きな声で応援しておくれ"];
const GH_WV_WIN=["行列はこれでおしまい！仲間たちにも伝えておおき。このジムは、わらわが守っておるとね","ひひひ、一晩中わらわの勝ちさ！明日は赤いジュースを二本頼むよ","ジムの子らはぐっすり眠っておる…そなたもお休み。見張りはわらわがするから"];
const GH_WV_LOSE=["もう一人残っておった…追い払いきれず、ジムの子を驚かせに行ってしまった。すまないね","今夜は力が足りなかったよ…祠をもっと立派にしておくれ。タンブンでもよい。前より強くなって戻ってくるから"];
function ghWave(done){const S=ghSt(G),R=roster(G).filter(f=>!f.injury).sort((a,b)=>ovr(b.a)-ovr(a.a)),ref=R[0];S.wvAbs=gameWeek(G);save();if(!ref){done();return;}
  const lent=ghIn(G,GH_LENT()),n=lent?3:2,pool=GH_OTHER.slice().sort(()=>Math.random()-.5),kinds=pool.slice(0,n),wv=S.wvN=(S.wvN||0)+1;
  const I=GH_WV_IN[wv%GH_WV_IN.length],W={k:0,hp:100,sta:100,beat:0,live:1};
  const intro=[N(I[0]),TN(I[1],"angry_smile"),N(`👻 幽霊襲来 ${n}人${lent?"（雨安居の間）":""}: ${kinds.map(k=>GH_NAME[k]).join(" → ")} · ナーン・ターニーの連戦。次の相手までに体力とスタミナは全回復しない`),
   ...(ghSlv(G)?[N(`🏮 祠 Lv.${ghSlv(G)}：インターバルで儀式ができる回数 ${ghSlv(G)+ghTk(G).ch}回（1人につき）`)]:[]),
   {choice:[{t:"ナーン・ターニーの隣に立ち、コーナーで儀式をする（夢の中の試合）",fx:()=>{W.live=1;}},{t:"ナーン・ターニーに任せる（結果だけ見る）",fx:()=>{W.live=0;},then:[N("祠の前で線香をあげながら、遠い夢の中のドタバタという音を聞いていた…")]}]}];
  const foe=k=>{const qid=ghFoe(G,kinds[k],ref),o=G.F[qid],d=.15*k+(lent?.2:0)+Math.min(.6,(wv-1)*.05)+(k===n-1?.2:0);for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+d,3,19.8);o.name=(k===n-1?"親玉 · ":"")+GH_NAME[kinds[k]];return qid;};
  const end=()=>{const S2=ghSt(G),all=W.beat===n,boost=ghSlv(G)>=5?1.5:1,cash=Math.round((W.beat*1500+(all?3000:0))*boost);G.cash+=cash;S2.tb=clamp((S2.tb||0)+W.beat*2+(all?3:0),0,ghCap(G));S2.merit=clamp(S2.merit+W.beat*2-(all?0:3),0,GH_MAX);if(all)S2.wvWin=(S2.wvWin||0)+1;
    let sick=null;if(!all&&!S2.sick&&((S2.fy&&S2.fy[G.season||1])||0)<GH_FEVER_MAX){const P=roster(G).filter(f=>!f.injury);sick=P[Math.floor(Math.random()*P.length)];if(sick){S2.fy=S2.fy||{};S2.fy[G.season||1]=(S2.fy[G.season||1]||0)+1;sick.injury=Math.max(sick.injury||0,1);S2.sick=sick.id;G.log.push(`${sick.name}幽霊襲来のあとの発熱、1週間休養`);}}
    save();ghPlay([TN(pk(all?GH_WV_WIN:GH_WV_LOSE),all?"smile":"neutral"),N(`👻 追い払った幽霊 ${W.beat}/${n}人 · ฿${cash.toLocaleString()} · 💚 親密度 +${W.beat*2+(all?3:0)}${all?"":" · 🪷 ジムの功徳 −3"}`),GMOFF(),MORNING(),
      sick?(GH_ENTER[sick.id]?GL(sick.id,"sad",`はくしょん…ゆうべ、${GH_NAME[kinds[W.beat]]||"幽霊の"}がベッドの足元に立つ夢を見て、起きたら熱が出てました`):N(`${sick.name}は発熱。一週間休む必要がある`)):(all?C("ゆうべは今年いちばんよく眠れた…でも、祠の団子がきれいになくなってるのはなんでだ"):N("ジムのみんなは静かに起きてきた。ゆうべの夢のことは、誰も口にしなかった"))],done,{bg:"dream",look:"casual"});};
  const bout=()=>{const k=W.k,qid=foe(k),a=ghAlly(G,ref),rounds=k===n-1?3:2,clean=()=>{delete G.F[qid];delete G.F[a];};
    const after=win=>{clean();if(!win){end();return;}W.beat++;W.k++;if(W.k>=n){end();return;}ghPlay([TN(pk(GH_WV_NEXT),"angry_smile"),{n:"npc",who:GH_NAME[kinds[W.k]],t:GH_SOUND[kinds[W.k]]}],bout,{bg:"dream",look:"casual"});};
    if(!W.live){const F=quickFight(G.F[a],G.F[qid],(G.seed^0x3a7e)+gameWeek(G)*19+k,rounds);after(dmWinFrom(F)==="A");return;}
    const bk={id:"bwave"+gameWeek(G)+k,a,b:qid,week:G.week,tier:"dream",rounds,ev:1,dream:1,ctrl:ghCtrl(G,1),waiDone:true,carry:{hp:W.hp,sta:W.sta},bg:"bg_dream.webp"};ghCtrlToast(bk);
    try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF,win=!!(F&&F.result&&F.result.win==="A");if(F){W.hp=Math.min(100,Math.round(F.A.hp)+18);W.sta=Math.min(100,Math.round(F.A.sta)+25);}after(win);});};
  ghPlay(intro,()=>bout(),{bg:"dream_room",look:"casual"});}
{const _q=questExtra;questExtra=function(done,rng){if(_q(done,rng))return true;try{if(G&&!G.ended){const S=ghSt(G);if(ghWaveDue(G)&&gameWeek(G)-(S.lastAny??-99)>=GH_GAP){S.lastAny=gameWeek(G);ghWave(done);return true;}}}catch(e){console.error("ghost wave",e);}return false;};}
{const _g=ghGoal;ghGoal=function(G){const S=ghSt(G),g=_g(G);return S.shrine&&S.sulk!==1?`${g} · 祠とナーン・ターニーの技は、彼女のカード（キャラのタブ）で強化できる`:g;};}

/* Man (3 Dec 2026): Tani's card always sits last in the People tab, even if a later module adds people — this wrapper goes on after every file has loaded */
setTimeout(()=>{const _p=peopleHTML;peopleHTML=function(){const h=_p();try{const m=h.match(/<div class="pcard ghcard">[\s\S]*?<\/div>[\s\S]*?<\/div>/);if(!m)return h;const rest=h.slice(0,m.index)+h.slice(m.index+m[0].length);return rest+m[0];}catch(e){return h;}};},0);
/* ---------- v1.91.326 (Man: "he keeps coming back to challenge Nang Tani, and the player gets to control her") ----------
   หมอผีเปลี่ยน turns up on his own every couple of months to duel Tani at the banana grove. The player stands in her corner and
   calls her moves (always — no closeness needed), or watches from behind a post. Low stakes: he drops his fee when he loses,
   nobody gets a fever when he wins. Art: npc_morphi{,_confident,_scared}, morphi_sheet, morphi_water / morphi_rice specials. */
QK.morphi={fst:"pressure",name:MP,sprite:"morphi",lvl:.2,tilt:{punch:1.5,elbow:1.5,power:1,iq:1,kick:-1,foot:-1.5},color:"#3b3f8f",grp:"ghost"};
GSK.morphi=[{id:"g_mp_water",name:"七寺の聖水まき",k:"atk",w:"punch"},{id:"g_mp_rice",name:"お清めの米つぶて",k:"atk",w:"elbow"},{id:"g_mp_chant",name:"魔よけのお経を唱える",k:"def"}];
GH_NAME.morphi=MP;TIER.mpduel={...TIER.dream,name:"悪霊祓いが挑戦してくる"};TIER_BG.mpduel="bg_camp_night.webp";GH_SOUND.morphi="チリンチリン…チリンチリン…";
const MPS=(t,e)=>({n:"npc",who:MP,img:e?"morphi_"+e:"morphi",t});
const MP_AGAIN=[
 [N("仏日の夜、ジムの前からまた鈴の音がした。悪霊祓いのプリアンが、前より大きな聖水の器を持って戻ってきた"),MPS("カオヤイの師匠のところで修行してきた。今度こそ逃がさんぞ！","confident"),{tani:["また、そなたかえ…ちょうど寝るところだったのに","neutral"]}],
 [N("夜中の一時、小さな米粒が部屋の窓に当たった。コツ、コツ、コツ"),MPS("起きろ！マネージャー、ナーン・ターニーにもう一度挑みに来た。出てくるように言ってくれ","confident"),{tani:["またあの祓い屋かい。ほかに仕事はないのかねえ","angry_smile"]}],
 [N("練習のあと、悪霊祓いのプリアンは日が暮れる前から木立の横にしゃがんで待っていた。バナナが二房置いてある"),MPS("これは供え物じゃない！おびき出す…じゃなくて、挨拶に持ってきたんだ。今夜、もう一勝負しよう","confident"),{tani:["…バナナはいただいておくよ。そなたは、リングにお上がり","smile"]}],
 [N("雨がやんだばかり。悪霊祓いのプリアンが、泥の中をジムへ入ってきた。左右で色の違うサンダルをはいて"),MPS("足を見るな！前のは、お前から逃げる時に両方なくしたんだ。今夜は取り返しに来た！","confident"),{tani:["ひひ、そなたの靴なら、ほれ、あのバナナの木にかけてあるよ。わらわに勝ったら、自分で取りに行くんだね","angry_smile"]}]];
const MP_SHRINE=[N("悪霊祓いのプリアンは祠の前で長いこと手を合わせ、それからゆっくり袖をまくった"),MPS("祠があるなら、試練もなくてはな。このジムの守り神がどれほどのものか、試させてもらおう","confident"),{tani:["祠に来たのなら、拝んで帰ればよいものを。なぜ袖をまくるのだい","smile"]}];
const MP_LOSE=["聖水が空になった！今のはなしだ！次は水がめごと持ってくるぞ！","待った！米が湿ってる。今日は雨だった。なしだ、なし！","選手より強く蹴る幽霊がどこにいる…いったん帰って出直す","参ったよ…だが、今夜だけだからな！"];
const MP_FLEE=["悪霊祓いのプリアンは器をつかんでジムから走り去り、サンダルをもう片方置いていった","悪霊祓いのプリアンは腰布が脱げるほど必死に逃げ、拾いに戻って、また走っていった","お守りの鈴の音が、チリンチリンと遠ざかり、やがて聞こえなくなった"];
const MP_TWIN=["ひひひ、あの人の聖水は冷たくて気持ちがよいね","思ったより合図が上手だね。次もわらわのコーナーに立っておくれ","あの人はきっとまた来るよ、わかっておる…よいさ。ちょうど退屈していたのだから"];
const MP_WIN=["見たか！わしの術は本物だ！明日、市場中に言いふらしてやる","はっはっは、バナナの霊などこんなものか！…そんな目で見るのはやめてくれ"];
const MP_TLOSE=["眠かっただけさ！明日の夜はずっと強いよ","…まげを結った男に負けたなどと、誰にも言わないでおくれ","次は本気を出すよ。そなたももっと大きな声でね"];
const ghMpDue=G=>{const S=ghSt(G);if(!S.on||S.pendShrine||S.sulk===1)return false;const w=gameWeek(G);if(w-(S.wakeAbs||0)<4)return false;return w-(S.mpdW??-99)>=(S.mpd?9:0);};
function ghMp(done){const S=ghSt(G),R=roster(G).filter(f=>!f.injury).sort((a,b)=>ovr(b.a)-ovr(a.a)),ref=R[0];if(!ref){done();return;}
  const n=S.mpd=(S.mpd||0)+1;S.mpdW=gameWeek(G);save();const W={live:1};
  const tl=([t,m])=>TN(t,m),open=n===1?[N("夜の十一時、ジムの前からお守りの鈴がチリンチリンと聞こえた。白髪まじりのまげの男が、聖水の器を持って街灯の下に立っている"),
     MPS("シリチャイジムだな。わしは悪霊祓いのプリアン。ここのバナナの霊が、ジムの子どもたちを脅かしていると聞いた","confident"),
     S.mp?MPS("この前は、ほんの少ししくじっただけだ。左の靴もまだ返してもらっておらん。今夜は名誉を取り返しに来た","confident"):MPS("今夜はただで祓ってやろう。金はいらん…市場で評判を広めてくれれば、それでいい","confident"),
     N("風もないのに、木立中の葉がいっせいに揺れた"),TN("こんな夜更けに、わらわの木立の前で叫んでおるのは誰だい","angry"),
     MPS("出てきたな！ナーン・ターニー、一対一の勝負を申し込む。負けたほうがこのジムを出ていくのだ","confident"),
     TN("ふん…よかろう。そこのそなた、わらわのコーナーに立って、合図を叫んでおくれ。生きた人間と戦うのは初めてなのだよ","angry_smile")]
   :(S.shrine&&n%2===0?MP_SHRINE:MP_AGAIN[(n-2)%MP_AGAIN.length]).map(x=>x.tani?tl(x.tani):x);
  const intro=[...open,N(`🔔 悪霊祓いのプリアンの挑戦 第${n}回 · ナーン・ターニーの勝ち ${S.mpW||0}回`),
   {choice:[{t:"ナーン・ターニーのコーナーに立ち、合図を出す（自分で操作する）",fx:()=>{W.live=1;}},
     {t:"離れて見ている（結果だけ見る）",fx:()=>{W.live=0;},then:[N("柱の陰から見ていると、水のはねる音と、バナナの葉がぶつかる音がしばらく続いた…")]}]}];
  const qid=ghFoe(G,"morphi",ref),o=G.F[qid],m0=S.merit,d=Math.min(.6,.12*(n-1))-(m0<25?1.2:m0<45?.5:m0>=70?-.5:0); /* he is no ghost: camp merit does not feed him */for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+d,3,19.8);o.name=MP;
  let a=null;const clean=()=>{delete G.F[qid];if(a)delete G.F[a];};
  const end=win=>{clean();const S2=ghSt(G);if(win){S2.mpW=(S2.mpW||0)+1;G.cash+=1000;S2.tb=clamp((S2.tb||0)+3,0,ghCap(G));S2.merit=clamp(S2.merit+1,0,GH_MAX);}save();
    const steps=win?[MPS(pk(MP_LOSE),"scared"),N(pk(MP_FLEE)),TN(pk(MP_TWIN),"smile"),
        ...(S2.mpW===3?[MPS("…認めよう。お前は、わしが会った中でいちばん強い守り神だ。だが、勝つまで何度でも来るからな！","confident"),TN("では待っておるよ…バナナを忘れるでないよ","shy")]:[]),
        N("💚 ナーン・ターニーとの親密度 +3 · 🪷 ジムの功徳 +1 · 悪霊祓いが落としたお金を拾った ฿1,000")]
      :[MPS(pk(MP_WIN),"confident"),N("悪霊祓いのプリアンは勝者らしくジムを出ていき…門のところでバナナの根につまずいて、顔から転んだ"),TN(pk(MP_TLOSE),"angry"),
        N("けが人も、熱を出した人もいない。ただナーン・ターニーが、一晩中すねていただけ")];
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
const TS_GAP=4,LV="揚げバナナ屋のおばさん",tsOK=(G,n,at,more)=>{const S=ghSt(G);return S.on&&S.shrine&&(S.tb||0)>=at&&(n===1||G.seen["gh_ts"+(n-1)])&&gameWeek(G)-(S.tsW??-99)>=TS_GAP&&gameWeek(G)-(S.lastAny??-99)>=1&&(!more||more(S));},
 TSEND=n=>({inject:G=>{const S=ghSt(G);S.tsW=gameWeek(G);S.tb=clamp((S.tb||0)+2,0,ghCap(G));return [N("💚 ナーン・ターニーとの親密度 +2")];}});
EVENTS.push(
 /* 1 · funny · Kru Daeng's chanting */
 {id:"gh_ts1",look:"casual",bg:"camp_night",pri:2,when:G=>tsOK(G,1,15),steps:[
  N("夜の九時。クルー・デーンがいつものようにナーン・ターニーの祠の前でお経を唱えている。低い声がジム中に響く"),
  C("イティピソー、パガワー…アラハン…サンマー…サンマー…"),N("クルー・デーンは言葉に詰まり、眉をひそめた。続きが出てこない"),
  TN("…サンマー・サンプットー","neutral"),C("サンマー・サンプットー！ありがとよ…"),
  N("クルー・デーンは三秒固まり、それからゆっくりとこちらを向いた"),C("今の…お前が教えてくれたんだよな？"),MY("ずっとここに立っていただけですよ、クルー"),
  C("……"),N("クルー・デーンはいつもの二倍の速さで、いつもの三倍の大声で、残りのお経を唱え終えた"),
  TN("あの人は毎晩その行を抜かすのだよ。もう我慢できなくてね","angry_smile"),MY("明日はきっと経本を持ってくるね"),
  TN("よいことだ！それと、調子っぱずれでも構わぬと伝えておくれ。聞くのは好きだからね","smile"),TSEND(1)]},
 /* 2 · funny · Mor Phi Plian comes to "save" the manager */
 {id:"gh_ts2",look:"casual",bg:"camp_day",pri:2,when:G=>tsOK(G,2,30),steps:[
  N("昼前、悪霊祓いのプリアンが肩かけ袋を下げてジムに来た。いつになく真剣な顔だ"),
  {n:"npc",who:MP,img:"morphi_confident",t:"そこの方！ゆうべあなたを占ったところ、女の幽霊がそばに取りついておる。しっかりとな"},
  MY("緑の服で、赤いジュースが好きな女の人ですよね"),{n:"npc",who:MP,img:"morphi",t:"……どうして知っておる"},
  MY("ゆうべも、シロアリの愚痴を二時間聞かされたので"),
  {n:"npc",who:MP,img:"morphi_confident",t:"危険だ！縁切りの儀式をせねば。まじない米を三つかみ…"},
  N("プリアンの袋はふわりと軽かった。手を入れて出てきたのは、バナナが一房"),
  {n:"npc",who:MP,img:"morphi_scared",t:"米はどこへ行った！！誰がバナナに変えたのだ！"},
  TN("まじない米なら、近所の鶏にあげておいたよ。よく太っておる","angry_smile"),
  {n:"npc",who:MP,img:"morphi_scared",t:"……この幽霊は切らずともよい。わしには切れん。代わりに、わしがこのジムと縁を切ることにする"},
  N("悪霊祓いのプリアンは足早に出ていった。それでも、あのバナナの房を持っていくのは忘れなかった"),TSEND(2)]},
 /* 3 · community · the banana-fritter vendor and the missing bananas */
 {id:"gh_ts3",look:"casual",bg:"market_morning",pri:2,when:G=>tsOK(G,3,45),steps:[
  N("仏日の朝、お寺の横の朝市へ行くと、いつもの揚げバナナ屋のおばさんが手招きした"),
  {n:"npc",who:LV,img:"vendor_red",t:"ムエタイジムの大将！最近ね、仏日になるとうちのバナナが一房なくなるの。誰が持ってくのか、誰も見てないのよ"},
  {n:"npc",who:LV,img:"vendor_red",t:"でも朝になると、かごのところに小銭が置いてあるの。すごく古いお金でね、いつの時代のだかわかりゃしない"},
  MY("……今までの分のバナナ代、払いますね"),{n:"npc",who:LV,img:"vendor_red",t:"なんで大将が払うのさ。大将が持ってったわけじゃないのに"},
  MY("持っていった人を知ってるんです。あの人…昼間はあまり買い物に出られなくて"),
  N("その夜の祠には、バナナが二房置いてあった。一房には「大将の分　お代は済み」と紙が貼ってある"),
  TN("ちゃんと払ったよ！あの小銭は、最初のジムができた頃に拾った物でね。バナナよりずっと値打ちがある","angry"),
  MY("今はもう、あのお金は使えないんだよ"),TN("……本当かえ。ではこれから、何で払えばよいのだい","shy"),
  MY("代わりに払うよ。毎月一房、仏日に"),TN("……ではわらわは、そなたに借りができたね。幽霊の借りは返さねばならぬ。何で返そうか","smile"),TSEND(3)]},
 /* 4 · gentle · Luang Pho on people and spirits */
 {id:"gh_ts4",look:"casual",bg:"temple",pri:2,when:G=>tsOK(G,4,60,S=>S.th>=3),steps:[
  N("仏日の午後、お寺で鉢を洗うのを手伝った。菩提樹の下で休んでいたルアンポーが、一緒に座るよう呼んでくれた"),
  {n:"npc",who:LP,img:"luangpho",t:"毎晩あの祠に座っておるな。歩く瞑想をしておると、懐中電灯がちらちら光るのが見えるよ"},
  MY("叱られますか、ルアンポー"),
  {n:"npc",who:LP,img:"luangpho",t:"なぜ叱る。人と幽霊が友になってもよかろう。互いに苦しめ合わねばな"},
  {n:"npc",who:LP,img:"luangpho",t:"だが、これは言っておこう。幽霊がこの世に残るのは、何かに結ばれておるからじゃ。怒りに結ばれた者もおれば、気がかりに結ばれた者もおる"},
  {n:"npc",who:LP,img:"luangpho",t:"あなたのナーン・ターニーは、昔は寂しさに結ばれておった。今はどうやら…別のものに結ばれておるようじゃ"},
  MY("別のものって、何ですか"),{n:"npc",who:LP,img:"luangpho",t:"それは本人に聞きなさい。わしは坊主で、縁結びではないからの"},
  N("その夜の祠で、ナーン・ターニーにその話をした"),TN("ルアンポーが、そんなことを……","shy"),
  TN("答えぬよ！もうお休み。明日の朝は、子どもらの練習があるのだから","angry"),
  N("部屋へ戻る途中で振り返ると、祠の緑の光はまだ消えていなかった。まるで、誰かが一人でほほえんでいるみたいに"),TSEND(4)]},
 /* 5 · sweet · a blackout in the rain */
 {id:"gh_ts5",look:"casual",bg:"camp_rain",pri:2,when:G=>tsOK(G,5,80,S=>S.th>=3),steps:[
  N("夜の十一時、嵐が来て村中が停電した。懐中電灯を持ってジムの屋根を見に出たけれど、雨が強くて前が見えない"),
  N("懐中電灯が二回またたいて、消えた"),
  N("すると体の横に、やわらかな緑の光がゆっくりと灯り、足元の道が見えるようになった"),
  TN("また安い懐中電灯を買ったね","angry_smile"),MY("……雨にぬれるのに、どうして出てきたの？"),
  TN("幽霊はぬれぬよ。雨は体を通り抜けていくだけさ…だが、そなたはぬれておる","neutral"),
  N("ナーン・ターニーは木立でいちばん大きな葉を一枚ちぎり、頭の上にかざしてくれた。バナナの葉一枚。二人には、ちょうどいい広さだった"),
  TN("足元に気をつけて。そこは滑るよ","shy"),N("屋根を全部見て回った。帰り道は、雨が強くなっていたのに、二人とも来る時よりゆっくり歩いた"),
  MY("ありがとう"),TN("…礼はいらぬ。わらわの人だもの、わらわが面倒を見ねばね","shy"),
  N("電気が戻ったのは夜中の一時。朝、部屋の前に、あのバナナの葉が立てかけてあった。まだ少しもしおれていない"),TSEND(5)]},
 /* 6 · funny + warm · the village rumour, after คู่บุญ */
 {id:"gh_ts6",look:"casual",bg:"camp_day",pri:2,when:G=>tsOK(G,6,90,S=>S.kb),steps:[
  N("クルー・デーンが事務所に入ってきてドアを閉め、向かいに座った。大きな試合の前のような険しい顔だ"),
  C("村で噂になってるぞ。シリチャイジムの主が、毎晩バナナの木と話してるってな。一人で笑ってるって"),MY("……"),
  C("ソムタム屋は、お前がバナナの木に赤いジュースを差し出したら、半分なくなったのを見たそうだ"),
  C("だからワシがみんなに言っておいた。お前はラジオドラマの稽古をしてるんだとな。題は「バナナの木立の恋」。結末がすごく悲しいやつだ"),
  MY("いつからそんなに話を作るのがうまくなったんですか、クルー"),C("お前のじいさんが、同じ木と話してた頃からだよ。ワシは四十年、じいさんのために話を作ってきたんだ"),
  N("クルー・デーンは立ち上がり、ドアのところで足を止めた"),
  C("……夕方、ワシも赤いジュースを一杯供えに行く。ジムを見守ってくれてありがとうと、伝えておいてくれ"),
  N("その夜の祠には、赤いジュースが二杯あった。一杯はあなたの、もう一杯には走り書きの紙。「デーンより」"),
  TN("そなたの先生は、ずっと知っておったのかえ……","shy"),TN("この百年でいちばん恥ずかしいよ！…だが、ジュースはおいしいね","smile"),TSEND(6)]});
try{window.GHX={ghMp,ghMpDue,ghAlly,ghFoeT:ghFoe,ghSt,ghAdd,ghHaunt,ghFight,ghStory,ghWeekly,ghHauntDue,ghReady,ghOther,ghOtherDue,ghOddPlay,ghTalk,TT,TH,ghYear,ghDuel,ghOddDue:ghOdd,ghGoal,ghWander,ghGift,ghCap,ghWave,ghWaveDue,ghTk,ghSlv,ghShrineHTML,GH_TREE};}catch(e){}
})();
