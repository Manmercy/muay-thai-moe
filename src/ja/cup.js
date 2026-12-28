/* v1.91.256 (Man): year 2 gets a goal — the District Cup, a three-fighter team tournament. Arc 1 ends here: our three against
   Golden Tiger with Ploy as captain and Fah beside her. Rounds in weeks 8, 15 and 22 (three bouts each, two wins go through).
   After the final Golden Tiger turns on both of them (Ploy is pushed onto a hurt knee, Fah is thrown off the team for trying to stop it),
   and both end up at our gate around mid-year whatever the closeness — closeness only brings them sooner and warmer.
   Saves already past week 3 of year 2, or beyond year 2, never see the cup. */
TIER.cup={name:"郡のチーム対抗戦カップ",win:9000,lose:4000,rep:2};
TIER.cupfin={name:"郡のチーム対抗戦カップ · 決勝",win:15000,lose:6000,rep:3};
const CUP_WK=[8,15,22],CUP_TEAM=["サンサーイ郡選抜チーム","メーリム郡選抜チーム"];
const cupS=G=>G.cup||null;
const cupOn=G=>!!(G.cup&&!G.cup.done&&(G.season||1)===G.cup.season);
const cupLetJoin=G=>!G.cup||!!G.cup.done||(G.season||1)!==G.cup.season; /* Fah and Ploy wait for the final */
function cupWeekly(G){if(G.cup||(G.season||1)!==2||(G.week||1)>3)return;G.cup={season:2,round:0,res:{},done:0};}
const cupAv=(G,id)=>inCamp(G,id)&&!(G.F[id].injury>0)&&!isAway(G,id);
/* our three: best available, one per bout; their side matches each one's division */
function cupLineup(G){return roster(G).filter(f=>cupAv(G,f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a)).slice(0,3);}
/* v1.91.563: the cup now waits for Arc 1, so Fah — sometimes Ploy too — has usually moved in with us before it starts. Their old lines on Golden Tiger's side
   play only while they are still there; otherwise the pair that took their places speaks (Petchara, Baiyok) */
const cupFah=G=>inCamp(G,"fah"),cupPloy=G=>inCamp(G,"ploy"),cupPloyRv=G=>!!(G.F.ploy&&G.F.ploy.camp==="rival"&&!((G.flags||{}).ployV));
const cupPet=G=>{const f=G.prodigy&&G.F[G.prodigy.A];return !!f&&f.camp==="rival";};
function cupFoes(G,n,ours,taken){const used=[...(taken||[])];
  if(n===3){if(typeof tgSquad==="function")tgSquad(G);/* Amphan and Thongkwao join the Golden Tiger side a year early */ensureStageNPCs(G,"district");const tg=Object.values(G.F).filter(f=>f.camp==="rival"&&!f.lab&&!f.indie&&!(f.injury>0));
    return ours.map(me=>{const pref=[G.F.ploy,G.F.fah].filter(f=>f&&f.camp==="rival"&&f.div===me.div&&!used.includes(f.id)&&(f.id!=="ploy"||cupPloyRv(G)));
      const o=pref[0]||tg.filter(f=>f.div===me.div&&!used.includes(f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0]||Object.values(G.F).filter(f=>f.camp==="npc"&&/^x/.test(f.id)&&f.div===me.div&&!used.includes(f.id)).sort((a,b)=>ovr(b.a)-ovr(a.a))[0];if(o)used.push(o.id);return o||null;});}
  ensureStageNPCs(G,n===1?"local":"district");const pool=Object.values(G.F).filter(f=>f.camp==="npc"&&!(f.injury>0)&&(n===1?/^l/.test(f.id):/^x/.test(f.id)));
  return ours.map(me=>{const o=pool.filter(f=>f.div===me.div&&!used.includes(f.id)).sort((a,b)=>Math.abs(ovr(a.a)-ovr(me.a)+(n===1?.8:0))-Math.abs(ovr(b.a)-ovr(me.a)+(n===1?.8:0)))[0];if(o)used.push(o.id);return o||null;});}
function cupBook(G,n){const C=G.cup,wk=Math.max(CUP_WK[n-1],G.week+1),ours=cupLineup(G),foes=cupFoes(G,n,ours),tier=n===3?"cupfin":"cup",T=TIER[tier];C.lineup=C.lineup||{};C.lineup[n]=[];
  ours.forEach((me,i)=>{const o=foes[i];if(!o)return;G.bookings=G.bookings.filter(b=>!((b.a===me.id||b.b===me.id)&&Math.abs(b.week-wk)<=1&&!b.cup));
    G.bookings.push({id:`cup${n}_${absWeek(G)}_${me.id}`,a:me.id,b:o.id,week:wk,tier,rounds:5,win:T.win,lose:T.lose,cup:n});C.lineup[n].push([me.id,o.id]);});
  C.round=n;C.booked=n;(C.wk=C.wk||{})[n]=wk;return C.lineup[n];}
function cupRecord(G,b,res){const C=G.cup;if(!C)return;C.res[b.cup]=C.res[b.cup]||[];if(C.res[b.cup].some(r=>r.id===b.id))return;C.res[b.cup].push({id:b.id,a:b.a,b:b.b,w:res==="W"});}
/* a booked rival left before the bout (Fah moved in, Ploy hurt her knee): the next one on their side takes her place, our girl keeps her fight */
function cupMend(G){const C=G.cup;if(!cupOn(G)||!C.booked)return;const n=C.booked,wk=(C.wk||{})[n],L=(C.lineup||{})[n]||[],tier=n===3?"cupfin":"cup",T=TIER[tier];if(!wk||G.week>wk)return;
  for(const p of L){if(G.bookings.some(b=>b.cup===n&&b.a===p[0])||((C.res||{})[n]||[]).some(r=>r.a===p[0])||!cupAv(G,p[0]))continue;
    const o=cupFoes(G,n,[G.F[p[0]]],L.map(x=>x[1]))[0];if(!o)continue;p[1]=o.id;G.bookings.push({id:`cup${n}_${absWeek(G)}_${p[0]}`,a:p[0],b:o.id,week:wk,tier,rounds:5,win:T.win,lose:T.lose,cup:n});}}
const cupDue=(G,n)=>cupOn(G)&&G.cup.booked===n&&G.week>((G.cup.wk||{})[n]||CUP_WK[n-1])&&!G.bookings.some(b=>b.cup===n);
const cupWins=(G,n)=>((G.cup.res||{})[n]||[]).filter(r=>r.w).length;
const cupNames=(G,n)=>(G.cup.lineup&&G.cup.lineup[n]||[]).map(([a])=>G.F[a]&&G.F[a].name).filter(Boolean).join(" · ");

EVENTS.push(
 /* week 2 · the poster */
 {id:"cup_open",pri:4,look:"casual",bg:"market",when:G=>cupOn(G)&&G.week>=2&&!G.cup.round,steps:[
  {n:"nar",t:"市場の前に大きな横断幕が出た：「女子ムエタイ団体戦 郡長杯 · 1チーム3人」"},
  {n:"coach",t:"1チーム3人、1人1試合。3つのうち2つ勝てば勝ち抜け、3回勝てばカップだ …チャイじいさんは、ワシがまだ若い頃にチームを決勝まで連れて行ったことがある"},
  {inject:G=>cupGuests(G)},
  {inject:G=>{const n=roster(G).length;return n>=3?[{n:"kati",f:"angry",l:"casual",t:"うちのチームはそろってます。決勝で会いましょう！"}]
    :[{n:"kati",f:"angry",l:"casual",t:"わたしたち、まだ "+n+" 人しかいないんです、クルー"},{n:"coach",t:"1回戦の第8週まで時間はある。チームの仲間をそろえてこい。ジムの前で迷ってるヤツは少なくないぞ"}];}},
  {n:"nar",t:"（郡のチーム対抗戦カップ · 1回戦 第8週 · 準決勝 第15週 · 決勝 第22週 · 1チーム3人、3試合中2勝で勝ち抜け）"},
  {fx:G=>{G.cup.round=.5;}}]},
 /* rounds 1 and 2: the line-up, two weeks before */
 ...[1,2].map(n=>({id:"cup_r"+n,pri:4,look:"casual",bg:"camp",when:G=>cupOn(G)&&!G.cup.out&&G.week>=CUP_WK[n-1]-2&&G.cup.round===(n===1?.5:1.5),steps:[
  {inject:G=>{const L=cupBook(G,n),foe=CUP_TEAM[n-1];
    const head=[{n:"nar",t:n===1?`1回戦の抽選が終わった。シリチャイの相手は${foe}、試合第${CUP_WK[0]}週`:`準決勝、シリチャイの相手は${foe}。3対0で勝ち上がってきたチームだ。試合第${CUP_WK[1]}週`}];
    if(!L.length)return [...head,{n:"coach",t:"試合に出られる者が一人もいない …今回は棄権だ"}];
    return [...head,{n:"nar",t:`（出場：${cupNames(G,n)}${L.length<3?` · 不足 ${3-L.length} 人、負け扱い）`:""})`},
     ...(L.length<3?[{n:"coach",t:"人が足りなければ1点くれてやるのと同じだ。残りは全部勝たねばならん"}]:[]),
     n===1?{n:"kati",f:"happy",l:"casual",t:"うちのジム、初めてのチーム戦ですね …わたしに先鋒をやらせてください"}
      :{n:"coach",t:"今回は楽じゃない。メーリム選抜はチーム全員キックが重い。まずは決勝まで勝ち上がれ。黄金虎のことはそれからだ"}];}}]})),
 ...[1,2].map(n=>({id:"cup_r"+n+"_res",pri:5,look:"casual",bg:"camp",when:G=>cupDue(G,n)&&G.cup.round===n,steps:[{inject:G=>cupRoundResult(G,n)}]})),
 /* the final: Golden Tiger (week 20 line-up, bouts week 22) */
 {id:"cup_final",pri:5,look:"casual",bg:"hall",when:G=>cupOn(G)&&!G.cup.out&&G.week>=CUP_WK[2]-2&&G.cup.round===2.5,steps:[{inject:G=>cupFinalSteps(G)}]},
 {id:"cup_final_res",pri:6,look:"fight",bg:"final",when:G=>cupDue(G,3)&&G.cup.round===3,steps:[{inject:G=>cupFinalResult(G)}]},
 /* knocked out early: Golden Tiger lifts the cup and we watch what it costs them */
 {id:"cup_watch",pri:5,look:"casual",bg:"final",when:G=>cupOn(G)&&!!G.cup.out&&G.week>=CUP_WK[2]+1,steps:[{inject:G=>cupWatch(G)}]},
 /* after the final: Golden Tiger turns on Fah (Ploy's knee follows in ploy_injury) */
 {id:"cup_fah_out",pri:5,look:"casual",bg:"night",when:G=>!!(G.cup&&G.cup.done)&&(G.season||1)===G.cup.season&&absWeek(G)>=(G.cup.doneAbs||0)+1&&fahRival(G)&&!!G.F.fah.met,steps:[
  {n:"nar",t:"黄金虎の噂は本人たちより先に市場に届いた。準決勝の夜、ヘッドコーチは左ヒザが腫れたプロイにスパーリングをさせた。「黄金虎のキャプテンに休みはないと客に見せろ」"},
  {n:"nar",t:"ファーは練習リングに上がり、スパー相手のミットを払いのけて、みんなの前でプロイの前に立ちはだかった"},
  {n:"npc",who:"タオケー・スア",t:"（市場じゅうでシェアされた動画）コーチの命令に逆らう選手は、もう黄金虎の選手ではない。ファーの契約は今夜で終わりだ"},
  {inject:G=>inCamp(G,"mali")?[{n:"mali",f:"sad",l:"casual",t:"ファー先輩、プロイ先輩をかばって追い出されたんだ…これからファー先輩、どこに行くんでしょう"}]:[{n:"kati",f:"sad",l:"casual",t:"ファー、プロイ先輩をかばって追い出されたんだ…これからファー、どこに行くんでしょう"}]},
  {n:"coach",t:"心配するな。あの子はここへの道をよく知っている"},
  {fx:G=>{G.cup.fahFree=1;G.F.fah.bond=Math.max(G.F.fah.bond||0,40);G.seen.fah_trainer=true;}}]}
);

const cupBoss=t=>({n:"npc",who:"タオケー・スア",t}),cupPetS=t=>({n:"npc",who:"ペッチャラー",t}),cupFahS=(f,t)=>({n:"fah",f,l:"casual",t}),cupPloyS=(f,t)=>({n:"ploy",f,l:"casual",t});
/* who climbs out of the gold pickup */
function cupGuests(G){const run=(G.s2||{}).ploy==="yes"?[{n:"nar",t:"すれ違いざま、プロイはこちらにだけ聞こえる声で言った。"},{n:"ploy",f:"flustered",t:"明日も五時、いつも通りね。…でもリングでは手加減しないよ"}]:[],ask={n:"ploy",f:"happy",t:"シリチャイジムは選手が何人になったかね。チームは3人だぞ。クルー・デーンを入れて3人じゃないぞ"},wait={n:"fah",f:"happy",t:"ファーは決勝で待ってるからね！来られなかったら、カップの写真を送ってあげる！"};
  if(cupPloyRv(G)&&!cupFah(G))return [{n:"nar",t:"金色のピックアップが横断幕の前で長くクラクションを鳴らした。虎のボスが、黒に金の縁取りの服を着た選手2人を連れて降りてくる"},
    cupBoss("このカップは黄金虎がもらった！キャプテンのプロイに、期待の新星ファー。あと1人が誰だろうと勝ちは決まりだ"),ask,wait,...run];
  if(cupPloyRv(G))return [{n:"nar",t:"金色のピックアップが横断幕の前で長くクラクションを鳴らした。虎のボスが、黒に金の縁取りの服を着たプロイを連れて降りてくる。彼女の隣の席は空いていた"},
    cupBoss("このカップは黄金虎がもらった！出て行きたい奴は行けばいい。うちのキャプテンはここにいる。残りが誰だろうと勝ちは決まりだ"),ask,
    cupFahS("happy","ファーも数えてよね！今回はこっち側なんだから。プロイ姉、覚悟しといて！"),...run];
  return [{n:"nar",t:"金色のピックアップが横断幕の前で長くクラクションを鳴らした。虎のボスが一人で降りてくる"},
    cupBoss("このカップは黄金虎がもらった！出て行った奴の代わりなんぞ、一日で見つかる"),
    ...(cupPloy(G)?[cupPloyS("happy","…十年いたジムだけど、本当に一日で代わりを見つけられた。あの日にわかったの。自分がどこにいるべきか")]:[]),
    ...(cupFah(G)?[cupFahS("angry","一日で！？じゃあ決勝で見せてもらおうじゃん、新しい子とファー、どっちのキックがいい音するか！")]:[wait])];}
/* the old kneeling pair, or the new one, after our semi-final */
function cupSemiTalk(G){const wait={n:"fah",f:"happy",t:"ファー、待ってるって言ったでしょ！覚悟しときなさいよ！"},mine=cupFahS("happy","決勝で前のジムと対戦！ファーが一番手で行くからね！");
  if(cupPloyRv(G))return [{n:"ploy",f:"happy",t:"ついにここまで来たのね、シリチャイジム …決勝で待ってる。手加減はしない"},cupFah(G)?mine:wait];
  return [...(cupPet(G)?[{n:"nar",t:"リングサイドに、黒に金の縁取りの服を着た誰かが、1ラウンド目からずっと立って見ていた"},cupPetS("決勝でお会いしましょう …プロイさんのいた場所には、今は私が立っています")]:[]),
    ...(cupPloy(G)&&cupPet(G)?[cupPloyS("sad","そこは寒いよ、ペッチャラー …決勝で会おう")]:[]),cupFah(G)?mine:wait];}
function cupRoundResult(G,n){const C=G.cup,R=(C.res[n]||[]),w=R.filter(r=>r.w).length,sent=(C.lineup[n]||[]).length,won=w>=2;
  const lines=R.map(r=>`${G.F[r.a].name} ${r.w?"勝ち":"負け"} ${G.F[r.b].name}`).join(" · ")||"試合なし";
  if(won){C.round=n+.5;G.rep+=1;
    return [{n:"nar",t:`結果：${n===1?"1回戦":"準決勝"}: ${lines} · シリチャイ勝利 ${w} 対 ${3-w}`},
     n===1?{n:"coach",t:"1回戦突破！チャイじいさんもきっと笑ってる。次は準決勝だ"}:{n:"coach",t:"決勝進出！今度こそ黄金虎と真っ向勝負だ"},
     ...(n===2?cupSemiTalk(G):[])];}
  C.out=n;C.round=n+.5;
  return [{n:"nar",t:`結果：${n===1?"1回戦":"準決勝"}: ${lines} · シリチャイ敗北 ${w} 対 ${3-w}`+(sent<3?` （出場できたのは ${sent}人）`:"")},
   {n:"coach",t:sent<3?"チームがそろわなければ、リングに上がる前に負けだ。来年はうちのジムにもっと人がいないとな":"負けは負けだ。だが全員ゴングまで戦った。ワシは誇りに思う"},
   {n:"kati",f:"sad",l:"casual",t:!cupPloyRv(G)?"…決勝はたぶん黄金虎とどこかのチーム。見に行きたいです。顔ぶれの変わった黄金虎がどう戦うのか、知りたい":cupFah(G)?"…決勝はたぶん黄金虎とどこかのチーム。見に行きたいです。ファーが隣にいないプロイ先輩がどう戦うのか、知りたい":"…決勝はたぶん黄金虎とどこかのチーム。見に行きたいです。プロイ先輩とファーがどう戦うのか知りたい"}];}

function cupFinalSteps(G){const C=G.cup;C.round=3;const L=cupBook(G,3),bouts=L.map(([a,b])=>`${G.F[a].name} 対 ${G.F[b].name}`).join(" · ");
  const Rv=cupPloyRv(G),F=cupFah(G),P=cupPloy(G),us=x=>({...x,...(F?{l:"casual"}:{})}),seat=[P&&(G.prodigy||{}).A,(G.prodigy||{}).B].map(id=>id&&G.F[id]).filter(f=>f&&f.camp==="rival").map(f=>f.name).join(" · ");/* who sits where they used to */
  return [{n:"nar",t:"郡の講堂で郡長杯決勝の記者会見。左にはクルー・デーンが塗り直したばかりの赤いシリチャイの看板、右には人の背丈ほどもある金の虎"},
   cupBoss(F||!Rv?"このジムは、黄金虎が捨てたものを拾ってチームを作った。カップなんぞ夢のまた夢だ":"去年は選手が1人しかいなかったジムだ。今年3人いるだけでも大したもんだ。カップは期待せん方がいい"),
   ...(Rv?[{n:"ploy",f:"happy",t:"ボス、少し口数を減らしてください。リングに上がるのは私たちです"},
     {n:"nar",t:F?"プロイはいつもよりゆっくり椅子から立ち上がった。立つときに片手で机の端をつかんでいる。こちら側に座るファーは、プロイのヒザから目を離せずにいた":"プロイはいつもよりゆっくり椅子から立ち上がった。立つときに片手で机の端をつかんでいる。ファーは一瞬プロイのヒザを見て、すぐに目をそらした"}]
    :[...(seat&&F?[{n:"nar",t:(P?"プロイとファーは赤い看板の側に座っている。金の虎の側にあった二人の元の席に、今座っているのは ":"ファーは赤い看板の側に座っている。金の虎の側にあった元の席に、今座っているのは ")+seat}]:[]),
     ...(P?[cupPloyS("happy","ボス、少し口数を減らしてください。リングに上がるのは私たちです")]:[])]),
   us({n:"fah",f:"angry",t:"ファーが勝ってみせる。ファーのやり方で勝つ。勝ったら踊るからね、止められるもんなら止めてみなさいよ！"}),
   ...(Rv?[{n:"nar",t:"部屋の隅で、黄金虎のヘッドコーチが腕を組んで立ち、プロイが脚を動かすたびにタブレットに何かを書きこんでいる"},
     {inject:G2=>inCamp(G2,"rin")?[{n:"rin",f:"sad",l:"casual",t:"…プロイ先輩の左ヒザ、体重をかけきれていない。私に見えるなら、あのコーチにも見えているはず"}]:[{n:"kati",f:"sad",l:"casual",t:"クルー、プロイ先輩の歩き方、変じゃないですか。わたしの気のせいかな"}]},
     {n:"coach",t:"今はリングの上のことだけ見ていろ。向こうのジムのことは、そのうちわかる"}]
    :[{n:"coach",t:"誰が前にどっちのコーナーにいたかは関係ない。試合の日は、自分のコーナーに誰が立ってるかだけ見てりゃいい"}]),
   {n:"nar",t:L.length?`（決勝 · 第${C.wk[3]}週: ${bouts}${L.length<3?` · 不足 ${3-L.length} 人、負け扱い）`:""})`:"（出られる者がおらず、シリチャイは決勝を棄権）"}];}

function cupFinalResult(G){const C=G.cup,R=C.res[3]||[],w=R.filter(r=>r.w).length,won=w>=2;C.done=1;C.doneAbs=absWeek(G);C.won=won?1:0;
  const lines=R.map(r=>`${G.F[r.a].name} ${r.w?"勝ち":"負け"} ${G.F[r.b].name}`).join(" · ");const vsPloy=R.find(r=>r.b==="ploy"),Rv=cupPloyRv(G),F=cupFah(G),P=cupPloy(G),Pt=cupPet(G);
  const head=[{n:"nar",t:`郡長杯決勝：${lines} · ${won?"シリチャイの勝ち":"黄金虎の勝ち"} ${won?w:3-w} 対 ${won?3-w:w}`}];
  if(won){G.rep+=4;roster(G).forEach(f=>{f.morale=Math.min(100,(f.morale||0)+10);});
    return [...head,{n:"nar",t:"郡長が小さな銀のカップをクルー・デーンに手渡した。クルー・デーンは落とすのが怖いかのように両手で持った"},
     {n:"coach",t:"…チャイじいさんがいなくなってから、ジム初めてのカップだ"},
     ...(Rv?(vsPloy&&vsPloy.w?[{n:"ploy",f:"sad",t:"あなたは私に勝った。今日、私は手加減しなかった。それを覚えておいて"}]:[{n:"ploy",f:"happy",t:vsPloy?"私は自分の試合に勝った。でもチームはあなたたちの勝ち …おめでとう、シリチャイジム":"そっちのチームの勝ち …おめでとう、シリチャイジム"}])
      :[...(Pt?[cupPetS("…今日のシリチャイは、ずっと後ろに誰かが立っているような戦い方でした。私は、そう感じたことが一度もありません")]:[]),...(P?[cupPloyS("happy","前のジムでは、勝ってもその夜にまた練習だった …今日は、ただ座ってカップを眺めさせて")]:[])]),
     ...(Rv&&!F?[{n:"nar",t:"リングサイドで、黄金虎のヘッドコーチがプロイとファーを控え室に呼んだ。ドアが大きな音を立てて閉まる"},{n:"fah",f:"sad",t:"（ドア越しの声）…だってプロイ先輩、ヒザをケガしてるんだよ！コーチだって知ってるでしょ！"}]
      :Rv?[{n:"nar",t:"リングサイドで、黄金虎のヘッドコーチがプロイを控え室に呼んだ。ドアが大きな音を立てて閉まる"},cupFahS("sad","プロイ姉、ヒザが痛いんだよ。コーチだって知ってるのに！…ファーはもうあそこにいない。誰がプロイ姉の代わりに言ってくれるの")]
      :[{n:"nar",t:"リングサイドで、黄金虎のヘッドコーチが選手たちを控え室に呼んだ。ドアが大きな音を立てて閉まる"},...(F?[cupFahS("sad","…あのドアの音、ファーは覚えてる。もう誰にも聞かせたくない")]:[])]),
     {n:"nar",t:"（郡長杯優勝 · 名声 +4 · ジム全員の士気 +10）"}];}
  G.rep+=1;return [...head,{n:"nar",t:!Rv?"小さな銀のカップは虎のボスの手の中。ボスは部屋じゅうのカメラに向けて掲げたが、彼の選手は誰ひとり笑わなかった":F?"小さな銀のカップは虎のボスの手の中。ボスは部屋じゅうのカメラに向けて掲げたが、プロイは一度も笑わなかった":"小さな銀のカップは虎のボスの手の中。ボスは部屋じゅうのカメラに向けて掲げたが、プロイもファーも一度も笑わなかった"},
   {n:"coach",t:"決勝で負けるのは恥じゃない。去年は選手が1人だったジムが、決勝まで来たんだ"},
   ...(Rv?[{n:"ploy",f:"sad",t:"勝っても何も得た気がしない …コーチは今夜も練習を続けろって。「キャプテンが手本を見せろ」だって"},{n:"fah",f:"angry",...(F?{l:"casual"}:{}),t:"プロイ先輩のヒザ、腫れてるんだよ！"}]
    :[...(Pt?[cupPetS("勝っても何も得た気がしない …コーチは今夜も練習を続けろって。「キャプテンが手本を見せろ」だって")]:[]),...(P&&Pt?[cupPloyS("sad","…その言葉、姉さんは十年聞いてきた。ペッチャラー、疲れたら、うちのジムの門にはかんぬきがないからね")]:F?[cupFahS("angry","勝ったのにまだ練習するの！？…だからファーは出てきたんだよ")]:[])]),
   {n:"nar",t:"（郡長杯決勝 · 名声 +1）"}];}

function cupWatch(G){const C=G.cup;C.done=1;C.doneAbs=absWeek(G);C.won=0;
  const Rv=cupPloyRv(G),F=cupFah(G),K=t=>({n:"kati",f:"sad",l:"casual",t});
  return [{n:"nar",t:"郡長杯決勝。シリチャイジムは全員で10列目から観戦。黄金虎がメーリム選抜に3対0で勝った"},
   ...(Rv&&!F?[{n:"nar",t:"プロイは自分の試合に勝ったが、リングを下りるときはほとんど片脚だった。ファーが支えに駆け寄ると、黄金虎のヘッドコーチがファーの腕を引きはがした"},K("…クルー、どうしてファーにプロイ先輩を支えさせないんですか")]
    :Rv?[{n:"nar",t:"プロイは自分の試合に勝ったが、リングを下りるときはほとんど片脚だった。支えに行く者はいない。十列目からファーが飛び出したが、警備員に止められた"},cupFahS("sad","…前はファーがプロイ姉を支えてたの。今は、誰もしてくれない")]
    :[{n:"nar",t:"黄金虎の新しいキャプテンは自分の試合に勝ったが、リングを下りる足はふらついていた。チームメイトが支えに駆け寄ると、ヘッドコーチがその腕を引きはがした"},K("…クルー、どうして仲間同士で助け合わせてあげないんですか"),...(F?[cupFahS("sad","…あそこにいたの、前はファーとプロイ姉だったんだよ")]:[])]),
   {n:"coach",t:"助け合いを禁じるジムは、カップがどれだけ大きくても長くはもたん"}];}

/* ---------- v1.91.256 (Man): Grandpa Chai's letter box — opened one letter at a time through year 2; seeds for Arcs 3 and 4 ---------- */
const glAt=(G,k)=>(G.flags&&G.flags.glBox!=null)?absWeek(G)>=G.flags.glBox+k:false;
EVENTS.push(
 {id:"gl_box",pri:3,look:"casual",bg:"camp_day",when:G=>(G.season||1)>=2&&G.week>=5&&inCamp(G,"kati")&&!isAway(G,"kati"),steps:[
  {n:"nar",t:"チャイじいちゃんの一周忌の法要の前、カティはおじいちゃんの部屋を片づけに上がった。ベッドの下に、花柄のビスケットのブリキ缶。ふたはさびている"},
  {n:"nar",t:"中にお菓子はなく、手紙が十数通。宛名も切手もそろっているのに、どれも出されていない"},
  {n:"kati",f:"surprised",l:"casual",t:"クルー… おじいちゃん、手紙をいっぱい書いてたんです。でも1通も出してない"},
  {n:"coach",t:"あいつはそういうヤツだ。書き終えたらしまっておく。「読み返しても出したかったら、そのとき出す」と言ってな"},
  {n:"nar",t:"いちばん上の封筒の宛名は「孫のカティへ。読めるくらい大きくなったら」"},
  {n:"kati",f:"sad",l:"casual",t:"（読む）「いつかこのジムの人が少なくなっても、終わりだと思うな。ムエタイジムは人数で数えるものじゃない。最後のゴングまでコーナーのそばにいてくれる人で数えるんだ」"},
  {n:"kati",f:"sad",l:"casual",t:"…わたしが10歳のとき、ジムにまだ人がいっぱいいた頃に書いてる。どうしてわかったんだろう"},
  {n:"coach",t:"わかってたわけじゃない。怖かっただけだ …残りの封筒は1通ずつゆっくり開けるといい。あいつはゆっくり書いたんだ。ゆっくり読めばいい"},
  {fx:G=>{G.flags.glBox=absWeek(G);}},{n:"nar",t:"（チャイじいちゃんの手紙箱 · 1年かけて1通ずつ開けていく）"}]},
 {id:"gl_ploy",pri:2,look:"casual",bg:"night",when:G=>glAt(G,7)&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"2通目はほかより薄い。カーボン紙の控えで、原本は出されている。宛名は「プロイちゃん、15歳、コラート」"},
  {n:"kati",l:"casual",t:"（読む）「おじさんはチャイといって、チェンマイで小さなムエタイジムをやっている。お祭りの試合で君を見た。君の拳には、教えようのないものがある」"},
  {n:"kati",l:"casual",t:"（読む）「このジムの門にはかんぬきがない。いつ来てもいいし、いつ出て行ってもいい」"},
  {n:"kati",f:"surprised",l:"casual",t:"おじいちゃん、プロイ先輩を15歳のときから誘ってたんだ！でもプロイ先輩は代わりに黄金虎へ"},
  {n:"coach",t:"あの子の家は奨学金が必要だった。黄金虎は出せた。チャイじいさんが出せたのは飯と寝床だけだ …あいつは一度もあの子を恨まなかった"},
  {inject:G=>inCamp(G,"ploy")?[{n:"ploy",f:"sad",l:"casual",t:"…原本はまだ私のカバンに入ってる。十何年も持ち歩いてきた"}]:[{n:"kati",f:"sad",l:"casual",t:"この控えはわたしが取っておきます。いつかプロイ先輩がもう一度読みたくなるかもしれないから"}]},
  {fx:G=>{G.flags.glPloy=1;}}]},
 {id:"gl_fah",pri:2,look:"casual",bg:"market",when:G=>glAt(G,13)&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"3通目の宛名は「ピン川沿いの木の家のおばあさんへ」。おじいちゃんの字はほかの封筒よりも震えている"},
  {n:"kati",l:"casual",t:"（読む）「今朝、お宅の銀髪のお孫さんが市場でバイクのタイヤを蹴ってへこませているのを見ました。よろしければ、うちのジムに練習に来させてください。月謝はいりません」"},
  {n:"kati",f:"surprised",l:"casual",t:"銀髪のお孫さん… ファーのこと！？"},
  {n:"coach",t:"その年、おじいちゃんが手紙を出す3日前に、黄金虎がファーのおばあちゃんに奨学金の話を持ってきた。だからあいつはしまっておいたんだ"},
  {inject:G=>inCamp(G,"fah")?[{n:"nar",t:"カティが封筒をファーに渡す。ファーは読み終えると、丁寧に折りたたんで封筒に戻した"},{n:"fah",f:"flustered",l:"casual",t:"…おじいちゃん、黄金虎より先にファーを見つけてたんだ。ずるい！あのとき来てたら、ファーは市場のタイヤ全部蹴ってたのに"},{n:"fah",f:"flustered",l:"casual",t:"ファーがもらっておくね。おばあちゃんに読んであげる"}]
    :[{n:"kati",f:"sad",l:"casual",t:"ファーのために取っておきます。いつかファーがここに来たら、誰より先に誘ってくれた人がいたって知ってもらえるように"}]},
  {fx:G=>{G.flags.glFah=1;}}]},
 /* the one Fah never saw: she reads it once she is here */
 {id:"gl_fah_give",pri:2,look:"casual",bg:"camp",when:G=>!!(G.flags&&G.flags.glFah)&&inCamp(G,"fah")&&!G.seen.gl_fah_read&&G.flags.fahJoinedAbs!=null&&absWeek(G)>=G.flags.fahJoinedAbs+2&&inCamp(G,"kati"),steps:[
  {n:"nar",t:"夕食のとき、カティは古い封筒をファーに渡した。「おじいちゃんの。取っておいたの」とだけ言って"},
  {n:"fah",f:"flustered",l:"casual",t:"…おじいちゃん、市場でタイヤを蹴るファーを見て、タダで練習に来いって誘ってくれてた。黄金虎より先に"},
  {n:"fah",f:"sad",l:"casual",t:"ファー、この門にたどり着くのが何年も遅れちゃった"},
  {n:"kati",f:"happy",l:"casual",t:"遅くないよ。この門にはかんぬきがないんだから"},
  {fx:G=>{G.seen.gl_fah_read=true;add(G,"fah","bond",3);add(G,"kati","bond",2);}}]},
 {id:"gl_green",pri:2,look:"casual",bg:"night",when:G=>glAt(G,25),steps:[
  {n:"nar",t:"箱の最後の封筒には切手も宛名もない。線で消して書き直した下書きが3回分"},
  {n:"coach",t:"（読む）「毎月緑と金の封筒を送ってくる方へ。このジムは売りません。いくら出されても。私は年寄りですが、まだお金は数えられます。あなたの出す額は、小さなジムの本当の値打ちをはるかに超えている」"},
  {n:"coach",t:"（読む）「値段以上に払う人は、物がほしいのではない。その物を消したいのだ」"},
  {n:"nar",t:"クルー・デーンはゆっくり手紙をたたんだ"},
  {n:"coach",t:"緑と金の封筒… じいさんが体を悪くした年、本当に毎月届いていた。ワシはどこにでもある不動産会社だと思っていた。あいつは誰なのか一度も話さなかった"},
  {inject:G=>inCamp(G,"kati")?[{n:"kati",f:"sad",l:"casual",t:"クルー… その人、今も送ってきてるんですか"},{n:"coach",t:"じいさんが亡くなってからは止まった …あるいは、送り先を変えただけかもしれん"}]:[]},
  {fx:G=>{G.flags.glGreen=1;}},{n:"nar",t:"（チャイじいちゃんの手紙箱はすべて開けた）"}]}
);
