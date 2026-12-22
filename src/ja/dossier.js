/* v1.91.476 (Man): one dossier for every fighter who isn't ours — rivals, circuit NPCs, rookies, branch fighters:
   - an auto-written bio (nickname, home town, a funny habit, a story people tell about her) — the same for the same fighter every time
   - the last 10 bouts: who, how, which round, which week
   - honours: belts held, best win streak, knockouts
   - "training to beat a style": after losing to a style, she may switch to one that beats it and work the stats it needs
   - the tape shows her style right now and which styles beat it, so the player can plan the counter
   The profile's "ประวัติ" tab shows it; booking cards link to it before you accept. */

const DS_NICK={punch:["カレー鍋パンチ","鉄の拳","爆竹パンチ","爆弾の拳"],kick:["鉄のスネ","稲妻の脚","ハサミのスネ","ニワトリ食いキック"],knee:["弧のヒザ","必殺のヒザ","闘牛のヒザ","フタ開けヒザ"],elbow:["バックヒジ","カミソリのヒジ","切り裂くヒジ","縫合コースのヒジ"]};
const DS_HOME=["チェンマイ","ランプーン","パヤオ","プレー","スコータイ","ピサヌローク","ナコーンサワン","チャイヤプーム","マハーサーラカーム","ローイエット","ヤソートーン","シーサケート","スリン","カンチャナブリー","ラーチャブリー","プラチュワップ","ラノーン","トラン","パッタルン","サトゥーン"];
const DS_QUIRK=["試合前には必ずマンゴーもち米を食べる。心の栄養剤だそうだ","バンテージを巻きながら自分のグローブに話しかける。左のグローブの名前は「ジェムおばさん」",
 "毎晩アイスクリーム屋の車を追いかけて走る。1本も買ったことはない","相手より闘鶏の方が怖い","控え室でルークトゥンを歌いすぎて、審判にドアをノックされた",
 "お守りを5つ持っているが、どれが誰のものか覚えていない","リングに上がるとき毎回歩数を数える。12歩でなければ下りてやり直す","どこでも昼寝できる。計量台の上でも",
 "猫を3匹飼っている。名前はパンチ、キック、ヒザ","生まれてから野菜を一度も食べたことがないのに、医者も首をかしげるほど丈夫","夜中の3時に考えた自作の舞でリングに上がるのが好き",
 "計量のときに相手に怪談を聞かせる","3年間、毎試合同じ靴下。洗おうとしない","呼吸の練習として、朝5時に起きて路地じゅうの草を刈る",
 "自分に勝った人の名前を小さなノートに書いている。そのノートはまだ薄い","朝はジムの前でソムタムを売っている。常連客はリングの審判"];
const DS_TALE=["サンダルを手に持ったままラウンドを戦い抜いたことがある","村の人いわく、ヤシの木を蹴って実を房ごと落としたらしい","一度、道に迷って別の県の会場に着いたが、そのまま試合に出て勝った",
 "母親がご飯とおかずの屋台をしていて、昼時におかずをよそう速さで打つ","チャンピオンベルトを川に落とし、一晩じゅう潜って自分で拾ってきた","最初のムエタイの先生はおばあちゃん。今も毎試合応援に来る",
 "13歳でお祭りの試合に初めて勝ったときから二つ名がある","蹴られると笑うと言われていて、それで気おくれする相手が多い","父親のトラクターのタイヤで作ったサンドバッグで練習している",
 "雨の日に負けたことがない","帰りのバス代のために初めて試合に出て、それから一度もやめていない","田んぼの白い水牛を相手にキックを練習したと言われている"];
const dsH=(f,k)=>typeof stableHash==="function"?stableHash(f.id+":"+k):0;
const dsPick=(f,k,L)=>L[dsH(f,k)%L.length];
const dsMine=f=>f&&f.camp==="player";
const dsHas=f=>f&&!dsMine(f)&&!(typeof PROFILES!=="undefined"&&PROFILES[f.id]);
function dsTop(a){let b="punch";for(const w of ["kick","knee","elbow"])if((a[w]||0)>(a[b]||0))b=w;return b;}
function dsBio(f){const w=dsTop(f.a);return {nick:dsPick(f,"n",DS_NICK[w]),home:f.home&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[f.home]?ROAD_DEST[f.home].name:dsPick(f,"h",DS_HOME),quirk:dsPick(f,"q",DS_QUIRK),tale:dsPick(f,"t",DS_TALE)};}

/* ---------- the record: every bout of every fighter ---------- */
function dsRec(G,f,o,res,how,round){if(!f||!o)return;f.hist=f.hist||[];
  f.hist.unshift({s:G.season||1,w:G.week,o:o.name,oid:o.id,os:typeof fightStyle==="function"?fightStyle(o):null,res,how:how||"",rd:round||0});if(f.hist.length>10)f.hist.length=10;
  if(res==="W"){f.streak=(f.streak||0)+1;f.best=Math.max(f.best||0,f.streak);if(/KO|น็อก|TKO/i.test(how||""))f.kos=(f.kos||0)+1;}else f.streak=0;
  if(res==="L"&&!dsMine(f)&&!f.canon&&["npc","rival","rookie"].includes(f.camp))dsAdapt(G,f,o);}
/* she lost to a style: about one time in three she switches to a style that beats it and works on what that style needs */
function dsAdapt(G,f,o){if(typeof FSTYLE_BEATS==="undefined"||Math.random()>.33)return;const os=fightStyle(o);const C=Object.keys(FSTYLE_BEATS).filter(s=>FSTYLE_BEATS[s].includes(os));if(!C.length)return;
  /* v1.91.517: of the styles that answer us she picks the one her own weapons suit best */
  const inv=Object.fromEntries(Object.entries(STAT_STYLE).map(([k,v])=>[v,k])),ns=C.slice().sort((x,y)=>styleVal(f,inv[y])-styleVal(f,inv[x]))[0],P=typeof EDGE_PANEL!=="undefined"?EDGE_PANEL[ns]:null;f.fstyle=ns;f.adapt={vs:os,to:ns,s:G.season||1,w:G.week};
  if(P)for(const [k,v] of Object.entries(P))if(v>0&&f.a[k]!=null)f.a[k]=Math.min(20,f.a[k]+.5);}
{const a0=applyResult;applyResult=function(G,F,b){const ret=a0.apply(this,arguments);try{const fa=F.A.f.__base||F.A.f,fb=F.B.f.__base||F.B.f,r=F.result||{};
  const ra=r.win==="A"?"W":r.win==="B"?"L":"D",rb=ra==="W"?"L":ra==="L"?"W":"D";dsRec(G,fa,fb,ra,r.type,r.round);dsRec(G,fb,fa,rb,r.type,r.round);}catch(e){}return ret;};}

/* ---------- honours ---------- */
function dsHonors(G,f){const L=[];
  if(G.belt)for(const [k,v] of Object.entries(G.belt))if(v&&v.id===f.id)L.push("🏆 ターペー・スタジアム王者");
  for(const [v,ds] of Object.entries(G.venueBelts||{}))for(const x of Object.values(ds||{}))if(x&&x.id===f.id)L.push(`🏆 王者：${typeof VENUE_N!=="undefined"&&VENUE_N[v]?VENUE_N[v]:""}`);
  if(f.rg&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[f.rg])L.push(`🏆 県チャンピオン：${ROAD_DEST[f.rg].name}`);
  if((f.best||0)>=3)L.push(`🔥 最多連勝 ${f.best}勝`);
  if((f.kos||0)>=2)L.push(`💪 KO勝ち ${f.kos}回`);
  return L;}

/* ---------- the tab ---------- */
function dsCounters(f){const st=fightStyle(f);return Object.keys(FSTYLE_BEATS).filter(s=>FSTYLE_BEATS[s].includes(st));}
function dossierHTML(f){const B=dsBio(f),H=f.hist||[],hon=dsHonors(G,f),st=fightStyle(f),sc=typeof scouted==="function"&&scouted(f.id),ct=dsCounters(f);
  const ours=roster(G).filter(m=>ct.includes(fightStyle(m))).map(m=>m.name);
  return `<div class="dsier">
   <div class="ds-bio"><p><b>二つ名「${B.nick}」</b> · 出身 ${B.home}</p><p class="meta">性格：${B.quirk}</p><p class="meta">エピソード：${B.tale}</p></div>
   ${hon.length?`<div class="ds-hon">${hon.map(h=>`<span class="pill sm gold">${h}</span>`).join(" ")}</div>`:""}
   ${f.adapt?`<p class="meta warnt">⚠ 対策練習中${FSTYLE[f.adapt.vs]||""} · 戦い方を変更：${FSTYLE[f.adapt.to]||""} （年度 ${f.adapt.s} 週 ${f.adapt.w})</p>`:""}
   <div class="ds-tape">${sc?`<b>映像より</b> 今のスタイル：<b>${FSTYLE[st]||st}</b> · 対策している相手：<b>${ct.map(s=>FSTYLE[s]).join(", ")||"-"}</b>${ours.length?` · うちのジム：${ours.join(", ")}`:""}`
     :`<span class="meta">映像研究で今のスタイルと対策相手がわかる</span>`}</div>
   <h4>最近の試合 ${f.rec?`<span class="meta">(${rec(f)})</span>`:""}</h4>
   ${H.length?`<div class="ds-hist">${H.map(x=>`<div class="ds-row"><b class="${x.res==="W"?"pos":x.res==="L"?"neg":""}">${x.res==="W"?"勝ち":x.res==="L"?"負け":"引き分け"}</b><span>${esc(x.o)}${x.os&&FSTYLE[x.os]?` <small class="meta">(${FSTYLE[x.os]})</small>`:""}</span><small class="meta">${esc(x.how||"")}${x.rd?` · R${x.rd}`:""} · 年度 ${x.s} 週 ${x.w}</small></div>`).join("")}</div>`:`<p class="meta">試合記録はまだない</p>`}</div>`;}
{const r0=relHTML;relHTML=function(f){return dsHas(f)?dossierHTML(f):r0.apply(this,arguments);};}
/* the booking card's intel strip links to the dossier, and the tape adds the style read */
{const i0=intelHTML;intelHTML=function(op){const h=i0.apply(this,arguments);if(!dsHas(op))return h;
  const link=`<button class="linkbtn dslink" data-act="fighter" data-id="${op.id}" data-v="rel">📜 プロフィール ${op.rec?rec(op):""}</button>`;
  const tp=typeof scouted==="function"&&scouted(op.id)?`<small class="meta dstape">今のスタイル ${FSTYLE[fightStyle(op)]||""} · 対策相手 ${dsCounters(op).map(s=>FSTYLE[s]).join(", ")}${op.adapt?` · ⚠ 対策練習したばかり${FSTYLE[op.adapt.vs]||""}`:""}</small>`:"";
  return h+tp+link;};}
if(typeof module!=="undefined")module.exports={dsBio,dsRec};
