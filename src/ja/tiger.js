// v1.91.230 (Man): the Golden Tiger arc — it opens only once Fah and Ploy both train with us (and Ploy's knee has healed),
// then runs about a year on its own clock: Coach Kriangkrai on screen, a contract fight over Fah, four challenge bouts
// (Fah vs Baiyok, Ploy vs Petchara among them), a smear the player has to answer, and a 3-on-3 reckoning.
// Afterwards Petchara stays on as Golden Tiger's captain and Baiyok walks her own road, training as a guest at other gyms.
TIER.tiger={name:"ゴールデンタイガーへの挑戦状",win:16000,lose:7000,rep:3};
TIER.tigerfin={name:"決着戦 シリチャイ × ゴールデンタイガー",win:30000,lose:12000,rep:5};
const TG_KR="クラインクライ・コーチ",TG_BOSS="虎のボス";
const tgF=G=>(G.flags=G.flags||{});
const tgReady=G=>inCamp(G,"fah")&&inCamp(G,"ploy")&&G.flags&&G.flags.ployJoinedAbs!=null&&!(G.F.ploy.injury>0);
// arc clock in weeks since it opened (-1 = not open yet); starts the first week both are with us
function tgT(G){const F=tgF(G);if(F.tgAbs==null){if(!tgReady(G))return -1;F.tgAbs=absWeek(G);tgSquad(G);}return absWeek(G)-F.tgAbs;}
// Golden Tiger's two senior fighters besides the prodigies, so Kati and Mali have someone to answer (made once, matched to our best in each division)
const TG_SQUAD={A:["tg_A","アムパン・ゴールデンタイガー","アムパン","#8a6d1f"],B:["tg_B","トーンクワオ・ゴールデンタイガー","トーンクワーオ","#a8461e"]};
function tgSquad(G){for(const div of ["A","B"]){const [id,full,name,color]=TG_SQUAD[div];if(G.F[id])continue;
  const src=roster(G).filter(f=>f.div===div).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||G.F[LEADS[div][0]];if(!src)continue;
  const f=baseFighter(id,{name,full,div,camp:"rival",color,potential:Math.min(20,(src.potential||16)),a:{}});
  for(const k in src.a)f.a[k]=Math.max(1,Math.min(20,src.a[k]-.4));f.lvl=Math.max(1,src.lvl||5);f.xp=0;f.canon=false;f.met=true;f.skills={...(src.skills||{})};f.elo=Math.max(1000,(src.elo||1200)-40);
  G.F[id]=f;G.rank=G.rank||{A:{},B:{}};G.rank[div]=G.rank[div]||{};G.rank[div][id]={pts:0,w:0,l:0,d:0};}
  if(typeof syncFighterAges==="function")syncFighterAges(G);}
const tgDone=G=>!!tgF(G).tgEnd;
const tgActive=G=>tgF(G).tgAbs!=null&&!tgDone(G);
const tgAvail=(G,id)=>inCamp(G,id)&&!(G.F[id].injury>0)&&!isAway(G,id);
const tgIsGT=f=>!!f&&f.camp==="rival"&&!f.indie&&!f.lab&&(f.prodigy||/^tg_/.test(f.id));
const tgPet=G=>{const id=G.prodigy&&G.prodigy.A,f=id&&G.F[id];return tgIsGT(f)?f:null;};
const tgBy=G=>{const id=G.prodigy&&G.prodigy.B,f=id&&G.F[id];return f&&f.camp!=="player"&&!(typeof byFree==="function"&&byFree(G))&&tgIsGT(f)?f:null;};
const tgTop=(G,div,excl=[])=>Object.values(G.F).filter(f=>tgIsGT(f)&&f.div===div&&!(f.injury>0)&&!excl.includes(f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||null;
const tgWeek=(G,a,b)=>[2,3,4,5,6].map(d=>G.week+d).find(w=>w<=44&&!isBooked(G,b,w)&&!G.bookings.some(x=>(x.a===a||x.b===a)&&Math.abs(x.week-w)<=1));
const tgWin=G=>G.week>=3&&G.week<=37; // challenges stay clear of the provincial finals
function tgBook(G,a,b,n,tier){const wk=tgWeek(G,a,b);if(!wk)return false;const T=TIER[tier||"tiger"];
  G.bookings.push({id:`tg${n}_${absWeek(G)}_${a}`,a,b,week:wk,tier:tier||"tiger",rounds:5,win:T.win,lose:T.lose,tg:n});return wk;}
// who answers each challenge: 1 Kati vs their best A · 2 Fah vs Baiyok · 3 Ploy vs Petchara · 4 the manager's pick
function tgPair(G,n){
  if(n===1){const o=tgTop(G,G.F.kati.div,[G.prodigy&&G.prodigy.A,G.prodigy&&G.prodigy.B].filter(Boolean));return tgAvail(G,"kati")&&o?{a:"kati",b:o.id}:null;}
  if(n===2){const o=tgBy(G)||tgTop(G,G.F.fah.div);return tgAvail(G,"fah")&&o?{a:"fah",b:o.id}:null;}
  if(n===3){const o=tgPet(G)||tgTop(G,G.F.ploy.div);return tgAvail(G,"ploy")&&o?{a:"ploy",b:o.id}:null;}
  return null;}
const TG_CH_AT=[0,7,14,21,28];
EVENTS.push(
 {id:"tg_gate",pri:4,look:"casual",bg:"camp",when:G=>tgT(G)>=1&&!tgDone(G),steps:[
  {n:"nar",t:"月曜の午後、黒いピックアップがシリチャイジムの前に止まった。アイロンの効いたポロシャツの男がタブレットを手に降りてくる。リング以外、誰のことも見ない"},
  {n:"npc",who:TG_KR,t:"ゴールデンタイガーのヘッドコーチ、クラインクライです。うちの選手を2人も引き抜けるほど、ここに何があるのか見に寄りました"},
  {n:"fah",f:"angry",l:"casual",t:"ファーは誰のものでもないんだから！"},
  {n:"npc",who:TG_KR,t:"ほらね、相変わらず口をはさむ …ここでは誰も礼儀を教えないようですね"},
  {n:"ploy",f:"sad",l:"casual",t:"ここでは痛いときに言うように教わるんです、コーチ。ヒザの腱が切れるまで練習を続けるんじゃなくて"},
  {n:"nar",t:"クラインクライ・コーチはしばらくプロイのヒザを見て、タブレットに何かを書きこんだ"},
  {n:"npc",who:TG_KR,t:"選手をこんなに甘やかすジムは何度も見てきました。1年でつぶれる …リングでお会いしましょう、マネージャー"},
  {choice:[{t:"ジムから出て行ってもらう",fx:G=>{add(G,"fah","morale",4);add(G,"ploy","morale",4);},then:[{n:"coach",t:"聞こえただろう。門はあっちだ"},{n:"nar",t:"カティはほうきを持ってクルー・デーンの横に立ち、本当に使いそうな顔をしている"}]},
   {t:"練習をじっくり見てもらう",fx:G=>{add(G,"ploy","trust",3);},then:[{n:"nar",t:"クラインクライは5分ほど見ていた。マリがミットを落としてファーがラウンドの途中で笑うのを見ると、首を振って車へ戻っていった"},{n:"ploy",f:"happy",l:"casual",t:"あの男は、人が幸せそうなのを5分も見ていられんのだ"}]}]},
  {n:"nar",t:"（ゴールデンタイガーの物語が始まった · 今年はゴールデンタイガーがときどきうちのジムに挑んでくる）"}]},
 {id:"tg_contract",pri:4,look:"casual",bg:"camp",when:G=>tgT(G)>=4&&G.seen.tg_gate&&!tgDone(G),steps:[
  {n:"nar",t:"法律事務所の印が押された茶封筒がジムに届いた。中身はファーの契約違反の違約金 ฿50,000 を3週間以内に払えという請求書"},
  {n:"fah",f:"sad",l:"casual",t:"…ファー、もう身代金は払ったのに。なんでまだあるの"},
  {n:"rin",f:"angry",t:"この契約書、最後のページに小さく「マーケティング上の機会損失」という条項があります。そこまで読む人はいません。わざとこう書いてあるんです"},
  {choice:[{t:"払って終わらせる。ファーを悩ませたくない（−฿50,000）",fx:G=>{G.cash-=50000;add(G,"fah","bond",4);tgF(G).tgContract="paid";},then:[{n:"fah",f:"sad",l:"casual",t:"…ファー、1バーツ残らず試合で返すから。約束"},{n:"coach",t:"金はまた稼げる。選手の心はそうはいかん"}]},
   {t:"リンに契約書を一行ずつ読ませて、戦う道を探す",fx:G=>{const F=tgF(G);F.tgContract="rin";F.tgContractAt=absWeek(G)+3;add(G,"rin","trust",3);},then:[{n:"rin",f:"happy",t:"3週間ください。法学部の友達に、変な契約書を読むのが趣味の人がいるんです"}]},
   {t:"無視する。ただの脅しだ",fx:G=>{G.rep=Math.max(0,G.rep-3);add(G,"fah","morale",-8);tgF(G).tgContract="ignored";},then:[{n:"nar",t:"翌週、ムエタイニュースのページに「シリチャイジム、選手の元所属ジムへの借金を踏み倒し」と載った。ファーはそれを読んで、一日じゅう黙って練習した"},{n:"fah",f:"sad",l:"casual",t:"…ファーのせいで、ジムが悪く言われてる"}]}]}]},
 {id:"tg_contract_rin",pri:4,look:"casual",bg:"gym",when:G=>tgF(G).tgContract==="rin"&&absWeek(G)>=(tgF(G).tgContractAt||0),steps:[
  {n:"rin",f:"happy",t:"見つけました。契約の違約金はスポーツ労働法で認められる上限の3倍。その条項は丸ごと無効です"},
  {n:"nar",t:"ゴールデンタイガーの弁護士は1日で請求を取り下げた。ムエタイニュースのページは続報で「大手ジム、子どもに不利な契約」と報じた"},
  {n:"fah",f:"happy",l:"casual",t:"リン先輩ーー！ファー、1か月ずっとミルクティーおごるから！"},{n:"rin",f:"flustered",t:"…1か月で十分です。砂糖が多いので"},
  {fx:G=>{G.rep+=2;add(G,"fah","bond",5);add(G,"rin","bond",3);tgF(G).tgContract="won";}}]},
 // ---- four challenge letters
 ...[1,2,3,4].map(n=>({id:"tg_ch"+n,pri:3,look:"casual",bg:n===2||n===3?"night":"camp",
  when:G=>tgT(G)>=TG_CH_AT[n]&&!tgDone(G)&&tgWin(G)&&(n===1||tgF(G)["tgCh"+(n-1)])&&(n===4?roster(G).some(f=>tgAvail(G,f.id)):!!tgPair(G,n)),
  steps:[{inject:G=>tgChallenge(G,n)}]})),
 {id:"tg_smear",pri:4,look:"casual",bg:"market",when:G=>tgT(G)>=17&&tgF(G).tgCh2&&!tgDone(G),steps:[
  {n:"nar",t:"水曜の朝、市場じゅうで携帯を見せ合っている。人気ムエタイページのクラインクライ・コーチのインタビュー動画が10万回以上再生されていた"},
  {n:"npc",who:TG_KR,t:"（動画の中で）プロイのヒザが壊れたのは、仕組みも医者もデータもない小さなジムで練習したからです。あの子のことが本当に心配なんですよ"},
  {n:"ploy",f:"sad",l:"casual",t:"…私のヒザが切れたのは、あの人のところにいたとき。練習を続けろと自分で命じたくせに"},
  {n:"kati",f:"angry",l:"casual",t:"よくもあべこべに言えますね！動画を見た人はみんな信じちゃってる！"},
  {choice:[{t:"プロイを治療した医師の診断書を添えて記者会見を開く",fx:G=>{const F=tgF(G);F.tgSmear="press";F.tgSmearAt=absWeek(G)+2;G.rep=Math.max(0,G.rep-2);},then:[{n:"nar",t:"記者会見の日、記者はヒザのことばかり聞いた。プロイは全部自分で答え、一度も声が震えなかった"},{n:"ploy",f:"sad",l:"casual",t:"…これをカメラの前で話すのは、試合に出るより難しい"}]},
   {t:"リンに根っこまで調べさせる",fx:G=>{const F=tgF(G);F.tgSmear="rin";F.tgSmearAt=absWeek(G)+3;},then:[{n:"rin",f:"angry",t:"ああいう人は必ず練習記録を残しています。何でも記録する人ですから。3週間ください"}]},
   {t:"反論しない。結果に語らせる",fx:G=>{const F=tgF(G);F.tgSmear="quiet";F.tgSmearAt=absWeek(G)+3;},then:[{n:"coach",t:"いいでしょう。でもその間、私たちを知らない人はあの人を信じてしまいます。覚悟はしておいてください"}]}]}]},
 {id:"tg_smear_end",pri:4,look:"casual",bg:"camp",when:G=>!!tgF(G).tgSmear&&!tgF(G).tgSmearDone&&absWeek(G)>=(tgF(G).tgSmearAt||0),steps:[{inject:G=>tgSmearEnd(G)}]},
 // ---- the reckoning: announced, then three bouts in one week
 {id:"tg_final",pri:4,look:"casual",bg:"ring",when:G=>!tgDone(G)&&tgF(G).tgCh4&&tgT(G)>=34&&absWeek(G)>=(tgF(G).tgFinalNext||0)&&tgWin(G)&&!tgF(G).tgFinalOn&&tgLineup(G).length>=3,steps:[{inject:G=>tgFinalSteps(G)}]},
 {id:"tg_final_res",pri:6,look:"fight",bg:"ring",when:G=>{const F=tgF(G);return !!F.tgFinalOn&&((F.tgFinalR||[]).length>=3||!G.bookings.some(b=>b.tg==="fin"));},steps:[{inject:G=>tgFinalResult(G)},{fx:G=>{delete G.seen.tg_final_res;delete G.seen.tg_final;}}]},
 {id:"tg_after",pri:4,look:"casual",bg:"market",when:G=>tgF(G).tgEnd==="won"&&absWeek(G)>=(tgF(G).tgEndAbs||0)+2,steps:[
  {n:"nar",t:"決着戦の2週間後、ゴールデンタイガーの門の横断幕が下ろされた。新しい幕には手書きで「ハードに練習してよし、休んでよし、痛いときは言うこと」"},
  {n:"npc",who:"ペッチャラー",t:"私が書きました。ボスが貼るのを許してくれたんです …クラインクライ・コーチが一昨日の車でバンコクへ帰ったあとに"},
  {n:"ploy",f:"happy",l:"casual",t:"ペッチャラ… 本当に移ってこないの？ここには空きがあるのに"},
  {n:"npc",who:"ペッチャラー",t:"いいえ、先輩。11人の練習生が今も毎朝私と走っています。ゴールデンタイガーはボスとコーチだけじゃない …あの子たちもいるんです"},
  {n:"npc",who:"ペッチャラー",t:"来年は、前よりいいゴールデンタイガーを連れて先輩と戦いに来ます。また負けても、もう誰も市場の前で怒鳴られたりしない"},
  {n:"kati",f:"happy",l:"casual",t:"じゃあわたし、先輩のジムの練習生も応援しに行きますね！…でもリングで会ったら手加減しませんよ"},
  {n:"nar",t:"（ペッチャラはキャプテンとしてゴールデンタイガーに残る · クラインクライ・コーチはチェンマイを去った）"}]}
);

function tgChallenge(G,n){const F=tgF(G);F["tgCh"+n]=1;
  const head={1:[{n:"nar",t:"金色の封蝋で閉じられた手紙。便箋の頭には吠える虎の絵。マネージャーの部屋に直接届けられた"},{n:"npc",who:TG_BOSS,t:"（手紙）シリチャイジムは私の選手を2人引き抜いた。その報いはリングで受けてもらう。ゴールデンタイガーは、あなたのジム最初の選手、カティに挑戦する"}],
   2:[{n:"nar",t:"金曜の夜、ジムの裏のサンドバッグにメモが挟まっていた。印刷したようにまっすぐな字"},{n:"npc",who:"バイヨック",t:"（メモ）コーチにファーに挑めと言われた。コーチに言われたから戦いたいんじゃない …でも、今のファーがどれだけ強くなったか知りたい"},{n:"fah",f:"surprised",l:"casual",t:"バイヨクが自分でメモを書いたの！？前は練習表以外、何も書いたことなかったのに"}],
   3:[{n:"nar",t:"日が暮れるころ、ペッチャラがジムの前に立っていた。まだ黒に金縁の服のまま。後ろからゴールデンタイガーの練習生が2人こっそりのぞいている"},{n:"npc",who:"ペッチャラー",t:"ボスにプロイ先輩への挑戦を言いつけられました …やりたくないとウソはつきません。先輩がまだキャプテンだった頃から、ずっと先輩と戦いたかった"},{n:"ploy",f:"sad",l:"casual",t:"あの頃、私は一度もあなたを見ていなかったよね、ペッチャラ"},{n:"npc",who:"ペッチャラー",t:"今からでも遅くありません"}],
   4:[{n:"nar",t:"虎のボスが自らジムにやって来た。柵の外に立ったまま、中へは入ろうとしない"},{n:"npc",who:TG_BOSS,t:"決着前の最後の一戦だ。誰を出してもいい。選ぶのはあんただ …選び間違えたらどれだけ痛いか、県じゅうに見せてやる"}]}[n];
  if(n<4){const p=tgPair(G,n),o=p&&G.F[p.b];if(!p)return head;
    const vs=n===2&&tgBy(G)&&o.id===tgBy(G).id?"バイヨック":n===3&&tgPet(G)&&o.id===tgPet(G).id?"ペッチャラー":o.name;
    return [...head,{choice:[{t:`挑戦を受ける：${G.F[p.a].name} 対 ${vs}`,fx:G2=>{const wk=tgBook(G2,p.a,p.b,n);tgF(G2)["tgAcc"+n]=!!wk;if(!wk){delete tgF(G2)["tgCh"+n];delete G2.seen["tg_ch"+n];}/* calendar full: the letter comes again next week */},then:[{n:"nar",t:`（試合：${TIER.tiger.name} · ${G.F[p.a].name} 対 ${vs} · 数週間後 · 勝てば大金と名声）`}]},
      {t:"断る。まだその時ではない",fx:G2=>{G2.rep=Math.max(0,G2.rep-2);},then:[{n:"nar",t:"翌日、虎のボスは「シリチャイジムは挑戦を受ける度胸がない」とインタビューで語った。市場ではそれから何日もその話でもちきりだった"}]}]}];}
  const PX=[G.prodigy&&G.prodigy.A,G.prodigy&&G.prodigy.B].filter(Boolean),picks=roster(G).filter(f=>tgAvail(G,f.id)).map(f=>({f,o:tgTop(G,f.div,PX)})).filter(x=>x.o).sort((x,y)=>ovr(y.f.a)-ovr(x.f.a)).slice(0,3);
  return [...head,{choice:[...picks.map(({f,o})=>({t:`派遣：${f.name} （相手 ${o.name})`,fx:G2=>{const wk=tgBook(G2,f.id,o.id,4);tgF(G2).tgAcc4=!!wk;if(!wk){delete tgF(G2).tgCh4;delete G2.seen.tg_ch4;}},then:[{n:"coach",t:` ${f.name}ジムの代表として出て、ボスに言ってやれ。選び間違えてなんかいないと`}]})),
    {t:"受けない",fx:G2=>{G2.rep=Math.max(0,G2.rep-2);},then:[{n:"npc",who:TG_BOSS,t:"ふん！身の程はわかっているようだな"}]}]}];}

// results of tagged bouts (called from the fight screen before the prodigy and Vector lines)
function tgRecord(G,b,res){const F=tgF(G),W=res==="W";F.tgB=F.tgB||[];if(F.tgB.includes(b.id))return;F.tgB.push(b.id);if(F.tgB.length>20)F.tgB.shift();/* one result per booking */
  if(typeof prodCount==="function"&&G.prodigy&&(b.b===G.prodigy.A||b.b===G.prodigy.B))prodCount(G,b.a);
  if(b.tier==="tigerfin"){F.tgFinalR=(F.tgFinalR||[]).concat([{a:b.a,b:b.b,w:W,id:b.id}]);return;}
  F.tgW=(F.tgW||0)+(W?1:0);F.tgL=(F.tgL||0)+(W?0:1);}
function tigerResultScene(G,b,win){if(!b||!b.tg)return null;const me=b.a,W=win==="A";
  if(b.tier==="tigerfin"){
    return [{n:"nar",t:W?`${G.F[me].name}勝った！シリチャイ側の列が総立ちになった`:`${G.F[me].name}負けた… ゴールデンタイガー側のスタンドが大歓声`}];}
  const by=G.prodigy&&b.b===G.prodigy.B,pet=G.prodigy&&b.b===G.prodigy.A;
  if(me==="fah"&&by)return W?[{n:"nar",t:"終了のゴング。バイヨクは自分のコーナーで肩で息をしていたが、誰に言われたわけでもなく、リングを横切ってファーとグローブを合わせに来た"},{n:"npc",who:"バイヨック",t:"あの回し蹴り… コーチは無意味な見せ技だと言ってた。でも本当に私に当たった"},{n:"fah",f:"happy",l:"fight",t:"ファーは楽しんで練習してるからね！やってみなよ、バイヨク"},{n:"nar",t:"ゴールデンタイガー側で、クラインクライ・コーチがタブレットを大きな音で閉じ、先に会場を出て行った"}]
    :[{n:"nar",t:"バイヨクは判定で勝ったが、手を上げて喜びはしなかった。クラインクライ・コーチのコーナーを振り向く。コーチは一度だけうなずき、電話に向き直った"},{n:"fah",f:"flustered",l:"fight",t:"勝ったのに誰も抱きしめてくれないなんて… バイヨク、抱きしめてほしくなったら、ファーがここにいるからね"},{n:"npc",who:"バイヨック",t:"…次の試合は、あの人にうなずいてもらうために戦うのはやめる"}];
  if(me==="ploy"&&pet)return W?[{n:"nar",t:"プロイが勝った。だが真っ先にかがみこんでペッチャラを助け起こしたのもプロイだった。2人はリングの真ん中で長いことお互いに寄りかかっていた"},{n:"npc",who:"ペッチャラー",t:"先輩は相変わらず強い …いえ、前より強い。ゴールデンタイガーにいた頃、先輩はこんなに楽しそうに戦ったことはなかった"},{n:"ploy",f:"happy",l:"fight",t:"今の私は、自分が使い物にならなくなったわけじゃないって証明するために戦ってないから"}]
    :[{n:"nar",t:"ペッチャラが僅差の判定で勝った。虎のボスが会場でいちばん大きな拍手を送ったが、ペッチャラは先にプロイのもとへ歩いていった"},{n:"npc",who:"ペッチャラー",t:"先輩のヒザ、まだ百パーセントじゃないですよね。2ラウンド目から感じてました …次は万全の先輩と戦いたい"},{n:"ploy",f:"sad",l:"fight",t:"…なら次はしっかり準備しておいて"}];
  return W?[{n:"nar",t:`${G.F[me].name}勝った！審判が結果を告げる前に、虎のボスは席を立った`},{n:"coach",t:"見たか。小さなジムでも虎は倒せる"}]
    :[{n:"nar",t:`${G.F[me].name}負けた。虎のボスがリングの前でカメラに向かって笑っている`},{n:"npc",who:TG_BOSS,t:"シリチャイジムなんてこの程度ですよ！"},{n:"coach",t:"言わせておけ。何を直すべきかは、もう書き留めてある"}];}

function tgSmearEnd(G){const F=tgF(G),m=F.tgSmear;F.tgSmearDone=1;
  if(m==="press"){G.rep+=6;add(G,"ploy","trust",4);
    return [{n:"nar",t:"プロイを治療した整形外科医が診断書を投稿した。ヒザの靱帯が切れた日付は、どれもプロイがまだゴールデンタイガーにいた頃と一致している"},{n:"nar",t:"クラインクライ・コーチの動画をシェアしたムエタイページが謝罪を掲載した。シェア数は元の動画の2倍"},{n:"ploy",f:"happy",l:"casual",t:"私のヒザの本当のことを、初めて聞いてもらえた …カメラの前で隣に立ってくれてありがとう"}];}
  if(m==="rin"){G.rep+=7;add(G,"rin","trust",4);add(G,"ploy","bond",5);
    return [{n:"rin",f:"happy",t:"手に入りました。ゴールデンタイガーの2年分の練習記録。ジムの中の誰かが送ってくれました。名前は伏せます"},{n:"nar",t:"プロイがケガをした日の記録に、クラインクライ・コーチの字ではっきりと：「ヒザ痛 — 練習続行、休み禁止」"},{n:"nar",t:"リンはそのページを県のムエタイ協会と記者に送った。虎のボスは、自分は何も知らなかったと言うしかなかった"},{n:"ploy",f:"sad",l:"casual",t:"…本当に書いてあったんだ。ずっと自分の記憶違いだと思ってた"},{n:"rin",f:"angry",t:"記憶違いじゃありません。今では県じゅうが知っています"}];}
  G.rep=Math.max(0,G.rep-3);add(G,"ploy","morale",-5);
  return [{n:"nar",t:"3週間がたち、練習生2人が別のジムに移りたいと言ってきた。動画の件を親が心配したのだ"},{n:"ploy",f:"sad",l:"casual",t:"私のことは心配しないで。ヒザのことを間違って言われるのには慣れてる"},{n:"coach",t:"黙っていた方が傷は浅いのは確かです。でも、ジムの仲間には代わりに声を上げてくれる人が必要なときもあります"}];}

function tgLineup(G){const L=[],used=[];const pet=tgPet(G),by=tgBy(G);
  const take=(me,o)=>{if(me&&o&&tgAvail(G,me)&&!used.includes(me)&&!used.includes(o.id)){L.push({a:me,b:o.id});used.push(me,o.id);}};
  take("ploy",pet||tgTop(G,G.F.ploy.div,used));take("fah",by||tgTop(G,G.F.fah.div,used));
  for(const f of roster(G).sort((x,y)=>ovr(y.a)-ovr(x.a)))if(L.length<3)take(f.id,tgTop(G,f.div,used));
  return L;}
function tgFinalSteps(G){const F=tgF(G),L=tgLineup(G),again=(F.tgFinalTry||0)>0;
  const nm=p=>{const o=G.F[p.b];return G.prodigy&&p.b===G.prodigy.A?"ペッチャラー":G.prodigy&&p.b===G.prodigy.B?"バイヨック":o.name;};
  return [{n:"nar",t:again?"決着戦に負けて2か月、虎のボスが同じ手紙をまた送ってきた。今度は赤ペンで「リベンジ」と書いてある":"虎のボスが県のリングの真ん中で記者会見。隣にはタブレットを持ったクラインクライ・コーチ"},
   {n:"npc",who:TG_BOSS,t:"決着戦だ！ゴールデンタイガー3人、シリチャイ3人。3つのうち2つ勝った方が、県ナンバーワンのジムの座を持っていく！"},
   {n:"npc",who:TG_KR,t:"そしてもしシリチャイが勝ったら …私はもうゴールデンタイガーを指導しません。私は自分の仕組みに自信がありますから"},
   {n:"ploy",f:"happy",l:"casual",t:"受けます。ペッチャラとやらせて"},{n:"fah",f:"angry",l:"casual",t:"ファーはバイヨク！今度こそ、楽しんで戦うのがどれだけ強いか、バイヨクに見せてあげる"},
   {choice:[{t:`挑戦を受ける：${L.map(p=>`${G.F[p.a].name}–${nm(p)}`).join(" · ")}`,fx:G2=>{const F2=tgF(G2),n0=G2.bookings.length;let ok=true;
       for(const p of L)if(!tgBook(G2,p.a,p.b,"fin","tigerfin")){ok=false;break;}
       if(!ok){G2.bookings.length=n0;F2.tgFinalNext=absWeek(G2)+2;delete G2.seen.tg_final;return;}
       F2.tgFinalOn=1;F2.tgFinalR=[];F2.tgFinalTry=(F2.tgFinalTry||0)+1;},
     then:[{n:"nar",t:`(${TIER.tigerfin.name} · 数週間で3試合 · 3つのうち2勝で勝利）`}]},
    {t:"もう少し準備の時間がほしい",fx:G2=>{tgF(G2).tgFinalNext=absWeek(G2)+4;delete G2.seen.tg_final;},then:[{n:"npc",who:TG_BOSS,t:"4週間だ！それ以上ならシリチャイの降参とみなす"}]}]}];}
function tgFinalResult(G){const F=tgF(G),R=F.tgFinalR||[],w=R.filter(r=>r.w).length,won=w>=2;F.tgFinalOn=0;
  if(won){F.tgEnd="won";F.tgEndAbs=absWeek(G);G.rep+=6;G.flags.tgTop=G.season||1;
    return [{n:"nar",t:`決着戦終了 ${w} 対 ${3-w}、シリチャイの勝ち！クルー・デーンはリングの隅でじっと立ったあと、タオルで顔を覆った`},
     {n:"npc",who:TG_BOSS,t:"（カメラの前で）…クラインクライ・コーチ、約束は守る。今日からあんたはもうジムに来なくていい"},
     {n:"npc",who:TG_KR,t:"私の数字は間違っていない …数えられないものを数えなかっただけです"},
     {n:"ploy",f:"happy",l:"fight",t:"数えられないものって、コーナーのそばにいてくれる人たちのことですよ、コーチ"},
     {n:"fah",f:"happy",l:"fight",t:"ファー、踊るからね！今日はもう誰もファーを止めないんだから！"},
     {n:"nar",t:"（シリチャイジムが県ナンバーワンのジムの座を獲得 · 名声 +6）"}];}
  if((F.tgFinalTry||0)>=2){F.tgEnd="lost";F.tgEndAbs=absWeek(G);G.rep=Math.max(0,G.rep-3);
    return [{n:"nar",t:`リベンジ戦終了 ${w} 対 ${3-w}、ゴールデンタイガーがまた勝った`},{n:"npc",who:"ペッチャラー",t:"（リングサイドで）勝ったのに、全然勝った気がしない …先輩のジムは、私が戦いたかったように戦ってる"},
     {n:"coach",t:"2度負けるのは痛い。だがリングはまだある。仲間もみんないる。来年またやり直しだ"},{n:"nar",t:"（今年のゴールデンタイガーの物語は終わり · ペッチャラは引き続きゴールデンタイガーのキャプテン）"}];}
  F.tgFinalNext=absWeek(G)+10;/* v1.91.256 (Man): no empty half-year — the rematch comes in about ten weeks */G.rep=Math.max(0,G.rep-4);
  return [{n:"nar",t:`決着戦終了 ${w} 対 ${3-w}、ゴールデンタイガーの勝ち。虎のボスがリングの真ん中でクラインクライ・コーチの手を掲げた`},
   {n:"npc",who:TG_KR,t:"仕組みは感情に必ず勝つ。覚えておくといいですよ、マネージャー"},
   {n:"ploy",f:"sad",l:"fight",t:"…みんな、ごめんね"},{n:"kati",f:"angry",l:"fight",t:"謝らないでください、先輩！2か月後にリベンジです！"},
   {n:"nar",t:"（名声 −4 · ゴールデンタイガーは2か月ほどでまたリベンジを挑んでくる）"}];}
