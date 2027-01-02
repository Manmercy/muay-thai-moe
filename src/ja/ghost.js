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
const TANI="ナーン・ターニー",LP="ルアンポー",MP="悪霊祓いのプリアン";
const TN=(t,img)=>({n:"npc",who:TANI,img:"tani_"+(img||ghMood(G)),t}),N=t=>({n:"nar",t}),C=t=>({n:"coach",t}),MY=t=>({n:"me",t});
const GL=(id,f,t,l)=>({n:id,f,l:l||"casual",t});

/* ---------- ghost fighters ---------- */
Object.assign(QK,{
 tani:{fst:"counter",name:"ナーン・ターニー（夢の中）",sprite:"tani",lvl:0,tilt:{speed:1.5,kick:1.5,foot:1,counter:1,dur:-1,power:-.5},color:"#3f8a4f",grp:"ghost"},
 krasue:{fst:"footwork",name:"クラスー",sprite:"krasue",lvl:.7,tilt:{speed:2,elbow:1.5,dur:-2,clinch:-1.5},color:"#b04fd0",grp:"ghost"},
 krahang:{fst:"pressure",name:"クラハン",sprite:"krahang",lvl:-.8,tilt:{speed:1.5,kick:2,foot:1.5,power:-1},color:"#8a5a2b",grp:"ghost"},
 mabong:{fst:"power",name:"ピーマーボン",sprite:"mabong",lvl:.8,tilt:{power:2,kick:2,dur:1.5,iq:-1.5,guard:-1},color:"#3c3550",grp:"ghost"},
 phiphong:{fst:"inside",name:"ピーポーン",sprite:"phiphong",lvl:-.5,tilt:{clinch:2,knee:1.5,power:1,foot:-1.5},color:"#d0602a",grp:"ghost"}});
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
const ghReady=G=>{try{return !G.casual&&campLevel(G)>=3&&roster(G).length>=1;}catch(e){return false;}}; /* 28 Dec (Man): camp Lv.3 is enough */
EVENTS.push({id:"gh_wake",look:"casual",bg:"camp_night",pri:6,when:G=>!ghSt(G).on&&ghReady(G),steps:[
 N("シリチャイジムはかつてなく活気づき、夕方ごとにミットの音が響く。そして裏のバナナの木も…毎日蹴られている"),
 C("バナナの木を蹴るのが本物だ！ワシが子どもの頃はサンドバッグなんてなかった。すねが木みたいに硬くなるまで蹴ったもんだ"),
 N("その夜は、一時から風がやんだ。コオロギも黙り、近所の犬は三回遠ぼえして、縁の下に逃げ込んだ"),
 GMON(),N("夢の中で目を開けると、体が動かない。ベッドの横に、緑の服の女が立っていた。髪は床まで届き、体は淡い緑に光っている"),
 TN("誰だい…わらわの…バナナの木を…蹴っているのは…","scary"),
 MY("（答えようとしたが、口が動かない）"),
 TN("毎日蹴って…一日三百回も…そして去年のローイクラトン…わたしの幹で灯籠を作ったのは誰だ！！","scary"),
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
const GH_SHOUT={push:["punch","なぐっちゃえ！おばけにも顔はある！"],counter:["bell","お経を…高速で！"],range:["cond","近づけるな！"],defend:["defense","ガードを上げて！ついでに拝んで！"],clinch:["knee","組みつけ！…待って、抱きつくな！"]};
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
    const bk={id:"bdream"+gameWeek(G),a:ally,b:qid,week:G.week,tier:"gnight",rounds:GH_ROUNDS,ev:1,dream:1,ctrl:ghCtrl(G,1),waiDone:true,bg:"bg_dream.webp"};ghCtrlToast(bk);
    try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;fin(!!(F&&F.result&&F.result.win==="A"));});return;}
  const fin=win=>{const S=ghSt(G);delete G.F[qid];if(win)S.wins++; /* 28 Dec (Man): a lost dream never costs a week of training */
    if(win)S.merit=clamp(S.merit+1,0,GH_MAX);save();
    const T=kind==="tani",M=T?(GH_MORN[f.id]||GH_MORN._):(GH_MORN2[f.id]||GH_MORN2._),line=pk(win?M.w:M.l).replace(/\{f\}/g,f.name).replace(/\{g\}/g,gn);
    const steps=[...(T?[N(win?`${f.name}がバナナの葉を打ち払った。ナーン・ターニーは木立へ退き、クスクス笑いだけを残していった`:`${f.name}がバナナの木のリングに倒れた。ナーン・ターニーはクスクス笑い、冷たい風とともに消えた`),
      TN(win?"…今日は引いてやろう…負けたのではないよ。眠いだけじゃ":"ひひひ。たんとタンブンしてから、また挑んでおいで")]
      :[N(win?`${f.name}の一撃！${gn}がリングの外へ吹き飛んだ。声は${GH_SOUND[kind]}少しずつ遠ざかり、やがて静かになった`:`${gn}は大笑いして闇の中へ消えた。${f.name}はリングの真ん中に崩れ落ちた`),...(ghSt(G).shrine?[TN(win?"お行き！二度とこのあたりに姿を見せるでない":"間に合わなかった…今夜はわらわが、あの子に付き添ってやろう",win?"angry":"neutral")]:[])]),
      GMOFF(),{n:"nar",t:"― 次の日の朝 ―",bg:"camp",show:[]},
      GH_ENTER[f.id]?GL(f.id,win?"happy":"sad",line):{n:"nar",t:line},
      ...(win?[C("夢の中で幽霊に勝った…記録にどう書けばいいんだ")]:[])];
    ghPlay(steps,done,{bg:"dream",look:"casual"});};
  if(!live){const F=quickFight(f,G.F[qid],(G.seed^0xd2ea)+gameWeek(G)*13,GH_ROUNDS);fin(dmWinFrom(F)==="A");return;}
  const bk={id:"bdream"+gameWeek(G),a:fid,b:qid,week:G.week,tier:"gnight",rounds:GH_ROUNDS,ev:1,dream:1,ctrl:ghCtrl(G,0),waiDone:true,bg:"bg_dream.webp"};ghCtrlToast(bk);
  try{document.body.classList.add("dreamfx");}catch(e){}
  openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF;fin(!!(F&&F.result&&F.result.win==="A"));});}
/* in a dream fight the manager can only shout — the corner becomes a row of (useless, loud) cheers */
{const _c=cornerHTML;cornerHTML=function(F){const U=UI.fight;if(!U||!U.b||!U.b.dream)return _c(F);if(U.b.ctrl)return _c(F).replace(/src="[^"]*q_tani_ally[^"]*"/g,`src="${taniFace()}"`);
  /* v1.91.578 (Man: "the ghost corner isn't pretty"): five speech buttons with a picture, short words, nothing stretched */
  return `<div class="corner px ghc"><div class="ghc-h"><b>インターバル ${F.round}</b><em>ヒット ${F.A.rlanded}–${F.B.rlanded}</em></div><p>夢の中では動けない。コーナーから叫んで助けよう</p>
   <div class="ghc-l">${Object.entries(GH_SHOUT).map(([k,[ic,t]])=>`<button data-act="ghcheer" data-v="${k}">${PIC(ic)}<span>“${t}”</span></button>`).join("")}</div><p class="meta">ジムの功徳が60になるか祠を建てると、起きている時と同じ指示が出せます</p></div>`;};}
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
  return h.replace('<div class="ltgrid">',`<p class="ghhint"><img src="${taniFace()}" alt="">クルー・デーンが祠で線香をあげていると、ナーン・ターニーがささやいた。「…番目：${k+1}…けさ、朝露にこの数字が浮かんでおったよ」</p><div class="ltgrid">`).replace(`data-v="${k}"`,`data-v="${k}" style="outline:3px solid #6fcf7f;outline-offset:2px"`);};}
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
 N("🌙 雨安居（7月末〜10月末）の間、ルアンポーは寺にこもり、幽霊が増える。ナーン・ターニーに先にお供えしておこう")]});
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
function ghTalk(back){const S=ghSt(G);if(!S.shrine||S.mindW===gameWeek(G))return;S.mindW=gameWeek(G);const end=()=>back?back():render();/* v1.91.578 (Man): a mind link, once a week, no longer in place of time with a fighter */S.tb=S.tb||0;S.th=S.th||0;S.tt=S.tt||[];
  const heart=TH.find((h,i)=>i>=S.th&&S.tb>=h.at);
  /* คู่บุญ route: its own counter (S.kh), opens once she is a best friend (3 hearts, the last on Loy Krathong night) */
  if(!heart&&S.th>=3){const kh=TH_KB.find((h,i)=>i>=(S.kh||0)&&S.tb>=h.at);if(kh){S.kh=TH_KB.indexOf(kh)+1;S.tb=clamp(S.tb+3,0,ghCap(G));save();playScene([N("ナーン・ターニーの祠へ行って座った"),...kh.steps()],end,{bg:"camp_night",look:"casual",tf:1});return;}}
  if(heart){S.th=TH.indexOf(heart)+1;S.tb=clamp(S.tb+3,0,ghCap(G));save();playScene([N("ナーン・ターニーの祠へ行って座った"),...heart.steps()],end,{bg:"camp_night",look:"casual",tf:1});return;}
  const TTx=S.kb?[...TT,...TT_KB]:TT;let pool=TTx.filter(t=>!S.tt.includes(t.k));if(!pool.length){S.tt=[];pool=TTx;}const T=pool[Math.floor(Math.random()*pool.length)];S.tt.push(T.k);save();
  playScene([N("ナーン・ターニーの祠へ行って座り、線香を一本あげた。緑の光がゆっくり降りてきて、祠の縁に腰かけた"),...T.o,
   {choice:T.c.map(([t,v,r,img])=>({t,fx:()=>{S.tb=clamp((S.tb||0)+2+v,0,ghCap(G));save();},then:[TN(r,img)]}))},
   {inject:()=>[N(`💚 ナーン・ターニーとの親密度 ${S.tb}`)]}],end,{bg:"camp_night",look:"casual",tf:1});}
Object.assign(ACT,{ghtalk:()=>{UI.modal=null;ghTalk();}});
/* she sits at the end of the people list once the shrine stands */
{const _p=peopleHTML;peopleHTML=function(){const h=_p();const S=G&&G.gh;if(!S||!S.shrine)return h;const tb=S.tb||0;
  return h+`<div class="pcard ghcard"><img class="face" src="${taniFace()}" alt=""><div><b>ナーン・ターニー</b><small>ジムの守り神 · 親密度 ${tb}/100${S.kb?" · 🪷 クーブン":S.th>=3?" · 親友":""}</small></div>
   <button class="btn sm primary" data-act="ghtalk" ${S.mindW===gameWeek(G)?"disabled":""}>祠へ行って話す</button></div>`;};}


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
  const bk={id:"bduel"+gameWeek(G)+o.kind,a,b:qid,week:G.week,tier:"gnight",rounds:o.rounds||GH_ROUNDS,ev:1,dream:1,ctrl:o.tani?true:ghCtrl(G,0),waiDone:true,bg:o.bg||"bg_dream.webp"};ghCtrlToast(bk);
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
     MY("（…また、みんなの前に立ってくれた）"),TN(`守ってなどいない！自分の土地が惜しいだけだ！…あの馬鹿馬はわたしが片づける。${f.name}、小さいのを押さえておいておくれ`,"angry_smile"),
     CHOOSE("ナーン・ターニーのセコンドにつき、ピーマーボンと闘わせる","お経を唱えて、結果だけ見る")],()=>{const live=UI.ghLive;UI.ghLive=null;
      gnBout({k:"mabong",adj:.4,live,bg:"bg_dream.webp"},win=>{S.stage=Math.max(S.stage,2);save();
        ghPlay([N(win?"ピーマーボンはヒヒーンといななきながらジムの外へ逃げていった。残りの三人も、散り散りに後を追う":"ピーマーボンに蹴り飛ばされたナーン・ターニー。それでも起き上がり、もう一度葉柄を振るうと、相手は逃げていった"),
          TN(win?"ふん…ここはわたしの土地だ。覚えておけ":"ほらね。わらわがおらねば、そなたたちは危なかったよ",win?"angry_smile":"angry"),
          TN("助けたと思うでないよ…だが来年、そなたたちが十分に功徳を積んだら、屋根のあるところに移るのを考えてもよいがね","shy"),
          GMOFF(),MORNING(),C("ゆうべ、ナーン・ターニーが助けてくれる夢を見た…来年は本気でタンブンしねえとな"),
          N("📜 ナーン・ターニーとの一年目が終わった ― 来年：二年目の雨安居を乗り切ろう。安居明けにジムの功徳が50あれば、ルアンポーが祠のことで助けに来てくれる")],done,{bg:"dream",look:"casual"});});},{bg:"dream_room",look:"casual"});return true;}
  /* year 2: the shrine quest — Luang Pho (old beat, now sq=1), the spot, the teak (camp action), Tani's test */
  if(S.sq===1&&gameWeek(G)-(S.sqAbs||0)>=1){S.sq=2;S.sqAbs=gameWeek(G);save();
    playScene([N("クルー・デーンは朝から巻き尺を持ってジムの周りを歩き、祠の場所を探している"),C("マネージャー、どこがいいと思う？家主にも聞かねえとな…"),
     {choice:[{t:"バナナの木立の横、いちばん大きな木の下",nk:1,then:[N("風もないのに、木立中の葉がそっと揺れた"),C("…今、うなずいたよな")]},
      {t:"リングの横。毎日試合が見られるように",nk:1,then:[N("クルー・デーンの巻き尺がひとりでにパチンと巻き戻り、指をしっかりはさんだ"),C("いてっ！…リングはやめておこう。バナナの木立の横だな")]},
      {t:"台所の横。お供えが温かいうちに届くように",nk:1,then:[N("台所から揚げバナナの匂いが漂ってきた。すると、鍋が一つひとりでにひっくり返った"),C("…台所には揚げバナナがある。気に入らねえだろうな。バナナの木立の横にしよう")]}]},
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
    ghPlay([N("三年目の雨安居明け。その夜はいつになく風が強く、木立中の葉が、何百人もの人がいっせいにささやくような音を立てた"),{n:"nar",t:"夢の中、よその土地の幽霊が四体、リングに横一列に並ぶ。中央には見たことのない大きなピーポーン。鼻の光が目に痛いほどまぶしい",bg:"dream"},
     {n:"npc",who:"ピーポーンの長老",t:"くんくん…この三年、このジムのせいで地区じゅうの幽霊が人を脅かすのをやめた。面目丸つぶれだ！今夜決着をつける。二試合勝てば、もう騒がせはしない"},
     TN("受けて立つ！二試合ともわたしが出る。わたしが倒れたら、この家の選手が続きを闘え","angry"),MY("（今度は言われるまでもない…声の限り応援するだけ）"),
     CHOOSE("ナーン・ターニーのセコンドにつき、クラスーと闘わせる","お経を唱えて、結果だけ見る")],()=>{const live=UI.ghLive;UI.ghLive=null;
      gnBout({k:"krasue",adj:.6,live,bg:"bg_dream.webp"},win=>{w1=win;
        ghPlay([N(win?"クラスーはくるくる回りながら田んぼの上へ飛んでいった。すっかりこんがらがっている":"クラスーはくすくす笑い、リングを一周して消えた"),TN(win?"一匹目！次だ！":"かまわん…次の試合で取り返す",win?"smile":"angry"),
          CHOOSE("ナーン・ターニーのセコンドにつき、ピーポーンの長老と闘わせる","お経を唱えて、結果だけ見る")],()=>{const live2=UI.ghLive;UI.ghLive=null;
          gnBout({k:"phiphong",name:"ピーポーンの長老",adj:1,live:live2,bg:"bg_ghost_ruin.webp"},win2=>{const both=w1&&win2;S.truce=win2?1:0;S.tb=clamp((S.tb||0)+(win2?6:2),0,ghCap(G));save();
            ghPlay([N(win2?"バナナの葉柄がぴしゃりと鳴る。ピーポーンの長老は水路に転げ落ち、橙色の光がふっと消えた":"ピーポーンの長老に押されて、ナーン・ターニーはコーナーの柱まで下がった。それでも、まだ立っている"),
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
  if(y<=1)return S.f1?"来年：雨安居を乗り切ろう。安居明けに功徳が50あれば、ルアンポーが祠のことで来てくれる":"1年目：功徳を積み、バナナの木のそばの机にお供えを。ナーン・ターニーが幽霊を追い払う力になる";
  if(!S.shrine){if(!S.sq)return y===2&&G.week<=GH_LENT()[1]?"雨安居が明けるのを待ち、ジムの功徳を50に保とう ― ルアンポーが祠のことを教えてくれる":"タンブンしてジムの功徳を50にしよう ― ルアンポーが祠のことを教えてくれる";
    return ["","クルー・デーンが祠の場所を探すのを待つ（来週）","プレーのチーク材を注文 ― ジム活動で","ナーン・ターニーが夢で試しに来るのを待つ","ナーン・ターニーの祠を建てる ฿60,000 ― ジム活動で"][S.sq]||"";}
  if(y===2)return "祠へ話しに行くか、お供えをする ― キャラのタブ（今年の親密度は40まで）";
  if(!S.f3)return "三年目：ナーン・ターニーと仲良くなり、一緒に灯籠を流し、安居明けの挑戦に備えよう";
  return "ジムの功徳を25より下げないこと ― 下がると祠に埃が積もり、ナーン・ターニーがすねる";}
const GH_HELP=G=>{const S=ghSt(G);return [N("🪷 ジムの功徳って何？"),
  N(`今のジムの功徳 ${S.merit}/100 · ホーム（ジム活動のボタン）とジム活動の一覧の上で見られる。50以上なら変わらない。50未満だと、タンブンしなかった週に1減る`),
  N("功徳が高い：幽霊が弱く、ナーン・ターニーが強い · 25未満：幽霊が強く、ナーン・ターニーが弱い。すねることも"),
  N("「ジム活動」（週に1つ）でタンブンできる：朝の托鉢 +6 · ワイクルー +10 · 祠へのお供え +4 · 寄進の列 +12（6週間ごと） · 大きなタンブン +16 · 夏の少年僧の出家 +24（4月） · カティン祭 +30（雨安居明け）"),
  N("幽霊の夜はおよそ6週間に一度。雨安居（7月末〜10月末）の間はルアンポーが寺にこもるので、増える。雨安居明けの夜には、年に一度、大物が挑んでくる"),
  N(`🎯 今は： ${ghGoal(G)}`)];};
Object.assign(ACT,{ghhelp:()=>{UI.modal=null;playScene(GH_HELP(G),()=>render(),{bg:"temple",look:"casual"});}});
{const _h=campActsHTML;campActsHTML=function(){const h=_h();if(typeof G==="undefined"||!G||UI.modal.pick)return h;const S=ghSt(G);if(!S.on)return h;
  return h.replace(/(<div class="ghbar"[^]*?<\/div>)/,`$1<div class="ghgoal"><span>🎯 ${ghGoal(G)}</span><button class="btn sm" data-act="ghhelp">ジムの功徳って何？</button></div>`);};}
{const _h=homeHTML;homeHTML=function(){const h=_h();try{const S=G&&G.gh;if(!S||!S.on)return h;const m=S.merit,c=m<25?"ghlow":"";
  return h.replace("<small>今週のジム活動",`<small><em class="ghm ${c}">🪷 ジムの功徳 ${m}</em> · 今週のジム活動`);}catch(e){return h;}};}
{const _t=coachTips;coachTips=function(force){const T=_t(force);try{const S=G&&G.gh;if(!S||!S.on||(!coachOn()&&!force))return T;
  if(S.merit<25)T.push({p:7,t:`ジムの功徳が残り ${S.merit}。幽霊は強く、ナーン・ターニーは弱くなる。ジム活動で朝の托鉢かワイクルーを選ぼう、マネージャー`,act:{k:"campacts",label:"活動を選ぶ"}});
  else if(S.sq===2||(S.sq===4&&!S.shrine))T.push({p:5,t:`ナーン・ターニーの祠： ${ghGoal(G)}`,act:{k:"campacts",label:"ジム活動"}});
  return T.sort((a,b)=>b.p-a.p);}catch(e){return T;}};}
/* the camp actions that make merit say so */
for(const [k,v] of [["merit",6],["waikhru",10]]){const A=CAMP_ACTIONS[k];if(!A)continue;const d0=A.desc;Object.defineProperty(A,"desc",{configurable:true,get(){try{return G&&G.gh&&G.gh.on?`${d0} · 🪷 ジムの功徳 +${v}`:d0;}catch(e){return d0;}}});}
{const _w=ghWeekly;ghWeekly=function(G){const S=ghSt(G),m0=S.merit;_w(G);if(!S.on)return;
  S.lowRun=S.merit<25?(S.lowRun||0)+1:0;
  if(m0>=25&&S.merit<25)try{setTimeout(()=>toast("🪷 功徳が25未満。幽霊が強くなる。功徳の積み方はジム活動で"),600);}catch(e){}};}

/* Kru Daeng's nudge, and the loop's wandering ghosts */
{const _s=ghStory;ghStory=function(done){const S=ghSt(G);if(!S.on)return false;
  if(S.lowRun>=8&&gameWeek(G)-(S.nudge??-99)>=20){S.nudge=gameWeek(G);save();
    playScene([C("マネージャー…ジムの功徳のことで話がある"),C(`今のうちの功徳は残り ${S.merit}しかない。幽霊は月ごとに強くなるし、わしはお経で声が枯れた`),
      C("大きなタンブンじゃなくていい。朝の托鉢を一週おきにするだけで十分だ。三百バーツと安いしな。ワイクルーならもっといい"),C("ジム活動で見られるぞ。上のほうに 🪷 ジムの功徳のゲージがある"),
      {choice:[{t:"わかりました、クルー",nk:1,then:[C("よし！ワシは明日五時に起きて、お供えの買い物に行ってくる")]},{t:"ジムの功徳って何だっけ",nk:1,then:GH_HELP(G)}]}],done,{bg:"camp",look:"casual"});return true;}
  return _s(done);};}
const GH_WANDER=[["krasue","バーンポーンのクラスー娘","このジムには強い守り神がいるって聞いたわ。手合わせをお願い！"],["krahang","アユタヤのさすらいクラハン","三日三晩飛んできた…一ラウンド頼む。それと、飯も食わせてくれ"],
 ["mabong","コラートの暴走ピーマーボン","ヒヒーン！足が速いだけで戦えないなんて言ったのは誰だ。試してみろ！"],["phiphong","ウボンの若いピーポーン","くんくん…三つの県の向こうから、ここの発酵魚が匂ってきた。一試合と交換だ"]];
/* offerings at her card, like gifts — once a week, does not use the week's free time */
const GH_GIFTS=[{k:"tom",n:"甘さ控えめのココナッツ団子",c:200,tb:4,m:3,img:"smile",r:["ココナッツ団子！…甘さもちょうどよい。わらわの好みがわかってきたね","ひひ、また団子だね。飽きないよ。飽きる日など来ないさ"]},
 {k:"red",n:"氷入りの赤いジュース",c:100,tb:3,m:2,img:"smile",r:["赤いジュース…生き返るよ。幽霊だって暑いのさ","そう、これくらい氷をたっぷりね。好きだよ"]},
 {k:"jas",n:"ジャスミンの花輪",c:150,tb:3,m:2,img:"shy",r:["ジャスミン…いい香りだね。一晩中かけておこう","照れてなどおらぬよ！…だが、きれいだね"]},
 {k:"silk",n:"新しい三色の絹布",c:800,tb:6,m:4,img:"shy",r:["新しい布！前のよりずっと鮮やかだ…ありがとうね","緑、黄色、桃色…色の選び方がわかってきたじゃないか"]},
 {k:"boba",n:"タピオカミルクティー",c:120,tb:2,m:1,img:"neutral",r:["この黒い粒は何だい…もちもちしておる。好きかどうか、まだ決めかねるね","今どきの人間は変わった物を飲むねえ…もう一杯くれるかえ"]},
 {k:"fry",n:"揚げバナナ",c:80,tb:-2,m:0,img:"angry",r:["……揚げバナナ。バナナの霊に供えるとは、何を考えておるのだい","わらわに親戚を食べさせる気かえ！"]}];
Object.assign(ACT,{ghgift:()=>{UI.modal=null;ACT.ghshrine({});}});
{const _p=peopleHTML;peopleHTML=function(){const h=_p();try{const S=G&&G.gh;if(!S||!S.shrine)return h;
  return h.replace(/(data-act="ghtalk"[^>]*>[^<]*<\/button>)/,`$1<button class="btn sm" data-act="ghgift">お供え</button>`).replace(/(ความสนิท|closeness) (\d+)\/100/,(a,w,n)=>w+" "+n+"/"+(+n>ghCapY(G)?100:ghCapY(G)));}catch(e){return h;}};}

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
  const blk=`<div class="care ghrit"><div class="need"><img class="face sm" src="${taniFace()}" alt=""><span>${cur?`${cur.n}済み · ${cur.d}`:left>0?`祠の儀式は1ラウンド1つ · 残り ${left}回（この試合）`:"この試合の儀式は全部使った"}</span></div><div class="carebtns five">${btns}</div></div>`;
  return h.includes('<div class="ohead">')?h.replace('<div class="ohead">',blk+'<div class="ohead">'):h.replace('<div class="opts">',blk+'<div class="opts">');};}
Object.assign(ACT,{ghrit:d=>{const U=UI.fight,F=U&&U.F;if(!F||!F.rit||F.rit.now||ghRitLeft(F)<=0)return;const r=GH_RIT.find(x=>x.k===d.v);if(!r||ghSlv(G)<r.lv||F.rit.used.includes(r.k))return;
  r.fx(F,r.lv===1?ghTk(G).rit:1);F.rit.used.push(r.k);F.rit.now=r.k;F.rit.r=F.round;U.caption={text:`${TANI}: “${r.t}”`,side:"A"};try{AU.sfx("skillup");}catch(e){}render();}});
Object.assign(ACT,{
 ghslvup:()=>{const S=ghSt(G),lv=ghSlv(G),nx=GH_SLV[lv+1];if(!nx||G.cash<nx.c)return;G.cash-=nx.c;S.slv=lv+1;save();UI.modal=null;const L=GH_SLV_UP[lv+1];
   playScene([N(`大工が一週間かけて祠を直した · ${nx.n}`),TN(L[0],L[1]),N(`🏮 祠 Lv.${lv+1} · ${nx.d}`)],()=>{UI.modal={type:"ghshrine"};render();},{bg:"camp_night",look:"casual"});}});
{const _p=peopleHTML;peopleHTML=function(){const h=_p();try{if(!G||!ghSlv(G))return h;return h.replace(/(<button class="btn sm primary" data-act="ghtalk")/,`<button class="btn sm gold" data-act="ghshrine">🏮 祠 Lv.${ghSlv(G)}</button>$1`);}catch(e){return h;}};}
/* --- camp perks of the higher shrine --- */
{const _w=ghWeekly;ghWeekly=function(G){_w(G);const S=ghSt(G);if(!S.on||!S.shrine)return;if(ghSlv(G)>=3)for(const f of roster(G))f.fatigue=clamp(f.fatigue-1,0,100);};}
/* --- ghost waves --- */
const ghWaveDue=G=>{const S=ghSt(G),L=GH_LENT();return !!(S.on&&S.shrine&&S.sulk!==1&&!S.pendShrine&&ghIn(G,L)&&G.week>=L[0]+6&&S.wvY!==(G.season||1)&&gameWeek(G)-S.shrine>=3);}; /* 28 Dec: one procession a Lent, in the middle of it; the other nights are single bouts (Phase 7) */
{const _o=ghOtherDue;ghOtherDue=function(G,rng){const S=ghSt(G);if(S.shrine&&S.sulk!==1)return null;return _o(G,rng);};} /* with the shrine up, the Lent ghosts come as waves */
const GH_WV_IN=[["夜中の二時、祠の緑の光が三回またたいた。夢の中で目を開けると、バナナの木のリングでナーン・ターニーが待っている","起きておくれ！今夜はあやつらが行列で来るよ。コーナーで儀式を手伝っておくれ"],
 ["月のない夜。戸は全部閉まっているのに、冷たい風が木立を吹き抜けた。夢の中で、祠の鈴が鳴りやまない","招かれざる客が、そなたのジムの戸をたたいておる…一人ずつ追い返してやろう。線香をしっかり持っておいで"],
 ["近所の犬が三匹いっせいに遠ぼえし、ぴたりと黙った。夢の中、祠の横に立つと、田んぼの端に影がいくつも並んでいるのが見えた","ふん…ずいぶん大勢で来たね。このジムに守り神がおらぬとでも思ったのかえ。おいで！準備はできておるよ"]];
const GH_WV_NEXT=["次！団子も頼むよ。お腹がすいた","まだおるね…もう一人、腕を組んで待っておる","まだいけるよ！もっと大きな声で応援しておくれ"];
const GH_WV_WIN=["行列はこれでおしまい！仲間たちにも伝えておおき。このジムは、わらわが守っておるとね","ひひひ、一晩中わらわの勝ちさ！明日は赤いジュースを二本頼むよ","ジムの子らはぐっすり眠っておる…そなたもお休み。見張りはわらわがするから"];
const GH_WV_LOSE=["もう一人残っておった…追い払いきれず、ジムの子を驚かせに行ってしまった。すまないね","今夜は力が足りなかったよ…祠をもっと立派にしておくれ。タンブンでもよい。前より強くなって戻ってくるから"];
function ghWave(done){const S=ghSt(G),R=roster(G).filter(f=>!f.injury).sort((a,b)=>ovr(b.a)-ovr(a.a)),ref=R[0];S.wvAbs=gameWeek(G);S.wvY=G.season||1;save();if(!ref){done();return;}
  const lent=ghIn(G,GH_LENT()),n=lent?3:2,pool=GH_OTHER.slice().sort(()=>Math.random()-.5),kinds=pool.slice(0,n),wv=S.wvN=(S.wvN||0)+1;
  const I=GH_WV_IN[wv%GH_WV_IN.length],W={k:0,hp:100,sta:100,beat:0,live:1};
  const intro=[N(I[0]),TN(I[1],"angry_smile"),N(`👻 幽霊襲来 ${n}人${lent?"（雨安居の間）":""}: ${kinds.map(k=>GH_NAME[k]).join(" → ")} · ナーン・ターニーの連戦。次の相手までに体力とスタミナは全回復しない`),
   ...(ghSlv(G)?[N(`🏮 祠 Lv.${ghSlv(G)}：インターバルで儀式ができる回数 ${ghSlv(G)+ghTk(G).ch}回（1人につき）`)]:[]),
   {choice:[{t:"ナーン・ターニーの隣に立ち、コーナーで儀式をする（夢の中の試合）",fx:()=>{W.live=1;}},{t:"ナーン・ターニーに任せる（結果だけ見る）",fx:()=>{W.live=0;},then:[N("祠の前で線香をあげながら、遠い夢の中のドタバタという音を聞いていた…")]}]}];
  const foe=k=>{const qid=ghFoe(G,kinds[k],ref),o=G.F[qid],d=.15*k+(lent?.2:0)+Math.min(.6,(wv-1)*.05)+(k===n-1?.2:0);for(const [x] of ATTRS)o.a[x]=clamp(o.a[x]+d,3,19.8);o.name=(k===n-1?"親玉 · ":"")+GH_NAME[kinds[k]];o.gn={k:kinds[k],kn:1};if(k===n-1)o.sprite="boss_"+kinds[k];return qid;};
  const end=()=>{const S2=ghSt(G),all=W.beat===n,boost=ghSlv(G)>=5?1.5:1,cash=Math.round((W.beat*1500+(all?3000:0))*boost);G.cash+=cash;S2.tb=clamp((S2.tb||0)+W.beat*2+(all?3:0),0,ghCap(G));S2.merit=clamp(S2.merit+W.beat*2-(all?0:3),0,GH_MAX);if(all)S2.wvWin=(S2.wvWin||0)+1;
    S2.sh=(S2.sh||0)+W.beat*3+(all?4:0);S2.pl=[];S2.lastAny=gameWeek(G);
    save();ghPlay([TN(pk(all?GH_WV_WIN:GH_WV_LOSE),all?"smile":"neutral"),N(`👻 追い払った幽霊 ${W.beat}/${n}人 · ฿${cash.toLocaleString()} · 💚 親密度 +${W.beat*2+(all?3:0)}${all?"":" · 🪷 ジムの功徳 −3"}`),GMOFF(),MORNING(),
      N(`幽霊の貝銭を獲得：${W.beat*3+(all?4:0)}枚`),(all?C("ゆうべは今年いちばんよく眠れた…でも、祠の団子がきれいになくなってるのはなんでだ"):N("ジムのみんなは静かに起きてきた。ゆうべの夢のことは、誰も口にしなかった"))],()=>gnShop(done),{bg:"dream",look:"casual"});};
  const bout=()=>{const k=W.k,qid=foe(k),a=ghAlly(G,ref),rounds=k===n-1?3:2,clean=()=>{delete G.F[qid];delete G.F[a];};
    const after=win=>{const LF=LASTF;clean();if(!win&&W.live&&!W.sub){W.sub=1;ghSub(LF,k===n-1?"bg_ghost_banyan.webp":"bg_dream.webp",w=>{if(w){W.hp=70;W.sta=75;after(true);}else end();});return;}if(!win){end();return;}W.beat++;W.k++;if(W.k>=n){end();return;}ghPlay([TN(pk(GH_WV_NEXT),"angry_smile"),{n:"npc",who:GH_NAME[kinds[W.k]],t:GH_SOUND[kinds[W.k]]}],bout,{bg:W.k===n-1?"ghost_banyan":"dream",look:"casual"});};
    if(!W.live){const F=quickFight(G.F[a],G.F[qid],(G.seed^0x3a7e)+gameWeek(G)*19+k,rounds);after(dmWinFrom(F)==="A");return;}
    const bk={id:"bwave"+gameWeek(G)+k,a,b:qid,week:G.week,tier:"gnight",rounds,ev:1,dream:1,ctrl:true,waiDone:true,carry:{hp:W.hp,sta:W.sta},bg:k===n-1?"bg_ghost_banyan.webp":"bg_dream.webp"};ghCtrlToast(bk);
    try{document.body.classList.add("dreamfx");}catch(e){}openFight2(bk,()=>{try{document.body.classList.remove("dreamfx");}catch(e){}const F=LASTF,win=!!(F&&F.result&&F.result.win==="A");if(F){W.hp=Math.min(100,Math.round(F.A.hp)+18);W.sta=Math.min(100,Math.round(F.A.sta)+25);}after(win);});};
  ghPlay(intro,()=>bout(),{bg:"dream_room",look:"casual"});}
{const _q=questExtra;questExtra=function(done,rng){if(_q(done,rng))return true;try{if(G&&!G.ended){const S=ghSt(G);if(ghWaveDue(G)&&gameWeek(G)-(S.lastAny??-99)>=GH_GAP){S.lastAny=gameWeek(G);ghWave(done);return true;}}}catch(e){console.error("ghost wave",e);}return false;};}
{const _g=ghGoal;ghGoal=function(G){const S=ghSt(G),g=_g(G);return S.shrine&&S.sulk!==1?`${g} · ジムの絵の祠をタップすると、お供えと祠の強化ができる`:g;};}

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
 krasue:{ans:"counter",tip:"クラスーは高く浮き、蹴りと膝が届きにくい。突っ込んできた瞬間にカウンター",say:"頭の上に浮いていて蹴りが届かない。突っ込んでくるのを待つしかない！",fx:{ah:{kick:-.24,knee:-.24}}},
 krahang:{ans:"range",tip:"クラハンは屋根から急降下し、当たりが重い。間合いを保てば滑空が外れる",say:"何度も急降下してくる。近づけるな！",fx:{bd:.26,ae:-.05}},
 mabong:{ans:"clinch",tip:"ピーマーボンは突進して後ろ脚で蹴る。首に組みつけば走れない",say:"いたっ、後ろ脚が重い！首に組みつければな…",fx:{bdk:.55}},
 phiphong:{ans:"push",tip:"ピーポーンの鼻の光は目をくらませる。近くへ攻め込めば、光が追いつかない",say:"目が痛い！離れるほど見えなくなる！",fx:{ah:{punch:-.11,kick:-.11,knee:-.11,elbow:-.11}}}};
const GN_KS=Object.keys(GN);
/* offerings: ordinary ones cost baht, the others come from the market. e: hp, dmg, hit, ev, regen on her side · gh: the ghost's aim · safe: its trick never works · xp: twice what she learns */
const GN_OFF={
 tom:{n:"ココナッツ団子",c:200,d:"開始時の体力 +12",e:{hp:12}},red:{n:"赤いソーダ",c:100,d:"威力 +9%",e:{dmg:.09}},jas:{n:"ジャスミンの花輪",c:150,d:"回避 +4%",e:{ev:.04}},
 silk:{n:"三色の絹布",c:800,d:"命中 +5%",e:{hit:.05}},boba:{n:"タピオカミルクティー",c:120,d:"スタミナ回復が速くなる",e:{regen:.1}},fry:{n:"揚げバナナ",c:80,d:"激怒！威力 +16%、回避 −3%",e:{dmg:.16,ev:-.03}},
 dew:{n:"真夜中の露",s:6,d:"試合中、幽霊の小細工が効かない",e:{safe:1}},lotus:{n:"光る蓮",s:5,d:"開始時の体力 +20、スタミナ回復が速くなる",e:{hp:20,regen:.1}},moon:{n:"瓶詰めの月光",s:7,d:"経験値2倍",e:{xp:1}},
 fire:{n:"クラスーの火",s:5,from:"krasue",d:"幽霊の空振り +6%",e:{gh:-.06}},pest:{n:"米つき杵",s:5,from:"krahang",d:"威力 +15%",e:{dmg:.15}},shoe:{n:"蹄鉄",s:5,from:"mabong",d:"回避 +5%、スタミナ回復が速くなる",e:{ev:.05,regen:.12}},herb:{n:"光る薬草",s:5,from:"phiphong",d:"命中 +7%",e:{hit:.07}}};
/* the rest of the market. col = keeps for good, only to look at */
const GN_SHOP={seed:{n:"百年バナナの種",d:"そばに植えると、ナーン・ターニーがずっと強くなる",max:5,cost:n=>10+4*n},
 sleep:{n:"熟睡のお札",s:4,d:"全員の疲労 −12",use:G=>roster(G).forEach(f=>f.fatigue=clamp(f.fatigue-12,0,100))},dream:{n:"よい夢の菓子",s:4,d:"全員のやる気 +5",use:G=>roster(G).forEach(f=>f.morale=clamp(f.morale+5,0,100))},
 k1:{n:"魔除けの貝",s:10,col:1,d:"昔の人が魔除けに持ち歩いたもの。ナーン・ターニーが嗅いで本物だと言う"},k2:{n:"小さなピーターコンの面",s:10,col:1,d:"ダーンサーイの祭りから。町じゅうに愛される幽霊"},
 k3:{n:"新聞紙のお守り",s:6,col:1,d:"売り手は霊験あらたかと言う。ナーン・ターニーは笑いが止まらない"},k4:{n:"古い七色の絹布",s:8,col:1,d:"このジムで最初のバナナの木に巻かれていた布"},
 k5:{n:"クラスーのランプ",s:12,col:1,from:"krasue",d:"やわらかな灯り。ほのかに酸っぱいカレーの香り"},k6:{n:"空飛ぶ箕",s:12,col:1,from:"krahang",d:"本当に飛ぶ。ただし手のひらほどの高さまで"},
 k7:{n:"銀の蹄鉄",s:12,col:1,from:"mabong",d:"たった今走り着いたように温かい"},k8:{n:"ピーポーンの光の瓶",s:12,col:1,from:"phiphong",d:"枕元に置くとよく眠れる。においさえなければ"}};
const GN_COL=Object.keys(GN_SHOP).filter(k=>GN_SHOP[k].col),GN_REL={r1:"廃寺の鐘",r2:"千年ろうそく",r3:"割れた結界石",r4:"消えない天灯"};
/* Kru Daeng's notebook: what people used to say, and what it was good for */
const GN_BOOK={tani:["野生バナナの茂みに棲む、緑の衣の女。棲む木を切ってはならず、年寄りは菓子と線香と花を供えた","教え：使う前に木に礼を言うこと。バナナ一本が、食べ物にも道具にも、蹴りの稽古台にもなる"],
 krasue:["夜、首だけで漂い餌を探す。生臭いものを好み、とげを恐れる。だから赤子が生まれた家は、床下にとげの枝を積んだ","教え：家を清潔に保ち、産後の母親をいたわること"],
 krahang:["クラスーの対になる男の幽霊。術を学び、禁を破った者。箕を翼に、杵にまたがって飛ぶ","教え：どんな術にも禁忌がある。知る者ほど慎むこと"],
 mabong:["北部の幽霊。半人半馬で、夜更けに娘を訪ねる若者を追いかける","教え：夜更け前に帰ること。一人で出歩かないこと"],
 phiphong:["鼻から光が出る。においがきつく、湿った茂みに棲み、生臭いものを好む","教え：家の周りの草を刈ること。知らない光についていかないこと"]};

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
  const h=_c(F);if(!T||!U||!U.b||!U.b.dream)return h;if(!F.gnOn)(F.gnSaid=F.gnSaid||{})[T.K.ans]=1;const N2=gnNext(F),kn=T.q.kn||F.gnSaid&&F.gnSaid[N2.ans],t=F.gnSafe?"おまえの夜露が効いている！あいつの小細工はまるで通じない":F.gnOn?T.K.say:"それだ！もう小細工は通じない";
  const b=`<div class="gnh"><img class="face sm" src="${taniFace()}" alt=""><span>“${t}”</span>${gnSt(G).pl.length?`<b class="gnhp">${gnSt(G).pl.map(k=>`<i class="gni">${PIC("gn_"+k)}</i>`).join("")}</b>`:""}</div>`;
  let r=h.replace('<div class="ohead">',b+'<div class="ohead">');if(kn&&!F.gnSafe)r=r.replace(new RegExp(`(data-v="${N2.ans}"[^>]*>)`),"$1<em class=\"gnk\">対策</em>");return r;};}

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
  if(!(S.om=S.om||{})[S.nk]&&!S.kn[S.nk]&&S.wd==null&&w>=S.nw-2){S.om[S.nk]=1;S.nw=Math.max(S.nw,w+2);save();const f=ghPickFighter(G)||gnRef(G);ghPlay([N("― 真夜中の不思議な話 ―"),...ghSight[S.nk](f.name).map(s=>s.n==="_f"?(GH_ENTER[f.id]?GL(f.id,"surprised",s.t):{n:"nar",t:`${f.name}: ${s.t}`}):s)],done,{bg:"camp_night",look:"casual"});return true;}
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
    ghPlay([...(win==null?[MY("バナナの木のこと、すみません…明日みんなに手加減するよう言います"),TN("…謝ることは知っているのか。思ったよりましだな","neutral")]:[TN(by?pk(GH_SUB_W).replace("{f}",by.name):win?"ひひっ、なかなかいい指示だったぞ…バナナの木の家賃は半分にまけてやる":"バナナの葉で滑っただけだ！…だが、そばにいてくれてありがとう",win?"smile":"shy")]),
      GMOFF(),MORNING(),C("今朝、古い机と赤いソーダをバナナの木のそばに置いてきた。お詫びくらいせんとな"),{n:"nar",t:"その夜、赤いソーダが半分減っていた",bg:"camp_night"},
      TN("おまえたちを助けるわけじゃない。ただ、わたしの縄張りを踏む幽霊は、わたしが追い払う","angry_smile"),N("ジムの絵の中、バナナの木のそばの机をタップすると、ナーン・ターニーの腕前を見たり、次の幽霊の夜の前にお供えしたりできる")],done,{bg:"dream",look:"casual"});};
  ghPlay([...GH_OPEN[1],TN("わたしの木を一日三百回も蹴りおって…今夜はバナナの木の家賃をもらいに来た","angry_smile"),N("言い終わらないうちに、黒い影が屋根から舞い降り、リングの真ん中に立った"),{n:"npc",who:GH_NAME.krahang,t:GH_SOUND.krahang},
    TN("…誰の許しでわたしの土地に上がった","scary"),TN("そこの人間、わたしのセコンドについておくれ。ついてもらったことなど一度もないのだ","shy"),
    {choice:[{t:"ナーン・ターニーのセコンドにつく",fx:()=>{W.go=1;}},{t:"ナーン・ターニーに謝って、寝直す",fx:()=>{W.go=0;}}]}],()=>{if(W.go)gnBout({k:"krahang",adj:-1.6,live:1,bg:"bg_dream.webp"},end);else end(null);},{bg:"dream_room",look:"casual"});}

/* ---------- a ghost night ---------- */
const GN_IN=["隣の犬が三匹そろって遠吠えし、ぴたりと止んだ。夢の中、バナナ林の真ん中にリングが立っている","午前2時。誰も焚いていない線香の匂い。夢の中、あなたはバナナ林のリング脇に立っている","窓は全部閉まっているのに、冷たい風がバナナの葉を揺らす。林の中で、リングの灯りがひとつずつともっていく"];
const GN_GO=["また一匹来た。おまえはわたしのセコンドだ","このジムにはもう主がいる。誰の許しで入った？","ちょうど腹が減った。さっさと片づけて市へ行こう"];
const GN_W=["失せろ！仲間にも言っておけ、ここには番がいるとな","ひひっ、また強くなった。見たか？","なかなかいい指示だったぞ"],GN_L=["思ったより強かった。次は先に食べ物を供えておくれ","滑っただけだ！…誰にも言うなよ","あいつの小細工を覚えておけ。次は返してやる"];
/* v1.91.634 (Man, 3 Jan 2027: "make Nang Tani fight first, before our fighters"): she opens every ghost bout. If she goes down, the camp's best one may climb in once, against what is left of the ghost.
   cb(win, F, by): by = the fighter who finished it, or null when she did */
const GH_SUB_T=["少しだけ休ませておくれ…誰か代わりに上がってくれ","あと少しなのだ。手を貸しておくれ","足が肩布にからまった！まだ逃がすなよ"];
const GH_SUB_W=["{f}、なかなかやるな…だが先に疲れさせたのはわたしだぞ。覚えておけ","このジムの者は本当に蹴りが重い。だから毎日文句を言っているのだ","ありがとうな、{f}…明日はわたしの木を五回蹴っていいぞ。おまけだ"];
function ghSub(F,bg,cb){const f=gnRef(G),q=F&&F.B&&F.B.f;if(!f||!q){cb(false,F,null);return;}const W={go:0},left=clamp((F.B.hp||50)/(F.B.hp0||100),.3,.85);
  ghPlay([TN(pk(GH_SUB_T),"angry"),N((GH_ENTER[f.id]||GH_ENTER._).replace(/\{f\}/g,f.name)),{choice:[{t:`${f.name}が続きを闘う`,fx:()=>{W.go=1;}},{t:"今夜はここまでにする",fx:()=>{W.go=0;}}]}],()=>{if(!W.go){cb(false,F,null);return;}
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
  const l1=gnLv(G)[0],nw=GN_AUTO.filter(([k,v])=>v>l0&&v<=l1).map(([k])=>GH_TREE.find(n=>n.k===k).n);return [N(`幽霊の貝銭を獲得：${sh}枚${ko?" · KOのおまけ2枚を含む":""}`),...(l1>l0?[N(`ナーン・ターニー レベルアップ Lv.${l1}${nw.length?` · 新しい技：${nw.join(" ")}`:""}`)]:[])];}
function gnNight(done){const S=gnSt(G),k=S.nk,wd=S.wd!=null?GH_WANDER[S.wd]:null,nm=wd?wd[1]:GH_NAME[k],kn=(S.kn[k]||0)>0,W={live:1};(S.ogSeen=S.ogSeen||{})[k]=G.season||1;
  ghPlay([N(pk(GN_IN)),{n:"npc",who:nm,t:wd?wd[2]:GH_SOUND[k]},TN(pk(GN_GO),"angry_smile"),...(kn?[N(`クルー・デーンの幽霊帳：${GN[k].tip}`)]:[]),
    {choice:[{t:"ナーン・ターニーのセコンドにつく",fx:()=>{W.live=1;}},{t:"寝直して、ナーン・ターニーに任せる",fx:()=>{W.live=0;}}]}],()=>
    gnBout({k,name:nm,kn,live:W.live,adj:wd?.35:0,bg:"bg_dream.webp"},(win,F,by)=>{if(win)S.kn[k]=(S.kn[k]||0)+1;gnPlan(G);const g=gnGain(S,win,F),fr=win&&!wd&&!S.fr[k]&&S.kn[k]>=3;
      ghPlay([TN(by?pk(GH_SUB_W).replace("{f}",by.name):pk(win?GN_W:GN_L),win?"smile":"angry"),...g],()=>fr?gnFree(k,()=>gnShop(done)):gnShop(done),{bg:"dream",look:"casual"});}),{bg:"dream",look:"casual"});}
TIER.gnight={...TIER.dream,name:"幽霊の夜"};TIER_BG.gnight="bg_dream.webp";BGIMG.ghost_banyan="bg_ghost_banyan.webp";BGIMG.ghost_ruin="bg_ghost_ruin.webp";

/* ---------- three wins: what still ties it here ---------- */
const GN_KNOT={
 krasue:{who:"クラスー",a:["生きていた頃、村じゅうの食事を作っていた。みんな満腹で帰った…わたしが食べたかと聞く人は、一人もいなかった","だから、今もずっと空腹なの"],o:"一緒にごはん、食べませんか。多めに炊いてあります",z:["…「ごはん食べた？」その一言を、百年待っていた","おなかいっぱい…今度はわたしが作ってあげる"]},
 krahang:{who:"クラハン",a:["毎晩家に飛んで帰り、子の顔を見たくて術を学んだ。だが高く飛びすぎた…上からは、どの屋根も同じに見える","もう、自分の家がわからない"],o:"じゃあ毎晩、ジムの屋根に灯りをともしておきます",z:["灯りがひとつ、わたしを待っている…それだけで、もう家があるみたいだ","テオおばさんの箕、返しに行くよ"]},
 mabong:{who:"ピーマーボン",a:["ある娘に、夜明け前に行くと約束した…だから毎晩走っているが、一度も間に合わない","きっと、ひどく怒っているだろう"],o:"ルアンポーが話していました。たどり着けなかった恋人のために、仏日ごとに一生、徳を積み続けたおばあさんがいたと",z:["……待っていてくれたのか。怒ってなかったのか","ヒヒーン…もう走らなくていいんだな？"]},
 phiphong:{who:"ピーポーン",a:["この光は人を脅かすためじゃない。探し物だ…結婚指輪を、このジムの脇の溝に落とした","何十年も照らして探している"],o:"明日、ジムのみんなで探しに下ります",z:["くんくん…泣いてないぞ。鼻がもともとこうなんだ","金の色はあの日のままだ…ありがとうよ。今度はおまえたちの探し物を照らしてやろう"]}};
function gnFree(k,done){const S=gnSt(G),X=GN_KNOT[k],n=t=>({n:"npc",who:X.who,t});S.fr[k]=G.season||1;S.merit=clamp(S.merit+6,0,GH_MAX);S.tb=clamp((S.tb||0)+2,0,ghCap(G));gnPlan(G);save();
  ghPlay([N(`${X.who}はいつものように逃げず、リングのそばに腰を下ろした`),MY("まだ何か、心残りがあるんですか"),...X.a.map(n),{choice:[{t:X.o,then:[]},{t:"手を合わせ、慈しみの心を送る",then:[N("あなたが手を合わせると、ナーン・ターニーも続いた。バナナ林が、初めて静まり返る")]}]},...X.z.map(n),TN("おまえは…幽霊を追い払えないんだな。招き入れることしかできない","shy"),
    N(`${X.who}は人を脅かすのをやめ、午前3時の幽霊市に店を出した · 功徳 +6`)],done,{bg:"dream",look:"casual"});}

/* ---------- the big one, once a year, the night Lent ends ---------- */
const GN_BOSS=[["krahang","mabong","境内の老クラハン","おまえの曾祖父が生まれる前から、この寺の上を飛んでいるのだ"],["mabong","krasue","赤目のマーボン","わが蹄の音は七つの村に響く。逃げ場はないぞ"],["krasue","phiphong","千年クラスー","この仏塔が建つ前から、わたしはその上を漂っていた"],["phiphong","krahang","野を照らすピーポーン","今夜はこの鼻で野原じゅうを照らしてやる"]];
function gnBoss(done){const S=gnSt(G),B=GN_BOSS[((S.bn||0))%4],W={go:0};S.bs=G.season||1;save();
  ghPlay([N("雨安居明けの夜、満月。夢の中、廃寺の境内に古いリングが立ち、観客はみな影だ"),{n:"npc",who:B[2],t:B[3]},TN("こいつは本物だ…小細工が二つ、ラウンドごとに入れ替わる。やるか？おまえに任せる","angry"),
    {choice:[{t:"受けて立つ。ナーン・ターニーのセコンドにつく",fx:()=>{W.go=1;}},{t:"今年は見送る",fx:()=>{W.go=0;},then:[TN("いいさ、どうせ来年も来る。寝ておいで","neutral")]}]}],()=>{if(!W.go){done();return;}S.bn=(S.bn||0)+1;
    gnBout({k:B[0],k2:B[1],name:B[2],live:1,adj:1.1,hp:12,kn:(S.kn[B[0]]||0)>0&&(S.kn[B[1]]||0)>0,bg:"bg_ghost_ruin.webp"},(win,F,by)=>{const g=gnGain(S,win,F,win?10:3),r=win?gnRelic(S):null;if(win)S.bw=(S.bw||0)+1;save();
      ghPlay([TN(by?"勝った！…二人で勝ったことにしておこう。半分は分けてやる":win?"勝った！あいつに勝ったぞ！見ていたな？見たと言え！":"あと少し…ほんの少しだった。来年は必ず取り返す",win?"smile":"angry"),...g,...(r?[N(`「${GN_REL[r]}」がリングの真ん中に落ちていた。ナーン・ターニーが預かっている`)]:[])],()=>gnShop(done),{bg:"ghost_ruin",look:"casual"});});},{bg:"ghost_ruin",look:"casual"});}

/* ---------- the 3 a.m. market: open only now ---------- */
const gnPic=k=>`<i class="gni">${PIC("gn_"+k)}</i>`,gnSh=n=>`<span class="gnc">${PIC("gn_shell")}<b class="num">${n}</b></span>`;
const gnCost=(S,k)=>{const o=GN_OFF[k]||GN_SHOP[k];return o.cost?o.cost(S.it[k]||0):o.s;};
const gnStock=S=>[...Object.keys(GN_OFF).filter(k=>GN_OFF[k].s),...Object.keys(GN_SHOP)].filter(k=>{const o=GN_OFF[k]||GN_SHOP[k];return (!o.from||S.fr[o.from])&&!(o.col&&S.it[k])&&!(o.max&&(S.it[k]||0)>=o.max);});
function gnShop(done){UI.gnDone=done;UI.gnW=gameWeek(G);UI.gnSay=null;UI.modal={type:"ghmkt"};render();} /* v1.91.634: the market has its own tune (ghostmus.js) */
const GN_HI=["幽霊市は3時に開いて、鶏が鳴いたら閉まる。早く選べ","幽霊の貝銭は昼間は使えないぞ。ソムタム屋は受け取らない","ここに領収書はないが、わたしを騙すやつはいない"];
XMODAL.ghmkt=()=>{const S=gnSt(G),L=gnStock(S),fr=GN_KS.filter(k=>S.fr[k]),row=k=>{const o=GN_OFF[k]||GN_SHOP[k],c=gnCost(S,k),h=S.it[k]||0;return `<button class="gnr" data-act="gnbuy" data-v="${k}" ${S.sh<c?"disabled":""}>${gnPic(k)}<span><b>${o.n}${h&&!o.col?` <em>所持 ${h}</em>`:""}</b><small>${o.d}</small></span>${gnSh(c)}</button>`;},
  sec=(t,A)=>A.length?`<h3>${t}</h3><div class="gnl">${A.map(row).join("")}</div>`:"";
  return {foot:false,body:`<div class="gnm"><div class="gnmh"><h2>午前3時の幽霊市</h2>${gnSh(S.sh)}</div><div class="gnh"><img class="face sm" src="${taniFace()}" alt=""><span>“${UI.gnSay||GN_HI[(S.haunts||0)%GN_HI.length]}”</span></div>
   ${fr.length?`<p class="meta">出店中：${fr.map(k=>GH_NAME[k]).join(" · ")}</p>`:""}${sec("ナーン・ターニーへのお供え",L.filter(k=>GN_OFF[k]||k==="seed"))}${sec("ジムへのお土産",L.filter(k=>GN_SHOP[k]&&GN_SHOP[k].use))}${sec("コレクション",L.filter(k=>GN_SHOP[k]&&GN_SHOP[k].col))}
   <button class="btn primary gnbye" data-act="gnbye">鶏が鳴いた。寝床に戻る</button></div>`};};
const gnBye=()=>{const d=UI.gnDone;UI.gnDone=null;UI.modal=null;try{AU.startMusic("hub");}catch(e){}save();if(d)d();else render();};
{const _x=ACT.closeModal,_b=ACT.closeModalBg;ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="ghmkt")return gnBye();return _x.apply(this,arguments);};ACT.closeModalBg=function(){if(UI.modal&&UI.modal.type==="ghmkt")return;return _b.apply(this,arguments);};}
Object.assign(ACT,{gnbye:gnBye,gnbuy:d=>{const S=gnSt(G),k=d.v,o=GN_OFF[k]||GN_SHOP[k];if(!UI.gnDone||!o||!gnStock(S).includes(k))return;const c=gnCost(S,k);if(S.sh<c)return;S.sh-=c;if(o.use){o.use(G);UI.gnSay=k==="sleep"?"全部の部屋の枕元に掛けておけ":"明日の朝、みんな理由もわからず笑っているぞ";}else{S.it[k]=(S.it[k]||0)+1;UI.gnSay=o.col?GN_COL.every(x=>S.it[x])?"全部そろった！蛍を呼んで住まわせよう":"わたしのところに置いておけ。見ていてやる":k==="seed"?"百年…この種、クルー・デーンより年上だ":"いい品だ！幽霊の夜の前に、忘れず供えておくれ";}try{AU.sfx("coin");}catch(e){}save();render();}});

/* ---------- her table, later her shrine ---------- */
const gnHas=G=>{const S=G&&G.gh;return !!(S&&S.on&&(S.shrine||gnSt(G).alt));};
function gnStats(G){const r=gnRef(G);if(!r)return null;const id=ghAlly(G,r),a={...G.F[id].a};delete G.F[id];return a;}

/* ---------- v1.91.578 (Man: "I can't talk to Nang Tani any more; a mind link at her shrine, she could come and thank us in a dream if we give often, or ask for something") ----------
   Once a week the player can reach her from her table (before the shrine) or her shrine: free, and it does not use up the week. Now and then she asks for one thing; it is marked on the
   offerings until it is given. Every few weeks of giving she comes into a dream to say thank you, with something small. */
const GN_WISH={tom:["カノムトムの夢を見たのじゃ…幽霊も夢くらい見る","カノムトム！ただの独り言だったのに、覚えていてくれたのかえ"],red:["暑いのう…赤いソーダを一杯、氷をたっぷりで","生き返るわ！言ったであろう、幽霊も暑いのじゃ"],jas:["古い花輪がしおれてのう。文句ではない、知らせただけじゃ","新しい花輪！…しおれるまで外さぬぞ"],
 silk:["この布は色があせた。よその家の幽霊は毎年新しいのをもらうそうな","なんと鮮やかな！今夜はよその家の前をゆっくり歩こう"],boba:["あの黒い玉の入った飲み物…ジムの子らが毎晩ずるずる音を立てておる","こう音を立てるのじゃな…ずるるっ！ふふ、子らの気持ちがわかったわ"]};
const gnAsk=S=>{const a=S.ask;if(!a)return null;if(gameWeek(G)-a.w>5){S.ask=null;S.askN=gameWeek(G)+4;return null;}return a.k;};
const GN_IDLE=["今日のわらわの葉は格別に美しい。気づいたかえ","ゆうべは朝まで星を数えた。三千まで数えて、忘れた","サンドバッグの音が聞こえるかえ。あれがわらわの目覚まし時計じゃ","わらわの皿を蟻が七匹通った。見逃してやった。今日は機嫌がよい","夜中の二時にラーメンを作るのは誰じゃ。匂いがここまで届く"];
function gnMindHTML(S){const k=gnAsk(S),used=S.mindW===gameWeek(G),sulk=S.sulk===1;return `<div class="gnmd${k?" ask":""}"><p>“${sulk?"……（背を向けている）":k?GN_WISH[k][0]:GN_IDLE[gameWeek(G)%GN_IDLE.length]}”</p><button class="btn sm ${used||sulk?"":"gold"}" data-act="gnmind" ${used||sulk?"disabled":""}>${used?"話した":"心で話す"}</button></div>`;}
/* before the shrine: eight talks of her table days, then the ones that fit anywhere */
const TT0=[
 {k:"t_table",o:[TN("この机は脚が一本短くての。わらわの赤ソーダが毎晩かたむくのじゃ","neutral")],c:[["木をはさんでおくよ",3,"…机の脚をのぞきこんでくれた者など、今までおらなんだ","shy"],["かたむいてる方がかっこいい",1,"かっこいいと、こぼれるは、紙一重じゃぞ","angry_smile"],["新しい机を買うよ",2,"いらぬ。これに慣れてきたところじゃ","smile"]]},
 {k:"t_cat",o:[TN("猫が毎日、わらわの根元で昼寝をする。わらわが見えておるのに、気にもせぬ","angry")],c:[["猫はそういうもの",2,"百年の幽霊が、三歳の猫に負けるとは…誰にも言うでないぞ","shy"],["信頼されてるんだよ",3,"…まことか。なら明日は日よけをしてやろう","smile"],["追い払っておくよ",0,"ならぬ！ただの愚痴じゃ","angry"]]},
 {k:"t_wifi",o:[TN("ジムの子が毎晩、平たい板を持ってわらわの木の前に立つ。「ここ電波いいな」と言うのじゃ。わらわは何を送っておるのかえ","neutral")],c:[["ジムの電波塔だね",3,"わらわは塔…いちばん美しい塔であろう？早う答えよ","smile"],["試合の動画を見てるんだ",2,"わらわも後ろからのぞいておる。ゆうべは青コーナーを応援して、負けた","angry_smile"],["別の場所に行くよう言っておく",0,"よい…夜ふけは静かでの。誰かが立っておるのも悪くない","shy"]]},
 {k:"t_punch",o:[TN("ゆうべ、そなたの師匠の教え通りにストレートを練習した。葉が三枚やぶれた","angry_smile")],c:[["見せてもらっていい？",3,"えいっ！…今、顔に当たった風。あれがわらわのパンチじゃ","smile"],["腰も回さないと",2,"わらわに腰があるか定かでないが…やってみよう","neutral"],["葉っぱがかわいそう",1,"もう謝っておいた。わらわの髪のようなものじゃからの","shy"]]},
 {k:"t_name",o:[TN("そなたはナーン・ターニーと呼ぶ。師匠はターニー様と呼ぶ。子らは「あの木」と言う…わらわは最初のが好きじゃ","neutral")],c:[["ほかの名前もあるの？",2,"昔はあった…もっと親しくなったら教えよう。まだ覚えておればの","shy"],["ターニーさんって呼んでいい？",3,"ターニーさん…丁寧すぎる。もう一度申してみよ","smile"],["あの木",-1,"……今夜は左を向いて寝るのじゃな。わらわは右に座っておる","scary"]]},
 {k:"t_rain",o:[TN("雨が降ると、子らはみな屋根の下へ走る。わらわに傘をさしてくれる者はおらぬ","neutral")],c:[["幽霊もぬれるの？",1,"ぬれぬ。だが、心づかいの問題じゃ","angry_smile"],["傘を立てておくよ",3,"…緑じゃぞ。選んでよいのであろう？","shy"],["バナナの木は雨が好きなんじゃ？",2,"好きじゃ。だが、聞いてほしいのじゃ","smile"]]},
 {k:"t_shrine",o:[TN("寺の菩提樹には立派な祠がある。階段つきじゃ。うらやんではおらぬ、話しただけじゃ","angry_smile")],c:[["いつか建ててあげる",3,"頼んではおらぬ！…足をぶらぶらできる縁側つきにしておくれ","shy"],["どうすれば建てられる？",2,"ジムのために功徳をたくさん積むのじゃ。そのうちルアンポーが通りかかる","smile"],["机で十分だよ",0,"…まあ、よい。脚が一本短いだけじゃ","neutral"]]},
 {k:"t_door",o:[TN("夢に入るのは戸を叩くようなものじゃ。鍵をかける者もおれば、開けっぱなしの者もおる。そなたのは開けっぱなし。しかも散らかっておる","angry_smile")],c:[["どう散らかってるの？",2,"数字とおかずばかりじゃ。領収書に三度つまずいた","smile"],["次は片づけておく",3,"椅子をひとつ置いてくれればよい","shy"],["鍵をかけるよ",0,"かけるがよい。窓から入る","scary"]]}];
function gnMind(){const S=gnSt(G),w=gameWeek(G);if(!gnHas(G)||S.mindW===w||S.sulk===1)return;const back=()=>{UI.modal={type:"ghshrine"};render();};UI.modal=null;if(S.shrine){ghTalk(back);return;}
  S.mindW=w;S.tt=S.tt||[];const first=!S.mind1;S.mind1=1;const ok=TT.filter(t=>["green","lotto","daeng","radio","girls","fear","moon","slang"].includes(t.k));let pool=TT0.filter(t=>!S.tt.includes(t.k));if(!pool.length)pool=ok.filter(t=>!S.tt.includes(t.k));if(!pool.length){S.tt=[];pool=TT0;}
  const T=pool[Math.floor(Math.random()*pool.length)];S.tt.push(T.k);save();
  playScene([...(first?[N("木の机に手を置き、目を閉じて心の中で呼んでみる。バナナの木のそばの風が止まった"),TN("…おや、わらわの頭を叩くのは誰じゃ","angry"),MY("マネージャーだよ"),TN("人も心を送れるのか…もそっと優しく叩いておくれ。わらわも驚くのじゃ","shy")]:[N("木の机に手を置き、目を閉じて心の中で呼ぶ。緑の光がバナナの木からゆっくりと浮かび出てきた")]),...T.o,
   {choice:T.c.map(([t,v,r,img])=>({t,fx:()=>{S.tb=clamp((S.tb||0)+2+v,0,ghCap(G));save();},then:[TN(r,img)]}))},{inject:()=>[N(`ナーン・ターニーとの親密度 ${S.tb}`)]}],back,{bg:"camp_night",look:"casual",tf:1});}
Object.assign(ACT,{gnmind:()=>{AU.sfx("bell1");gnMind();}});
const GN_THX=[
 {at:3,sh:3,s:()=>[N("今夜は犬の遠吠えがない。夢の中には古い木の机。皿はどれもぴかぴかだ"),TN("わらわが洗った。見よ、幽霊も皿くらい洗える","smile"),TN("…忘れずにいてくれて、ありがとう","shy")]},
 {at:8,sh:5,s:()=>[N("夢の中で、バナナの葉で折った小さなグローブが枕の上にあった"),TN("折ってやったぞ。そなたは八度もくれた。数えておるのじゃ","shy"),TN("この貝銭も持ってゆけ。根元で拾った。盗んではおらぬ","angry_smile")]},
 {at:15,sh:3,rest:6,s:()=>[N("台所に入る夢を見た。ナーン・ターニーが背を向けて鍋をかき混ぜている"),TN("カオトムマットじゃ。わらわが十五個包んだ。そなたがくれた数だけ","smile"),MY("幽霊も料理できるの？"),TN("できる。だが夢の中でしか食べられぬ。鶏が鳴く前に食べよ","angry_smile"),N("翌朝、ジムのみんなが、なぜかお腹いっぱいで目が覚めたと言った")]},
 {at:24,sh:8,s:()=>[N("夢の中で、ナーン・ターニーが寝台のそばで指を折って数えている"),TN("二十四度…そなたの祖父も、これほどはくれなんだ","shy"),TN("あやつには言うでないぞ。すねるからの","angry_smile"),N("遠くで、老人が小さく笑う声がした")]},
 {at:36,sh:10,s:()=>[N("夜明け前のジムの夢を見た。バナナの木がいっせいに花をつけている"),TN("いつもは一本ずつ咲かせる。今夜は見せびらかしたくての","smile"),TN("これは全部そなたのものじゃ…カレーにするでないぞ","angry_smile")]}];
const GN_THX2={sh:4,s:()=>[N("涼しい風が寝台を通り抜けた。かすかにジャスミンの香りがする"),TN("何でもない。礼を言いに寄っただけじゃ。眠るがよい","smile")]};
/* thanks first, then a wish; at most one of them, and never on top of another ghost scene */
const gnVisit=G=>{const S=gnSt(G),w=gameWeek(G);if(!S.on||!gnHas(G)||S.sulk===1||w-(S.lastAny??-99)<2||w-(S.visAbs??-99)<3)return null;const i=S.thx||0,T=GN_THX[i];if(T?(S.gv||0)>=T.at:(S.gv||0)>=36+14*(i-GN_THX.length+1))return {k:"thx",T:T||GN_THX2};
  if(S.askN==null)S.askN=w+2;return !gnAsk(S)&&w>=S.askN?{k:"ask"}:null;};
function gnVisitPlay(V,done){const S=gnSt(G),w=gameWeek(G);S.visAbs=w;S.lastAny=w;
  if(V.k==="thx"){const T=V.T;S.thx=(S.thx||0)+1;S.sh=(S.sh||0)+T.sh;if(T.rest)for(const f of roster(G))f.fatigue=clamp(f.fatigue-T.rest,0,100);save();ghPlay([...T.s(),N(`幽霊の貝銭を獲得：${T.sh}枚${T.rest?` · ジム全員の疲労 −${T.rest}`:""}`)],done,{bg:"dream_room",look:"casual",tf:1});return;}
  const L=Object.keys(GN_WISH).filter(k=>k!==S.askL&&!S.pl.includes(k)),k=L[Math.floor(Math.random()*L.length)]||"tom";S.ask={k,w};S.askL=k;save();ghPlay([N("午前二時。枕元で小さなノックの音がした"),TN(GN_WISH[k][0],k==="jas"||k==="silk"?"shy":"neutral"),N(`ナーン・ターニーの欲しいもの：${GN_OFF[k].n}。お供えする場所：${S.shrine?"祠":"バナナの木のそばの机"}`)],done,{bg:"dream_room",look:"casual",tf:1});}
{const _q=questExtra;questExtra=function(done,rng){if(_q(done,rng))return true;try{if(G&&!G.ended&&!G.casual){const V=gnVisit(G);if(V){gnVisitPlay(V,done);return true;}}}catch(e){console.error("tani visit",e);}return false;};}
/* v1.91.587 (Man): the first thing she is given each week is what brings her closer; the rows say so until it has been given */
const gnTb=k=>(GH_GIFTS.find(q=>q.k===k)||{tb:4}).tb;
const GN_TABS=[["o","お供えをする"],["s","腕前"],["b","幽霊帳"]];
function ghShrineHTML(){const S=gnSt(G),t=UI.gnTab||"o",[l,x,n]=gnLv(G),lv=ghSlv(G),a=gnStats(G)||{},wk=S.nw==null?null:Math.max(1,S.nw-gameWeek(G)),used=S.giftW===gameWeek(G);
  const bar=(k,v)=>`<div class="gnb"><span>${k}</span><i><b style="width:${Math.min(100,v*5)}%"></b></i><em class="num">${v.toFixed(1)}</em></div>`;
  const head=`<h2>${lv?"ナーン・ターニーの祠":"バナナの木のそばの机"}</h2><div class="gnt"><img class="face" src="${taniFace()}" alt=""><div><b>${TANI} Lv.${l}</b><i class="gnx" role="img" aria-label="${x}/${n}"><b style="width:${l>=GN_LV?100:x/n*100}%"></b></i><small>親密度 ${S.tb||0} · 功徳 ${S.merit}</small></div>${taniFitBtn(gnSh(S.sh))}</div>
   ${gnMindHTML(S)}<div class="seg gntabs" role="group">${GN_TABS.map(([k,v])=>`<button data-act="gntab" data-v="${k}" aria-pressed="${t===k}">${v}</button>`).join("")}</div>`;
  let b="";
  if(t==="o"){const pl=[0,1,2].map(i=>{const k=S.pl[i];return k?`<div class="gnp">${gnPic(k)}<small>${GN_OFF[k].n}</small></div>`:`<div class="gnp no"><small>空の皿</small></div>`;}).join("");
    const wn=gnAsk(S),row=k=>{const o=GN_OFF[k],h=S.it[k]||0,on=S.pl.includes(k),no=on||S.pl.length>=3&&wn!==k||(o.s?!h:G.cash<o.c);return `<button class="gnr${wn===k&&!on?" want":""}" data-act="gnoff" data-v="${k}" ${no?"disabled":""}>${gnPic(k)}<span><b>${o.n}</b><small>${o.d}</small></span><em>${on?"お供え済み":o.s?`所持 ${h}`:fmt(o.c)}${hb&&!no&&gnTb(k)>0?` <i class="gnhh">♥+${gnTb(k)}</i>`:""}</em></button>`;},hb=!used&&S.sulk!==1&&(S.tb||0)<ghCap(G);
    b=`<p class="gnw">${S.sulk===1?"ナーン・ターニーはすねている。まず功徳を45まで戻そう":wk==null?"":`次の幽霊の夜：${S.wd!=null?GH_WANDER[S.wd][1]:S.kn[S.nk]||S.om&&S.om[S.nk]?GH_NAME[S.nk]:"誰が来るかはまだ不明"} · あと約${wk}週`}</p><div class="gnpl">${pl}</div>
     <div class="gnl of">${Object.keys(GN_OFF).filter(k=>!GN_OFF[k].s||S.it[k]||S.pl.includes(k)).map(row).join("")}</div>`;}
  else if(t==="s"){const T=gnTk(G),nx=GH_SLV[lv+1];
    b=`<p class="meta">毎晩こっそり練習を見ている。ジムが強くなれば、彼女も勝手に強くなる</p>${bar("パンチ",a.punch||0)}${bar("キック",a.kick||0)}${bar("膝・肘",((a.knee||0)+(a.elbow||0))/2)}${bar("ガード",((a.guard||0)+(a.counter||0))/2)}${bar("タフさ",((a.stamina||0)+(a.dur||0))/2)}
     ${lv?(nx?`<div class="ghup"><div><b>祠 Lv.${lv} ▸ ${nx.n}</b><small>${nx.d}</small></div><button class="btn primary" data-act="ghslvup" ${G.cash<nx.c?"disabled":""}>アップグレード ${fmt(nx.c)}</button></div>`:`<p class="meta">祠 Lv.5・最高段階</p>`):""}
     <h3>彼女の技</h3><div class="gnl two">${GN_AUTO.map(([k,v])=>{const m=GH_TREE.find(q=>q.k===k),on=T[k];return `<div class="gnv${on?" on":""}"><b>${m.n}</b><small>${on?m.d:`Lv.${v}`}</small></div>`;}).join("")}</div>`;}
  else{const own=GN_COL.filter(k=>S.it[k]),rel=Object.keys(GN_REL).filter(k=>S.it[k]);
    b=`${["tani",...GN_KS].map(k=>{const w=S.kn[k]||0,on=k==="tani"||w||S.om&&S.om[k];return `<div class="gnk2${on?"":" no"}"><b>${on?GH_NAME[k]:"???"}</b>${k==="tani"?"":`<em>${S.fr[k]?"もう友だち":`勝利 ${Math.min(3,w)}/3`}</em>`}${on?`<p>${GN_BOOK[k][0]}</p><p class="v">${GN_BOOK[k][1]}</p>${w?`<p class="t">${GN[k].tip}</p>`:""}`:""}</div>`;}).join("")}
     <h3>コレクション ${own.length+rel.length}/${GN_COL.length+4}</h3><div class="gncol">${own.map(k=>`<div>${gnPic(k)}<small>${GN_SHOP[k].n}</small></div>`).join("")}${rel.map(k=>`<div>${gnPic(k)}<small>${GN_REL[k]}</small></div>`).join("")||(own.length?"":"<p class=\"meta\">午前3時の幽霊市で買える。幽霊との試合の後にだけ開く</p>")}</div>`;}
  return `<div class="gnm">${head}${b}</div>`;}
Object.assign(ACT,{ghshrine:()=>{if(!gnHas(G))return;UI.modal={type:"ghshrine"};UI.gnTab="o";AU.sfx("ui");render();},gntab:d=>{UI.gnTab=d.v;AU.sfx("ui");render();},
 gnoff:d=>{const S=gnSt(G),k=d.v,o=GN_OFF[k];if(!o||S.pl.includes(k)||S.pl.length>=3&&gnAsk(S)!==k)return;if(o.s){if(!S.it[k])return;S.it[k]--;}else{if(G.cash<o.c)return;G.cash-=o.c;}if(S.pl.length<3)S.pl.push(k);
   if(S.giftW!==gameWeek(G)){S.giftW=gameWeek(G);const g=GH_GIFTS.find(q=>q.k===k)||{tb:4,m:2,r:["幽霊市の珍品か…おまえ、目が利くな"]};S.tb=clamp((S.tb||0)+g.tb,0,ghCap(G));S.merit=clamp(S.merit+g.m,0,GH_MAX);S.gv=(S.gv||0)+1;if(gnAsk(S)!==k)toast(`${TANI}: “${pk(g.r)}”`);}if(gnAsk(S)===k){S.ask=null;S.askN=gameWeek(G)+6+Math.floor(Math.random()*4);S.tb=clamp((S.tb||0)+3,0,ghCap(G));S.sh=(S.sh||0)+2;toast(`${TANI}: “${GN_WISH[k][1]}” · 幽霊の貝銭 +2`);}try{AU.sfx("bell1");}catch(e){}save();render();}});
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
const ghMpDue=G=>{const S=ghSt(G);if(!S.on||S.pendShrine||S.sulk===1)return false;const w=gameWeek(G);if(w-(S.wakeAbs||0)<4)return false;return !!S.alt&&w-(S.mpdW??-99)>=(S.mpd?17:6);};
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
/* v1.91.595 (Man: "the ghosts' lines after a fight" — a krahang was talking about his mother watching the live stream): every ghost has its own parting words, in the bubble over the ring.
   chief = the last one of a procession · big_* = the once-a-year ones. The green banana grove (bg_dream) is the ordinary ghosts' ring, the red ones only for these two. */
const GH_BUB={
 krasue:{lose:["髪がロープに絡まった！誰か、ほどいてちょうだい！","わたしには頭しかないのよ。どこに当たっても顔じゃない！","降参、降参。合わせる手がないから、うなずくだけで勘弁してね","光が消えちゃった…帰り道に懐中電灯を貸してちょうだい","負けたらお腹がすいた。ジムの台所に何か残ってない？"],win:["くすくす…拳ひとつないのに、勝っちゃった","どんなに高く蹴っても届かないわよ。くすくす","勝ったから、先にご飯ね。台所はどっち？","まだ明かりをつけないで。いま、きれいに光ってるんだから"],draw:["引き分け？じゃあ、ここに浮かんで次の夜を待つわ"]},
 krahang:{lose:["ざるに穴があいた！今夜どうやって飛んで帰ればいいんだ","持ち主に破れたざるを見られたら、もう一回死ぬことになる","バサ…バサ…いてて、羽をひねった。軟膏はないか","風のせいだ！勝手にふらついただけで、おまえは関係ない","杵をどこに落としたかな…荷物をまとめたら、自分で飛んで帰るよ"],win:["バサバサ！屋根から降りるところも見えなかったろ","ざる二枚と杵一本、それだけで勝ったぞ","勝った！今夜はジムの屋根の上を一周飛んで見せてやる","ふるう米はないか？機嫌がいいから、ただでやってやる"],draw:["引き分けか…じゃあ、先に屋根に着いたほうが勝ちでどうだ"]},
 mabong:{lose:["ヒヒン…脚に力が入らない。四本ともだ","蹄鉄がひとつ外れたんだ。でなきゃ負けてない！","ヒヒーン！リングを走りすぎただけだ。落ちたんじゃない","負けでいい。でも駆けっこなら、絶対に追いつけないぞ","草をひと握り…いや、水を一杯くれ"],win:["ヒヒーン！土ぼこりしか見えなかったろ","蹄ひとつで十分だ。あと三つは使ってもいない","まず走る練習をしてこい。馬と戦うのはそれからだ","たてがみも乱れてない。見ろよ、ヒヒーン！"],draw:["ヒヒン…引き分けか。ジムを一周走って決着をつけるか？"]},
 phiphong:{lose:["くんくん…鼻が！明かりのスイッチに当たったぞ！","誰だ、扇風機で匂いを飛ばしたのは！ずるいぞ！","負けでいい。でも、発酵魚を一杯もらって帰るぞ","試合中ずっと息を止めてたのか…傷つくなあ","カエルを一匹食わせてくれ。そしたら自分で起きる"],win:["くんくん…まぶしいだろ。次はサングラスを持ってこい","匂いだけでくらっときたろ。まだ力も出してないぞ","勝った！早く発酵魚でお祝いだ！","リングの照明より明るいだろ、な？"],draw:["引き分け…くんくん。じゃあ発酵魚は半分こだ"]},
 chief:{lose:["退け！行列ごと退け！","親玉になって百年、手下の前で負けたのは今夜が初めてだ","子分ども！…みんなどこへ行った"],win:["見たか、手下ども。このジムの主もこの程度だ","行くぞ、今夜はジムじゅう脅かし放題だ！","整列！勝者らしく帰るぞ"],draw:["引き分けか…言いふらしたやつは行列から追い出すぞ"]},
 big_krahang:{lose:["何百年もこの寺の上を飛んできて、地に落ちたことは一度もなかった…今夜までは","この箕は、おぬしが生まれる前に編まれたもの… 今夜、砕けたわ","風が止んだ… こんな静けさは聞いたことがない"],win:["よく見上げてみろ。あれは雲ではない。わが翼だ","この地区の屋根という屋根に、わしは止まったことがある","さっきの風の音は… わしの笑い声だ"]},
 big_mabong:{lose:["蹄の音が止んだ…今夜は七つの村がぐっすり眠れるだろう","わしに追いついた者はおらん… だがおぬしは追わず、立って待っておった","もうよい… この脚は何百年も休みたがっておった"],win:["走れ…先に行かせてやる","後ろで蹄の音がするか… わしはもうおぬしの前におる","まばたきするな。もう三度も通り過ぎたぞ"]},
 big_krasue:{lose:["この千年で、痛みを知ったのは今夜が初めて…","わらわの光が初めて弱まった… よその村には言うでないぞ","明かりを消しておくれ… 今夜はわらわも眠りたい"],win:["目を閉じないことね…わたしはそこにいるから","おぬしがずっとたどってきた明かりは… わらわじゃ","千年経っても、まだ満たされぬ"]},
 big_phiphong:{lose:["野原の火がすべて消えた…こんなことは初めてだ","わしの匂いが消えた… 残ったのは雨上がりの土の匂いだけだ","わしの火を消したのだ。暗い道を帰るがよい"],win:["野原に明かりが見えても、ついてくるな…それはわれだ","この野に灯る明かりは一つだけ… 誰が灯したと思う","息を止めておれ… わしのほうが長く待てるぞ"]},
 big:{draw:["まだ終わっていない…もう百年でも待てる","夜が明ける… 運のいいやつめ"]},
 tani:{lose:["わらわのサバイがしわくちゃだよ！アイロンをかけておくれ","髪がめちゃくちゃだよ！誰にそんな戦い方を習ったのだい"],win:["ひひっ、バナナの葉一枚で十分だったね","目が覚めたら、わらわの木に謝っておくれよ"],draw:["引き分けかい…なら今夜はお互い寝るとしよう"]},
 morphi:{lose:["待て待て待て！先に教本を見せてくれ！","呪文をひと言間違えただけだ！","腰布が落ちる！待った、待った！"],win:["見たか！七つの寺の聖水は本物だ！","勝った！…本当に勝ったんだよな？"],draw:["引き分けか…なら謝礼は半額でいい"]}};
{const _p=postBubble,last={};postBubble=function(op,res,seed){if(op&&op.grp==="ghost"){const big=op.gn&&op.gn.k2,k=big?"big_"+op.kind:/^boss_/.test(op.sprite||"")?"chief":op.kind,L=(GH_BUB[k]||{})[res]||(big?GH_BUB.big[res]:null);
  if(L){let i=Math.abs(seed|0)%L.length;if(L.length>1&&last[k+res]===i)i=(i+1)%L.length;last[k+res]=i;return L[i];}}return _p.apply(this,arguments);};}

try{window.GHX={ghMp,ghMpDue,ghAlly,ghFoeT:ghFoe,ghSt,ghAdd,ghHaunt,ghFight,ghStory,ghWeekly,ghHauntDue,ghReady,ghOther,ghOtherDue,ghOddPlay,ghTalk,TT,TH,gnMind,gnVisit,gnVisitPlay,gnHas,GN_WISH,GN_THX,TT0,ghYear,ghDuel,ghOddDue:ghOdd,ghGoal,ghCap,ghWave,ghWaveDue,gnSt,gnPlan,gnLv,gnBout,gnNight,gnBoss,gnShop,gnFree,gnFirst,gnTk,gnBossDue,GN,GN_OFF,GN_SHOP,GH_BUB,ghTk,ghSlv,ghShrineHTML,GH_TREE,GN_AUTO,GN_COL,GN_REL,GN_BOOK,GN_KS,GN_HI,GN_IDLE,GH_NAME,GH_WANDER,GH_SLV,GN_LV,gnAsk,gnStats,gnCost,gnStock,gnTb,ghSub,gnDone:()=>UI.gnDone};}catch(e){}
})();
