/* v1.91.556 (Man 26 Dec): Ploy's duel. A camp that did not beat Ploy in year 1 used to wait a whole year for the next provincial final.
   From year 2 she writes every four weeks: any fighter, three rounds, off the league table. One win ends Arc 1.
   A loss costs at most a week on the bench and no ranking, her words warm up with every loss, and she stops growing until she is beaten. */
const PD_GAP=4,PD_FROM=2,PD_LAST=45,PD_PRIZE=5000,PD_FEE=1500;
const pdS=G=>{const F=G.flags=G.flags||{};return F.pd=F.pd||{l:0,next:0};};
const pdOn=G=>!!(typeof upgOn==="function"&&upgOn()&&G&&G.F&&!G.casual&&(G.season||1)>=2&&typeof ployRival==="function"&&ployRival(G)&&!ployBeaten(G)&&!saArc1Won(G));
const pdHold=G=>pdOn(G); /* engine.js asks this before Ploy trains, levels up or catches up */
const pdBk=G=>(G.bookings||[]).find(b=>b.pd&&b.week>=G.week);
const pdMail=G=>(G.mail||[]).find(m=>m.kind==="pduel"&&!m.done&&!m.expired);
const pdReady=G=>pdOn(G)&&!G.F.ploy.injury&&!pdBk(G)&&G.week>=PD_FROM&&G.week<=PD_LAST;
const pdLetter=n=>[
  {t:"日程外の決闘",b:"私たちの話はまだ終わっていない\n\n郡のリングで会おう。3ラウンド、ベルトも順位もなし。誰を出してもいい\n\n私を倒せないうちは、もっと大きな舞台の話はしないで"},
  {t:"もう一回",b:"前回は疲れる前に終わった\n\nまだ挑むつもりなら、同じ場所にいる"},
  {t:"三度目",b:"他の人は一度負けたら消える。戻ってきたのはあなたたちだけ\n\n前の試合の映像も見返した。一か所だけ、危ない瞬間があった。どこかは教えないけど"},
  {t:"空いてる？",b:"コーチに、なぜ小さなジムに時間を使うのかと聞かれた。あそこには私を怖がる人がいない、と答えた\n\n来て。もう体を温めて待ってる"},
  {t:"いつもの場所で",b:"この日を指折り数えるようになってしまった。誰にも言わないで\n\n今度こそ、私を倒してね"}][Math.min(4,Math.max(0,n|0))];
function pdWeekly(G){if(!G||G.casual||!G.mail)return;const now=gameWeek(G);
  if(!pdOn(G)){const m=pdMail(G);if(m)m.done=m.gone=true;return;}
  const S=pdS(G);if(!pdReady(G)||now<(S.next||0))return;
  /* v1.91.607: letters in a row nobody answered (a save from before the count that never went to a duel counts as two) */
  S.skip=S.sent==null?(G.seen&&G.seen.pd_first&&!S.l?2:0):S.bk?0:(S.skip||0)+1;S.sent=1;S.bk=0;
  G.mail=G.mail.filter(m=>m.kind!=="pduel");const L=pdLetter(S.l);S.next=now+PD_GAP;
  addMail(G,{kind:"pduel",from:"黄金虎ジムのプロイ",title:L.t,body:L.b,exp:G.week+PD_GAP-1});}
const pdWeek=(G,id)=>[1,2,3].map(d=>G.week+d).find(w=>w<=48&&!isBooked(G,id,w)&&!isBooked(G,"ploy",w)&&!(typeof regionBlock==="function"&&regionBlock(G,w)));
const pdWhy=(G,f)=>f.injury?`ケガ ${f.injury}週`:typeof isAway==="function"&&isAway(G,f.id)?"不在":!pdWeek(G,f.id)?"日程が埋まっている":"";
function pdBook(G,id){const f=G.F[id],m=pdMail(G);if(!f||!m||!pdReady(G)||pdWhy(G,f))return 0;const wk=pdWeek(G,id);
  G.bookings.push({id:`pd${absWeek(G)}_${id}`,a:id,b:"ploy",week:wk,tier:"special",tierName:"プロイとの決闘",rounds:3,win:PD_PRIZE,lose:PD_FEE,pd:1,bg:"bg_district.webp"});
  G.offers=(G.offers||[]).filter(o=>!(o.week===wk&&(o.a===id||o.b==="ploy")));m.done=true;m.fid=id;m.bwk=wk;const S=pdS(G);S.bk=1;S.skip=0;return wk;}
function pdRecord(G,b,res){if(!b||!b.pd)return;const S=pdS(G);if(res==="W"){S.won=absWeek(G);return;}S.l=(S.l||0)+1;if(typeof add==="function")add(G,"ploy","bond",2);}
function pdResultScene(G,b,win){const S=pdResultSteps(G,b,win);if(S)S.bg="district";return S;} /* same ring as the bout */
function pdResultSteps(G,b,win){if(!b||!b.pd)return null;const me=G.F[b.a],n=pdS(G).l||0,P=(f,t)=>({n:"ploy",f,l:"fight",t});
  if(win==="A")return [{n:"nar",t:"レフェリーが赤コーナーの手を上げる。プロイはロープにもたれて座り、その手を長いこと見つめていた"},
    P("flustered","…本当に負けたんだ"),
    P("happy",n?"何通も手紙を書いた甲斐があった":"たった1回で？ あなたたちのこと、ずいぶん見誤ってた"),
    {n:"coach",t:"これで県での心残りはなくなった。次の相手は一人じゃない、ジム丸ごとだ"}];
  const k=Math.min(4,n),tail={n:"nar",t:"(順位は変わらない · プロイの手紙は4週ごとに届く)"};
  if(win==="D")return [{n:"nar",t:"引き分け。プロイはまだ降りたくないように、しばらくリングの中央に立っていた"},P("pout","引き分けは数えない。もう一回"),tail];
  return [...(k===1?[{n:"nar",t:"プロイは赤コーナーに合掌し、振り返らずにリングの階段へ向かった"},P("pout","半拍遅い。直してきて")]
    :k===2?[{n:"nar",t:"プロイがリングの階段の横で待っている。バンテージはまだ巻いたままだ"},P("pout","今回は誰も私から目をそらさなかった。…いいね")]
    :k===3?[{n:"nar",t:`プロイは先に${me.name}に水を渡してから、自分のボトルを開けた`},P("happy","3回負けてまだ笑えるなんて、あなたたち変わってるね")]
    :[P("shy","あと少しだった。本当よ"),P("happy","次の日はもう空けてある。すっぽかさないでよ")]),tail];}
/* the letter: pick who goes, Kru Daeng's guess for the one picked (the same verdict as the fight-offer page) */
const pdRate=id=>{try{return adviseCached(id,"ploy",3).bestRate||0;}catch(e){return 0;}};
const pdBest=G=>roster(G).filter(f=>!pdWhy(G,f)).sort((a,b)=>effOvr(G,b)-effOvr(G,a)).slice(0,3).map(f=>[f,pdRate(f.id)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])[0];
const pdSel=G=>{const f=G.F[UI.pdSel];if(f&&f.camp==="player"&&!pdWhy(G,f))return f.id;const b=pdBest(G);return b?b.id:null;};
function pdPickHTML(m){if(m.done||m.expired||!pdReady(G))return "";const s=pdSel(G);let v=null;if(s)try{v=verdictOf(pdRate(s),G.F[s],G.F.ploy);}catch(e){}
  return `<p class="dmask">誰を決闘に出す？</p><div class="list">${roster(G).map(f=>{const w=pdWhy(G,f),on=f.id===s;
    return `<button class="dmpick ${on?"on":""}" data-act="pdsel" data-v="${f.id}" ${w?"disabled":""}>${faceImg(f,"sm")}<span><b>${esc(f.name)} Lv.${f.lvl}</b><small>${w||`疲労が ${Math.round(f.fatigue)} · 士気 ${Math.round(f.morale)}`}</small></span><i>${on?"✓":""}</i></button>`;}).join("")}</div>${v?`<p class="pdnote">プロイ: <b>${v.t}</b></p>`:""}
    <p class="pdnote">1回勝てばArc 1クリア · 負けても順位は下がらず、休みは最長1週</p>`;}
function pdMailAct(m){if(m.done)return `<p class="meta center">${m.fid&&G.F[m.fid]?`決闘へ出場 · ${G.F[m.fid].name} · 第${m.bwk}週`:m.gone?"決着済み":"また今度"}</p>`;
  if(m.expired||!pdReady(G))return `<p class="meta center">期限切れです</p>`;const s=pdSel(G);
  return `<button class="btn" data-act="pdno">また今度</button><button class="btn primary" data-act="pdgo" ${s?"":"disabled"}>${s?`決闘へ · ${G.F[s].name} ▸`:"出られる選手がいない"}</button>`;}
if(typeof ACT!=="undefined"){Object.assign(ACT,{
  pdsel:d=>{UI.pdSel=d.v;render();},
  pdno:()=>{const m=pdMail(G);if(m){m.done=true;m.declined=true;}UI.modal=null;save();render();},
  pdgo:()=>{const id=pdSel(G),wk=id&&pdBook(G,id);UI.modal=null;save();if(wk){AU.sfx("sign");toast(`${G.F[id].name}がプロイと決闘 · 第${wk}週`);}render();}});
  /* a plain function, not an arrow: "arguments" does not exist in an arrow, and the button did nothing since v1.91.556 */const go=ACT.arcgo;ACT.arcgo=function(d){if(d&&d.v==="pduel"){const m=pdMail(G);if(m&&pdReady(G)){ACT.mopen({v:m.id});return;}return go.call(ACT,{v:pdBk(G)?"fights":"home"});}return go.apply(ACT,arguments);};}
/* the first letter gets a short scene; the later ones just arrive */
if(typeof EVENTS!=="undefined")EVENTS.push({id:"pd_first",pri:3,look:"casual",bg:"camp",when:G=>pdOn(G)&&!!pdMail(G)&&pdReady(G),steps:[
  {n:"nar",t:"ジムの柵に手紙が挟まっている。この辺りの人にしては字がきれいすぎる"},
  {n:"coach",t:"プロイからだな。日程の外での決闘だ。1回勝てば十分、年末の王座戦を待たなくていい"},
  {n:"coach",t:"まだ早いと思うなら見送ればいい。また書いてくるさ"}]});
/* v1.91.607 (Man 30 Dec): a camp of Lv.18-20 fighters sat in Arc 1 for eighteen weeks with Ploy's letters unread. After two unanswered ones Kru Daeng asks once, and the answer books the duel */
const pdAsk=G=>{const f=pdBest(G);if(!f)return [];const wk=pdWeek(G,f.id),nm=f.name;let c="gold";try{c=verdictOf(pdRate(f.id),f,G.F.ploy).c;}catch(e){}
  return [{n:"nar",t:"クルー・デーンがプロイの手紙をござの上に一通ずつ並べた。返事を出したものは一通もない。"},
    {n:"coach",t:"見てみろ。新しい手紙ほど、筆圧が強くなっとる。"},
    {n:"coach",t:"プロイに一度勝てば、ジムの話は先へ進む。年末の王座戦を待たんでいい。"},
    c==="green"?{n:"coach",t:`${nm}なら今すぐ行ける。ワシはいけると見とる。`}:c==="gold"?{n:"coach",t:`${nm}なら五分じゃな。今行けば勝ち目はある。`}:{n:"coach",t:`${nm}がいちばん近いが、まだ厳しい。負けても順位は下がらん。`},
    {choice:[{t:`決闘へ · ${nm}`,fx:G2=>{pdBook(G2,f.id);},then:[{n:"coach",t:"よし。返事はワシが書いとく。"},{n:"nar",t:"クルー・デーンは十分かけて書いた。ジムの誰も一文字も読めない。でもプロイなら察してくれるだろう。"},{n:"nar",t:`${nm}がプロイと決闘 · 第${wk}週`}]},
      {t:"まだ準備したい",then:[{n:"coach",t:"わかった。手紙は箱に入れとくぞ。ほかの子を送りたいなら、そこから選べ。"}]}]}];};
if(typeof EVENTS!=="undefined")EVENTS.push({id:"pd_ask",pri:4,look:"casual",bg:"camp",when:G=>pdOn(G)&&!!pdMail(G)&&pdReady(G)&&(pdS(G).skip||0)>=2&&roster(G).some(f=>!pdWhy(G,f)),steps:[{inject:G=>pdAsk(G)}]});
/* the map tells the truth: from year 2 the provincial road is a side road and Ploy's letter is the way on */
if(typeof STORY_ARCS!=="undefined"){const N=STORY_ARCS[0].nodes,late=G=>!!G&&(G.season||1)>=2,cur=()=>typeof G!=="undefined"?G:null;
  for(const x of N)if(["qual_result","ploy_river","district_mid","semi_result","final_result"].includes(x.ev))Object.defineProperty(x,"opt",{configurable:true,enumerable:true,get(){try{const g=cur();return late(g)&&!x.done(g)&&(pdOn(g)||saArc1Won(g));}catch(e){return false;}}});
  const P=N.find(x=>x.ev==="night_final");for(const x of N)if(x.ev==="final_result"||x.ev==="semi_result")x.own=1; /* never ticked for a camp that did not get there */
  if(P){const h=P.hint;Object.defineProperty(P,"hint",{configurable:true,enumerable:true,get(){const g=cur();return pdOn(g)?"プロイから4週ごとに決闘の手紙が届く。1回勝てばArc 1クリア":h;}});
    Object.defineProperty(P,"go",{configurable:true,enumerable:true,get(){return pdOn(cur())?"pduel":"fights";}});}}
if(typeof module!=="undefined")module.exports={};
