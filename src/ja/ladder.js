/* v1.91.494 (Man, 15 Dec: "a tower to climb between arcs, like Spiral Abyss" + "team combos like elemental reactions — fighters tag in one after another").
   บันไดสังเวียน — fights outside the calendar: no week passes, no fatigue, no record, nobody ages (booking.ev).
   - The ladder: 50 floors, each with its own ring rule; every 5th floor is a 3-on-3 relay. First clears pay star shards; floors 15 / 30 / 50 pay outfits and titles.
   - The league (v1.91.517, Man: too close to Grandpa's dream, make it an event): 12 stages, weeks 26–29 of every year from year 2, invited by letter, 1–3 stars a floor, star chests at 12 / 24 / 36.
   - The relay: our three against their three, one at a time; the winner stays in with what is left of her health.
     Tagging in after a team-mate of another style sets off a style combo (the fight-style "reaction"); sparring partners hand over with a bonus.
   Hidden behind upgOn() (arcs.js). Numbers wait for Man's approval. */
TIER.ladder={name:"リングラダー",win:0,lose:0,rep:0,off:1};
TIER.mleague={name:"マスターリーグ",win:0,lose:0,rep:0,off:1};
const LAD_FLOORS=50,LAD_RELAY_EVERY=5,LAD_M_FLOORS=12;
/* ring rules: fx applies to both corners, me to ours, foe to theirs */
const LAD_RULES={
 normal:{n:"標準リング",d:"通常ルール、特別なことはなし",ic:"🥊"},
 rain:{n:"雨の中のリング",d:"床が滑る。キックが弱まり、回避が難しくなる",ic:"🌧️",fx:{dmg:{kick:-.08},evade:-.01}},
 elbow:{n:"ヒジの夜",d:"ヒジ威力 +12%",ic:"💥",fx:{dmg:{elbow:.12}}},
 noelbow:{n:"ヒジ禁止",d:"ヒジの威力が半分。ほかの武器に頼るしかない",ic:"✕",fx:{dmg:{elbow:-.4}}},
 short:{n:"短い3ラウンド",d:"3ラウンドだけ。急いでポイントを取れ",ic:"⏱️",rounds:3},
 clinch:{n:"接近戦のリング",d:"ヒザ威力 +12%",ic:"🦵",fx:{dmg:{knee:.12}}},
 counter:{n:"カウンター名人のリング",d:"両コーナーともカウンターが鋭くなる",ic:"🛡",fx:{ctr:.025,ctrDmg:.05}},
 home:{n:"地元の熱狂",d:"相手に応援団がいて、いつもより勢いがある",ic:"📣",foe:{prep:.03,mor:.025}},
 fans:{n:"うちのファンで満員",d:"うちのジムの応援団が勢ぞろい、闘志アップ",ic:"💖",me:{prep:.025,mor:.025}},
 heavy:{n:"重いグローブ",d:"パンチ威力 +10%、ただし疲れやすい",ic:"🥊",fx:{dmg:{punch:.1},staCut:5}},
 night:{n:"薄暗いリング",d:"見えにくく、どの攻撃も外れやすい",ic:"🌙",fx:{hit:{punch:-.025,kick:-.025,knee:-.025,elbow:-.025}}}};
const LAD_RULE_KEYS=Object.keys(LAD_RULES).filter(k=>k!=="normal");
/* style combos (the "reactions"): the style that just fought → the style tagging in */
const LAD_COMBO={
 "pressure>counter":{n:"誘ってカウンター",d:"先の選手が追い込み、次の選手がカウンターを待つ · カウンター +",fx:{ctr:.06,ctrDmg:.12}},
 "footwork>power":{n:"重い拳に隙を作る",d:"先の選手が動き回って相手の隙を作る · パンチ +15%",fx:{dmg:{punch:.15}}},
 "inside>pressure":{n:"休まずすりつぶす",d:"組み合いで相手はスタミナ切れ · 攻め込みがさらに強くなる",fx:{prep:.05},foeSta:12},
 "counter>footwork":{n:"リズムのフェイント",d:"相手はカウンターを警戒 · 回避 +",fx:{evade:.04}},
 "power>inside":{n:"打って組む",d:"パンチで相手がふらつく · ヒザとヒジ +12%",fx:{dmg:{knee:.12,elbow:.12}}},
 "pressure>inside":{n:"ロープに詰める",d:"相手は追い詰められた · クリンチで有利",fx:{dmg:{knee:.08},prep:.03}},
 "counter>power":{n:"返して、もう一発",d:"相手のリズムが崩れた · 重いパンチが入りやすい",fx:{hit:{punch:.05}}},
 "footwork>counter":{n:"回って待つ",d:"相手は追いかけて疲れた · カウンター +",fx:{ctr:.04},foeSta:8},
 "inside>power":{n:"接近戦で決める",d:"相手のガードが下がった · パンチ +10%",fx:{dmg:{punch:.1}}},
 "power>pressure":{n:"コーナーに火がつく",d:"チームの闘志が急上昇",fx:{prep:.04,mor:.04}}};
let LAD_COMBO_K=1.5;/* our side only; rivals keep the base strength */
function ladScaleFx(fx,k){if(!fx)return fx;const o={};for(const x in fx){const v=fx[x];if(typeof v==="number")o[x]=v*k;else if(v&&typeof v==="object"){o[x]={};for(const w in v)o[x][w]=v[w]*k;}}return o;}
const LAD_PARTNER={n:"相棒からのタッチ",d:"一緒にスパーしてきた仲 · 息の合い具合に応じて勢いが増す"};
let LAD_RULE=null;
const ladRng=s=>typeof mulberry32==="function"?mulberry32(s>>>0):Math.random;
function ladS(G){const L=G.ladder=G.ladder||{};L.best=L.best||0;L.paid=L.paid||{};L.m=L.m||{};return L;}
const LG_WEEKS=[26,29];
const leagueOn=G=>!!(G&&!G.casual&&typeof upgOn==="function"&&upgOn()&&(G.season||1)>=2&&G.week>=LG_WEEKS[0]&&G.week<=LG_WEEKS[1]);
const ladMonth=()=>`y${(typeof G!=="undefined"&&G&&G.season)||1}`; /* one league a year (was one a calendar month) */
function leagueMail(G){if(!leagueOn(G)||typeof addMail!=="function")return null;const S=G.season||1,m=(G.mail||[]).find(x=>x.kind==="lg"&&x.season===S);if(m||(G.flags||{}).lgMail===S)return m||null;(G.flags=G.flags||{}).lgMail=S;
  return addMail(G,{kind:"lg",from:"ムエタイ名人会",title:"マスターリーグへの招待",body:"毎年この時期、県じゅうの名人が人気ジムの腕前を見に来ます。今年は12ステージ、ルールは毎回違います。誰を出しても構いません。疲れず、週も使いません。29週目まで開催。",exp:LG_WEEKS[1]});}
function ladMS(G){const L=ladS(G),k=ladMonth();if(L.m.key!==k)L.m={key:k,stars:{},chest:{},best:0};return L.m;}
const ladStars=M=>Object.values(M.stars||{}).reduce((n,s)=>n+s,0);
/* floor setup: target strength, rule, relay or single */
/* depth (Man 17 Dec): the tower climbs through five places, ten floors each, and every tenth floor a gang boss guards the way up */
const LAD_BAND=[{to:10,n:"お寺のお祭り試合",ic:"🪷",bg:"bg_temple_dusk.webp"},{to:20,n:"市場の試合",ic:"🛒",bg:"bg_market.webp"},{to:30,n:"フェアの試合",ic:"🎟",bg:"bg_fair_fest.webp"},
 {to:40,n:"ならず者の巣",ic:"🏘",bg:"bg_gang_hideout.webp"},{to:50,n:"地下リング",ic:"🌃",bg:"bg_naka_underground.webp"}];
const LAD_GATE={10:"gang3",20:"gangsilver",30:"gang4",40:"gang5",50:"gang5"};
const ladBand=n=>LAD_BAND.find(b=>n<=b.to)||LAD_BAND[LAD_BAND.length-1];
let LAD_BG=null;
const ladGateB=fl=>fl&&fl.gate&&typeof RD_BOSS!=="undefined"?RD_BOSS.find(b=>b.id===fl.gate):null;
function ladFloor(G,n,monthly){const gate=!monthly&&LAD_GATE[n]?LAD_GATE[n]:null;const relay=!gate&&(monthly?n%4===0:n%LAD_RELAY_EVERY===0);
  const seed=monthly?[...ladMonth()].reduce((h,c)=>h*31+c.charCodeAt(0),7)+n*101:n*7919;
  const rule=n<=2&&!monthly?"normal":LAD_RULE_KEYS[Math.abs(seed)%LAD_RULE_KEYS.length];
  const t=monthly?9+n*.65:6.4+n*.25;
  return {n,relay,gate,rule:gate?"normal":rule,t:Math.min(19.6,t+(relay?.3:0)+(gate?.6:0)),seed:Math.abs(seed),monthly:!!monthly,band:monthly?null:ladBand(n)};}
/* opponents: a look borrowed from an NPC fighter, the stats set to the floor's strength */
const LAD_NAMES=["稲妻ダイヤ","満天の星","比類なき女","サファイア","ナムプン","北極星","にじ","紅玉","トーンクワーオ","ラムドゥアン","ブッサバー","チャンパー","ファーサイ","クワンジャイ","リトルダイヤ","黒バラ","アンチャン","ヒジの女王","ヒザの女王","雌獅子"];
const LAD_STY=["power","pressure","counter","footwork","inside"];
const LAD_TILT={power:{punch:1.5,power:1.5},pressure:{punch:1,elbow:1,stamina:1},counter:{counter:2,iq:1},footwork:{foot:2,kick:1},inside:{knee:1.5,clinch:1.5}};
function ladFoe(G,fl,i){const rng=ladRng(fl.seed+i*977),t=fl.t+(i?.15*i:0),GB=ladGateB(fl),sty=GB&&GB.sty&&LAD_TILT[GB.sty]?GB.sty:LAD_STY[Math.floor(rng()*5)],a={};
  for(const [x] of ATTRS)a[x]=clamp(t+((LAD_TILT[sty]||{})[x]||0)+(rng()*1.2-.6),3,19.5);const d=t-ovr(a);for(const [x] of ATTRS)a[x]=clamp(a[x]+d,3,19.5);
  const pool=Object.values(G.F||{}).filter(f=>f&&f.camp!=="player"&&!f.canon&&f.camp!=="quest"&&!/^q_/.test(f.id));
  const src=pool.length?pool[Math.floor(rng()*pool.length)]:null,id=`q_lad_${i}`,nm=LAD_NAMES[(fl.seed+i*13)%LAD_NAMES.length]+(fl.relay?["","","",""][i]||"":"");
  const o=src?Object.assign(JSON.parse(JSON.stringify(src)),{id,name:nm,full:nm,div:"X",camp:"quest",a,potential:t+2}):baseFighter(id,{name:nm,full:nm,div:"X",camp:"quest",color:"#7a3fd0",potential:t+2,a});
  {const short=t-ovr(a);if(short>.05)o.vet=+Math.min(typeof Q_VET_MAX!=="undefined"?Q_VET_MAX:2,short).toFixed(2);}
  {const B=ladGateB(fl);if(B&&i===0){o.name=o.full=B.n;o.sprite=B.spr;o.color=B.col;o.lvl=clamp(Math.round(t-4),1,40);}}
  o.fstyle=sty;if(!o.lvl)o.lvl=clamp(Math.round(t-6),1,40);o.fatigue=0;o.morale=80;o.injury=0;o.rec={w:0,l:0,d:0};o.form=[];o.grp="ladder";G.F[id]=o;return id;}
const ladClean=G=>{for(const k of Object.keys(G.F))if(/^q_lad_/.test(k))delete G.F[k];for(const f of Object.values(G.F))if(f){delete f.__ladHp;delete f.__ladFx;delete f.__ladSta;}};
/* the fight engine hook: ring rule, carried-over health, combo bonuses */
function ladFx(S,fx){if(!fx)return;S.prep+=fx.prep||0;S.mor+=fx.mor||0;S.sk.evade+=fx.evade||0;S.sk.ctr+=fx.ctr||0;S.sk.ctrDmg+=fx.ctrDmg||0;
  for(const w in fx.dmg||{})S.sk.dmg[w]=(S.sk.dmg[w]||0)+fx.dmg[w];for(const w in fx.hit||{})S.sk.hit[w]=(S.sk.hit[w]||0)+fx.hit[w];if(fx.staCut)S.sta=Math.max(30,S.sta-fx.staCut);}
if(typeof fightSide==="function"){const o=fightSide;window.fightSide=fightSide=function(f,plan,rng){const S=o.apply(this,arguments);try{
  if(f&&f.__ladHp!=null){S.hp=Math.max(12,Math.round(S.hp0*f.__ladHp));}
  if(f&&f.__ladSta)S.sta=Math.max(30,S.sta-f.__ladSta);
  if(f&&f.__ladFx)ladFx(S,f.__ladFx);
  if(LAD_RULE){const R=LAD_RULES[LAD_RULE]||{};ladFx(S,R.fx);ladFx(S,f&&f.camp==="player"?R.me:R.foe);}}catch(e){}return S;};}
/* ---- one bout, live or simulated ---- */
function ladBout(a,b,rounds,live,tier,cb){const bk={id:"blad"+Date.now(),a,b,week:G.week,tier,rounds,ev:1,waiDone:true,bg:tier==="raid"?"bg_gang_hq.webp":(LAD_BG||"bg_naka_underground.webp"),lad:1};
  if(!live){const F=quickFight(G.F[a],G.F[b],(G.seed^0x1add)+Math.floor(Math.random()*1e6),rounds);cb(F);return;}
  openFight2(bk,()=>{cb(typeof LASTF!=="undefined"?LASTF:null);});
  /* raid rounds (Man 16 Dec): straight into the ring, no pre-fight sheet — the player picked the fighter on the raid board */
  if(tier==="raid"||tier==="dream"||tier==="evgang")setTimeout(()=>{const U=UI.fight;if(U&&U.b===bk&&U.stage==="pre")beginFight(false);},0);}
const ladWin=F=>F?(typeof dmWinFrom==="function"?dmWinFrom(F):(F.result&&F.result.win)):"B";
const ladKO=F=>!!(F&&F.result&&/KO|น็อก|TKO|ยอมแพ้|ซับ/.test(F.result.type||""));
const ladHp=(F,s)=>F&&F[s]?clamp(F[s].hp/(F[s].hp0||100),0,1):1;
/* ---- the relay: ours[] vs theirs[], winner stays in ---- */
function ladComboFor(prevF,nextF){if(!prevF||!nextF||(typeof window!=="undefined"&&window.LAD_COMBO_OFF))return null;const k=fightStyle(prevF)+">"+fightStyle(nextF);return LAD_COMBO[k]?{k,...LAD_COMBO[k]}:null;}
function ladPartner(prevF,nextF){if((typeof window!=="undefined"&&window.LAD_COMBO_OFF)||!prevF||!nextF||prevF.camp!=="player"||typeof sparRap!=="function")return 0;const line=typeof SPAR_LINE!=="undefined"&&SPAR_LINE[prevF.id]===nextF.id;
  const r=sparRap(G,prevF.id,nextF.id);if(!r&&!line)return 0;return typeof sparLv==="function"?sparLv(G,prevF.id,nextF.id)+(line?1:0):1;}
function ladRelay(ours,theirs,rounds,live,tier,done){const st={oi:0,ti:0,hp:{},log:[],prevO:null,prevT:null};
  const step=()=>{if(st.oi>=ours.length||st.ti>=theirs.length){done({win:st.ti>=theirs.length,lost:st.oi,log:st.log});return;}
    const a=ours[st.oi],b=theirs[st.ti],fa=G.F[a],fb=G.F[b];fa.__ladHp=st.hp[a]??1;fb.__ladHp=st.hp[b]??1;
    const combo=st.prevO&&st.prevO!==a?ladComboFor(G.F[st.prevO],fa):null,pl=st.prevO&&st.prevO!==a?ladPartner(G.F[st.prevO],fa):0;
    fa.__ladFx=null;fa.__ladSta=0;fb.__ladSta=0;
    if(combo||pl){const fx=combo?ladScaleFx(combo.fx,LAD_COMBO_K):{};if(pl)fx.prep=(fx.prep||0)+.025*pl;fa.__ladFx=fx;if(combo&&combo.foeSta)fb.__ladSta=Math.round(combo.foeSta*LAD_COMBO_K);}
    const tcombo=st.prevT&&st.prevT!==b?ladComboFor(G.F[st.prevT],fb):null;fb.__ladFx=tcombo?tcombo.fx:null;
    if(live&&(combo||pl))toast(`🤝 ${fa.name}がタッチで出る${combo?` · コンボ「${combo.n}"`:""}${pl?` · ${LAD_PARTNER.n} Lv.${pl}`:""}`);
    st.prevO=a;st.prevT=b;
    ladBout(a,b,rounds,live,tier,F=>{const w=ladWin(F);const row={a,b,w,combo:combo&&combo.n,tcombo:tcombo&&tcombo.n,pl,ko:ladKO(F)};st.log.push(row);
      if(w==="A"){st.hp[a]=Math.max(.15,ladHp(F,"A"));st.ti++;}else if(w==="B"){st.hp[b]=Math.max(.15,ladHp(F,"B"));st.oi++;}else{st.oi++;st.ti++;}
      if(live)setTimeout(step,50);else step();});};
  step();}
/* ---- play a floor ---- */
function ladPlay(n,monthly,picks,live){const fl=ladFloor(G,n,monthly),R=LAD_RULES[fl.rule],rounds=fl.gate?5:(R.rounds||(fl.relay?3:4)),tier=monthly?"mleague":"ladder";LAD_BG=fl.band?fl.band.bg:null;
  ladClean(G);const foes=fl.relay?[0,1,2].map(i=>ladFoe(G,fl,i)):[ladFoe(G,fl,0)];LAD_RULE=fl.rule;UI.modal=null;
  const end=res=>{LAD_RULE=null;LAD_BG=null;ladClean(G);ladResult(fl,res,picks);};
  if(fl.relay)ladRelay(picks.slice(0,3),foes,rounds,live,tier,end);
  else{const a=picks[0];G.F[a].__ladHp=1;ladBout(a,foes[0],rounds,live,tier,F=>{const w=ladWin(F);end({win:w==="A",ko:ladKO(F),hp:ladHp(F,"A"),log:[{a,b:foes[0],w,ko:ladKO(F)}]});});}
  if(!live)render();}
function ladStarsOf(fl,res){if(!res.win)return 0;if(fl.relay)return res.lost===0?3:res.lost===1?2:1;return res.ko?3:res.hp>=.5?2:1;}
const ladPay=n=>5+n; /* tower coins for a first clear (was star shards; shards now come from the tower shop and the monthly chests) */
const LAD_MILE={10:{coin:15},20:{dust:30},25:{coin:30},40:{dust:60},15:{outfit:"ladder",t:"ラダークライマーの衣装"},30:{title:"ラダークライマー"},50:{outfit:"ladgold",t:"黄金ラダー王者の衣装",title:"リングラダーの王者"}};
function ladResult(fl,res,picks){const L=ladS(G),got=[];const stars=ladStarsOf(fl,res);
  if(fl.monthly){const M=ladMS(G);const was=M.stars[fl.n]||0;if(stars>was){M.stars[fl.n]=stars;const c=(stars-was)*4;shopGain(G,"tower",c);got.push(`🌟 ${c} 星コイン`);}if(res.win)M.best=Math.max(M.best||0,fl.n);
    const tot=ladStars(M);for(const [need,dust] of [[12,30],[24,60],[36,90]])if(tot>=need&&!M.chest[need]){M.chest[need]=1;G.dust=(G.dust||0)+dust;got.push(`✦ ${dust} 星のかけら（宝箱 ${need}★)`);if(need===36){L.mTitle=L.mTitle||{};L.mTitle[M.key]=1;got.push("二つ名「今年の名人」");}}}
  else if(res.win&&fl.n>L.best){L.best=fl.n;if(!L.paid[fl.n]){L.paid[fl.n]=1;const d=ladPay(fl.n);shopGain(G,"tower",d);got.push(`🌟 ${d} 星コイン`);const m=LAD_MILE[fl.n];if(m){if(m.coin){shopGain(G,"tower",m.coin);got.push(`🌟 +${m.coin} 階ボーナス ${fl.n}`);}if(m.dust){G.dust=(G.dust||0)+m.dust;got.push(`✦ ${m.dust} 星のかけら（階 ${fl.n})`);}if(m.t)got.push(m.t);if(m.title){L.title=m.title;got.push(`二つ名「${m.title}”`);}}}}
  try{save();}catch(e){}
  UI.modal={type:"ladres",fl,res,stars,got,picks};render();if(res.win)try{AU.sfx&&AU.sfx("level");}catch(e){}}
/* ---- windows ---- */
const ladOvr=f=>Math.round(ovr(f.a)*10)/10;
function ladRoster(){return Object.values(G.F).filter(f=>f&&f.camp==="player"&&!(f.injury>0)&&!(typeof isAway==="function"&&isAway(G,f.id)));}
function ladFloorCard(fl){const R=LAD_RULES[fl.rule],B=ladGateB(fl);
  if(B)return `<div class="ladfl gate" style="--gc:${B.col}"><span class="ladn">階 ${fl.n}</span><img class="ladgate" src="a/${B.img}" alt="" onerror="this.remove()"><span class="ladr"><b>👑 番人：${esc(B.n)}</b><small>“${esc(B.line)}”</small></span><span class="ladk">${fl.band?`${fl.band.ic} ${esc(fl.band.n)} · `:""}🥊 シングル5ラウンド · 強さ ${fl.t.toFixed(1)}</span></div>`;
  return `<div class="ladfl${fl.relay?" relay":""}"><span class="ladn">${fl.monthly?"ステージ":"階"} ${fl.n}</span>
  <span class="ladr"><b>${R.ic} ${esc(R.n)}</b><small>${esc(R.d)}</small></span><span class="ladk">${fl.band?`${fl.band.ic} ${esc(fl.band.n)} · `:""}${fl.relay?"⚔️ 3対3リレー":"🥊 シングル"} · 強さ ${fl.t.toFixed(1)}</span></div>`;}
function ladderHTML(m){const L=ladS(G),M=ladMS(G),tab=m.tab||"tower",monthly=tab==="month";
  const n=monthly?Math.min(LAD_M_FLOORS,(m.n||Math.min(LAD_M_FLOORS,(M.best||0)+1))):Math.min(LAD_FLOORS,m.n||L.best+1),fl=ladFloor(G,n,monthly),need=fl.relay?3:1;
  const ros=ladRoster(),picks=(m.picks||[]).filter(id=>ros.some(f=>f.id===id)).slice(0,need);m.picks=picks; /* v1.91.504: a fighter injured since the last pick no longer stays picked */
  const done=!monthly&&L.best>=LAD_FLOORS;
  const head=monthly?`<div class="ladhead"><b>マスターリーグ</b><small>${ladStars(M)}/36 ★ · 宝箱 12★ 24★ 36★ · 最終週：${LG_WEEKS[1]}</small></div>`
    :`<div class="ladhead"><b>リングラダー</b><small>最高到達 階 ${L.best}/${LAD_FLOORS}${L.title?` · 二つ名 “${esc(L.title)}”`:""} · 週を使わない、疲れない、ケガしない</small></div>`;const shopB=typeof shopBal==="function"?`<button class="btn sm gold ladshop" data-act="shopopen" data-v="tower:ladopen:${monthly?"month":"tower"}">🌟 ${shopBal(G,"tower").toLocaleString("en-US")} · 星のショップ</button>`:"";
  const floors=monthly?`<div class="ladgrid">${Array.from({length:LAD_M_FLOORS},(_,i)=>i+1).map(k=>{const s=M.stars[k]||0,open=k<=(M.best||0)+1;return `<button class="ladcell${k===n?" on":""}${open?"":" lock"}" data-act="ladpick" data-v="${k}" ${open?"":"disabled"}><b>${k}</b><i>${"★".repeat(s)}${"☆".repeat(3-s)}</i></button>`;}).join("")}</div>`
    :`<div class="ladtrack"><i style="width:${Math.round(L.best/LAD_FLOORS*100)}%"></i></div><p class="meta">10階ごとに番人 · 15階 ラダークライマーの衣装 · 30階 二つ名 · 50階 黄金ラダー王者の衣装</p>`;
  const slot=i=>{const f=G.F[picks[i]];return `<span class="ladslot">${f?`<img src="${faceSrc(f.id,"happy")}" alt="" onerror="this.remove()"><b>${esc(f.name)}</b><small>${esc((typeof FSTYLE!=="undefined"&&FSTYLE[fightStyle(f)])||"")}</small>`:`<small>空き</small>`}</span>`;};
  const combos=fl.relay&&picks.length>1?picks.slice(1).map((id,i)=>{const c=ladComboFor(G.F[picks[i]],G.F[id]),p=ladPartner(G.F[picks[i]],G.F[id]);return c||p?`<li>🤝 ${esc(G.F[picks[i]].name)} → ${esc(G.F[id].name)}: ${c?`<b>${esc(c.n)}</b> · ${esc(c.d)}`:""}${p?` ${c?"+":""} <b>${LAD_PARTNER.n} Lv.${p}</b>`:""}</li>`:"";}).join(""):"";
  return `<div class="ladder">${typeof drS==="function"?"":`<div class="seg subtabs"><button data-act="ladtab" data-v="tower" aria-pressed="${!monthly}">🌟 リングラダー</button><button data-act="ladtab" data-v="month" aria-pressed="${monthly}">🏆 マスターリーグ</button></div>`}
    ${head}${shopB}${floors}${done?`<p class="meta center">全 ${LAD_FLOORS} 階を制覇した！</p>`:ladFloorCard(fl)}
    ${done?"":`<h3>${fl.relay?"出場順に選手を3人選ぶ":"選手を選ぶ"}</h3><div class="ladslots">${Array.from({length:need},(_,i)=>slot(i)).join(fl.relay?"<i class='ladarr'>→</i>":"")}</div>
    ${combos?`<ul class="ladcombo">${combos}</ul>`:fl.relay?`<p class="meta">スタイルをつなげてみよう。たとえばプレッシャー → カウンター待ちで、タッチのときにコンボが起きる</p>`:""}
    ${fl.relay?`<details class="ladguide"><summary>スタイルのコンボ一覧（${Object.keys(LAD_COMBO).length})</summary><ul>${Object.entries(LAD_COMBO).map(([k,c])=>{const [x,y]=k.split(">");return `<li><b>${esc(FSTYLE[x]||x)} → ${esc(FSTYLE[y]||y)}</b> “${esc(c.n)}” · ${esc(c.d)}</li>`;}).join("")}<li><b>${LAD_PARTNER.n}</b> · ${esc(LAD_PARTNER.d)}</li></ul></details>`:""}
    <div class="ladros">${ros.map(f=>{const i=picks.indexOf(f.id);return `<button class="ladf${i>=0?" on":""}" data-act="ladsel" data-v="${f.id}"><img src="${faceSrc(f.id,"happy")}" alt="" onerror="this.remove()"><b>${esc(f.name)}</b><small>${ladOvr(f)} · ${esc((typeof FSTYLE!=="undefined"&&FSTYLE[fightStyle(f)])||"")}</small>${i>=0?`<i>${i+1}</i>`:""}</button>`;}).join("")}</div>`}</div>
    <div class="mfoot">${done?"":`<button class="btn" data-act="ladgo" data-v="sim" ${picks.length<need?"disabled":""}>シミュレーション</button>${ros.length<need?`<button class="btn gold need" disabled>必要人数 ${need} 人必要 · まだそろっていない</button>`:picks.length<need?`<button class="btn gold need" disabled>あと ${need-picks.length}人</button>`:`<button class="btn gold" data-act="ladgo" data-v="live">リングへ！</button>`}`}<button class="btn primary" data-act="closeModal">閉じる</button></div>`;}
function ladResHTML(m){const {fl,res,stars,got}=m,R=LAD_RULES[fl.rule];
  const rows=(res.log||[]).map(r=>`<li class="${r.w==="A"?"w":r.w==="B"?"l":"d"}"><b>${esc((G.F[r.a]||{}).name||"うちの選手")}</b> ${r.w==="A"?"勝ち":r.w==="B"?"負け":"引き分け"}${r.ko?" （KO）":""}${r.combo?` <em class="ladcb">🤝 ${esc(r.combo)}</em>`:""}${r.pl?` <em class="ladcb pl">🤝 相棒 Lv.${r.pl}</em>`:""}${r.tcombo?` <em class="ladcb foe">⚠️ 相手のコンボ ${esc(r.tcombo)}</em>`:""}</li>`).join("");
  const nC=(res.log||[]).filter(r=>r.combo).length,nP=(res.log||[]).filter(r=>r.pl).length;const cs=fl.relay?`<p class="ladcsum${nC||nP?" on":""}">${nC||nP?`🤝 コンボ発動 ${nC}回${nP?` · 相棒のタッチ ${nP}回`:""}`:"コンボなし · スタイルがつながる順に並べてみよう（例：追い込み → カウンター）"}</p>`:"";
  return `<div class="ladres ${res.win?"win":"lose"}"><span class="ladn">${fl.monthly?`マスターリーグ · ステージ ${fl.n}`:`リングラダー · 階 ${fl.n}`}</span><h2>${res.win?(fl.monthly?"ステージクリア！":"この階をクリア！"):"まだクリアしていない"}</h2>
    <p class="ladstars">${"★".repeat(stars)}${"☆".repeat(3-stars)}</p><p class="meta">${R.ic} ${esc(R.n)}</p>${cs}${rows?`<ol class="ladlog">${rows}</ol>`:""}
    ${got.length?`<div class="ladgot">${got.map(g=>`<span>🎁 ${esc(g)}</span>`).join("")}</div>`:""}
    ${res.win?"":`<p class="meta">選手を替える、カードを整える、順番を変えてコンボを狙ってみよう</p>`}</div>
    <div class="mfoot"><button class="btn gold" data-act="ladopen" data-v="${fl.monthly?"month":"tower"}">${res.win?(fl.monthly?"次のステージ":"次の階"):"もう一度"}</button><button class="btn primary" data-act="closeModal">閉じる</button></div>`;}
UPG_MODAL.ladder=ladderHTML;UPG_MODAL.ladres=ladResHTML;
/* entry: a card at the top of the Fights tab */
function ladEntryHTML(){if(!upgOn()||!G||G.casual)return "";const L=ladS(G),M=ladMS(G);
  return `<section class="px ladentry"><button data-act="ladopen" data-v="tower"><span class="ladei">🌟</span><span><b>リングラダー</b><small>階 ${L.best}/${LAD_FLOORS} · 週を使わない</small></span></button>
   <button data-act="ladopen" data-v="month"><span class="ladei">🏆</span><span><b>マスターリーグ</b><small>${ladStars(M)}/36 ★</small></span></button></section>`;}
/* (v1.91.494 UX pass) the Ladder card now lives in the "สนามพิเศษ" hub on the Fights tab (pvp.js) */
if(typeof ACT!=="undefined")Object.assign(ACT,{
  ladopen:d=>{UI.modal={type:"ladder",tab:(d&&d.v)||"tower",picks:(UI.ladPicks||[]).slice()};render();},
  ladtab:d=>{const m=UI.modal;if(!m)return;m.tab=d.v;m.n=0;render();},
  ladpick:d=>{const m=UI.modal;if(!m)return;m.n=+d.v;render();},
  ladsel:d=>{const m=UI.modal;if(!m)return;const fl=ladFloor(G,m.tab==="month"?(m.n||Math.min(LAD_M_FLOORS,(ladMS(G).best||0)+1)):(m.n||ladS(G).best+1),m.tab==="month"),need=fl.relay?3:1;
    const P=m.picks=m.picks||[];const i=P.indexOf(d.v);if(i>=0)P.splice(i,1);else{if(P.length>=need)P.splice(need-1,1);P.push(d.v);}UI.ladPicks=P.slice();render();},
  ladgo:d=>{const m=UI.modal;if(!m)return;const monthly=m.tab==="month",n=monthly?(m.n||Math.min(LAD_M_FLOORS,(ladMS(G).best||0)+1)):(m.n||ladS(G).best+1);
    const fl=ladFloor(G,n,monthly),P=(m.picks||[]).slice(0,fl.relay?3:1);if(P.length<(fl.relay?3:1))return;ladPlay(n,monthly,P,d.v==="live");}});
/* two outfits for the ladder (pixel re-dyes like the invite ones, with an ember effect) */
if(typeof OUTFITS!=="undefined"&&upgOn())Object.assign(OUTFITS,{
  ladder:{name:"ラダークライマーの衣装",h:.07,s:.8,lm:1.05,sw:"#e8742c",fx:"ember",hint:"リングラダー15階をクリア",need:G=>((G.ladder&&G.ladder.best)||0)>=15},
  ladgold:{name:"黄金ラダー王者の衣装",h:.13,s:.85,lm:1.3,sw:"#f2c230",fx:"ember",hint:"リングラダー全50階を制覇",need:G=>((G.ladder&&G.ladder.best)||0)>=50}});
if(typeof module!=="undefined")module.exports={ladFloor,LAD_COMBO,LAD_RULES};
