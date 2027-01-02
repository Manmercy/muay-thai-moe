/* ================= v1.91.634 (Man, 2–3 Jan 2027) =================
   "add more rewards and promote PvP" · "the special modes could give camp decorations too" · "the ranking page should show each player's team in their latest outfits, laid out cool and beautiful"
   Four decor sets, one a mode, all won and none sold for baht: Shadow Battles (mpv), Grandpa's dream stairs (mdr), the tag-team boss (mrd), the masters league (mlg).
   Shadow Battles get a third tab: prizes for wins that add up, and a chest a week by rank. The ranking is a podium with the real teams on it. */
const MD_PFX={bags:"bag_",gate:"gate_",vehicle:"car_",ring:"ring_"},MD_C={bags:"サンドバッグ",gate:"入口の門",vehicle:"ジムの車",ring:"リング"};
/* [mode, slot, name, stars, colour, how] */
const MD_L=[["mpv","bags","影のサンドバッグ","R","black","シャドウバトル：3勝"],["mpv","gate","影炎の門","SR","purple","シャドウバトル：20勝"],["mpv","vehicle","影のバン","SR","black","戦章の店で交換"],["mpv","ring","影のリング","SSR","black","シャドウバトル：50勝"],
 ["mdr","bags","眠る星のサンドバッグ","R","purple","夢の階段：10階を突破"],["mdr","gate","夢の階段の門","SR","gold","夢の階段：30階を突破"],["mdr","vehicle","星雲のソンテウ","SR","purple","星コインの店で交換"],
 ["mrd","bags","鬼面のサンドバッグ","R","red","タッグボス：ボスを3回倒す"],["mrd","gate","守り鬼の門","SR","green","タッグボス：ボスを10回倒す"],["mrd","vehicle","陣太鼓のピックアップ","SR","green","星コインの店で交換"],
 ["mlg","bags","鶴のサンドバッグ","R","white","マスターリーグ：一年で星12個"],["mlg","gate","翡翠の月の門","SR","white","マスターリーグ：一年で星24個"],["mlg","vehicle","翡翠の達人バン","SR","green","星コインの店で交換"]];
for(const [md,slot,name,r,col,xq] of MD_L){CAMP_DECOR[slot].items[md]={name,r,md,xq};DECOR_COL[slot]=Object.assign(DECOR_COL[slot]||{},{[md]:col});if(typeof CA_HD!=="undefined"){CA_HD[MD_PFX[slot]+md]=slot==="bags"?15:10;if(slot==="ring"){CA_HD["yard_"+md]=10;CA_RING_YARD[md]=md;}}}
const mdImg=(slot,md)=>`${ASSET}camp/${MD_PFX[slot]}${md}.webp`,mdPic=(slot,md,c)=>`<img class="md-i md-${slot}${c?" "+c:""}" src="${mdImg(slot,md)}" alt="" draggable="false">`,mdN=(slot,md)=>CAMP_DECOR[slot].items[md].name;
const mdGive=(slot,md)=>xUnlockDec(slot,md),mdUse=(slot,md)=>{G.decor=G.decor||{};G.decor[slot]=md;save();},mdOn=(slot,md)=>!!(G.decor&&G.decor[slot]===md);
/* what the three other modes owe by now; an old save gets what it has already earned */
const MD_AUTO=[["mdr","bags",G=>((G.dstair||{}).best||0)>=10],["mdr","gate",G=>((G.dstair||{}).best||0)>=30],["mrd","bags",G=>((G.raid||{}).clears||0)>=3],["mrd","gate",G=>((G.raid||{}).clears||0)>=10],
 ["mlg","bags",G=>G.ladder&&G.ladder.m&&ladStars(G.ladder.m)>=12],["mlg","gate",G=>G.ladder&&G.ladder.m&&ladStars(G.ladder.m)>=24]];
function mdCheck(G){if(!G||G.casual||G.trial||!upgOn())return;for(const [md,slot,ok] of MD_AUTO)if(!decorOwned(G,slot,md)&&ok(G)){mdGive(slot,md);(G.mdNew=G.mdNew||[]).push([slot,md]);evTrackMd("mode_decor",{k:md,slot});}}
function evTrackMd(e,o){try{window.MTM_STATS&&MTM_STATS.track(e,Object.assign({week:G.week,season:G.season||1},o));}catch(x){}}
{const _r=render;render=function(){try{if(typeof G!=="undefined"&&G&&G.F&&!UI.modal&&!UI.scene&&!UI.fight&&!UI.title&&!UI.ending&&!UI.montage&&!UI.creator&&UI.tab==="fights"){mdCheck(G);if(G.mdNew&&G.mdNew.length)UI.modal={type:"mdwon",d:G.mdNew.shift()};}}catch(e){console.warn("mode decor",e);}return _r.apply(this,arguments);};}
UPG_MODAL.mdwon=m=>{const [slot,md]=m.d;return `<div class="s2 s2won md-w"><div class="s2wp md-st">${mdPic(slot,md)}</div><h2>${mdN(slot,md)}!</h2><p class="meta">ジムの飾り · ${MD_C[slot]}</p></div><div class="mfoot"><button class="btn" data-act="closeModal">しまっておく</button><button class="btn gold" data-act="mduse" data-v="${slot}:${md}">今すぐ使う</button></div>`;};
ACT.mduse=d=>{const [slot,md]=d.v.split(":");if(!decorOwned(G,slot,md))return;mdUse(slot,md);AU.sfx("wear");toast(`${mdN(slot,md)} · ジムで使用中`);const m=UI.modal;if(m&&m.type==="pvp")render();else if(m&&m.type==="s2won")ACT.s2back({v:m.c});else if(m&&m.type==="shop")render();else ACT.closeModal();};

/* ---------- the shops ---------- */
Object.assign(PIC_G,{
 "sp_cardr":["...kkkkkkkkkkkkk....","..kBBBBBBBBBBBBBk...","..kBbbbbbbbbbbbnk...","..kBbWWWWWWWWWbnk...","..kBbWwwwwwwwWbnk...","..kBbWwwkkkwwWbnk...","..kBbWwkBBBkwWbnk...","..kBbWwkBbBkwWbnk...","..kBbWwwkkkwwWbnk...","..kBbWwkBBBkwWbnk...","..kBbWkBbbbBkWbnk...","..kBbWkBbbbBkWbnk...","..kBbWWWWWWWWWbnk...","..kBbbbbbbbbbbbnk...","..kBbbbbGGGbbbbnk...","..kBbbbbGgGbbbbnk...","..kBbbbbGGGbbbbnk...","..kBbbbbbbbbbbbnk...","..knnnnnnnnnnnnnk...","...kkkkkkkkkkkkk...."],
 "sp_cardsr":["...kkkkkkkkkkkkk....","..kPPPPPPPPPPPPPk.G.","..kPppppppppppppkGwG","..kPpGGGGGGGGGppk.G.","..kPpGwwwwwwwGppk...","..kPpGwwkkkwwGppk...","..kPpGwkPPPkwGppk...","..kPpGwkPpPkwGppk...","..kPpGwwkkkwwGppk...","..kPpGwkPPPkwGppk...","..kPpGkPpppPkGppk...","..kPpGkPpppPkGppk...","..kPpGGGGGGGGGppk...","..kPppppppppppppk...","..kPGGGpGGGpGGGpk...","..kPGgGpGgGpGgGpk...","G.kPGGGpGGGpGGGpk...","wGkPppppppppppppk...","G.kPPPPPPPPPPPPPk...","...kkkkkkkkkkkkk...."]});
const mdShop=(id,slot,md,cost)=>({id,n:mdN(slot,md),d:`ジムの飾り · ${MD_C[slot]}`,cost,once:1,dec:[slot,md],give:G=>{(G.shopOwn=G.shopOwn||{})[id]=1;mdGive(slot,md);}});
const mdCard=(id,r,cost,month)=>({id,n:`カード ${r}`,d:`獲得： ${r} カード1枚`,cost,month,card:r,give:G=>{UI.s2card=dailyCard(G,r);}});
SHOP_ITEMS.pvp.splice(2,0,mdShop("pv_car","vehicle","mpv",300),mdCard("pv_sr","SR",200,1),mdCard("pv_r","R",60,3));
SHOP_ITEMS.tower.splice(2,0,mdShop("tw_cdr","vehicle","mdr",260),mdShop("tw_crd","vehicle","mrd",260),mdShop("tw_clg","vehicle","mlg",260));

/* ---------- Shadow Battles: what wins add up to ---------- */
const PV_TR=[[3,{dec:["bags","mpv"]}],[10,{dust:60,mark:50}],[20,{dec:["gate","mpv"]}],[35,{card:"SR",mark:40}],[50,{dec:["ring","mpv"]}]],PV_LOOP=20,PV_RANK=[[1,120,"1"],[3,80,"2–3"],[10,50,"4–10"],[1e9,25,"11+"]],PV_WKN=3;
const pvWk=()=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate();};
function pvG(G){const P=pvpS(G);if(P.tw==null)P.tw=P.w||0;P.tg=P.tg||{};if(P.wk!==pvWk()){P.wk=pvWk();P.wf=0;P.wc=0;}return P;}
const pvLoopN=P=>Math.max(0,Math.floor((P.tw-50)/PV_LOOP));/* after the last prize a smaller one every twenty wins */
const pvReady=G=>{const P=pvG(G);return PV_TR.some(([n])=>P.tw>=n&&!P.tg[n])||pvLoopN(P)>(P.tl||0)||P.wf>=PV_WKN&&!P.wc;};
{const _d=pvpDone;pvpDone=function(G,o,res){const P=pvG(G);P.wf++;if(res.win)P.tw++;return _d.apply(this,arguments);};}
function pvPay(R){const got=[];if(R.dec){mdGive(...R.dec);got.push({t:mdN(...R.dec),h:mdPic(...R.dec),dec:R.dec});}if(R.mark){shopGain(G,"pvp",R.mark);got.push({t:`戦章 +${R.mark}`,h:s2Pic("sp_mark","big")});}if(R.dust){G.dust=(G.dust||0)+R.dust;got.push({t:`星のかけら +${R.dust}`,h:s2Pic("sp_dust","big")});}
  if(R.card){const c=dailyCard(G,R.card);if(c)got.push({t:CARDS[c.id].t||`カード ${R.card}`,h:pvCardPic(c.id),s:c.isNew?"新しい！":"同じカード"});}return got;}
const pvCardPic=id=>{const C=CARDS[id];return C?`<span class="md-cd"><span class="ccard pxc" data-rarity="${C.r}" style="--rc:${CARD_R[C.r].c}">${cardArtHTML(C)}<i class="rr">${C.r}</i><b class="md-cn">${C.t||""}</b></span></span>`:"";};
const pvRankOf=()=>{const D=UI.pvpTop;return D&&!D.err&&D.me?D.me.rank:null;},pvRankPay=r=>PV_RANK.find(([n])=>(r||1e9)<=n)[1];
function pvGiftHTML(P){const nx=PV_TR.find(([n])=>P.tw<n),lp=pvLoopN(P),lr=lp>(P.tl||0),last=50+(P.tl||0)*PV_LOOP,to=nx?nx[0]:last+PV_LOOP,fr=nx?(PV_TR[PV_TR.indexOf(nx)-1]||[0])[0]:last,rk=pvRankOf(),wr=P.wf>=PV_WKN&&!P.wc;
  const pic=R=>R.dec?mdPic(...R.dec):R.card?s2Pic("sp_cardsr","big"):`<span class="pvg-2">${s2Pic("sp_dust","mid")}${s2Pic("sp_mark","mid")}</span>`,nm=R=>R.dec?mdN(...R.dec):R.card?`カード ${R.card} + 戦章 ${R.mark}`:`星のかけら ${R.dust} + 戦章 ${R.mark}`;
  return `<div class="pvg-h"><b>${P.tw}</b><span>累計勝利<u class="s2bar"><s style="width:${Math.max(0,Math.min(100,Math.round((P.tw-fr)/(to-fr)*100)))}%"></s></u><small>${P.tw>=to?"受け取れる賞品があります":`あと ${to-P.tw} 勝で次の賞品`}</small></span></div>
   <div class="pvg-g">${PV_TR.map(([n,R])=>{const ok=P.tw>=n,g=P.tg[n];return `<button class="${g?"got":ok?"can":""}" data-act="pvgift" data-v="${n}" ${ok&&!g?"":"disabled"}><i>勝利 ${n}</i><span>${pic(R)}</span><b>${nm(R)}</b><em>${g?"受け取り済み":ok?"受け取る":`${P.tw}/${n}`}</em></button>`;}).join("")}
    <button class="${lr?"can":""}" data-act="pvgift" data-v="loop" ${lr?"":"disabled"}><i>さらに ${PV_LOOP}</i><span>${s2Pic("sp_cardr","big")}</span><b>Rカード + 戦章40</b><em>${lr?"受け取る":P.tw<50?"50勝のあと":`${P.tw}/${last+PV_LOOP}`}</em></button></div>
   <div class="pvg-w${wr?" can":""}"><div><b>週間順位の宝箱</b><small>${P.wc?"受け取り済み · 次は月曜日":P.wf>=PV_WKN?rk?`現在の順位 ${rk}`:"開けられます":`あと ${PV_WKN-P.wf} 試合、今週中に闘えば開けられる`}</small></div><div class="pvg-r">${PV_RANK.map(([n,v,t],i)=>`<span class="r${i+1}${rk&&pvRankPay(rk)===v?" me":""}"><small>順位 ${t}</small><b>${s2Pic("sp_mark")}${v}</b></span>`).join("")}</div>${P.wc?"":`<button class="btn ${wr?"gold":""}" data-act="pvgift" data-v="week" ${wr?"":"disabled"}>${s2Pic(wr?"sp_chestx":"sp_chest")}${wr?`宝箱を開ける +${pvRankPay(rk)}`:"宝箱を開ける"}</button>`}</div>`;}
UPG_MODAL.pvgot=m=>`<div class="s2 s2won md-w"><div class="s2wp${m.got[0].dec?" md-st":""}">${m.got.map(x=>x.h).join("")}</div><h2>${m.got.map(x=>esc(x.t)).join(" · ")}</h2>${m.got.some(x=>x.s)?`<p class="meta">${m.got.filter(x=>x.s).map(x=>x.s).join("")}</p>`:m.got[0].dec?`<p class="meta">ジムの飾り · ${MD_C[m.got[0].dec[0]]}</p>`:""}</div><div class="mfoot"><button class="btn${m.got[0].dec?"":" gold"}" data-act="pvpopen" data-v="gift">${m.got[0].dec?"しまっておく":"いいね"}</button>${m.got[0].dec?`<button class="btn gold" data-act="pvuse" data-v="${m.got[0].dec.join(":")}">今すぐ使う</button>`:""}</div>`;
Object.assign(ACT,{pvgift:d=>{const P=pvG(G);let R=null;if(d.v==="week"){if(P.wf<PV_WKN||P.wc)return;P.wc=1;R={mark:pvRankPay(pvRankOf())};}else if(d.v==="loop"){if(pvLoopN(P)<=(P.tl||0))return;P.tl=(P.tl||0)+1;R={card:"R",mark:40};}else{const T=PV_TR.find(x=>x[0]===+d.v);if(!T||P.tw<T[0]||P.tg[T[0]])return;P.tg[T[0]]=1;R=T[1];}
   const got=pvPay(R);evTrackMd("pvp_gift",{k:d.v,wins:P.tw,rank:pvRankOf()});save();UI.modal={type:"pvgot",got};render();AU.sfx("level");if(typeof grConf==="function"&&!JUICE_RM())setTimeout(()=>{const e=document.querySelector(".s2wp");if(e){const r=e.getBoundingClientRect();grConf(r.left+r.width/2,r.top+r.height/2,34);}},120);},
 pvuse:d=>{const [slot,md]=d.v.split(":");mdUse(slot,md);AU.sfx("wear");toast(`${mdN(slot,md)} · ジムで使用中`);ACT.pvpopen({v:"gift"});}});

/* ---------- the ranking: a podium with the teams on it ---------- */
const PVT_ID=["kati","mali","rin","ploy","fah","pailin","baiyok","baibua","tabtim","alicia","chaba"];
/* drawn from her own sheet in the outfit her camp gave her, whether or not she has joined this save */
function pvFig(m,live,nm){const id=m&&m.id,ok=PVT_ID.includes(id);return `<canvas class="pvsp${ok?"":" sil"}" width="176" height="176" data-pvo="${ok?id:S2_SIL[hashStr(nm||"")%S2_SIL.length]}" data-fit="${ok?pvpOut(m.o):"base"}"${live&&ok?' data-live="1"':""} aria-hidden="true"></canvas>`;}
{const _m=mountCanvases;mountCanvases=function(){const r=_m.apply(this,arguments);document.querySelectorAll("canvas[data-pvo]").forEach((cv,i)=>{const x=cv.getContext("2d"),f={id:"pvo_"+cv.dataset.pvo,canon:false,sprite:cv.dataset.pvo,pvo:cv.dataset.fit},live=cv.dataset.live,sil=cv.classList.contains("sil"),W=cv.width;let lt=-999;
  LOOPS.add(t=>{if(!cv.isConnected)return;if(t-lt<(live?40:300))return;lt=t;const s=sheetFor(f);if(!s||s.complete===false||!(s.width||s.naturalWidth))return;const T=t+i*410;x.clearRect(0,0,W,W);x.imageSmoothingEnabled=true;drawFrame(x,s,ROW.guard,live?Math.floor(T/150)%4:0,W/2,W*.95,W*.95,false);if(sil){x.save();x.globalCompositeOperation="source-in";x.fillStyle="#0a0714";x.fillRect(0,0,W,W);x.restore();}});});return r;};}
/* the strongest stands in the middle, in front */
const pvTm=(x,live)=>{const T=(x.team&&x.team.length?x.team:[{},{},{}]).slice(0,3),o=T.length===3?[T[1],T[0],T[2]]:T;return `<span class="pvt-tm n${T.length}">${o.map((m,i)=>pvFig(m,live,x.name+i)).join("")}</span>`;};
const PV_CROWN=`<i class="pvt-cr"><svg viewBox="0 0 11 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="#1a1026" d="M0 0h2v1h1v1h1V1h1V0h1v1h1v1h1V1h1V0h2v8H0z"/><path fill="#ffd34d" d="M1 1h1v1h1v1h1V2h1V1h1v1h1v1h1V2h1V1h1v5H1z"/><path fill="#fff2a8" d="M1 1h1v3H1zM5 1h1v2H5z"/><path fill="#e0455e" d="M3 4h1v1H3zM7 4h1v1H7z"/><path fill="#7fe0ff" d="M5 4h1v1H5z"/></svg></i>`;
function pvTopHTML(){const D=UI.pvpTop,P=pvpS(G);if(!D)return `<div class="pvt-st ld"><p>全ジムをリングに呼んでいます…</p></div>`;if(D.err)return `<div class="pvt-st ld"><p>順位を読み込めません。もう一度お試しください</p></div>`;const mr=D.me&&D.me.rank,T=(D.top||[]).map((x,i)=>mr===i+1&&!(x.team&&x.team.length)?{...x,team:pvpTeam(G).map(f=>({id:f.id,o:f.outfit||"base",lv:f.lvl||1}))}:x);D.top=T;if(!T.length)return `<div class="pvt-st ld"><p>まだ順位に載ったジムがない</p></div>`;
  const me=D.me&&D.me.rank,pil=i=>{const x=T[i];return x?`<button class="pvt-c p${i+1}${me===i+1?" me":""}" data-act="pvteam" data-v="${i}" aria-label="順位 ${i+1} ${esc(x.name)}">${pvTm(x,1)}${i?"":PV_CROWN}<span class="pvt-pl"><i>${i+1}</i><b>${esc(x.name)}</b><em>${s2N(x.r)}</em></span></button>`:`<span class="pvt-c p${i+1}"></span>`;};
  const up=me>1&&T[Math.min(me,T.length+1)-2],gap=up&&me<=T.length+1?Math.max(1,up.r-(D.me.r??P.r)+1):0;
  return `<div class="pvt-st"><u class="pvt-li a"></u><u class="pvt-li b"></u>${pil(1)}${pil(0)}${pil(2)}</div>
   ${T.length>3?`<ol class="pvt-l">${T.slice(3).map((x,i)=>`<li class="${me===i+4?"me":""}"><button data-act="pvteam" data-v="${i+3}"><b>${i+4}</b>${pvTm(x,0)}<span>${esc(x.name)}</span><em>${s2N(x.r)}</em></button></li>`).join("")}</ol>`:""}
   <div class="pvt-me">${pvTm({name:"me",team:pvpTeam(G).map(f=>({id:f.id,o:f.outfit||"base"}))},0)}<span><b>${me?`うちの順位 ${me}`:"うちのジムはまだ順位がない"}</b><small>${me===1?"どのジムもうちを追っている":gap?`あと ${gap} 点で追い抜ける相手： ${esc(up.name)}`:me?`全体 ${D.n} ジム中`:"一試合すれば順位に載ります"}</small></span><em>${s2N((D.me&&D.me.r)??P.r)}</em></div>`;}
/* one camp, up close: who they are and what they wear */
UPG_MODAL.pvteam=m=>{const x=UI.pvpTop&&UI.pvpTop.top&&UI.pvpTop.top[m.i];if(!x)return `<div class="mfoot"><button class="btn primary" data-act="pvpopen" data-v="top">戻る</button></div>`;const T=(x.team||[]).slice(0,3);
  return `<div class="s2 pvm"><div class="s2h"><h2>${esc(x.name)}</h2></div><div class="pvm-st r${Math.min(4,m.i+1)}"><u class="pvt-li a"></u><u class="pvt-li b"></u><i class="pvm-n">${m.i+1}</i><div>${(T.length?T:[{},{},{}]).map((t,j)=>pvFig(t,1,x.name+j)).join("")}</div></div>
   ${T.length?`<ul class="pvm-l">${T.map(t=>{const f=G.F[t.id],o=pvpOut(t.o);return `<li><b>${f?esc(f.name):"???"}</b><small>${o==="base"?"専用コスチューム":esc((OUTFITS[o]||{}).name||{xmas:"クリスマス衣装",xfun:"特別衣装"}[o]||"専用コスチューム")}</small>${t.lv?`<em>Lv.${t.lv}</em>`:""}</li>`;}).join("")}</ul>`:""}
   <div class="pvm-s"><span><small>レート</small><b>${s2N(x.r)}</b></span><span><small>勝</small><b>${x.w|0}</b></span><span><small>敗</small><b>${x.l|0}</b></span></div></div><div class="mfoot"><button class="btn primary" data-act="pvpopen" data-v="top">順位に戻る</button></div>`;};
ACT.pvteam=d=>{UI.modal={type:"pvteam",i:+d.v};AU.sfx("ui");render();};
/* the board keeps its answer for a minute, so coming back from a team does not blink; our own team goes up first if anybody changed clothes */
const pvSig=()=>pvpTeam(G).map(f=>f.id+":"+(f.outfit||"base")).join();
{const _l=pvpTopLoad;let at=0;pvpTopLoad=function(){const D=UI.pvpTop,P=pvpS(G);if(D&&!D.err&&Date.now()-at<6e4&&P.sig===pvSig())return;const go=()=>{at=Date.now();_l();};if(P.sig!==pvSig()&&pvpNet()&&(P.w||P.l)){const s=pvSig();UI.pvpTop=null;pvpUpload(G).then(j=>{if(j)P.sig=s;go();},go);}else go();};
 const _u=pvpUpload;pvpUpload=function(G){const s=pvSig(),P=pvpS(G);return _u.apply(this,arguments).then(j=>{if(j)P.sig=s;return j;});};
 const _f=pvpFind;pvpFind=function(G){const P=pvpS(G);if(P.sig!==pvSig())P.up=0;return _f.apply(this,arguments);};
 const _t=ACT.pvptab;ACT.pvptab=d=>{_t(d);if(d.v==="gift")pvpTopLoad();};const _o=ACT.pvpopen;ACT.pvpopen=d=>{_o(d);if(d&&d.v==="gift"&&UI.modal&&UI.modal.type==="pvp")pvpTopLoad();};}
/* a yellow mark on the way in while something is waiting */
{const _s=spDot;spDot=function(G){return _s.apply(this,arguments)||(arenaOpen(G).pvp&&pvReady(G));};
 const _h=spHubHTML;spHubHTML=function(){const h=_h.apply(this,arguments);try{return pvReady(G)?h.replace(/(data-act="pvpopen" data-v=")fight("[^>]*>)/,"$1gift$2<i class=\"cu-dot\" aria-label=\"受け取れる賞品があります\"></i>"):h;}catch(e){return h;}};}
