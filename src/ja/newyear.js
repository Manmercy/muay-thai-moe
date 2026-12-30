/* ================= v1.91.613 (Man, 30 Dec 2026, 22:51 and 23:10): "New Year gift codes on Discord, seven days, seven things — an outfit with an effect, a special present with a scene for each girl, money, stars, a card" =================
   One code a day from 1 to 7 January, posted in the Discord code room (tools/discord-promo.js); every one of them works until the 15th, so whoever joins late finds a pile waiting. Once per save.
   It comes back by itself every January: the code carries the year. The words are only lightly hidden (the repository is public); a code does nothing before its own day. */
const HN_END=15,HN_W="U1RBUiBBTkdQQU8gR0lGVCBDQVJEIENBS0UgTFVDS1kgRklSRQ==",
 HN=[null,{n:"✦ 120",ic:"sp_dust"},{n:"฿15,000",ic:"env"},{n:"特別な品",ic:"g_giftbox"},{n:"Rカード",ic:"packet"},{n:"ケーキ",ic:"g_khanom"},{n:"SRカード",ic:"packet"},{n:"花火コスチューム",ic:"g_shorts"}];
/* days are counted in Thailand, where the codes are posted. HN_NOW only for looking at another day on a test page */
const hnTh=()=>new Date((typeof evTest==="function"&&evTest()&&window.HN_NOW||Date.now())+7*36e5);
const hnYr=()=>{const d=hnTh();return d.getUTCFullYear()+(d.getUTCMonth()===11?1:0);};
/* 0 = the day before, 1–15 = January, -1 = not now */
const hnDay=()=>{const d=hnTh(),m=d.getUTCMonth(),n=d.getUTCDate();return m===11&&n===31?0:m===0&&n<=HN_END?n:-1;};
const hnCan=G=>!!G&&!G.casual&&!G.trial&&!G.demo&&!G.ended;
const hnOf=G=>{const y=hnYr();if(!G.hny||G.hny.y!==y)G.hny={y,g:{}};return G.hny;};
const hnGot=G=>Object.keys(hnOf(G).g).length;
const hnT=(n,o)=>{try{window.MTM_STATS&&MTM_STATS.track(n,Object.assign({day:hnDay(),got:G?hnGot(G):0},o||{}));}catch(e){}};
/* ---------- the outfit: midnight blue with gold, small fireworks go up beside her; in the ring her blows burst like them ---------- */
Object.assign(OUTFITS,{fw:{name:"新年の花火コスチューム",h:.64,s:.78,lm:.72,sw:"#2b3f9e",fx:"f_fw",hint:"Discordの新年ギフトコード（7日目）",need:G=>!!(G.flags&&G.flags.fwOut)}});
LOOK_GROUPS[1][1].push("fw");LOOK_FEST.push("fw");FEST.fw={am:["glint","lamp"],mv:"rise",hit:["glint","lamp"],c1:"#ffd34a",c2:"#ff7ab8"};
/* the outfits won by inviting friends, on the ladder, in the tower and in the shadow-battle shop were never listed on the outfit page: anything without a group goes to the prizes */
{const L=LOOK_GROUPS.flatMap(g=>g[1]);LOOK_GROUPS[2][1].push(...Object.keys(OUTFITS).filter(k=>!L.includes(k)));}
const HN_FWC=["#ffd34a","#ff7ab8","#7fd8ff","#9bf08a","#ffffff"];
{const _o=outfitFx;window.outfitFx=outfitFx=function(x,kind,h,cx,front){if(kind!=="f_fw")return _o.apply(this,arguments);if(!front||ffCalm()||x.canvas.dataset&&x.canvas.dataset.sil)return;
 const t=performance.now(),p=Math.max(1,Math.round(h/64)),sd=Math.abs(Math.round(cx||0))%97,per=2300,sq=(X,Y,z,c)=>{x.fillStyle=c;x.fillRect(Math.round(X-z/2),Math.round(Y-z/2),z,z);};
 for(let i=0;i<2;i++){const T=t+i*per/2+sd*41,k=Math.floor(T/per),ph=(T%per)/per,sg=(i+k)%2?1:-1,X=sg*h*(.3+.08*sxR(k+i*5+sd)),Y=-h*(.66+.14*sxR(k*3+i+sd)),c=HN_FWC[(k+i*2)%HN_FWC.length];
  if(ph<.3){const q=ph/.3,y=Y*(.15+.85*q);x.globalAlpha=.95;sq(X,y,p*1.6,"#fff4c0");x.globalAlpha=.5;sq(X,y+p*3,p,"#ffb347");x.globalAlpha=.25;sq(X,y+p*6,p,"#ffb347");}
  else{const q=(ph-.3)/.7,R=h*.17*(1-Math.pow(1-q,3)),g=q*q*h*.05;x.globalAlpha=Math.max(0,1-q*q);if(q<.1)sq(X,Y,p*4,"#fff");
   for(let j=0;j<10;j++){const a=j*.6283+k;sq(X+Math.cos(a)*R,Y+Math.sin(a)*R+g,q<.6?p*1.7:p,j%2?c:"#fff6cf");if(q<.72)sq(X+Math.cos(a+.3)*R*.55,Y+Math.sin(a+.3)*R*.55+g*.6,p,c);}}}
 x.globalAlpha=1;};}
/* ---------- a code ---------- */
function hnRedeem(y,w){const i=atob(HN_W).split(" ").indexOf(w)+1,d=hnDay(),bad=(t,why)=>{AU.sfx("miss");toast(t);hnT("ny7_code",{code:i,ok:0,why});};
 if(!hnCan(G))return bad("このコードはメインのジムで使えます","mode");if(!i||y>hnYr())return bad("コードが見つかりません。つづりをもう一度確認してね","word");
 if(d<0||y<hnYr())return bad("このコードは期限切れです","over");if(d<i)return bad(`このコードの受付開始：${i}日（1月）`,"early");
 const H=hnOf(G);if(H.g[i]){hnOpen("again");return bad("このセーブではすでに使用済みのコードです","used");}
 H.g[i]=1;const R={d:i};
 if(i===1)G.dust=(G.dust||0)+120;else if(i===2)G.cash+=15000;else if(i===3)H.pick=1;
 else if(i===4||i===6){const c=dailyCard(G,i===4?"R":"SR");if(c)R.c=c;else{R.dust=i===4?60:150;G.dust=(G.dust||0)+R.dust;}}
 else if(i===5)for(const f of roster(G)){f.fatigue=0;f.morale=clamp((f.morale||0)+10,0,100);add(G,f.id,"bond",2);}
 else if(i===7)(G.flags=G.flags||{}).fwOut=1;
 save();hnT("ny7_code",{code:i,ok:1});AU.sfx(i>=6?"cgopen3":"cgopen");UI.modal={type:"ny7",res:R};}
{const _r=redeemCode;window.redeemCode=redeemCode=function(raw){const m=/^HNY(\d{4})([A-Z]+)$/.exec(String(raw||"").toUpperCase().replace(/[\s-]+/g,""));if(!m||!G)return _r.apply(this,arguments);hnRedeem(+m[1],m[2]);};}
/* ---------- the window: seven boxes, a place for the code, the way to Discord ---------- */
function hnOpen(from){if(!hnCan(G))return;UI.modal={type:"ny7",auto:from==="auto"?1:0};hnT("ny7_open",{from});}
const hnGirls=()=>["kati","mali","rin","ploy","fah","prod_B","pailin","baibua","tabtim","alicia","chaba"].filter(id=>HN_SAY[id]&&G.F[id]&&(G.F[id].camp==="player"||G.F[id].met&&(G.F[id].bond||0)>0));
function hnResHTML(R){const p=x=>`<div class="hn-res" role="status">${x}</div>`,d=R.d;
 if(d===1)return p(`${PIC("sp_dust")}<b>✦ +120</b>`);if(d===2)return p(`${PIC("env")}<b>+฿15,000</b>`);
 if(R.c){const C=CARDS[R.c.id];return p(`<span class="hn-cd r${C.r}"><img src="${cardFaceSrc(C)}" alt=""></span><b>${esc(C.t)}</b><em>${C.r}${R.c.isNew?" · 新":""}</em>`);}
 if(R.dust)return p(`${PIC("sp_dust")}<b>✦ +${R.dust}</b>`);
 if(d===5)return p(`${PIC("g_khanom")}<b>全員の疲れが取れた</b><em>士気 +10 · 仲良し度アップ</em>`);
 if(d===7)return p(`<span class="hn-w">${roster(G).filter(f=>f.canon&&KIT_MASK[f.id]).slice(0,3).map(f=>invWear(f.id,"fw",84)).join("")}</span><button class="btn gold sm" data-act="ny7wear">みんなで着る</button>`);return "";}
function ny7HTML(){const m=UI.modal||{},H=hnOf(G),d=hnDay(),n=hnGot(G),R=m.res,left=HN_END-d,
  box=i=>{const o=H.g[i],s=o?"open":i<=d?"now":"soon";return `<li class="hnb ${s}${R&&R.d===i?" just":""}${i===7?" big":""}">${i===7?`<span class="hnp">${invWear("kati","fw",72,o||i<=d?undefined:false)}</span>`:PIC(o||i===3?HN[i].ic:i%2?"g_giftbox":"g_giftbox2")}<b>${HN[i].n}</b><small>${o?"入手済み":i<=d?"受付中":`${i}日（1月）`}</small></li>`;};
 const pick=H.pick?`<h3>誰に贈る？</h3><div class="hn-g">${hnGirls().map(id=>`<button data-act="ny7give" data-id="${id}"><img src="${faceSrc(id,"happy")}" alt=""><b>${esc(G.F[id].name)}</b></button>`).join("")}</div>`:"";
 return `<div class="wnew wn2 hny"><div class="wn2h ny" style="background-image:url(${ASSET}bg_newyear.webp)"><img src="${faceSrc("rin","happy")}" alt=""><div><span>${d<1?"明日スタート":n>=7?"全部そろった！":left?`コードの期限まで、あと ${left}日`:"今日が最終日"}</span><h2>新年7日間、7つの贈り物</h2></div></div>
  ${R&&R.d!==3?hnResHTML(R):""}${pick||`<ol class="hn7">${[1,2,3,4,5,6,7].map(box).join("")}</ol>${n<7&&d>0?`<div class="hn-in"><input id="hncode" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Discordのコード" aria-label="コード"><button class="btn gold" data-act="ny7use">箱を開ける</button></div>`:""}${n<7&&!R?`<a class="hn-dc" href="${GATE.url}" target="_blank" rel="noopener" data-act="ny7dc">${d<1?"Discordで最初のコードを待つ ▸":"Discordでコードをもらう ▸"}</a>`:""}`}</div>
  ${typeof evpFoot==="function"?evpFoot("ny7",m.auto):`<div class="mfoot"><button class="btn" data-act="closeModal">閉じる</button></div>`}`;}
UPG_MODAL.ny7=ny7HTML;
/* ---------- day three: a calendar made by hand, with one day circled in red. What the day is for is up to the player; what she does with it is up to her ---------- */
const HN_SAY={
 kati:[["happy","わぁ、手作りですか！ …あれ、丸の日って試合ないですよね。予定、全部覚えてます"],
  ["「君の休みの日。練習禁止」",["flustered","一日中お休みですか？ …じゃあ、何をすればいいんでしょう"],"試合の作戦を立てる時より、ずっと長く考え込んでいた",["happy","じゃあ午前中はずっとアニメを見て、それからムーカタです！ マネージャーも、仕事に逃げちゃだめですよ"]],
  ["「一緒にお出かけする日」",["flustered","お出かけ！ …どの靴を履けばいいですか？ 走る靴しか持ってなくて"],["happy","大丈夫です、走って行けばいいんです！"]],
  "彼女は隣の日にも丸をつけて、何の日かは教えてくれなかった"],
 mali:[["happy","すごくきれいです！ 丸の日、マリは何人分のごはんを用意すればいいですか？"],
  ["「その日は台所に立ち入り禁止」",["pout","禁止!? じゃあ誰がごはんを作るんですか"],"あなたは自分を指さした",["happy","じゃあマリ、次の日にも丸をつけますね …ジムのみんなにおかゆが要るかもしれないので"]],
  ["「君の行きたい店に行く日」",["flustered","本当にどこでもいいんですか？ マリ、十四軒メモしてあります"],["happy","一番高いお店からにしましょう …なんて、冗談です～ 二番目でいいですよ"]],
  "彼女はその日をあと三回見直して、カノムクロックのマグネットで冷蔵庫に貼った"],
 rin:[["happy","ありがとうございます …でも、データが足りません。この丸、説明がないです"],
  ["「君のために空けておいた」",["flustered","空き …予定が何もないという意味ですか？ 一日中？"],"彼女は鉛筆を手に取り、そして置いた",["happy","では、その日は朝寝坊に使います。九時起き、承認をお願いします"]],
  ["「一緒にボードゲームをする日」",["happy","何ゲームですか？ 一回の平均時間が知りたいです"],["flustered","…いえ、言わなくていいです。眠くなるまで遊びましょう"]],
  "その日のマスに、彼女はとても小さな字で「空き（確認済み）」と書いた"],
 ploy:[["happy","自分で作ったの？ 線、曲がってるわよ …でも悪くない。丸の日に対戦相手の名前がないけど、誰のため？"],
  ["「強くなくてもいい日」",["flustered","…たった一日？"],["happy","冗談よ。一日だって難しい。やってみる"]],
  ["「一緒に朝走る日」",["happy","五時よ。五時半じゃなくて"],["flustered","起きられなかったら …待ってるわ"]],
  "彼女は丁寧に丸めて、自分の髪ゴムで留めた"],
 fah:[["happy","えっ、手作りじゃん！ この赤い丸、何の日？ あんたの誕生日？"],
  ["「リモコンを一日独り占めできる日」",["flustered","一日中!? …待った待った、先にサインして。ファー、口約束は信じないから"],"あなたがサインすると、彼女は証拠に三方向から写真を撮った",["happy","カティ、終わったな。ファーのドラマ十二時間ぶっ通し！"]],
  ["「バイクでどこへでも行く日」",["happy","どこでもいいの？ じゃあガソリンがなくなるまで行こ"],["flustered","…冗談だって。ヘルメット忘れんなよ。ファー、心配だから …バイクが"]],
  "彼女は丸の上に稲妻のシールを貼って、眉をくいっと上げてみせた"],
 prod_B:[["happy","厚くていい紙ね。水彩が塗れる …丸をつけた日、私はどこへ行けばいいの"],
  ["「光がきれいな日。写真を撮りに行こう」",["flustered","その日の光がきれいだって、どうしてわかるの"],"ただの勘だ、とあなたは答えた",["happy","…じゃあ、フィルムを一本取っておく"]],
  ["「君が一番になる日」",["flustered","何の一番？"],"その日の一番、とあなたは答えた",["happy","…私、一度もなったことがないの。言ったこと、覚えておいてね"]],
  "彼女は丸の中に淡い水彩をのせた。名前のわからない色だった"],
 pailin:[["happy","ありがとう …でも二月のマス、一つ多いわよ。数えたの"],
  ["「余った一日は、君に」",["flustered","くれるの …存在しない日を？"],["happy","いいわね。そんな日なら、誰も仕事の催促ができない"]],
  ["「じゃあ消しておく」",["pout","だめ"],"彼女は試合の時より素早くカレンダーを取り返した",["flustered","…確認したわ。合格ということで"]],
  "余分なマスに、彼女は黒いペンで「仕事の電話禁止」と書いた"],
 baibua:[["happy","とってもきれいです！ …あっ、強く持ちすぎて角が折れちゃいました。ごめんなさい"],
  ["「丸をつけた日は、謝るの禁止」",["flustered","一日中ですか！ ごめ— …んぐっ"],"彼女は手で自分の口をふさいだ",["happy","やってみます …もし出ちゃっても、叱らないでくださいね"]],
  ["「朝寝坊する日」",["flustered","一度もないんです。四時に起きるので、にわとりも戸惑ってます"],["happy","先に目が覚めたら、静かに横になって待っていますね"]],
  "彼女は折れた角を丁寧にのばし、もう一晩押さえるために枕の下に置いた"],
 tabtim:[["happy","うわぁ、めっちゃきれい！ この赤い丸、何の日なん、マネージャーさん"],
  ["「何皿でも食べ放題の日」",["flustered","…もっかい言うて？ 聞き間違いやったら怖いし"],["happy","うち、自分の鍋持ってくるわ！"]],
  ["「一緒に朝市へ行く日」",["happy","行こ行こ！ 値切り方、うちが教えたる"],["happy","マネージャーさんは悲しそうな顔で立っといて。あとはうちがやる"]],
  "彼女が大声で笑うと、隣の家のにわとりが鳴き返した"],
 alicia:[["happy","Handmade！ …紙の切り方、曲がってますね。好きです。この赤い丸は何の撮影ですか？ 衣装は要ります？"],
  ["「その日はカメラなし」",["flustered","カメラがない …じゃあ私、いつ笑えばいいんですか"],"笑いたい時に、とあなたは答えた",["happy","…じゃあ、今にします"]],
  ["「君が監督になる日」",["happy","本当ですか！ じゃあ、あなたは木の役ね"],["flustered","…私のすぐそばに立つ木です"]],
  "彼女はカレンダーを一枚だけ撮った。投稿はしなかった"],
 chaba:[["happy","…手作り？ この赤い丸、何の日"],
  ["「何語しゃべってもいい日」",["flustered","…言葉がもったいない"],["happy","でも、取っておく。その日、チャバーが海の話をする。長いよ"]],
  ["「一緒に海へ行く日」",["happy","行く"],"今までのどんな質問より早い返事だった",["flustered","…チャバー、結び方も教える"]],
  "彼女はカレンダーの角に細いひもを結んだ。嵐でもほどけない結び方だ"]};
function hnScene(id){const S=HN_SAY[id],f=G.F[id],H=hnOf(G);if(!S||!H.pick)return;delete H.pick;H.to=id;const b0=(f.bond||0)+(f.bondX||0);add(G,id,"bond",16);const up=Math.round(((f.bond||0)+(f.bondX||0)-b0)*2)/2;save();
 const L=x=>typeof x==="string"?{n:"nar",t:x}:{n:id,f:x[0],l:"casual",t:x[1]},C=(x,i)=>({t:x[0],fx:()=>hnT("ny7_gift",{girl:id,pick:i}),then:x.slice(1).map(L)});UI.modal=null;AU.startMusic("date");
 playScene([{n:"nar",t:"手作りの新年カレンダーを彼女に渡した。ある一日が、赤いペンで囲んである"},L(S[0]),{choice:[C(S[1],1),C(S[2],2)]},L(S[3]),{n:"nar",t:up>0?`親密度：${f.name} +${up}`:`${f.name}すごくうれしい`}],
  ()=>{AU.startMusic("hub");render();},{bg:f.camp==="player"?"gym":id==="prod_B"?"river_dawn":"cafe",look:"casual"});}
Object.assign(ACT,{ny7:d=>{hnOpen(d&&d.v||"settings");render();},
 ny7use:()=>{const el=document.getElementById("hncode"),v=el&&el.value||"";if(!v.trim()){toast("先にコードを入力してから「使う」を押してください");return;}redeemCode(v);render();},
 ny7dc:()=>hnT("discord_open",{from:"ny7"}),
 ny7give:d=>hnScene(d.id),
 ny7wear:()=>{let n=0;for(const x of Object.values(G.F))if(x.camp==="player"&&x.canon&&KIT_MASK[x.id]){x.outfit="fw";n++;}hnT("ny7_wear",{n});save();UI.modal=null;AU.sfx("level");render();}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="hncode"){e.preventDefault();ACT.ny7use();}});
/* in Settings, on the page for codes, while it lasts */
{const _c=codeContentHTML;codeContentHTML=function(){const h=_c.apply(this,arguments);return hnDay()<0||!hnCan(G)?h:`<div class="set"><span><b>新年7日間、7つの贈り物</b><small>受け取り ${hnGot(G)}/7</small></span><button class="btn sm gold" data-act="ny7">開く</button></div>${h}`;};}
/* ---------- v1.91.614 (Man, 31 Dec 2026, 00:01: "a Happy New Year popup too, in the game and on Discord"): the camp at midnight. 1–3 January, once a year on this device; whoever is on the camp page when the clock turns sees it right then.
   A tap on the sky lets off a firework there. The line is from the one she is closest to */
const HY_SAY={kati:["happy","今年のお願いはひとつだけです。みんなが、このままそろっていられますように。"],mali:["happy","あけましておめでとうございます！マリ、マネージャーにお菓子を2つ取っておきました～"],rin:["happy","去年のあなたは、私の計算より上でした。今年はその分、余裕を見てあります。"],
 ploy:["flustered","私の誕生日、1月1日なの。…誰にも言ってない。あなたにだけ。"],fah:["happy","あけおめ！花火のとき、耳なんかふさいでないからね。…近くに立ってただけだし。"]};
const hyTeam=()=>["kati","mali","rin","ploy","fah"].filter(id=>G.F[id]&&G.F[id].camp==="player"),hyWho=()=>hyTeam().reduce((a,id)=>((G.F[id].bond||0)+(G.F[id].bondX||0))>((G.F[a].bond||0)+(G.F[a].bondX||0))?id:a,"kati");
const hySeen=y=>{try{if(y)localStorage.setItem("mtm_hny",String(y));return +localStorage.getItem("mtm_hny")||0;}catch(e){return Infinity;}};
const hyDue=()=>{const d=hnDay();return d>=1&&d<=3&&hnCan(G)&&hySeen()<hnYr();};
FXN.hypop=(D,t)=>{SV.o(D,t,"sine",420,.05,.01,.2,900);SV.n(D,t+.2,"lowpass",1400,.7,.22,.09);SV.n(D,t+.26,"highpass",5200,.6,.05,.4);[86,91,95].forEach((m,i)=>SV.bell(D,t+.24+i*.06,m,.025));};
function hyHTML(){const w=hyWho(),y=hnYr()+(CUR_LANG==="th"?543:0),T=hyTeam().slice(0,5),sky=`style="background-image:url(${ASSET}bg_newyear.webp)"`;return `<div class="hyb"><div class="hy-p" data-act="hytap" role="button" tabindex="0" aria-label="花火を上げる" ${sky}><canvas class="hy-fw" width="180" height="110"></canvas><div class="hy-h"><h2>謹賀新年 ${y}</h2><i>夜空をタップで花火</i></div>
   <div class="hy-r">${T.map(id=>`<canvas width="150" height="150" data-sprite="${id}" data-mode="win" data-live="1" aria-hidden="true"></canvas>`).join("")}</div></div>
  <div class="hy-s"><img src="${faceSrc(w,HY_SAY[w][0])}" alt=""><p><b>${esc(G.F[w].name)}</b>${HY_SAY[w][1]}</p></div></div>
  <div class="hy-f"><button class="btn" data-act="hyclose" data-v="gifts">${PIC("g_giftbox")}7つの贈り物</button>${wrOK(G)&&!wrSeen()?`<button class="btn primary" data-act="hyclose" data-v="recap">今年をふりかえる ▸</button>`:`<button class="btn primary" data-act="hyclose" data-v="ok">あけましておめでとう！</button>`}</div>`;}
UPG_MODAL.hnyear=hyHTML;
let hyL=[],hyRaf=0,hyN=0;
const hyFire=(x,y)=>{hyL.push({x,y,t:performance.now(),c:HN_FWC[Math.floor(Math.random()*HN_FWC.length)],r:15+Math.random()*13,k:Math.random()*6});if(hyL.length>9)hyL.shift();};
/* squares only, on a small sheet that is shown large — the same grain as the pixel sprites */
function hyDraw(){const c=document.querySelector(".hy-fw");if(!c){hyRaf=0;hyL=[];return;}hyRaf=requestAnimationFrame(hyDraw);const t=performance.now(),x=c.getContext("2d"),W=c.width,H=c.height,sq=(X,Y,z,f)=>{x.fillStyle=f;x.fillRect(Math.round(X),Math.round(Y),z,z);};
 if(!hyL.length||t-hyL[hyL.length-1].t>(JUICE_RM()?1e9:900)&&hyL.length<5)hyFire(W*(.1+.8*Math.random()),H*(.12+.34*Math.random()));
 x.clearRect(0,0,W,H);hyL=hyL.filter(f=>t-f.t<1900||JUICE_RM()&&hyL.length<4);
 for(const f of hyL){const e=JUICE_RM()?900:t-f.t;if(e<380){const q=e/380,Y=H*.8+(f.y-H*.8)*(1-Math.pow(1-q,2));x.globalAlpha=1;sq(f.x,Y,2,"#fff4c0");x.globalAlpha=.5;sq(f.x,Y+4,1,"#ffb347");sq(f.x,Y+7,1,"#ffb347");continue;}
  const q=(e-380)/1500;if(q>1)continue;const R=f.r*(1-Math.pow(1-q,3)),g=q*q*9;x.globalAlpha=1-q*q;if(q<.06){sq(f.x-2,f.y-2,5,"#fff");}
  for(let i=0;i<16;i++){const a=i*.3927+f.k;sq(f.x+Math.cos(a)*R,f.y+Math.sin(a)*R+g,q<.55?2:1,i%2?f.c:"#fff6cf");if(q<.7)sq(f.x+Math.cos(a+.2)*R*.58,f.y+Math.sin(a+.2)*R*.58+g*.6,1,f.c);}}
 x.globalAlpha=1;}
function hyOpen(from){hySeen(hnYr());hyN=0;hyL=[];UI.modal={type:"hnyear"};hnT("hny_open",{from});AU.sfx("hypop");render();}
Object.assign(ACT,{hytap:(d,e)=>{const c=document.querySelector(".hy-fw");if(!c)return;const q=c.getBoundingClientRect(),X=e&&e.clientX?(e.clientX-q.left)/q.width:Math.random(),Y=e&&e.clientY?(e.clientY-q.top)/q.height:.3;hyN++;hyFire(X*c.width,Math.min(.62,Math.max(.08,Y))*c.height);AU.sfx("hypop");if(typeof buzz==="function")buzz(8);},
 hyclose:d=>{hnT("hny_close",{how:d.v,taps:hyN});if(d.v==="gifts")hnOpen("hny");else UI.modal=null;if(d.v==="recap"){wrOpen("hny");return;}render();}});
{const _r=render;render=function(){const r=_r.apply(this,arguments);if(!hyRaf&&UI.modal&&UI.modal.type==="hnyear")hyRaf=requestAnimationFrame(hyDraw);return r;};}
/* the night camp is fetched first, so the sky is there when the window opens */
let hyBg=null;
setInterval(()=>{try{if(document.visibilityState==="visible"&&typeof G!=="undefined"&&G&&hyDue()&&popQuiet()&&document.querySelector(".camp-wrap")){if(!hyBg){hyBg=new Image();hyBg.src=ASSET+"bg_newyear.webp";hyBg.t0=Date.now();return;}if(!hyBg.complete&&Date.now()-hyBg.t0<8000)return;evpDone=1;hyOpen("auto");}}catch(e){}},1500);
