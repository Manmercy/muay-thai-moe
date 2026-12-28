/* ================= v1.91.567 (Man, 28 Dec 2026): "with more fighters, does the week summary and the training summary need another design, so the whole picture is easy to see?" =================
   Measured with nine fighters on a phone: the week summary ran 1,678 px (two screens) and the training list lost its last rows. From seven fighters on:
   · the week summary says two things first — who stood out, who needs care — then shows everybody as one board of faces; a tap on a face opens her line right there
   · the training result is the same board, three across, with the same reels
   Six fighters or fewer keep the pages they know. The old, full list is still one tap away under "ดูทั้งหมด". */
const BT_N=7,btOn=()=>!!(G&&!G.casual&&roster(G).length>=BT_N);
function btRows(r){const R=roster(G),rk={},mv={};for(const d of ["A","B"]){Object.assign(rk,(r.rank&&r.rank[d])||{});Object.assign(mv,(r.move&&r.move[d])||{});}
  const S=G.season||1,C=(G.cal||[]).filter(c=>(c.season||1)===S&&c.wk===r.week);
  return R.map(f=>{const g=(r.gains||[]).find(x=>x.id===f.id),gs=Object.entries((g&&g.gains)||{}).sort((a,b)=>b[1]-a[1]),t=gs.reduce((n,x)=>n+x[1],0),b=C.find(c=>c.a===f.id),hu=(r.heartUp||[]).find(x=>x.id===f.id),tu=(r.tierUp||[]).find(x=>x.id===f.id);
    /* how much looking-after she needs, worst first: hurt, worn out, low */
    const care=f.injury?100+(f.injury.weeks||f.injury.w||1):(f.fatigue||0)>=60?50+f.fatigue/4:(f.morale||0)<45?40-(f.morale||0)/4:0;
    return {f,t,gs,rank:rk[f.id],mv:mv[f.id]||0,res:b&&b.res,ko:b&&/KO|น็อก/.test(b.type||""),hu,tu,care};});}
const btCare=x=>x.f.injury?"Injured: rest first":(x.f.fatigue||0)>=60?"Very tired: rest or train light":"Low spirits: take her out or give a gift";
function btCell(x,on){const f=x.f,up=x.mv>0,bad=x.care>=40;return `<button class="btc${on?" on":""}${bad?" bad":""}" data-act="btsel" data-v="${f.id}" aria-pressed="${!!on}">${faceImg(f,"sm")}<b>${esc(f.name)}</b><span>${x.res?`<i class="r${x.res}">${x.res==="W"?"Win":x.res==="L"?"Loss":"Draw"}</i>`:x.t>=.05?`<i class="g">+${x.t.toFixed(1)}</i>`:`<i>–</i>`}${x.rank&&x.mv?`<i class="${up?"g":"d"}">${up?"▲":"▼"}${Math.abs(x.mv)}</i>`:""}${x.hu?PIC("heart"):""}</span>${bad?`<u aria-hidden="true">!</u>`:""}</button>`;}
function btLine(x){const f=x.f,L=[];if(x.res)L.push(x.res==="W"?`Win ${x.ko?"KO":""}`:x.res==="L"?"Loss":"Draw");if(x.gs.length)L.push(x.gs.slice(0,3).filter(g=>g[1]>=.03).map(([k,v])=>`${ATTR_LABEL[k]} +${v>=.05?v.toFixed(1):v.toFixed(2)}`).join(" · "));if(x.hu)L.push(`♥ Lv.${x.hu.lv}`);if(x.tu&&TIER_BY[x.tu.to])L.push(`${TIER_BY[x.tu.to].i>TIER_BY[x.tu.from].i?"moved up to":"dropped to"} ${TIER_BY[x.tu.to].n}`);
  return `<p><b>${esc(f.name)}</b> Lv.${f.lvl}${x.rank?` · ${"Rankings"} ${x.rank}`:""}</p><p>${L.filter(Boolean).map(s=>`<span>${s}</span>`).join("")||`<span>${"Resting this week"}</span>`}</p>${x.care>=40?`<p class="bad">${btCare(x)}</p>`:""}`;}
function btReport(r){const X=btRows(r),star=[...X].sort((a,b)=>((b.res==="W")-(a.res==="W"))*50+((b.ko?1:0)-(a.ko?1:0))*5+(b.t-a.t))[0],care=[...X].sort((a,b)=>b.care-a.care)[0],need=care&&care.care>=40,sel=X.find(x=>x.f.id===UI.btSel)||(need?care:star);
  const early=(G.season||1)===1&&r.stage==="local"&&r.week<=6,two=`<div class="bttwo"><div class="btk star">${faceImg(star.f,"sm")}<span><small>Star of the week</small><b>${esc(star.f.name)}</b><em>${star.res==="W"?`${"Win"}${star.ko?"KO":""}`:`+${star.t.toFixed(1)}`}</em></span></div>
    <div class="btk ${need?"care":"ok"}">${need?faceImg(care.f,"sm"):PIC("heart")}<span><small>${need?"Needs care":"Everyone is fine"}</small><b>${need?esc(care.f.name):"Ready to go"}</b><em>${need?(care.f.injury?"Injured":(care.f.fatigue||0)>=60?"tiring":"Low spirits"):`${X.length} ${"Staff"}`}</em></span></div></div>`;
  return `<h2>Week ${r.week}</h2><div class="btrep">${typeof bustBannerHTML==="function"?bustBannerHTML():""}${two}<div class="btg" style="--n:${X.length}">${X.map(x=>btCell(x,x===sel)).join("")}</div><div class="btl" aria-live="polite">${btLine(sel)}</div>
   <p class="goal">${nextGoalText()}</p>${rgReportLine()}
   <div class="chips3"><span class="chip"><small>Students</small><b class="num pos">+${fmt(r.inc)}</b></span><span class="chip"><small>Expenses</small><b class="num neg">-${fmt(r.up+r.wg+(r.debtPay||0))}</b></span><span class="chip"><small>Cash</small><b class="num ${r.cash<0?"neg":""}">${fmt(r.cash)}</b></span></div></div>
   <details class="nbfull"><summary>Show everything</summary>${btOld(r,early)}</details>`;}
/* the page as it always was, without its own title */
let btOld=()=>"";
{const _r=reportHTML;btOld=()=>_r().replace(/^<h2>[^]*?<\/h2>/,"");reportHTML=function(){const r=G.lastReport;try{if(r&&btOn())return btReport(r);}catch(e){console.warn("bigteam",e);}return _r.apply(this,arguments);};}
/* a face opens her line in place: the page is not drawn again, so nothing jumps */
ACT.btsel=d=>{const r=G.lastReport;if(!r)return;UI.btSel=d.v;const x=btRows(r).find(q=>q.f.id===d.v),l=document.querySelector(".btl");if(!x||!l){render();return;}document.querySelectorAll(".btc").forEach(e=>{const on=e.dataset.v===d.v;e.classList.toggle("on",on);e.setAttribute("aria-pressed",on);});l.innerHTML=btLine(x);AU.sfx("ui");if(typeof mcAnim==="function"&&!bnCalm())mcAnim(l,[{translate:"0 5px",opacity:.4},{translate:"0 0",opacity:1}],{duration:180,easing:"ease-out"});};
