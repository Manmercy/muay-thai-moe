/* v1.91.494 (Man, 16 Dec: "on desktop, lay every menu out left/right like the new UI — but keep the old pixel style").
   Old UI only (html.ui2 keeps its own layout), screens 980px and wider: the five tabs become a pixel rail on the left, and the Train,
   Fights and People tabs split into a main column and a side panel that stays put while the main column scrolls.
   Home and Camp were already two columns. Phones are untouched. */
const dkOn=()=>typeof window!=="undefined"&&window.innerWidth>=980&&!document.documentElement.classList.contains("ui2")&&!(typeof G!=="undefined"&&G&&G.casual);
const dkWrap=(main,side)=>side?`<div class="dk2"><div class="dkL">${main}</div><aside class="dkR">${side}</aside></div>`:main;
/* Train: who does what this week, who is tired, the pairs, and the one confirm button */
function dkTrainSide(main){const R=roster(G);if(!R.length)return "";const P=typeof PRESETS!=="undefined"?PRESETS:{};
  const rows=R.map(f=>{const pk=f.plan&&f.plan.preset,away=typeof isAway==="function"&&isAway(G,f.id),lock=typeof trLocked==="function"&&trLocked(f);
    const st=f.injury>0?`<em class="dkbad">受伤 ${f.injury} 周</em>`:away?`<em class="dkbad">不在拳馆</em>`:lock?`<em class="dkok">✓ 已确认</em>`:`<em>未确认</em>`;
    const fat=Math.round(f.fatigue||0);
    return `<button class="dkrow" data-act="fighter" data-id="${f.id}"><img src="${faceSrc(f.id,"happy")}" alt="" onerror="this.remove()"><span><b>${esc(f.name)}</b><small>${esc((P[pk]&&P[pk].name)||"未设定菜单")}</small>${st}</span><i class="dkfat" title="疲劳 ${fat}"><u style="width:${fat}%;background:${fat>=70?"#e23b4e":fat>=45?"#e8a23a":"#4fbf7a"}"></u></i></button>`;}).join("");
  const pairs=typeof sparS==="function"?sparS(G).p:[];
  const pr=pairs.length?`<div class="dkpairs">${pairs.map(p=>`<span>${esc((G.F[p.a]||{}).name||"")} 🤝 ${esc((G.F[p.b]||{}).name||"")}</span>`).join("")}</div>`:`<p class="meta">没有对练搭档</p>`;
  const m=main.match(/<div class="trall">[\s\S]*?<\/div>/);
  return `<section class="px card dkside"><h3>本周</h3><div class="dklist">${rows}</div></section>
    <section class="px card dkside"><h3>对练搭档</h3>${pr}<button class="btn sm" data-act="tview" data-v="spar">安排对练</button></section>${m?`<div class="dkcta">${m[0]}</div>`:""}`;}
/* Fights: the 6-week schedule and the side arenas, beside the season's fights */
function dkFightSide(){let s="";try{if(typeof fightTimelineHTML==="function")s+=fightTimelineHTML();}catch(e){}
  try{if(typeof upgOn==="function"&&upgOn()&&typeof arenaOpen==="function"&&arenaOpen(G).any)s+=spHubHTML();}catch(e){}return s;}
/* People: closeness at a glance, the album and this week's free time */
function dkPeopleSide(){const L=Object.values(G.F).filter(f=>f&&f.canon&&f.met).sort((a,b)=>(b.bond||0)-(a.bond||0)).slice(0,8);
  const rows=L.map(f=>{const h=typeof heartLv==="function"?heartLv(f):{lv:0};return `<button class="dkrow" data-act="fighter" data-id="${f.id}" data-v="rel"><img src="${faceSrc(f.id,"happy")}" alt="" onerror="this.remove()"><span><b>${esc(f.name)}</b><small>亲密度 Lv.${h.lv||0}</small></span><i class="dkfat"><u style="width:${Math.min(100,Math.round((f.bond||0)))}%;background:#ff6fa3"></u></i></button>`;}).join("");
  return `<section class="px card dkside"><h3>本周空闲时间</h3><p class="dkbig">${G.freeUsed?"已使用":"剩1次"}</p><p class="meta">每周可以和1个人共度</p></section>
    <section class="px card dkside"><h3>亲密度</h3><div class="dklist">${rows}</div></section>`;}
for(const [fn,side] of [["trainHTML",dkTrainSide],["fightsHTML",dkFightSide],["peopleHTML",dkPeopleSide]]){
  const o=window[fn];if(typeof o!=="function")continue;
  window[fn]=function(){if(fn==="fightsHTML"&&dkOn()&&UI.fsub==="sp")UI.fsub="offers";const h=o.apply(this,arguments);if(!dkOn())return h;let s="";try{s=side(h);}catch(e){}return dkWrap(h,s);};}
try{trainHTML=window.trainHTML;fightsHTML=window.fightsHTML;peopleHTML=window.peopleHTML;}catch(e){}
/* the rail sits under the header: keep its top in step with the header's height */
function dkRail(){try{const hd=document.querySelector(".hud .hud-in")||document.querySelector(".hud");if(hd)document.documentElement.style.setProperty("--dk-top",Math.round(hd.getBoundingClientRect().bottom)+"px");
  document.documentElement.classList.toggle("dk",dkOn());}catch(e){}}
if(typeof render==="function"){const o=render;window.render=render=function(){const r=o.apply(this,arguments);dkRail();return r;};}
if(typeof window!=="undefined"){let was=null;window.addEventListener("resize",()=>{const on=dkOn();if(was!==null&&on!==was)try{render();}catch(e){}was=on;dkRail();});}
