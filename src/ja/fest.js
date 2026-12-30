/* ================= v1.91.593 (Man, 30 Dec 2026): Children's Day, Chinese New Year and Valentine — built, and hidden =================
   "build the three of them now but keep them hidden; judge how long each should run and what it gives; a fun, new story, old ways of playing mixed with new ones"
   This file is the door: the dates, the letter, the switch and the loader. Everything a player only needs once an event is open (scenes, games, music, pictures) sits in fest.js,
   a file of its own like region.js, so nobody downloads it before. Before its first day nothing of an event shows: no letter, no card in the album, no line in Settings.
   30 Dec, Man: "let them open by themselves on their dates" — FEV_LIVE.<k>=1 means exactly that; 0 shuts one for good. To look at one before its day: …/#festdev (stays on in this browser), or …/#fest=kid | cny | val to walk straight into one. */
const FEV_LIVE={kid:1,cny:1,val:1};
/* Every event runs ten real days with two weekends in them, and comes back by itself every year.
   Children's Day = the second Saturday of January (from the Friday before). Chinese New Year follows the moon: big day from the table, eight days before it to the day after. Valentine = 12–21 February.
   Why ten days: of the players of the last ten days nine in ten came on a single day (PostHog, 30 Dec), so the first outfit is won on the first visit and whoever comes late can catch up on every day missed (fevCap). */
const FEV_MOON={2027:"02-06",2028:"01-26",2029:"02-13",2030:"02-03",2031:"01-23",2032:"02-11",2033:"01-31",2034:"02-19",2035:"02-08"};
const FEV={
 kid:{n:"こどもの日",t:"ジムのみんなが7歳になった日",img:"bg_kidday.webp",ic:"🎈",per:6,from:"お寺の前のソムタム屋、テーウおばさん",say:"今年はうちのジムを村じゅうの子どもに開放するよ。赤いソーダを大がめ二つ作っといたからね。ただし、チャイじいちゃんの古いカメラには絶対さわらないこと。おばさん、ちゃんと言ったからね"},
 cny:{n:"旧正月",t:"この獅子にはお尻がない",img:"bg_cny_poles.webp",ic:"🦁",per:6,from:"ホン（青鳳獅子舞団）",say:"シリチャイジムのマネージャーへ。獅子舞一座の座長、ホンといいます。獅子のお尻役がタピオカ屋になると言って辞めました。あと数日しかありません。そちらには脚の強い人ばかりいるとか。二人、貸してください"},
 val:{n:"バレンタイン",t:"このステージ、何箱？",img:"bg_val_stage.webp",ic:"🎁",per:6,from:"ココア（ショコラティエ・プレゼント三連覇）",say:"シリチャイジムのみなさん、こんにちは。今年のバレンタインステージは、お客さんが投げるプレゼントの数で勝負します。わたし、三年連続で一番なの。さみしいわ。誰か挑戦しに来ない？"}};
const fevDay=(y,m,d)=>{const t=new Date(y,m-1,d);return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;};
function fevWin(k,y){y=y||+todayStr().slice(0,4);if(k==="kid"){const s=1+(6-new Date(y,0,1).getDay())+7;return {from:fevDay(y,1,s-1),big:fevDay(y,1,s),to:fevDay(y,1,s+8)};}
  if(k==="cny"){const [m,d]=(FEV_MOON[y]||"02-06").split("-").map(Number);return {from:fevDay(y,m,d-8),big:fevDay(y,m,d),to:fevDay(y,m,d+1)};}
  return {from:fevDay(y,2,12),big:fevDay(y,2,14),to:fevDay(y,2,21)};}
function fevDev(){try{if(/festdev|fest=/.test(location.hash||""))localStorage.setItem("mtm_festdev","1");return window.MTM_FESTGO||localStorage.getItem("mtm_festdev")==="1";}catch(e){return false;}}
const fevIn=k=>{const W=fevWin(k),t=todayStr();return t>=W.from&&t<=W.to;};
/* on = its days are here (or it is being looked at before they are) */
const fevOn=k=>!liveEvOff()&&(FEV_LIVE[k]?fevIn(k)||fevDev():fevDev());
const fevOf=(G,k)=>G&&G.ev&&G.ev[k]&&G.ev[k].got?G.ev[k]:null;
const fevShown=k=>(!!FEV_LIVE[k]&&fevIn(k))||fevDev()||!!(typeof G!=="undefined"&&fevOf(G,k));
/* stars that can be on the board by now: so many for every day the event has been running, whether the player was there or not; all of them once it is over */
function fevCap(G,k){const L=fevOf(G,k);if(!L)return 0;const W=fevWin(k,L.yr),t=todayStr();if(t<W.from||t>W.to)return 999;return FEV[k].per*(1+Math.round((new Date(t+"T00:00:00")-new Date(W.from+"T00:00:00"))/864e5));}
/* which day of the event it is, for the numbers in PostHog: 1..10, 0 before it, 99 after */
function fevDayN(G,k){const L=fevOf(G,k),W=fevWin(k,L&&L.yr),t=todayStr();return t<W.from?0:t>W.to?99:1+Math.round((new Date(t+"T00:00:00")-new Date(W.from+"T00:00:00"))/864e5);}
const fevBig=k=>todayStr()===fevWin(k).big;
let FEST_P=null;
function festLoad(){if(typeof FXG!=="undefined")return Promise.resolve(1);if(FEST_P)return FEST_P;if(typeof window==="undefined"||!window.MTM_JS)return Promise.reject(new Error("no loader"));
  const l=window.LANG;FEST_P=window.MTM_JS((l==="en"?"fest-en.js":l==="ja"?"fest-ja.js":l==="zh"?"fest-zh.js":"fest.js")+"?v="+(window.MTM_BUILD||"")).then(()=>{if(typeof FXG==="undefined")throw new Error("fest.js did not run");return 1;},e=>{FEST_P=null;throw e;});return FEST_P;}
function fevNew(G,k){G.ev=G.ev||{};const d=G.ev[k]&&G.ev[k].dress||{},y=+todayStr().slice(0,4);G.ev[k]=Object.assign({st:0,best:{},runs:{},seen:{},rw:{},won:0},G.ev[k]||{},{got:G.week||1,season:G.season||1,yr:todayStr()>fevWin(k,y).to?y+1:y,dress:d});return G.ev[k];}
/* a bout of an event dresses its fighter for the evening; if the page was closed in the middle she gets her own clothes back here */
function fevUndress(G){if(typeof UI!=="undefined"&&UI.fight)return;for(const k in FEV){const L=fevOf(G,k);if(L&&L.of){for(const [id,o] of L.of)if(G.F[id])G.F[id].outfit=o;delete L.of;}}}
function fevOpen(k){if(!G||!FEV[k])return;fevUndress(G);festLoad().then(()=>{const L=fevOf(G,k)||fevNew(G,k);evTrack("fest_open",{k,first:L.seen.a?0:1,day:fevDayN(G,k),st:L.st,week:G.week,season:G.season||1});save();if(!L.seen.a)FXG.story(k,"a",()=>fevHub(k));else fevHub(k);})
  .catch(e=>{console.warn("fest",e);evTrack("fest_fail",{k,msg:String(e&&e.message||e).slice(0,120)});toast("イベントを開けませんでした。もう一度お試しください");});}
function fevHub(k){UI.modal={type:"fev",k};render();}
UPG_MODAL.fev=m=>{if(typeof FXG==="undefined"){festLoad().then(()=>render()).catch(()=>{});return `<p class="center">イベントを開いています…</p>`;}return FXG.hub(m.k);};
/* ---------- Tani, some nights later: she kept the suit on, and comes to say so in a dream (Man, 30 Dec) ---------- */
{const T=t=>({n:"npc",who:"ナーン・ターニー",img:"tani_dino",t}),R=t=>({n:"npc",who:"ナーン・ターニー",img:"tani_cny",t}),N=(t,o)=>({n:"nar",t,...(o||{})}),due=(G,k)=>{const L=fevOf(G,k);return !!(L&&L.tani&&!G.casual&&!G.trial&&typeof GHX!=="undefined"&&GHX.gnHas(G)&&absWeek(G)>=(L.twk||0)+2);};
EVENTS.push({id:"fev_tani_kid",pri:22,look:"casual",bg:"dream",when:G=>due(G,"kid"),steps:G=>[
  N("その夜、バナナの木立の前に立っている夢を見た。風もないのに、葉がゆれている。"),
  T("眠ったな？ よし。いびきをかく者と話すのは好かぬ。"),
  N("ターニーはまだ恐竜の着ぐるみを着ていた。しっぽがバナナの葉にのっかっている。"),
  T("勘違いするでない。あたたかいから着ておるだけじゃ。…夜の木立は冷えるからの。"),
  {choice:[{t:"「似合ってるよ」",then:[T("…もう一度言うてみよ。今、風が強くて聞こえなんだ。")]},{t:"「昔も、こどもの日ってあった？」",then:[T("ない。わらわの時代の子どもは、少しずつ大きくなるだけじゃ。誰も祝ってはくれなんだ。")]}]},
  T("七つのころがどんなふうだったか、もう覚えておらぬ。昔すぎての。"),
  T("じゃが、あの日。白い髪の子がわらわの肩によじのぼってきたとき、少しだけ思い出したのじゃ。…わらわも、誰かに肩車してもらったことがあると。"),
  N("バナナの葉が一枚、手の中に落ちてきた。小さな恐竜の形に折ってある。"),
  T("あの子らにやれ。拾ったと言うのじゃぞ。わらわが折ったとは言うな。"),
  N("朝、手の中に乾いたバナナの葉が一枚。まだ、あの形に折られたままだった。",{bg:"camp",show:[]})]},
 {id:"fev_tani_cny",pri:22,look:"casual",bg:"dream",when:G=>due(G,"cny"),steps:G=>[
  N("夢を見た。バナナの木立の真ん中に、赤い提灯がひとつ。誰も掛けていないはずなのに。"),
  R("幽霊は赤をこわがると言うが、一晩じゅう着ておっても、ちっともこわくないぞ。"),
  {choice:[{t:"「赤、似合ってるよ」",then:[R("…知っておる。じゃが、続けてよいぞ。")]},{t:"「あの夜、おなかいっぱいになった？」",then:[R("幽霊は腹がふくれぬ。もらえるのは匂いだけじゃ。…あのカリカリ豚の匂いは、なかなかであったがの。")]}]},
  R("昔はの、ああいう夜には、どの家も皿を一枚余分に置いたものじゃ。もうおらぬ者のために。"),
  R("見ておったぞ。そなたらの食卓に、皿が一枚多かった。誰の分かと聞く者はおらなんだ。"),
  N("思い出した。あの夜、マリはお皿を二回数えて「ぴったりです」と言った。一枚多かったのに。"),
  R("わらわに皿を置いてくれた者など、六十年ぶりじゃ。"),
  R("…うまかったと、あの娘に伝えておけ。"),
  N("その朝、台所のテーブルにみかんがひとつ置いてあった。マリのお皿のとなりに。誰が置いたのか、誰も知らない。",{bg:"camp",show:[]})]});}
/* ---------- the letter: one per event and year, from somebody who has a part in it ---------- */
const fevMail=(G,k)=>(G.mail||[]).find(m=>m.kind==="event"&&m.ev===k);
function fevWeekly(G){if(!G||G.casual||G.trial||G.ended)return;for(const k in FEV){if(!fevOn(k)||!evOpen(G))continue;const y=+todayStr().slice(0,4),F=G.flags=G.flags||{};if(F["fev_"+k]===y||fevMail(G,k))continue;F["fev_"+k]=y;
  addMail(G,{kind:"event",ev:k,from:FEV[k].from,title:`${FEV[k].n}: ${FEV[k].t}`,body:FEV[k].say});evTrack("fest_letter",{k,week:G.week,season:G.season||1});}}
{const _w=mailWeekly;mailWeekly=function(G){const r=_w.apply(this,arguments);try{fevUndress(G);fevWeekly(G);}catch(e){console.warn("fest letter",e);}return r;};}
{const _a=evMailAct;evMailAct=function(m){if(!m||!FEV[m.ev])return _a.apply(this,arguments);const W=fevWin(m.ev);return `<button class="fevgo" data-act="fevgo" data-v="${m.ev}"><span style="background-image:url(${ASSET+FEV[m.ev].img})"></span><b>会場へ：${FEV[m.ev].n} ▸</b><small>終了日 ${dayTxt(W.to)}</small></button>`;};}
{const _k=mailKeep;mailKeep=function(m){return m&&m.kind==="event"&&FEV[m.ev]?"event":_k.apply(this,arguments);};}
{const _h=loyMailHot;loyMailHot=function(m){return m&&m.kind==="event"&&FEV[m.ev]?true:_h.apply(this,arguments);};}
EV_SHOWN.push("kid","cny","val");
/* an event that was opened is played from Settings from then on, like the older ones */
{const _c=codeContentHTML;codeContentHTML=function(){const h=_c.apply(this,arguments),B=Object.keys(FEV).filter(k=>fevOf(G,k)||(fevDev()&&!liveEvOff())).map(k=>`<button class="btn sm" data-act="fevgo" data-v="${k}">${FEV[k].n} ▸</button>`).join("");if(!B)return h;
  return h?h.replace('<span class="obtns">',`<span class="obtns">${B}`):`<div class="set"><span><b>イベント</b><small>いつでも遊べます</small></span><span class="obtns">${B}</span></div>`;};}
Object.assign(ACT,{fevgo:d=>{AU.sfx&&AU.sfx("gift");UI.modal=null;fevOpen(d.v);}});
/* ---------- festival clothes in the talks: look "kid", "dino", "cny", "val" ---------- */
function festArt(id,look,mood){if(!/^(kid|dino|cny|val)$/.test(look||""))return null;const five=THAI_IDS.includes(id);if(id==="coach")return look==="cny"?"coach_cny":look==="val"?null:"coach_dino";
  if(id==="pailin")return look==="cny"?"pailin_cny":null;if(id==="prod_B")return look==="cny"?"npc_baiyok_cny":null;if(!five)return null;return `${id}_${look}${look==="val"&&/^(shy|flustered|surprised|pout|sad)$/.test(mood||"")?"_fl":""}`;}
/* read by stand() in ui.js */
/* k, dy, height — measured against the five fighting portraits; the seven-year-olds stand lower and a little smaller */
Object.assign(STAND_SCALE,{kati_kid:[.8,-.027,1536],mali_kid:[.79,-.012,1536],rin_kid:[.8,-.034,1536],ploy_kid:[.78,-.008,1536],fah_kid:[.76,-.02,1536],kati_dino:[1.1,-.004,1536],mali_dino:[1.03,-.082,1536],rin_dino:[1.15,.006,1536],ploy_dino:[1.13,.032,1536],fah_dino:[.98,-.068,1536],
 kati_cny:[1.06,.022,1536],mali_cny:[1.03,.016,1536],rin_cny:[1.13,.034,1536],ploy_cny:[1.08,.05,1536],fah_cny:[.98,.003,1536],kati_val:[1.045,.006,1536],kati_val_fl:[1.045,-.014,1536],mali_val:[.93,-.034,1536],mali_val_fl:[.95,-.044,1536],rin_val:[1.06,.001,1536],rin_val_fl:[1.03,-.022,1536],
 ploy_val:[1.02,.033,1536],ploy_val_fl:[1,.006,1536],fah_val:[1.03,.001,1536],fah_val_fl:[1.03,.013,1536],pailin_cny:[1.1,.032,1536],npc_baiyok_cny:[1,-.034,1536],npc_hong:[1.09,.039,1536],npc_hong_smile:[1.07,.024,1536],npc_koko:[1.1,.053,1536],npc_koko_laugh:[1.1,.055,1536],
 npc_tani_dino:[1.2,.017,1536],npc_tani_cny:[1.22,.076,1536],coach_cny:[1.15,-.002,1536],coach_dino:[1.12,-.004,1536]});
Object.assign(STANDFIT,{kati_kid:[1.7,-.8,.554],mali_kid:[1.7,-.8,.506],rin_kid:[1.7,-.8,.554],ploy_kid:[1.7,-.8,.469],fah_kid:[1.7,-.8,.555],kati_dino:[1.7,-.8,.566],mali_dino:[1.7,-.8,.505],rin_dino:[1.7,-.8,.559],ploy_dino:[1.7,-.8,.456],fah_dino:[1.7,-.8,.58],
 kati_cny:[1.7,-.8,.563],mali_cny:[1.7,-.8,.479],rin_cny:[1.7,-.8,.536],ploy_cny:[1.7,-.8,.47],fah_cny:[1.7,-.8,.531],kati_val:[1.7,-.8,.545],kati_val_fl:[1.7,-.8,.557],mali_val:[1.7,-.8,.486],mali_val_fl:[1.7,-.8,.501],rin_val:[1.7,-.8,.537],rin_val_fl:[1.7,-.8,.532],ploy_val:[1.7,-.8,.435],ploy_val_fl:[1.7,-.8,.456],fah_val:[1.7,-.8,.526],fah_val_fl:[1.7,-.8,.522],
 pailin_cny:[1.7,-.8,.484],npc_baiyok_cny:[1.7,-.8,.544],npc_hong:[1.7,-.8,.526],npc_hong_smile:[1.7,-.8,.538],npc_koko:[1.7,-.8,.517],npc_koko_laugh:[1.7,-.8,.518],npc_tani_dino:[1.7,-.8,.56],npc_tani_cny:[1.7,-.8,.514],coach_cny:[1.7,-.8,.515],coach_dino:[1.7,-.8,.532]});
Object.assign(BGIMG,{kidday:"bg_kidday.webp",kidstage:"bg_kidstage.webp",cnypoles:"bg_cny_poles.webp",cnytable:"bg_cny_table.webp",valstage:"bg_val_stage.webp",valkitchen:"bg_val_kitchen.webp"});
/* ---------- the cards of the events: never in a machine, and in the album only for whoever can win them ---------- */
const fevCard=(id,k,c,t,f,bg,q,look)=>{CARDS[id]={c,r:"SSR",ev:1,fev:k,t,q,hint:`イベント報酬：${FEV[k].n}`,bg,need:()=>false,steps:[{n:"nar",t:q,cg:f}]};CARD_ART[id]={f,at:6};};
fevCard("fev_kid","kid","kati","こどもの日の集合写真","ssr_kidday","kidday","7歳の子が五人と恐竜が一頭。みんな同時に笑っている。誰も「いち、に、さん」と言っていないのに");
fevCard("fev_cny","cny","fah","家族の食卓","ssr_cny_table","cnytable","椅子が足りなくて、練習マットを持ってきた。旧正月に帰る家のない人にも、ここには席がある");
fevCard("fev_lion","cny","kati","シリチャイジムの獅子","ssr_cny_lion","cnypoles","頭は左へ、お尻は右へ。それでも最後の柱には一緒に着いた");
/* the five evenings of Valentine: SR, they are given and not drawn, so an SSR from a machine keeps its worth */
{const Q={kati:"カティはとてもゆっくり巻く。終わったら、隣に座る口実がなくなるから",mali:"マリはいつも最初のワンタンを誰かにあげる。今夜は、返してくれる人がいた",rin:"リンの手帳には、まだ白いページが一枚ある。わざと空けてある",ploy:"プロイは「ジムから」と言った。でも、ふたの裏にはあなたの名前",fah:"チョコの大食い勝負、ファーの圧勝だった。最後の一粒で、わざと負けるまでは"},T={kati:"この手にバンテージ",mali:"最初のひとくち",rin:"まだ白いページ",ploy:"受け取って",fah:"最後のひとつ"};
 for(const c of THAI_IDS){fevCard("fev_val_"+c,"val",c,T[c],"ssr_val_"+c,"valstage",Q[c]);CARDS["fev_val_"+c].r="SR";}CARDS.fev_lion.r="SR";}
/* cardOpen() in story.js keeps them out of sight until the event is open or the card is owned */
/* Tani's two festival suits hang in her own wardrobe */
Object.assign(TANI_FITS,{dino:{n:"恐竜",own:()=>typeof G!=="undefined"&&!!(G&&G.ev&&G.ev.kid&&G.ev.kid.tani),pic:"npc_tani_dino",face:"npc_tani_dino_face",sheet:"tani_dino_sheet.webp",say:"二着買うと安いと言われたのだ。わらわは別に欲しくなかったぞ"},
 cny:{n:"旧正月",own:()=>typeof G!=="undefined"&&!!(G&&G.ev&&G.ev.cny&&G.ev.cny.tani),pic:"npc_tani_cny",face:"npc_tani_cny_face",sheet:"tani_cny_sheet.webp",say:"赤も悪くない。…だがバナナの葉のほうが美しい"}});
(()=>{const s=document.createElement("style");s.textContent=`.fevgo{position:relative;display:grid;grid-template-columns:1fr auto;align-items:end;width:100%;min-height:120px;margin:10px 0 6px;padding:12px;text-align:left;font:inherit;color:#fff;border:0;cursor:pointer;overflow:hidden;background:#2a1a30;box-shadow:0 0 0 2px #0c0818,0 0 0 4px #ffd34d,0 8px 0 2px #0c0818}.fevgo:active{translate:0 4px}
.fevgo span{position:absolute;inset:0;background:center/cover;image-rendering:auto}.fevgo span:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 35%,rgba(12,8,24,.88))}.fevgo b{position:relative;font-size:20px}.fevgo small{position:relative;color:#ffe9b0}`;document.head.appendChild(s);})();
/* …/#fest=kid: straight into the event, in a save of its own (slot "f"), so nobody has to play up to it */
function fevDemo(k){if(!FEV[k])return;UI.modal=null;toast("イベントを開いています…");Promise.all([fetch(`saves/trial4.json?v=${window.MTM_BUILD||Date.now()}`).then(r=>{if(!r.ok)throw 0;return r.json();}),festLoad()]).then(([s])=>{if(typeof I18N_FIX==="function")s=I18N_FIX(s);s=safeFix(s);if(!s)throw 0;const sv=typeof loadSave==="function"?loadSave():null;G=s;delete G.demo;G.trial=1;G.lb={off:1};G.gid="fest"+Date.now().toString(36);G.newsSeen=PATCH.id;if(sv&&sv.player)G.player={name:sv.player.name,gender:sv.player.gender};
  G.ev={};G.region=null;try{Object.assign(GHX.ghSt(G),{on:1,stage:3,shrine:1,shrineOK:1});}catch(e){}UI.slot="f";UI.title=null;UI.creator=null;UI.tab="home";UI.advCache={};try{AU.resume();}catch(e){}render();fevOpen(k);}).catch(e=>{console.error(e);toast("イベントを開けませんでした。もう一度お試しください");});}
try{const _h=window.MTM_FESTGO||((/fest=(kid|cny|val)/.exec(location.hash||"")||[])[1]);if(_h)setTimeout(()=>{if(fevDev()&&!(typeof G!=="undefined"&&G))fevDemo(_h);},900);}catch(e){}
