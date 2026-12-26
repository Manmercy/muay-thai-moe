/* ================= v1.91.560 (Man, 26 Dec 2026): "I hardly read the commentary any more, it isn't funny and it all sounds the same" =================
   Why it went unread: every blow replaced the line, so at x1 a call lived 1.5 s and at x3 0.4 s, and the end-of-round call only ever picked the first two of nine.
   Now the booth has its own clock: a line stays long enough to read whatever the speed, only something bigger may cut in, and plain blows in between go uncalled (the points already pop).
   What it says is new too: each call is one whole joke, it notices what is going on (a run, a run of misses, one weapon again and again, tired legs, the score),
   and every bout carries one little story from ringside that moves on a step at a time. No line twice in a bout, and the last sixty are kept out of the next ones. */
const BT={
 punch:["{a}がヒット！ {d}が出口の表示を見ました","{a}のパンチ！ {d}、日暮れ前に星を見ました","{a}のまっすぐな一発！ {d}は証明写真の撮り直し","まともに入った！ {d}は夕飯の内容を忘れました","{a}のパンチ二つ、おまけで一つ無料です","{a}のパンチ、玄関までお届け。サイン不要","{a}がノック、{d}は出るのが少し遅かった","{a}のストレート、元恋人の言葉よりまっすぐ"],
 kick:["{a}の蹴り！ おばさんが枕を叩く音です","{a}のスネ！ {d}が予備の足を探してます","{a}が同じ場所へもう一発、番地を覚えたようで","足に入った、{d}は明日の階段がつらい","{a}のスネが直撃、こっちの足まで痛い","{a}のこの蹴り、裏のバナナの木は全滅ですね","この蹴りの音、路地の犬が全員黙りました","{d}が足を上げて受けた…全部受けた"],
 knee:["{a}のヒザ！ {d}の夕飯が早退を申し出ました","腹にヒザ！ {d}の呼吸が外国語になりました","こんなに抱き合って、でも恋ではありません","{a}、抱きしめてからヒザ。温かいのは半分だけ","またヒザ！ {d}はもう帰りたい","{a}のヒザ、試験日の鉛筆より鋭い"],
 elbow:["{a}のヒジが眉をかすめる！ 眉カット代が浮いた","{a}のヒジ！ 短く、簡潔、要点を突く","{a}のヒジ、電気代の請求より早い","{d}、ヒジは見えた。頭が動かなかった","ヒジ一発、{d}は{a}の名を一生忘れない"],
 miss:["{a}、蚊を仕留めました。{d}は無事","{d}の見事な回避、先生を見つけた生徒のよう","ブンッ！ 風で上着が欲しくなりました","{d}がよけて、にやり。憎たらしい","{a}の{w}、誰あてですか？ そこは無人です","{d}が一歩下がる、これで治療費が浮きました","惜しい！ …「惜しい」に点は入りません","{w}が顔の前を通過、{d}は匂いまでわかった"],
 counter:["{d}から来てくれたので、{a}がお出迎え","{a}のカウンター！ お釣りは一バーツも違わず","一つ聞いたら二つ返す、{a}は気前がいい","{d}がドアを開けっぱなし、{a}はもう座ってます","{a}、昨日から用意していたカウンター","{a}、バスより長くこの瞬間を待ってました"],
 crit:["うわっ！ 今の、寝る前にもう一回見ます","直撃！ ご近所から「今の音は？」と電話が","{a}の重い一発！ 審判まで息をのんだ","高くついた一発、{d}は現金払いです","すごい音、笛が一音飛びました"],
 kd:["{d}が寝転びました、でも顔は笑ってない","ダウン！ 審判が数え、客が数え、子どもも数える","{d}、リング中央でちょっと目を休めてます","ダウン！ マットは冷たいですか、{d}"],
 ko:["決着！ {a}が{d}を九時前に寝かせました","ノックアウト！ 帰れます、道も空いてます","{a}が電気を消しました。おやすみ、{d}","ノックアウト！ まだ話の途中だったのに"],
 end:["ラウンド終了！ トイレの方はお急ぎください","ラウンド終了！ 冷たい水、私にも一杯ください","ゴング！ 二人とも自分のコーナーを覚えてました","ラウンド終了！ 拳は止まる、テオおばさんは止まらない"],
 run:["{a}が連続ヒット、{d}は立て直せない","{a}、エンジン全開。誰かコンセント抜いて","{d}は受け取るだけ、まるで郵便受けです"],
 air:["このラウンド、一番痛いのは空気です","二人とも空気を殴るのが上手い、空気が降参です","交互に空振り、二人とも礼儀正しい"],
 same:["また{w}！ 本日の{a}、メニューは一品です","{a}の{w}が多すぎて、実況の言葉が尽きました","{w}、何発目？ もう数えきれない"],
 hurt:["{x}はもう気持ちだけで立ってます","{x}の足が春雨になってきました","{x}は重傷、でも口では「平気」"],
 tired:["{x}の息が荒くて、こっちまで苦しい","{x}の足取り、まるで月曜の朝です","{x}のバッテリー、赤く点滅してます"],
 last:["{x}が追う展開、ここで全部出すしかない","最終ラウンド、{x}はもう明日の分を残さなくていい"],
 even:["大接戦、ジャッジが電卓を借りに来ました","同点です、夕飯を食べ忘れました"]};
const BT_TALE=[
 ["テオおばさんがたらいで応援、新品だそうです","テオおばさんの連打で、たらいがへこみました","テオおばさんのたらいに穴！ でもまだ叩く","テオおばさん、隣の人の炊飯鍋を借りてます"],
 ["最前列のおじさん、チケット買って寝てます","まだ寝てます、この騒ぎの中で","おじさん起きた！「今どの試合？」だそうです","会場で一番の大声援、しかも逆の選手です"],
 ["今日は一人で実況、相方は団子を買いに","相方がまだ戻らない、団子の列が長いようで","相方が戻った！ 団子は売り切れ、タレだけ","タレの匂いで観戦中、けっこうイケます"],
 ["リングサイドに犬、私より真剣に見てます","審判が犬を追い、犬が審判を追ってます","犬がジャッジ席に座って採点を始めました","犬が二回吠えました、赤コーナーの勝ちかと"],
 ["マイクの電池が切れそう、無音でも喋ってます","もしもし聞こえます？…え、ずっと聞こえてた？","電池交換しました、扇風機のリモコンから","扇風機が止められません、一列まるごと飛びそう"],
 ["ソムタムを辛さ控えめで注文、試合後に食べます","ソムタム到着、唐辛子十本。控えめって言ったのに","かなり辛い、でも今の一発のほうが辛い","涙が出てます、感動ではなくソムタムで"],
 ["後ろの子が「なんで怒ってるの？」と聞いてます","お母さん「怒ってないの、お仕事よ」","子ども「大きくなったら審判になる、痛くないから」","お母さんは「いいね、まず宿題ね」と"],
 ["笛の人、今日は一曲目から顔が真っ赤です","笛がさらに加速、吹き手は紫色です","笛の人が手を挙げて…息をさせてください、と","息継ぎ完了！ 笛がさっきより大きい"],
 ["お知らせです、白いトラックが食堂をふさいでます","白いトラックの方、店主がガードを上げてます","そのトラックの持ち主は…あ、私でした","早口で失礼します、車を動かしに行くので"],
 ["コーチは微動だにせず、でも膝は震えてます","コーチ、叫びすぎて声が出ず、もう手振りだけ","コーチがリング下でシャドー中、しかも勝ってます","コーチの隣の人、もう二席離れました"]];
const BT_PRI={ko:9,wake:9,kd:8,rage:7,cut:7,skill:6};
/* reading time: about 24 Thai letters a second plus a beat, never under a second and a half */
const btHold=t=>Math.max(1500,Math.min(3000,700+String(t||"").length*42));
const btSeen=()=>UI.btSeen||(UI.btSeen=[]);
function btPick(B,L){const S=btSeen(),ok=L.filter(t=>!B.used[t]),fresh=ok.filter(t=>!S.includes(t)),P=fresh.length?fresh:ok;if(!P.length)return "";const t=P[Math.floor(Math.random()*P.length)];B.used[t]=1;S.push(t);if(S.length>60)S.shift();return t;}
function btState(F,B,e){const x=s=>({x:s.name}),A=F.A,D=F.B;
  if(B.run>=3&&!B.d1&&B.runS){B.d1=1;return [BT.run,{}];}
  if(B.air>=3&&!B.d2){B.d2=1;return [BT.air,{}];}
  if(B.same>=3&&!B.d3&&e.w){B.d3=1;return [BT.same,{}];}
  for(const s of [A,D]){if(s.hp<32&&!B["h"+s.name]){B["h"+s.name]=1;return [BT.hurt,x(s)];}if(s.sta<28&&!B["t"+s.name]){B["t"+s.name]=1;return [BT.tired,x(s)];}}
  const sc=F.cards.reduce((n,c)=>n+c[0]-c[1],0);
  if(F.rounds>1&&F.round>=F.rounds&&Math.abs(sc)>=1&&!B.d4){B.d4=1;return [BT.last,x(sc<0?A:D)];}
  if(F.round>=2&&!sc&&!B.d5){B.d5=1;return [BT.even,{}];}return null;}
function boothCall(U,e,F,sd){const now=performance.now(),B=U.bt||(U.bt={used:{},n:0,run:0,runS:"",air:0,same:0,sw:"",ti:0});
  /* keep count of what is going on, whether or not it gets said */
  if(e.ev==="hit"||e.ev==="counter"){B.run=B.runS===sd?B.run+1:1;B.runS=sd;B.air=0;const k=sd+e.w;B.same=B.sw===k?B.same+1:1;B.sw=k;}else if(e.ev==="miss")B.air++;
  const p=BT_PRI[e.ev]||(e.crit?4:1);if(U.caption&&U.capAt){const left=btHold(U.caption.text)-(now-U.capAt);if(left>0&&!(p>=6&&p>(U.caption.pri||5))&&!(p>(U.caption.pri||0)&&now-U.capAt>900&&p>=4))return null;}
  const cap=t=>({text:t,side:e.ev==="miss"?"":sd,heat:fightHeat(F),pri:p}),o={a:e.an,d:e.dn,w:WNAME[e.w]||""},fill=(t,q)=>t.replace(/\{(\w)\}/g,(m,k)=>(q||o)[k]??o[k]??"");
  const own=BT[e.ev==="hit"?(e.crit?"crit":e.w):e.ev];
  if(!own||(F.B.f&&F.B.f.grp&&CREATURE_COM[F.B.f.grp]))return cap(comLine(e,F,U.rng)); /* skills, cuts, waking up and the odd opponents keep their own lines */
  let t="",q=null;B.n++;
  if(e.ev==="ko"&&fightHeat(F)>=2&&Math.random()<.5)t=comLine(e,F,U.rng);
  else if(p>=4)t=btPick(B,own);
  else{const s=B.n>2&&btState(F,B,e);if(s){t=btPick(B,s[0]);q=s[1];}
    if(!t&&!U.b.brawl&&B.n>=3&&B.n%3===0){if(!B.tale){const L=btTale();B.tale=BT_TALE[L];}t=B.tale[B.ti++]||"";if(t)return {...cap(t),side:""};}
    if(!t)t=btPick(B,own);}
  if(!t)t=comLine(e,F,U.rng);return cap(fill(t,q));}
/* a different ringside story each bout, all ten before any comes back */
function btTale(){const D=UI.btTales&&UI.btTales.length?UI.btTales:(UI.btTales=BT_TALE.map((_,i)=>i).sort(()=>Math.random()-.5));return D.pop();}
function boothEnd(U){const B=U.bt||(U.bt={used:{},n:0,run:0,runS:"",air:0,same:0,sw:"",ti:0});return btPick(B,[...BT.end,...BT.end,...COM.end])||COM.end[0];}
{const _t=tick;tick=function(){const U=UI.fight,c=U&&U.caption,r=_t.apply(this,arguments);if(UI.fight===U&&U&&U.caption!==c)U.capAt=performance.now();return r;};}
