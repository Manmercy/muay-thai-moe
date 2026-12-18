/* ฝันของปู่ชัย — the roguelite tower (Man 17 Dec 2026, design: project doc claude/grandpa-dream-tower.md).
   Grandpa Chai visits the manager's dream and takes three fighters up the rings of his memories: 12 floors in 5 parts, HP and tiredness carry
   from floor to floor, every win offers one of Grandpa's lessons, each part ends with a fork (rest or wager). Young Chai waits at the top.
   One rewarded run per in-game week (more runs are practice); nothing carries back to the real camp except a little morale.
   Hidden behind upgOn() with the rest of the big upgrade. Run state lives in G.dream.run so a reload doesn't lose it. */
const DR_SCHOOL={
 temple:{n:"お寺のムエタイ",d:"通常ルール"},
 kad:{n:"カートチュアック（縄巻きムエタイ）",d:"どの武器も強くなるが、両者とも疲れやすい",fx:{dmg:{punch:.1,kick:.1,knee:.1,elbow:.1},staCut:5},weak:"counter"},
 chaiya:{n:"チャイヤー流",d:"ガードが固く、攻撃が入りにくい",me:{hit:{punch:-.03,kick:-.03,knee:-.03,elbow:-.03}},weak:"inside"},
 korat:{n:"コラート流",d:"大振りが重いが、疲れやすい",foe:{dmg:{punch:.15},staCut:6},weak:"footwork"},
 lopburi:{n:"ロッブリー流",d:"よけるのがうまく、カウンターが鋭い",foe:{evade:.02,ctr:.03},weak:"pressure"},
 thasao:{n:"ターサオ流",d:"速いローキック",foe:{dmg:{kick:.12}},weak:"inside"},
 krabi:{n:"クラビー・クラボーン",d:"間合いが遠く、こちらのキックとヒザが入りにくい",me:{hit:{kick:-.04,knee:-.04}},weak:"pressure"},
 sumo:{n:"相撲",d:"ロープに押しこむ。ヒザとヒジが両者とも強くなる",fx:{dmg:{knee:.12,elbow:.12}},weak:"footwork"},
 capo:{n:"カポエイラ",d:"動きが読みにくく、よくかわす",foe:{evade:.03},weak:"pressure"},
 kungfu:{n:"カンフー",d:"速いカウンターパンチ",foe:{ctr:.03,ctrDmg:.05},weak:"power"},
 boxing:{n:"ボクシング",d:"連打。両者ともキック禁止",fx:{dmg:{kick:-.3}},foe:{dmg:{punch:.12}},weak:"inside"},
 karate:{n:"空手",d:"一撃が重い",foe:{dmg:{punch:.08,kick:.08,knee:.08,elbow:.08},hit:{punch:-.02,kick:-.02}},weak:"counter"},
 gold:{n:"黄金時代の大舞台",d:"達人、決して折れない心",foe:{prep:.03,mor:.03},weak:null},
 all4:{n:"ムエタイ四流派",d:"ラウンドごとに流派を替える。ガードが固くカウンターが鋭い",foe:{evade:.015,ctr:.02,dmg:{kick:.06}},weak:null},
 chai:{n:"シリチャイ流",d:"じいちゃんは孫の技を全部覚えている",foe:{prep:.03,ctr:.02},weak:null}};
/* the five parts of the dream — 2+3+3+3+1 = 12 floors */
const DR_CH=[
 {n:"若き日のじいちゃんのお寺ムエタイ",bg:"bg_temple_dusk.webp",floors:2,foes:[["杖拳のデーン","temple","power","dr_daeng"],["ヤシの実蹴りの若者","temple","footwork","dr_coconut"]],boss:["荒くれ拳のスア","kad","pressure","dr_tiger"]},
 {n:"ムエタイ四流派",bg:"bg_fair_fest.webp",floors:3,foes:[["チャイヤーのペット師","chaiya","counter","dr_chaiya"],["コラートのヒン師","korat","power","dr_korat"],["ロッブリーのトーン師","lopburi","footwork","dr_lopburi"],["ターサオのケーオ師","thasao","pressure","dr_thasao"]],boss:["四流派の大師範","all4","counter","dr_fourlines"]},
 {n:"異国の武術",bg:"bg_gang_hq.webp",floors:3,foes:[["酔拳の師匠","kungfu","counter","dr_kungfu"],["黒帯の侍空手家","karate","power","dr_karate"],["巨漢の横綱","sumo","inside","dr_sumo"],["カポエイリスタのパウロ","capo","footwork","dr_capo"],["ボクサーのジョニー","boxing","pressure","dr_boxer"],["クラビー・クラボーンの師範","krabi","footwork","dr_krabi"]],boss:["全流派のチャンピオン","kad","power","dr_allstyle"]},
 {n:"黄金時代の大舞台",bg:"bg_final.webp",floors:3,foes:[["飛びヒザの貴公子","gold","inside","dr_knee"],["首折りキックの王","gold","footwork","dr_kick"],["風を切る左","gold","power","dr_left"],["天を揺るがすバックヒジ","gold","counter","dr_elbow"],["獅子の心の若者","gold","pressure","dr_lion"]],boss:["ラーチャダムヌンの王者","gold","counter","dr_king"]},
 {n:"夢の頂",bg:"bg_grandpa_letter.webp",floors:1,foes:[],boss:["若き日のチャイ","chai","pressure","dr_chai"]}];
/* sprite sheets that exist in a/ (dr_*_sheet.webp, brief: claude/dream-sprite-brief.md); until then a plain NPC sprite stands in */
const DR_HAVE=new Set([]);
/* what each part's boss says before the bout (shown on the floor card) */
const DR_BOSS_LINE={"荒くれ拳のスア":"チャイ！前は逃げやがったが、今日は孫を代わりによこしたのか","四流派の大師範":"四方のムエタイはすべてワシの中にある。どの負け方がいいか選べ",
 "全流派のチャンピオン":"中国の拳、日本の蹴り、相撲の押し。全部そろってるぞ","ラーチャダムヌンの王者":"若いチャイはワシのリングに一度だけ上がった…どっちが勝ったか覚えてるか","若き日のチャイ":"来たか、孫よ。じいちゃんに見せてくれ。うちのジムがどこまで来たのか"};
const DR_FLOORS=DR_CH.reduce((n,c)=>n+c.floors,0);
const DR_LV_MAX=5;
/* Grandpa's lessons — one of three after every win (shown with pixel icons in the UI) */
const DR_BOON={
 breath:{n:"深く息を吸え",d:"全員の体力がすぐに20%回復",ic:"heal"},
 jab:{n:"最初のパンチを当てろ",d:"パンチ +8%",ic:"punch",fx:{dmg:{punch:.08}}},
 kick:{n:"首まで蹴り上げろ",d:"キック +10%",ic:"kick",fx:{dmg:{kick:.1}}},
 knee:{n:"ヒザはじいちゃんの宝物",d:"ヒザ +10%",ic:"knee",fx:{dmg:{knee:.1}}},
 elbow:{n:"ヒジは鋭く",d:"ヒジ +10%",ic:"elbow",fx:{dmg:{elbow:.1}}},
 counter:{n:"かわしてから返せ",d:"カウンター +3%",ic:"counter",fx:{ctr:.03}},
 heart:{n:"心が倒れなければ、体も倒れない",d:"最初の負けで眠らず、体力15%で残る（1人1回）",ic:"heart"},
 calm:{n:"焦るな",d:"疲労のたまり方が半分",ic:"calm"},
 rice:{n:"大鍋のお粥",d:"眠った選手を1人起こす、体力40%",ic:"rice",need:R=>R.team.some(id=>R.sleep[id])},
 cheer:{n:"夢の応援団",d:"試合前のコンディション +3%",ic:"cheer",fx:{prep:.03}},
 short:{n:"子どもの頃のクルー・デーン",d:"通常の階は2ラウンドだけ",ic:"clock"},
 school:{n:"同じ流派",d:"その階の武術に有利なスタイルを出すと、全武器 +8%",ic:"book"},
 sight:{n:"敵を知り己を知る",d:"次の2階の武術が見える",ic:"eye"}};
const DR_LV=[null,{n:"浅い夢",d:"はじまり"},{n:"深い夢",d:"マンゴーの木の下で休んでも体力は20%しか戻らない"},{n:"とても深い夢",d:"じいちゃんの教えは2枚から選ぶ"},
 {n:"夢の中の夢",d:"すべての敵がさらに1段階強くなる"},{n:"夢の中心",d:"若き日のチャイが本気の2段階"}];
/* Grandpa's short stories — first win over each part's boss, any dream level */
const DR_STORY=[
 ["じいちゃんが初めてリングに上がった夜","じいちゃんは16歳。隣の兄さんに借りたパンツで、人が足りないからとお寺のお祭りのリングに上がった","3ラウンドで負けたが、お粥一杯と、ばあちゃんの声援をもらった","「あの夜から、じいちゃんは一度もリングを降りたいと思わなかった」"],
 ["四方を巡る","じいちゃんは三等列車で全地方を回った。持っていたのは古いグローブひと組だけ","チャイヤーではガードを固められてまったく入らず、コラートでは大振りを食らって耳鳴りがした","「ムエタイは土地ごとの方言みたいなもんだ。まず聞き取れるようになってから答えろ」"],
 ["異国の拳と打ち合った夜","フェアに異国の格闘家がムエタイに挑みに来た。じいちゃんは真っ先に名乗り出た","勝ったり負けたり。でも毎晩一緒にご飯を食べに行った","「拳の言葉はちがっても、疲れの言葉はみんな同じだ」"],
 ["一生に一度の大舞台","じいちゃんがバンコクの大舞台に立ったのは一度だけ。相手はその時代の達人だった","判定負け。でも初めてまとまったお金をもらって、川のそばに小さな土地を買った","「その場所こそが、今のシリチャイジムだ」"],
 ["若き日のチャイ","夢の中の若いじいちゃんは、家にあるどの写真よりも大きく笑っていた","「じいちゃんはムエタイを教えに来たんじゃない。うちのジムがどこまで行けたのか見たかっただけさ」","「行きな、孫よ。じいちゃんが見てるから」"]];
/* lines when Young Chai borrows a fighter's move — Man 17 Dec: grandpa has met every region's muay */
const DR_CHAI_LINE={kati:"この拳…じいちゃんが教えたやつじゃないか",ploy:"お前さんは、じいちゃんが手紙を出した子だな…とうとう来てくれたか",mali:"このガードの固さ、チャイヤー流だな",
 baibua:"このヒジ…じいちゃんがクアンムアンのリングで打ち合ったのと同じランナー流だ",tabtim:"長い蹴りで間合いを保つ…じいちゃんもこれで脚が青あざだらけになったもんだ",
 alicia:"重い拳と接近戦…本物のロッブリー流だ。じいちゃんはまだ覚えてるぞ",chaba:"かわしては攻め続ける…南の海風だ。じいちゃんはあそこで3晩続けてリングに上がった"};
const DR_CHAI_DEF="この技はデーンのヤツが教えたんだな";
/* what grandpa says to the manager (his real grandson) when the run ends */
const DR_WAKE=["起きな、孫よ。ニワトリが鳴いたぞ","あの夏、お前さんがカティをどぶに落としたとき、じいちゃんは一晩じゅう笑ってたよ","ジムの帳簿はちゃんとつけるんだぞ。じいちゃんは一度もできなかった","朝ごはんも食べるんだぞ、孫よ。仕事に夢中で忘れるな","デーンのヤツはまだ頑固か？あいつのヒザを見てやってくれ","このジムはもうじいちゃんのものじゃない。お前さんのものだ",
 "体育館の屋根は左の隅が雨漏りしてるんだ。じいちゃん、直す時間がなくてな","デーンおばさんのカノムクロックは相変わらずうまいか","カティに伝えてくれ。じいちゃんはあの子を引き取ったことを一度も後悔してないって",
 "じいちゃんも昔は大一番の前に眠れなかった。恥ずかしがることはない","棚の古いグローブ、もう捨てていいぞ…いや、まだ捨てるな","おやすみ、孫よ。今夜はちょっと顔を見に来ただけだ"];

const drS=G=>{const D=G.dream=G.dream||{lvl:1,best:{},story:{},clr:{},runs:0};D.best=D.best||{};D.story=D.story||{};D.clr=D.clr||{};return D;};
const drRng=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
/* the 12 floors of a run: fixed strength per dream level (does not follow the player's team — Man's rule) */
function drFloors(R){if(R.fl)return R.fl;const r=drRng(R.seed),L=R.lvl,t0=9+(L-1)*2.5,t1=[0,18,20.5,23,25,26.5][L],out=[];let i=0;
  DR_CH.forEach((c,ci)=>{const pool=c.foes.slice();for(let k=0;k<c.floors;k++){const boss=k===c.floors-1,f=boss?c.boss:pool.splice(Math.floor(r()*pool.length),1)[0];
      out.push({ch:ci,boss,n:f[0],sch:f[1],sty:f[2],spr:f[3],t:+(t0+(t1-t0)*i/(DR_FLOORS-1)+(boss?.5:0)).toFixed(2),seed:Math.floor(r()*1e9)});i++;}});
  R.fl=out;return out;}
const drFloor=R=>drFloors(R)[R.floor];
const drAwake=R=>R.team.filter(id=>!R.sleep[id]&&G.F[id]);
const drPractice=(G,D)=>D.wk===gameWeek(G);
/* ---- the foe ---- */
function drFoe(G,R,fl){const rng=drRng(fl.seed),t=fl.t,a={};let sty=fl.sty;
  if(fl.sch==="chai"&&R.last&&G.F[R.last])sty=fightStyle(G.F[R.last]); /* Young Chai fights in the style of the fighter we sent last */
  for(const [x] of ATTRS)a[x]=clamp(t+((LAD_TILT[sty]||{})[x]||0)+(rng()*1.2-.6),3,24.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,24.5);
  const pool=Object.values(G.F||{}).filter(f=>f&&f.camp!=="player"&&!f.canon&&f.camp!=="quest"&&!/^q_/.test(f.id)&&!f.sprite);
  const src=pool.length?pool[Math.floor(rng()*pool.length)]:null,id="q_lad_dream";
  const o=src?Object.assign(JSON.parse(JSON.stringify(src)),{id,name:fl.n,full:fl.n,div:"X",camp:"quest",a,potential:t+2}):baseFighter(id,{name:fl.n,full:fl.n,div:"X",camp:"quest",color:"#a0784a",potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(typeof Q_VET_MAX!=="undefined"?Q_VET_MAX:2,short).toFixed(2);}
  if(fl.spr&&DR_HAVE.has(fl.spr))o.sprite=fl.spr; /* Man's sprites (Codex) — listed in DR_HAVE once each sheet is in a/ */
  o.fstyle=sty;o.lvl=clamp(Math.round(t-(fl.boss?4:6)),1,60);o.fatigue=0;o.morale=80;o.injury=0;o.rec={w:0,l:0,d:0};o.form=[];o.grp="ladder";o.dream=1;
  if(fl.sch==="chai"){o.color="#c8a24a";if(R.lvl>=5&&R.foeHp!=null&&R.foeHp<.5)o.__ladFx={dmg:{punch:.12,kick:.12,knee:.12,elbow:.12},prep:.04};}
  G.F[id]=o;return id;}
/* our side: Grandpa's lessons → one fx block */
function drBoonFx(R,f,fl){const fx={dmg:{},hit:{}};for(const k of R.boons){const b=DR_BOON[k];if(b&&b.fx){for(const w in b.fx.dmg||{})fx.dmg[w]=(fx.dmg[w]||0)+b.fx.dmg[w];fx.ctr=(fx.ctr||0)+(b.fx.ctr||0);fx.prep=(fx.prep||0)+(b.fx.prep||0);}}
  const S=DR_SCHOOL[fl.sch];if(R.boons.includes("school")&&S&&S.weak&&fightStyle(f)===S.weak)for(const w of ["punch","kick","knee","elbow"])fx.dmg[w]=(fx.dmg[w]||0)+.08;return fx;}
/* register each school as a ring rule so the fight engine applies it (same hook as the tower's rules) */
if(typeof LAD_RULES!=="undefined")for(const [k,s] of Object.entries(DR_SCHOOL))LAD_RULES["dr_"+k]={n:s.n,d:s.d,ic:"",fx:s.fx,me:s.me,foe:s.foe};
/* ---- start / fight / pick / fork / wake ---- */
function drStart(G,ids,lvl){const D=drS(G);if(D.run)return D.run;const team=(ids||[]).filter(id=>G.F[id]&&G.F[id].camp==="player").slice(0,3);if(team.length<1)return null;
  const R={lvl:clamp(lvl||1,1,D.lvl||1),team,hp:{},sta:{},sleep:{},used:{},boons:[],floor:0,seed:Math.floor(Math.random()*1e9),log:[],won:0,practice:drPractice(G,D),pick:null,fork:null,quick:0};
  team.forEach(id=>{R.hp[id]=1;R.sta[id]=0;});if(!R.practice)D.wk=gameWeek(G);D.runs=(D.runs||0)+1;D.run=R;drFloors(R);save();return R;}
function drBout(G,id,live){const D=drS(G),R=D.run;if(!R||R.pick||R.fork||R.done||R.busy)return;const f=G.F[id];if(!f||R.sleep[id])return;const fl=drFloor(R);
  ladClean(G);const foe=drFoe(G,R,fl),fo=G.F[foe];f.__ladHp=R.hp[id];f.__ladSta=Math.round(R.sta[id]||0);f.__ladFx=drBoonFx(R,f,fl);if(R.foeHp!=null)fo.__ladHp=R.foeHp;
  const rounds=fl.boss?5:(R.boons.includes("short")?2:3);LAD_BG=DR_CH[fl.ch].bg;LAD_RULE="dr_"+fl.sch;R.busy=1;R.last=id;
  if(fl.sch==="chai"&&live)toast(`若き日のチャイ：“${DR_CHAI_LINE[id]||DR_CHAI_DEF}”`);
  const after=F=>{R.busy=0;LAD_RULE=null;LAD_BG=null;const win=ladWin(F)==="A";const mine=F?clamp(F.A.hp/(F.A.hp0||100),0,1):R.hp[id];
    R.sta[id]=Math.min(40,(R.sta[id]||0)+(R.boons.includes("calm")?3:6));
    if(win){R.hp[id]=Math.max(.05,mine);R.foeHp=null;R.won++;R.log.unshift({id,fl:R.floor,win:1});drNext(G,R);}
    else{const foeLeft=F?clamp(F.B.hp/(F.B.hp0||100),0,1):1;R.foeHp=Math.max(.05,foeLeft);
      if(R.boons.includes("heart")&&!R.used[id]){R.used[id]=1;R.hp[id]=.15;R.log.unshift({id,fl:R.floor,heart:1});}
      else{R.hp[id]=0;R.sleep[id]=1;R.log.unshift({id,fl:R.floor,sleep:1});}
      if(!drAwake(R).length)drEnd(G,false);}
    ladClean(G);save();UI.modal={type:"dream"};render();};
  if(live)UI.modal=null;
  try{ladBout(id,foe,rounds,!!live,"dream",after);}catch(e){console.error("dream",e);R.busy=0;LAD_RULE=null;LAD_BG=null;ladClean(G);render();}}
/* after a won floor: Grandpa's lesson, then (at a part's end) the fork, then the next floor */
function drNext(G,R){const fl=drFloor(R);if(R.floor>=DR_FLOORS-1){drEnd(G,true);return;}
  R.floor++;R.wager=0;if(R.quick)return; /* "ฝันผ่าน" deals one lesson at the end of the part instead */
  const n=R.lvl>=3?2:3;R.pick=drDeal(R,n,R.extra?2:1);R.extra=0;R.forkAfter=fl.boss&&fl.ch<DR_CH.length-1?1:0;}
function drDeal(R,n,take){const r=drRng(R.seed+R.floor*31+R.won*7),keys=Object.keys(DR_BOON).filter(k=>{const b=DR_BOON[k];if(b.need&&!b.need(R))return false;return !["short","school","sight","calm","heart"].includes(k)||!R.boons.includes(k);});
  const out=[];while(out.length<n&&keys.length)out.push(keys.splice(Math.floor(r()*keys.length),1)[0]);return {opts:out,take:take||1};}
function drTake(G,k){const R=drS(G).run;if(!R||!R.pick||!R.pick.opts.includes(k))return;const b=DR_BOON[k];
  if(k==="breath")R.team.forEach(id=>{if(!R.sleep[id])R.hp[id]=Math.min(1,R.hp[id]+.2);});
  else if(k==="rice"){const s=R.team.find(id=>R.sleep[id]);if(s){R.sleep[s]=0;R.hp[s]=.4;R.sta[s]=0;}}
  else R.boons.push(k);
  R.pick.opts=R.pick.opts.filter(x=>x!==k);R.pick.take--;if(R.pick.take<=0||!R.pick.opts.length){R.pick=null;if(R.forkAfter){R.forkAfter=0;R.fork=1;}}save();render();}
function drFork(G,v){const R=drS(G).run;if(!R||!R.fork)return;R.fork=null;
  if(v==="rest"){const k=R.lvl>=2?.2:.35;R.team.forEach(id=>{if(!R.sleep[id]){R.hp[id]=Math.min(1,R.hp[id]+k);R.sta[id]=0;}});}
  else{R.wager=1;R.extra=1;const fl=drFloor(R);fl.t=+(fl.t+.8).toFixed(2);}save();render();}
/* "ฝันผ่าน": sim a whole part when the team clearly outclasses it — one lesson at the end instead of one per floor */
function drCanQuick(G,R){if(!R||R.pick||R.fork||R.busy||R.done)return false;const fl=drFloor(R),c=DR_CH[fl.ch];if(fl.ch>=DR_CH.length-1)return false;
  const first=drFloors(R).findIndex(x=>x.ch===fl.ch);if(R.floor!==first||R.foeHp!=null)return false;const top=Math.max(...drFloors(R).filter(x=>x.ch===fl.ch).map(x=>x.t));
  const aw=drAwake(R);return aw.length&&aw.reduce((n,id)=>n+ovr(G.F[id].a),0)/aw.length>=top+2.5;}
function drQuick(G){const R=drS(G).run;if(!drCanQuick(G,R))return;const ch=drFloor(R).ch;let guard=0;R.quick=1;
  while(!R.done&&R.floor<DR_FLOORS&&drFloor(R).ch===ch&&guard++<12){const aw=drAwake(R).sort((a,b)=>R.hp[b]-R.hp[a]);if(!aw.length)break;drBout(G,aw[0],false);}
  R.quick=0;if(!R.done&&drFloor(R).ch!==ch){const n=R.lvl>=3?2:3;R.pick=drDeal(R,n,1);R.forkAfter=ch<DR_CH.length-1?1:0;}save();UI.modal={type:"dream"};render();}
function drEnd(G,cleared){const D=drS(G),R=D.run;if(!R||R.done)return;R.done=cleared?"win":"lose";const fl=R.won,L=R.lvl;const res={floors:fl,coins:0,dust:0,story:null,unlock:null,title:null};
  D.best[L]=Math.max(D.best[L]||0,fl);
  if(!R.practice){res.coins=Math.round(4*fl*(1+.25*(L-1)))+(cleared?30:0);if(res.coins)shopGain(G,"tower",res.coins);
    const reached=drFloors(R).filter((x,i)=>i<fl&&x.boss).map(x=>x.ch);for(const ch of reached){const k=L+":"+ch;if(!D.clr[k]){D.clr[k]=1;res.dust+=10+5*ch;}}
    if(res.dust)G.dust=(G.dust||0)+res.dust;
    const used=R.team.filter(id=>G.F[id]);if(fl>=drFloors(R).findIndex(x=>x.ch===2))used.forEach(id=>{G.F[id].morale=Math.min(100,(G.F[id].morale||70)+2);});
    if(cleared)Object.values(G.F).forEach(f=>{if(f&&f.camp==="player")f.morale=Math.min(100,(f.morale||70)+2);});}
  for(const ch of drFloors(R).filter((x,i)=>i<fl&&x.boss).map(x=>x.ch))if(!D.story[ch]){D.story[ch]=1;if(res.story==null)res.story=ch;}
  if(cleared){if(L>=(D.lvl||1)&&L<DR_LV_MAX){D.lvl=L+1;res.unlock=L+1;}
    const t=L===1?"チャイじいちゃんの孫":L===5?"夢のリングの後継者":null;if(t&&!(D.titles||[]).includes(t)){(D.titles=D.titles||[]).push(t);if(!G.ptitle)G.ptitle=t;res.title=t;}}
  res.wake=DR_WAKE[(D.runs||0)%DR_WAKE.length];R.res=res;save();try{AU.sfx&&AU.sfx(cleared?"level":"ui");}catch(e){}}
function drWake(G){const R=drS(G).run;if(!R||R.busy)return;if(!R.done)drEnd(G,false);render();}
TIER.dream={name:"チャイじいちゃんの夢",win:0,lose:0,rep:0,off:1};
/* ---- the window ---- */
const DR_ICO={heal:"💚",punch:"👊",kick:"🦶",knee:"🦵",elbow:"💥",counter:"🛡",heart:"♥",calm:"⏳",rice:"☕",cheer:"📣",clock:"⏱",book:"📘",eye:"👁"}; /* all have pixel versions (pxemoji.js) */
function drBoonCard(k,act){const b=DR_BOON[k];return `<button class="drboon" ${act?`data-act="drtake" data-v="${k}"`:"disabled"}><i class="drbi">${DR_ICO[b.ic]||"✦"}</i><b>${esc(b.n)}</b><small>${esc(b.d)}</small></button>`;}
function dreamHTML(){const D=drS(G),R=D.run;
  if(R&&R.done){const r=R.res||{},st=r.story!=null?DR_STORY[r.story]:null;
    return `<div class="drw"><div class="drhead done"><small>${R.done==="win"?"若き日のチャイに勝った！":"目が覚めた"} · ${esc(DR_LV[R.lvl].n)}</small><h2>到達 階 ${r.floors}/${DR_FLOORS}</h2><p class="drwake">じいちゃん：“${esc(r.wake||"")}”</p></div>
      ${R.practice?`<p class="meta">練習の夢 — 今週の報酬はもう受け取った</p>`:`<p class="drrew">🌟 +${r.coins||0}${r.dust?` · ✦ +${r.dust}`:""}${r.unlock?` · 解放 <b>${esc(DR_LV[r.unlock].n)}</b>`:""}${r.title?` · 二つ名 “${esc(r.title)}”`:""}</p>`}
      ${st?`<div class="drstory"><h3>じいちゃんの話：${esc(st[0])}</h3>${st.slice(1).map(l=>`<p>${esc(l)}</p>`).join("")}</div>`:""}</div>
      <div class="mfoot"><button class="btn gold" data-act="drclear">夢の画面に戻る</button><button class="btn primary" data-act="closeModal">閉じる</button></div>`;}
  if(!R){const okIds=Object.values(G.F).filter(f=>f&&f.camp==="player"&&f.canon&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id))).sort((a,b)=>ovr(b.a)-ovr(a.a)).map(f=>f.id);const need=Math.min(3,okIds.length); /* v1.91.504 bug hunt: a camp with fewer than 3 healthy fighters could never enter; injured/away fighters stayed in an old pick */
    const pick=(UI.drPick&&UI.drPick.length?UI.drPick:okIds.slice(0,3)).filter(id=>okIds.includes(id));UI.drPick=pick;
    const lv=clamp(UI.drLv||D.lvl||1,1,D.lvl||1),prac=drPractice(G,D);
    const roster=Object.values(G.F).filter(f=>f&&f.camp==="player"&&f.canon&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id))).sort((a,b)=>ovr(b.a)-ovr(a.a));
    const stories=DR_STORY.map((s,i)=>D.story[i]?`<button class="drst" data-act="drread" data-v="${i}">${esc(s[0])}</button>`:`<span class="drst lock">???</span>`).join("");
    return `<div class="drw"><div class="drhead"><small>ジムが静かな夜…</small><h2>チャイじいちゃんの夢</h2><p>じいちゃんと思い出のリングを登る ${DR_FLOORS} 階 · 階の間で体力は回復しない · 勝つとじいちゃんの教えを選べる</p></div>
      <div class="drlv">${Array.from({length:DR_LV_MAX},(_,i)=>{const L=i+1,ok=L<=(D.lvl||1);return `<button class="drlvb${L===lv?" on":""}" ${ok?`data-act="drlv" data-v="${L}"`:"disabled"} title="${esc(DR_LV[L].d)}"><b>${L}</b><small>${ok?esc(DR_LV[L].n):"🔒"}</small></button>`;}).join("")}</div>
      <p class="meta">${esc(DR_LV[lv].n)}: ${esc(DR_LV[lv].d)} · 最高 階 ${D.best[lv]||0}/${DR_FLOORS}</p>
      ${need?"":`<p class="meta center">今は試合に出られる選手がいない（ケガかジムにいない）· 治ったらまた夢に来てね</p>`}${need&&need<3?`<p class="meta center">出られる選手 ${need} 人 · 登れるけど難しくなる</p>`:""}<div class="rdpick drpick">${roster.map(f=>{const on=pick.includes(f.id);return `<button class="rdpf${on?" on":""}" data-act="drpick" data-v="${f.id}" aria-pressed="${on}"><img src="${faceSrc(f.id,"happy")}" alt=""><b>${esc(f.name)}</b><small>${esc((typeof FSTYLE!=="undefined"&&FSTYLE[fightStyle(f)])||"")}</small></button>`;}).join("")}</div>
      <details class="ladguide"><summary>じいちゃんの話（${Object.keys(D.story).length}/${DR_STORY.length})</summary><div class="drsts">${stories}</div></details>
      ${UI.drRead!=null&&D.story[UI.drRead]?`<div class="drstory"><h3>${esc(DR_STORY[UI.drRead][0])}</h3>${DR_STORY[UI.drRead].slice(1).map(l=>`<p>${esc(l)}</p>`).join("")}</div>`:""}</div>
      <div class="mfoot">${!need?`<button class="btn gold need" disabled>試合に出られる選手がいない</button>`:pick.length>=need?`<button class="btn gold" data-act="drgo">${prac?"練習の夢（報酬なし）":"夢に入る"}</button>`:`<button class="btn gold need" disabled>あと ${need-pick.length}人</button>`}<button class="btn primary" data-act="closeModal">閉じる</button></div>`;}
  /* in a run */
  const fl=drFloor(R),S=DR_SCHOOL[fl.sch]||{},F=drFloors(R),ch=DR_CH[fl.ch];
  const path=DR_CH.map((c,ci)=>`<li class="${ci<fl.ch?"past":ci===fl.ch?"now":""}"><b>${esc(c.n)}</b><span>${F.map((x,i)=>x.ch===ci?`<i class="${i<R.floor?"ok":i===R.floor?"cur":""}${x.boss?" boss":""}"></i>`:"").join("")}</span></li>`).join("");
  const peek=R.boons.includes("sight")?F.slice(R.floor+1,R.floor+3).map(x=>esc((DR_SCHOOL[x.sch]||{}).n||"")).join(" · "):"";
  const team=R.team.map(id=>{const f=G.F[id];if(!f)return "";const out=!!R.sleep[id],weak=S.weak&&fightStyle(f)===S.weak;
    return `<button class="rdm${UI.drSel===id?" sel":""}${out?" out":""}${weak&&!out?" react":""}" data-act="drsel" data-v="${id}" ${out||R.pick||R.fork?"disabled":""}><img src="${faceSrc(id,out?"sad":"happy")}" alt=""><b>${esc(f.name)}</b>
      <i class="rdhp"><u style="width:${Math.round((R.hp[id]||0)*100)}%"></u></i><small>${out?"深い眠り":weak?"この武術に有利":`疲労が ${Math.round(R.sta[id]||0)}`}</small></button>`;}).join("");
  const boons=R.boons.length?`<div class="drown">${R.boons.map(k=>`<span title="${esc(DR_BOON[k].d)}">${DR_ICO[DR_BOON[k].ic]||"✦"} ${esc(DR_BOON[k].n)}</span>`).join("")}</div>`:"";
  let mid="",foot="";
  if(R.pick){mid=`<div class="drpickb"><h3>じいちゃんの教え${R.pick.take>1?` （選ぶ数 ${R.pick.take})`:""}</h3><div class="drboons">${R.pick.opts.map(k=>drBoonCard(k,1)).join("")}</div></div>`;foot=`<button class="btn" data-act="drskip">受け取らない</button>`;}
  else if(R.fork){mid=`<div class="drpickb"><h3>夢の分かれ道</h3><div class="drboons"><button class="drboon" data-act="drfork" data-v="rest"><i class="drbi">♥</i><b>マンゴーの木の下で休む</b><small>全員の体力が ${R.lvl>=2?20:35}% 回復し、疲れも取れる</small></button><button class="drboon" data-act="drfork" data-v="bet"><i class="drbi">✦</i><b>賭けの勝負</b><small>次の階が難しくなるが、じいちゃんの教えを2つもらえる</small></button></div></div>`;}
  else{const sel=UI.drSel&&!R.sleep[UI.drSel]?UI.drSel:null;
    foot=`${drCanQuick(G,R)?`<button class="btn" data-act="drquick">この区切りを夢で通過</button>`:""}${sel?`<button class="btn" data-act="drgo1" data-v="sim">シミュレーション</button><button class="btn gold" data-act="drgo1" data-v="live">${esc(G.F[sel].name)}をリングへ！</button>`:`<button class="btn gold need" disabled>先に選手をタップ</button>`}`;}
  return `<div class="drw"><div class="drhead run"><small>${esc(DR_LV[R.lvl].n)}${R.practice?" · 練習の夢":""} · 階 ${R.floor+1}/${DR_FLOORS}</small><h2>${fl.boss?"👑 ":""}${esc(fl.n)}</h2>
      <p class="drsch"><b>${esc(S.n||"")}</b> ${esc(S.d||"")}${S.weak?` · 苦手${esc((typeof FSTYLE!=="undefined"&&FSTYLE[S.weak])||"")}`:""} · ${fl.boss?5:(R.boons.includes("short")?2:3)} ラウンド${R.foeHp!=null?` · 残り体力 ${Math.round(R.foeHp*100)}%`:""}${R.wager?" · 賭け":""}</p>${fl.boss&&DR_BOSS_LINE[fl.n]?`<p class="drbl">“${esc(DR_BOSS_LINE[fl.n])}”</p>`:""}${peek?`<p class="meta">次：${peek}</p>`:""}</div>
    <ol class="drpath">${path}</ol>${mid}<div class="rdparty">${team}</div>${boons}<p class="drwkrow"><button class="drwk${UI.drWakeAsk?" ask":""}" data-act="drwake">${UI.drWakeAsk?`もう一度タップで目覚める · 終了 階 ${R.floor+1}/${DR_FLOORS}`:"夢から覚める（この回を終える）"}</button></p></div>
    <div class="mfoot">${foot}<button class="btn primary" data-act="closeModal" title="ウィンドウを閉じる。あとで続きを登れる">ひとまず休む</button></div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.dream=dreamHTML;
if(typeof ACT!=="undefined")Object.assign(ACT,{
  dreamopen:()=>{if(!dreamOn())return;UI.drWakeAsk=0;UI.modal={type:"dream"};render();},
  drlv:d=>{UI.drLv=+d.v;render();},
  drpick:d=>{const cur=(UI.drPick||[]).slice(),i=cur.indexOf(d.v);if(i>=0)cur.splice(i,1);else{if(cur.length>=3)cur.shift();cur.push(d.v);}UI.drPick=cur;render();},
  drread:d=>{UI.drRead=UI.drRead===+d.v?null:+d.v;render();},
  drgo:()=>{if(!drStart(G,UI.drPick,UI.drLv||drS(G).lvl)){toast("先に選手を選ぶ");return;}UI.drSel=null;render();},
  drsel:d=>{UI.drSel=d.v;UI.drWakeAsk=0;render();},
  drgo1:d=>{UI.drWakeAsk=0;if(UI.drSel)drBout(G,UI.drSel,d&&d.v==="live");},
  drtake:d=>drTake(G,d.v),
  drskip:()=>{const R=drS(G).run;if(R&&R.pick){R.pick=null;if(R.forkAfter){R.forkAfter=0;R.fork=1;}save();render();}},
  drfork:d=>drFork(G,d.v),
  drquick:()=>drQuick(G),
  drwake:()=>{if(!UI.drWakeAsk){UI.drWakeAsk=1;render();return;}UI.drWakeAsk=0;drWake(G);},
  drclear:()=>{drS(G).run=null;UI.drSel=null;save();render();},
});
