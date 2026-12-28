/* v1.91.567 (Man 28 Dec: "one more popup for the four-region chapter: coming soon, a countdown, and what it takes to get in").
   Same family as the update popup (.wn2). Before the chapter opens it counts down and shows both ways in, with this camp's own progress;
   at zero (RG_AT in engine.js) the chapter opens by itself and the same window comes back once, saying "open now":
   a camp past Arc 3 gets its invitation there and then and one tap opens the letter; anyone else is taken to the story map, to the step they are on.
   Shows once per save, after the update popup; the locked Arc 4 card on the story map brings it back any time. */
/* RG_AT is in engine.js — change it together with RG_WHEN */
const RG_WHEN="2026年12月30日 18:00 開幕（タイ時間）";
const rsLeft=()=>Math.max(0,RG_AT-Date.now());
const rsCd=()=>{const s=Math.floor(rsLeft()/1000),p=n=>String(n).padStart(2,"0");return [String(Math.floor(s/86400)),p(Math.floor(s/3600)%24),p(Math.floor(s/60)%60),p(s%60)];};
/* chained = straight after the update popup; on its own it waits until a new camp is past its first weeks */
function rgSoonDue(chained){if(!G||G.ended||G.trial||G.region&&(!REGION_LIVE||G.region.gala))return false;if((G.rgTz||0)>=(REGION_LIVE?2:1))return false;
  if(!REGION_LIVE&&!rsLeft())return false;return !!chained||(G.season||1)>1||(G.week||1)>=4;}
function rgSoonCdHTML(){if(!rsLeft())return `<p class="rgs-w">時間です。会場を開けています、もう少しお待ちください</p>`;const v=rsCd(),L=["日","時間","分","秒"];
  return `<div class="rgs-cd noroll" data-rgcd role="timer">${v.map((x,i)=>`<span><b>${x}</b><small>${L[i]}</small></span>`).join("")}</div><p class="rgs-w">${RG_WHEN}</p>`;}
/* the camp's road to the letter: three chapters, how far each one is */
function rgSoonRoad(){if(G.casual||typeof upgOn!=="function"||!upgOn())return "";
  return `<span class="rgs-r noroll">${[1,2,3].map(n=>{const d=saArcDone(G,n),p=d?100:saArcOpen(G,n)?Math.round(saArcProg(G,n)*100):0;return `<span class="${d?"ok":""}"><em>Arc ${n}${d?" ✓":""}</em><u style="--p:${p}%"></u></span>`;}).join("")}</span>`;}
/* past Arc 3: nothing left to wait for (a camp that lent Ploy out waits for her to come home) */
const rgInvited=()=>!!(G&&!G.casual&&(G.region||regionReady(G)||G.vec&&!G.vec.legacy&&G.vec.end2));
function rgSoonHTML(m){const live=REGION_LIVE,q=typeof saArcReq==="function"&&!G.casual&&typeof upgOn==="function"&&upgOn(),V=G.vec,done=q&&saArcDone(G,3),loan=done&&V&&!V.legacy&&V.end==="loan"&&!V.end2;
  const li=(ic,t,b,x="")=>`<li><i>${PIC(ic)}</i><span><b>${t}</b><small>${b}</small>${x}</span></li>`;
  return `<div class="wnew wn2 rgs"><div class="rgs-a"><div class="rgs-h"><span>${live?"本日開幕":[..."COMING SOON"].map((c,i)=>c===" "?" ":`<i style="--i:${i}">${c}</i>`).join("")}</span><h2>四地方王座戦</h2></div>
    <figure><div class="rgs-four" role="img" aria-label="バイブア、タプティム、アリシア、チャバー">${[0,1,2,3].map(i=>`<i style="--i:${i};background-image:url(${ASSET}rg_four.webp);background-position:${(i*100/3).toFixed(3)}% 0"></i>`).join("")}</div><figcaption>${[["北部","バイブア"],["イサーン","タプティム"],["中部","アリシア"],["南部","チャバー"]].map(([r,n],i)=>`<span class="c${i}"><b>${n}</b><small>${r}</small></span>`).join("")}</figcaption></figure>
    ${live?"":rgSoonCdHTML()}</div>
    <div class="rgs-b"><h3>${live?"遊び方は2通り":"開幕後の遊び方は2通り"}</h3>
    <ul>${li("envo","自分のジムで Arc 3 をクリア",live&&rgInvited()?"คุณจบแล้ว จดหมายเชิญมาถึงค่ายแล้ว":loan?"クリア済み。プロイがジムに戻れば招待状が届きます":done?"クリア済み。招待状がジムに届きます":"勝っても負けても、招待状が届きます",done||live&&rgInvited()?"":rgSoonRoad())}
    ${li("v_glove","まだなら体験版から","タイトルの「四地方を試す」で1地方だけ遊べる。自分のジムとは別")}</ul>
    <p class="wn2f">クルー・デーンより：Lv.18以上の選手が一人いれば始められます</p></div></div>
    <div class="mfoot">${live?rgInvited()?`<button class="btn primary rgs-go" data-act="rgsoonmail">${PIC("envo")}เปิดจดหมายเชิญ ▸</button>`:`<button class="btn" data-act="rgsoontry">ลองเดโม</button>${G.casual?"":`<button class="btn primary rgs-go" data-act="rgsoonway">ดูทางไปต่อ ▸</button>`}`:`<button class="btn primary" data-act="rgsoonok">${m&&m.back?"戻る":"練習しながら待つ ▸"}</button>`}</div>`;}
if(typeof UPG_MODAL!=="undefined")UPG_MODAL.rgsoon=rgSoonHTML;
/* the locked Arc 4 card on the story map */
const rgSoonCard=()=>`${rgSoonCdHTML()}<button class="btn gold" data-act="rgsoonopen">参加条件を見る</button>`;
{const _w=maybeWhatsNew;maybeWhatsNew=function(){_w.apply(this,arguments);if(G&&!UI.modal&&!UI.scene&&rgSoonDue())UI.modal={type:"rgsoon"};};
 const seen=()=>{if(!G)return;G.rgTz=Math.max(G.rgTz||0,REGION_LIVE?2:1);};
 const _n=ACT.newsok;ACT.newsok=function(){const r=_n.apply(this,arguments);if(!UI.modal&&rgSoonDue(1)){UI.modal={type:"rgsoon"};render();}return r;};
 const _c=ACT.closeModal;ACT.closeModal=function(){if(UI.modal&&UI.modal.type==="rgsoon"){ACT.rgsoonok();return;}return _c.apply(this,arguments);};
 const _b=ACT.closeModalBg;ACT.closeModalBg=function(d,e){if(UI.modal&&UI.modal.type==="rgsoon"&&e&&e.target.classList.contains("overlay")){ACT.rgsoonok();return;}return _b.apply(this,arguments);};
 Object.assign(ACT,{rgsoonopen:()=>{UI.modal={type:"rgsoon",back:UI.modal&&UI.modal.type==="arcmap"?UI.modal:null};render();},
  rgsoonok:()=>{const b=UI.modal&&UI.modal.back;seen();UI.modal=b||null;save();render();},
  /* the invitation, now: it is written on the spot if this week's post has not brought it yet */
  rgsoonmail:()=>{seen();if(!G.region)regionStart(G);try{regionLoad().catch(()=>{});}catch(e){}const m=[...(G.mail||[])].filter(x=>x.kind==="letter"&&x.tone==="naka").sort((a,b)=>(b.season||1)*60+b.wk-(a.season||1)*60-a.wk)[0];save();AU.sfx&&AU.sfx("gift");if(m)ACT.mopen({v:m.id});else ACT.mail({});},
  /* the way there: the story map on the step this camp is at, with a line saying where it leads */
  rgsoonway:()=>{seen();save();ACT.arcmap({v:saCurArc(G),src:"rgsoon"});},
  rgsoontry:()=>{seen();save();UI.modal=null;if(typeof twGo==="function")twGo("trial");}});}
/* the clock: only the numbers on screen change, nothing is drawn again until it reaches zero */
if(typeof setInterval!=="undefined"&&typeof document!=="undefined"){const calm=()=>{try{return matchMedia("(prefers-reduced-motion:reduce)").matches;}catch(e){return true;}};
  setInterval(()=>{try{const L=document.querySelectorAll("[data-rgcd]");if(!L.length)return;if(!rsLeft()){if(!REGION_LIVE)REGION_LIVE=true;render();return;}const v=rsCd();
    L.forEach(d=>d.querySelectorAll("b").forEach((b,i)=>{if(b.textContent===v[i])return;b.textContent=v[i];if(b.animate&&!calm())b.animate([{transform:"translateY(-5px)"},{transform:"translateY(2px)"},{transform:"none"}],{duration:180,easing:"ease-out"});}));}catch(e){}},1000);}
/* a page that is open when the clock runs out: the chapter opens under the player, and the window comes up at the next quiet moment on the camp page */
if(typeof setInterval!=="undefined"&&typeof document!=="undefined"&&!REGION_LIVE)var RG_FLIP=setInterval(()=>{if(!REGION_LIVE&&rsLeft())return;REGION_LIVE=true;if(typeof G!=="undefined"&&G){if(UI.modal||UI.scene||UI.fight||UI.montage||UI.tab!=="home"||typeof onStage==="function"&&onStage())return;clearInterval(RG_FLIP);if(rgSoonDue()){UI.modal={type:"rgsoon"};try{AU.sfx("level");}catch(e){}}}else clearInterval(RG_FLIP);render();},2000);
if(typeof UPG_MODAL!=="undefined"){const o=UPG_MODAL.arcmap;if(o)UPG_MODAL.arcmap=function(){const h=o.apply(this,arguments);return UI.arcFrom==="rgsoon"&&G&&!G.region?`<div class="rgway"><img src="${faceSrc("coach")}" alt=""><p>${G.vec&&G.vec.end==="loan"&&!G.vec.end2?"รอพลอยกลับมาที่ค่ายก่อน แล้วจดหมายเชิญจะมา":"ทำด่านที่มีหมุดต่อไปจนจบ Arc 3 แล้วจดหมายเชิญศึกสี่ภาคจะมาเอง"}</p></div>${h}`:h;};}
