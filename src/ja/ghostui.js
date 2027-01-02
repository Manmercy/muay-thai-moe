/* ================= v1.91.634 (Man, 3 Jan 2027: "bring the ghost side into today's look, make it fun") =================
   Her table, her shrine and the 3 a.m. market were lists of text in boxes. Now she sits behind the table herself: what is given lands on a plate in front of her and she answers with her face ·
   her numbers are five short columns and her moves a board of nine · Kru Daeng's notebook is a wall of ghosts that stay black until they have been met · the market is a street,
   and a ghost who made its peace stands at its own stall. No price, effect, level or line of hers is changed. */
const GX_D={tom:"体力 +12",red:"威力 +9%",jas:"回避 +4%",silk:"命中 +5%",boba:"スタミナ回復が速い",fry:"威力 +16% 回避 −3%",dew:"幽霊の小細工を防ぐ",lotus:"体力 +20 回復が速い",moon:"EXP ×2",fire:"幽霊のミス +6%",pest:"威力 +15%",shoe:"回避 +5% 回復が速い",herb:"命中 +7%",seed:"ずっと強くなる",sleep:"全員の疲労 −12",dream:"全員のやる気 +5"};
const GX_POKE=[["なぜつつく。わたしはサンドバッグではないぞ","angry"],["ひひっ、くすぐったい","smile"],["長く見つめると夢に見るぞ","angry_smile"],["…わたしの顔に何かついているか？","shy"],["このバナナの葉はわたしが自分で選んだのだぞ","smile"],["もう一度やったら、今夜おまえの夢に出るぞ","scary"]];
const gxImg=m=>{const F=TANI_FITS[taniFit()];return ASSET+(taniFit()==="base"?"npc_tani_"+m:F.pic)+".webp";};
const gxFly=()=>`<i class="gx-ff" aria-hidden="true">${Array.from({length:7},(_,i)=>`<b style="--i:${i}"></b>`).join("")}</i>`;
const gxSpr=(k,s,sil)=>`<canvas width="256" height="256" data-gh="${k}"${sil?' data-sil="1"':""} style="width:${s}px;height:${s}px" aria-hidden="true"></canvas>`;
/* her, half-length, with a face for the moment */
function gxTani(mood,say,x){const P=UI.gxP;if(P&&performance.now()<P.to){mood=P.m;say=P.t||say;}return `<button class="gx-her${P&&P.hop&&performance.now()<P.to?" hop":""}" data-act="gxpoke" aria-label="ナーン・ターニー"><span style="--cx:${taniFit()==="base"?50:taniFit()==="xmas"?58:52}%"><img src="${gxImg(mood)}" alt=""></span></button><p class="gx-say"><span>${say}</span></p>${x||""}`;}
const gxPose=(m,t,ms,hop)=>{const P=UI.gxP={m,t,to:performance.now()+(ms||2600),hop};setTimeout(()=>{if(UI.gxP===P&&UI.modal&&/^gh(shrine|mkt)$/.test(UI.modal.type)){UI.gxP=null;render();}},(ms||2600)+40);};
const gxTile=(act,k,n,d,foot,o={})=>`<button class="gx-it${o.c?" "+o.c:""}" data-act="${act}" data-v="${k}" ${o.no?"disabled":""} aria-label="${n}">${o.tag||""}<i class="gx-ic">${PIC("gn_"+k)}</i><b>${n}</b><small>${d}</small><em>${foot}</em></button>`;
const gxSh=n=>`<span class="gx-sh">${PIC("gn_shell")}${n}</span>`;

/* ---------- her table, later her shrine ---------- */
GHX.ghShrineHTML=function(){const {gnSt,gnLv,ghSlv,gnStats,GN_OFF,GN_AUTO,GH_TREE,GN_COL,GN_REL,GN_BOOK,GN_KS,GN_SHOP,GH_NAME,GH_WANDER,GH_SLV,GN,GN_LV,GN_WISH,GN_IDLE,gnAsk,gnTb,gnTk,ghCap}=GHX;
  const S=gnSt(G),t=UI.gnTab||"o",[l,x,n]=gnLv(G),lv=ghSlv(G),w=gameWeek(G),wk=S.nw==null?null:Math.max(1,S.nw-w),sulk=S.sulk===1,wn=gnAsk(S),used=S.mindW===w,hb=S.giftW!==w&&!sulk&&(S.tb||0)<ghCap(G);
  const say=sulk?"……（背を向けている）":wn?GN_WISH[wn][0]:GN_IDLE[w%GN_IDLE.length],mood=sulk?"angry":wn?"shy":S.pl.length>=3?"smile":["smile","neutral","angry_smile"][w%3];
  const pl=[0,1,2].map(i=>{const k=S.pl[i];return `<i class="gx-pl${k?"":" no"}" data-i="${i}">${k?PIC("gn_"+k):""}</i>`;}).join("");
  const st=`<div class="gx-st${lv?" shr":""}">${gxFly()}<h2>${lv?"ナーン・ターニーの祠":"バナナの木のそばの机"}</h2>${gxTani(mood,say,`<button class="btn sm gx-mind ${used||sulk?"":"gold"}" data-act="gnmind" ${used||sulk?"disabled":""}>${used?"話した":"心で話す"}</button>`)}
    <div class="gx-tb"><span>${pl}</span></div>${taniOwn().length>1?`<button class="gx-fit" data-act="tfopen">着替える</button>`:""}</div>
   <div class="gx-in"><span class="gx-lv"><b>Lv.${l}</b><i class="s2bar"><s style="width:${l>=GN_LV?100:Math.round(x/n*100)}%"></s></i></span><span>♥ <b>${S.tb||0}</b></span><span class="bun">功徳 <b>${S.merit}</b></span>${gxSh(S.sh)}</div>`;
  const tabs=s2Tabs([["o","お供えをする"],["s","腕前"],["b","幽霊帳"]],t,"gntab");let b="";
  if(t==="o"){const kn=S.wd!=null||S.kn[S.nk]||S.om&&S.om[S.nk],nm=S.wd!=null?GH_WANDER[S.wd][1]:kn?GH_NAME[S.nk]:"いったい誰だろう…";
    b=`${sulk?`<p class="gx-nt bad"><span>ナーン・ターニーはすねています。まず功徳を <b>45</b> まで積みましょう</span></p>`:wk==null?"":`<div class="gx-nt">${gxSpr(S.nk||"krasue",62,!kn)}<span><small>次の幽霊の夜</small><b>${nm}</b></span><em><b>${wk}</b><small>週</small></em></div>`}
     <div class="gx-g">${Object.keys(GN_OFF).filter(k=>!GN_OFF[k].s||S.it[k]||S.pl.includes(k)).map(k=>{const o=GN_OFF[k],h=S.it[k]||0,on=S.pl.includes(k),want=wn===k&&!on,no=on||S.pl.length>=3&&wn!==k||(o.s?!h:G.cash<o.c);
       return gxTile("gnoff",k,o.n,GX_D[k]||o.d,on?"お供え済み":o.s?`所持 ${h}`:fmt(o.c),{no,c:(on?"on":"")+(want?" want":""),tag:want?`<u class="gx-hr">ほしい</u>`:hb&&!no&&gnTb(k)>0?`<u class="gx-hr">♥+${gnTb(k)}</u>`:""});}).join("")}</div>`;}
  else if(t==="s"){const a=gnStats(G)||{},T=gnTk(G),nx=GH_SLV[lv+1],A=[["パンチ",a.punch||0],["キック",a.kick||0],["膝・肘",((a.knee||0)+(a.elbow||0))/2],["ガード",((a.guard||0)+(a.counter||0))/2],["タフさ",((a.stamina||0)+(a.dur||0))/2]],nxm=GN_AUTO.find(([k])=>!T[k]),pk=UI.gxM||(nxm&&nxm[0])||"leaf1",pm=GH_TREE.find(q=>q.k===pk),pl=(GN_AUTO.find(q=>q[0]===pk)||[])[1];
    b=`<div class="gx-col">${A.map(([k,v])=>`<span><b class="num">${v.toFixed(1)}</b><i><s style="height:${Math.min(100,v*5)}%"></s></i><small>${k.replace("/","/<wbr>")}</small></span>`).join("")}</div>
     ${lv?`<div class="gx-up"><img src="${ASSET}camp/shrine_tanee.webp" alt=""><span><b>祠 Lv.${lv}</b>${cuPips(lv,5)}</span>${nx?`<button class="btn sm gold" data-act="ghslvup" ${G.cash<nx.c?"disabled":""}>強化 ${fmt(nx.c)}</button>`:`<em>最大</em>`}</div>`:""}
     <div class="gx-mv">${[["バナナの木","seed"],["露","dew"],["幽霊退治","sleep"]].map(([h,ic])=>`<h4><i>${PIC("gn_"+ic)}</i>${h}</h4>`).join("")}${[1,2,3].map(r=>["leaf","dew","ex"].map(c=>{const k=c+r,m=GH_TREE.find(q=>q.k===k),at=GN_AUTO.find(q=>q[0]===k)[1],on=!!T[k];return `<button class="${on?"on":""}${pk===k?" sel":""}" data-act="gxmove" data-v="${k}" aria-pressed="${pk===k}"><b>${m.n}</b><small>${on?"入手済み":`Lv.${at}`}</small></button>`;}).join("")).join("")}</div>
     <p class="gx-ln"><b>${pm.n}</b>${T[pk]?"":` <em>Lv.${pl}</em>`}<br>${pm.d}</p>`;}
  else{const bs=!!S.bw,C=["tani",...GN_KS,"boss"],sel=UI.gxB||"tani",seen=k=>k==="tani"||k==="boss"&&(S.bn||0)>0||!!(S.kn[k]||S.om&&S.om[k]),col=[...GN_COL,...Object.keys(GN_REL)],have=col.filter(k=>S.it[k]).length,c=UI.gxC&&S.it[UI.gxC]?UI.gxC:null;
    b=`<div class="gx-bk">${C.map(k=>{const on=seen(k),w3=Math.min(3,S.kn[k]||0);return `<button class="${on?"":"no"}${sel===k&&!c?" sel":""}${S.fr[k]?" fr":""}" data-act="gxbook" data-v="${k}" aria-pressed="${sel===k}">${k==="tani"?`<img src="${ASSET}${TANI_FITS[taniFit()].face}.webp" alt="">`:gxSpr(k==="boss"?"boss_"+["krahang","mabong","krasue","phiphong"][(S.bn||0)%4]:k,82,!on)}<b>${k==="boss"?on?"大物":"???":on?GH_NAME[k]:"???"}</b><small>${k==="tani"?"土地の主":k==="boss"?`撃破 ${S.bw||0}`:S.fr[k]?"もう友だち":cuPips(w3,3)}</small></button>`;}).join("")}</div>
     <div class="gx-ln">${c?`<b>${GN_SHOP[c]?GN_SHOP[c].n:GN_REL[c]}</b><br>${GN_SHOP[c]?GN_SHOP[c].d:"安居明けの夜の大物から手に入る"}`:sel==="boss"?"<b>安居明けの夜の大物</b><br>年に一度挑んでくる。小細工は二つ、ラウンドごとに入れ替わる":!seen(sel)?"<b>???</b><br>まだ会ったことがない":`<b>${GH_NAME[sel]}</b><br>${GN_BOOK[sel][0]}<br><span>${GN_BOOK[sel][1]}</span>${S.kn[sel]&&GN[sel]?`<br><em>${GN[sel].tip}</em>`:""}`}</div>
     <h3 class="gx-h">収集品 ${have}/${col.length}</h3><div class="gx-cl">${col.map(k=>`<button class="${S.it[k]?"":"no"}${c===k?" sel":""}" data-act="gxcol" data-v="${k}" ${S.it[k]?"":"disabled"} aria-label="${S.it[k]?GN_SHOP[k]?GN_SHOP[k].n:GN_REL[k]:"未所持"}">${PIC("gn_"+k)}</button>`).join("")}</div>`;}
  return `<div class="gx">${st}${tabs}${b}</div>`;};

/* ---------- the 3 a.m. market ---------- */
XMODAL.ghmkt=()=>{const {gnSt,gnStock,gnCost,GN_OFF,GN_SHOP,GN_KS,GH_NAME,GN_HI}=GHX,S=gnSt(G),L=gnStock(S),fr=GN_KS.filter(k=>S.fr[k]);
  const sec=[["o","お供え物",L.filter(k=>GN_OFF[k]||k==="seed")],["u","ジムへの土産",L.filter(k=>GN_SHOP[k]&&GN_SHOP[k].use)],["c","コレクション",L.filter(k=>GN_SHOP[k]&&GN_SHOP[k].col)]].filter(q=>q[2].length),cur=sec.find(q=>q[0]===UI.gxMk)||sec[0]||["o","",[]];
  return {foot:false,body:`<div class="gx gx-m"><div class="gx-st mk">${gxFly()}<h2>午前三時の幽霊市</h2><span class="gx-bal">${gxSh(S.sh)}</span>${gxTani("smile",UI.gnSay||GN_HI[(S.haunts||0)%GN_HI.length])}<div class="gx-sell">${fr.map(k=>`<span>${gxSpr(k,74)}<small>${GH_NAME[k]}</small></span>`).join("")}</div></div>
   ${sec.length>1?s2Tabs(sec.map(([k,t,A])=>[k,`${t} ${A.length}`]),cur[0],"gxmk"):""}
   <div class="gx-g">${cur[2].map(k=>{const o=GN_OFF[k]||GN_SHOP[k],c=gnCost(S,k),h=S.it[k]||0;return gxTile("gnbuy",k,o.n,GX_D[k]||o.d,gxSh(c),{no:S.sh<c,c:S.sh<c?"":"can",tag:h&&!o.col?`<u class="gx-hv">所持 ${h}</u>`:""});}).join("")||`<p class="meta">今夜はもう売り切れです</p>`}</div>
   <button class="btn primary gnbye" data-act="gnbye">鶏が鳴いた。寝に戻る</button></div>`};};

/* ---------- what answers a tap ---------- */
function gxThrow(sel,to){const a=document.querySelector(sel);if(!a||JUICE_RM())return ()=>{};const r=a.getBoundingClientRect(),h=a.innerHTML;return ()=>{const q=document.querySelector(to);if(!q)return;const z=q.getBoundingClientRect(),e=document.createElement("i");e.className="gx-fl";e.innerHTML=h;e.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.appendChild(e);q.classList.add("wait");
  const dx=z.left+z.width/2-r.left-r.width/2,dy=z.top+z.height/2-r.top-r.height/2;const an=e.animate([{transform:"none"},{transform:`translate(${dx*.5}px,${Math.min(dy*.5,0)-46}px) scale(1.25) rotate(-14deg)`,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.9)`}],{duration:430,easing:"cubic-bezier(.3,.1,.5,1)"});an.onfinish=an.oncancel=()=>{e.remove();q.classList.remove("wait");q.classList.add("land");try{AU.sfx("whthud");}catch(x){}};};}
Object.assign(ACT,{gxpoke:()=>{const i=UI.gxPk=((UI.gxPk??-1)+1)%GX_POKE.length,S=GHX.gnSt(G);if(S.sulk===1)return;try{AU.sfx("choose");}catch(e){}gxPose(GX_POKE[i][1],GX_POKE[i][0],2200,1);render();},
 gxmove:d=>{UI.gxM=d.v;AU.sfx("ui");render();},gxbook:d=>{UI.gxB=d.v;UI.gxC=null;AU.sfx("ui");render();},gxcol:d=>{UI.gxC=UI.gxC===d.v?null:d.v;AU.sfx("ui");render();},gxmk:d=>{UI.gxMk=d.v;AU.sfx("ui");render();}});
{const o=ACT.gnoff;ACT.gnoff=d=>{const S=GHX.gnSt(G),n=S.pl.length,tb=S.tb||0,wish=GHX.gnAsk(S)===d.v,fly=gxThrow(`.gx-it[data-v="${d.v}"] .gx-ic`,`.gx-pl[data-i="${Math.min(n,2)}"]`),say=[],_t=toast;
   toast=function(x){const m=/“([\s\S]+?)”/.exec(String(x));if(m)say.push(m[1]);else _t.apply(this,arguments);};try{o(d);}finally{toast=_t;} /* she says it herself now, no note on top of her face */
   if(S.pl.length===n&&!wish)return;
   gxPose(wish?"shy":"smile",say[say.length-1]||["ありがとう。おまえが寝ている間に食べるとしよう","そこに置いておけ。ちょうど手が届く","うむ…見る目があるな"][n%3],3200,1);render();fly();
   const up=(S.tb||0)-tb;if(up>0&&!JUICE_RM()){const h=document.querySelector(".gx-her");if(h){const e=document.createElement("b");e.className="gx-hp";e.textContent=`♥ +${up}`;h.parentElement.appendChild(e);setTimeout(()=>e.remove(),1400);}}};
 const b=ACT.gnbuy;ACT.gnbuy=d=>{const S=GHX.gnSt(G),s=S.sh,fly=gxThrow(`.gx-it[data-v="${d.v}"] .gx-ic`,".gx-her");b(d);if(S.sh<s){gxPose("angry_smile",UI.gnSay,3000,1);render();fly();}};}
{const t=ACT.gntab;ACT.gntab=d=>{UI.gxC=null;t(d);};}
/* the small ghosts: sprites that are in nobody's camp */
const gxFoe=k=>({id:"gx_"+k,sprite:k,kind:k.replace("boss_",""),camp:"quest",grp:"ghost"});
{const _m=mountCanvases;mountCanvases=function(){const r=_m.apply(this,arguments),L=document.querySelectorAll("canvas[data-gh]");if(!L.length)return r;L.forEach((cv,i)=>{const x=cv.getContext("2d"),f=gxFoe(cv.dataset.gh);LOOPS.add(t=>{if(!cv.isConnected)return;const s=sheetFor(f);if(!s||s.complete===false||!(s.width||s.naturalWidth))return;x.clearRect(0,0,256,256);const T=t+i*640,row=Math.floor(T/2400)%4===3?"guard":"idle";drawFrame(x,s,ROW[row],Math.floor(T/(row==="idle"?260:150))%4,128,250,250,false);
   if(cv.dataset.sil){x.save();x.globalCompositeOperation="source-in";x.fillStyle="#0b1712";x.fillRect(0,0,256,256);x.restore();}});});startLoops();return r;};}
