/* ================= v1.91.622 (Man, 31 Dec 2026, 12:22): "I don't really get the sponsors: what do we have to do? Can the game guide a bit more?" =================
   A deal with a condition now always says the same four things: what to do, how far we are, when they pay, and a button to the page where it is done.
   Shown on the sponsor board, on her own page, in the warning letters, and by Kru Daeng on the home page when pay day is near and it is not done. Nothing about money, weeks or conditions is changed. */
const SPG_LEFT=(G,d)=>Math.max(0,(d.abs||0)+4-gameWeek(G)); /* 0 = they pay at the end of this week */
const spgWhen=n=>n<=0?"今週末に支払い":`あと${n}週で支払日`;
/* t what to do · s the same in a few words · have/of · go: where the button leads */
function spgCamp(G,d){const D=SPB[d.k];if(!D||D.need==null)return null;const n=spbRec(G).n-(d.n0||0),o={left:SPG_LEFT(G,d),miss:d.miss||0,n:D.n};
  if(d.k==="energy")return {...o,t:"動画・配信・取材を1回",s:"動画か配信1回が必要",have:(G.spMedia||-99)>d.abs?1:0,of:1,go:"media"};
  if(d.k==="sportswear")return {...o,t:"ジムの美しさを7まで上げる",s:"ジムの美しさ7が必要",have:Math.floor(bty(G)),of:7,go:"decor"};
  if(d.k==="hotel")return {...o,t:"遠征に1回行く",s:"遠征1回が必要",have:D.ok(G,d)?1:0,of:1,go:"region"};
  return {...o,t:"ジム全員で合計3試合出場",s:`あと ${Math.max(0,3-n)}勝`,have:n,of:3,go:"fights"};}
function spgOwn(G,f,d){const D=PSP[d.k];if(!D||D.need==null)return null;const r=fRec(f),o={left:SPG_LEFT(G,d),miss:d.miss||0,n:D.n,who:f.id};
  if(d.k==="coffee"){let k=0;for(const x of f.form||[]){if(x!=="L")break;k++;}return k<2?null:{...o,t:`${f.name} ${k}連敗中 次の試合に勝つ必要あり`,s:"次の試合に勝つ必要あり",have:0,of:1,go:"fights"};}
  if(d.k==="condo")return {...o,t:`${f.name} 1勝が必要`,s:"1勝が必要",have:r.w-(d.w0||0),of:1,go:"fights"};
  return {...o,t:`${f.name} 1試合出場が必要`,s:"1試合出場が必要",have:r.n-(d.n0||0),of:1,go:"fights"};}
const spgDone=N=>!!N&&N.have>=N.of,spgBad=N=>!!N&&N.have<N.of;
const SPG_GO={media:"活動を選ぶ",decor:"ジムを飾る",region:"遠征を見る",fights:"試合を探す"};
function spgRow(N){if(!N)return "";const ok=spgDone(N),h=Math.max(0,Math.min(N.of,N.have));
  return `<div class="spgd ${ok?"ok":N.miss||N.left<=1?"hot":""}"><div class="spgd-t"><small>${ok?"準備完了":N.miss?"契約終了前の最後のチャンス":"支払日までにやること"}</small><b>${esc(N.t)}</b></div><b class="spgd-n num">${h}/${N.of}</b><i class="spgd-b"><i style="width:${Math.round(h/N.of*100)}%"></i></i><div class="spgd-f"><em>${spgWhen(N.left)}</em>${ok?"":`<button class="btn sm gold" data-act="spggo" data-v="${N.go}">${SPG_GO[N.go]} ▸</button>`}</div></div>`;}
/* every deal of the camp that still wants something, the nearest pay day first */
function spgOpen(G){if(!G||G.casual||!G.spb)return [];const S=spbState(G),L=(S.deals||[]).map(d=>spgCamp(G,d)),P=S.pd||{};for(const id in P){const f=G.F[id];if(f&&f.camp==="player")L.push(spgOwn(G,f,P[id]));}return L.filter(spgBad).sort((a,b)=>a.left-b.left||b.miss-a.miss);}
ACT.spggo=d=>{UI.modal=null;const v=d.v;if(v==="media"){UI.tab="home";render();ACT.campacts({});return;}if(v==="decor"){ACT.tab({v:"camp",sub:"decor"});return;}if(v==="region"&&typeof ACT.rgtravel==="function"&&G.region){ACT.rgtravel({});return;}ACT.tab({v:"fights"});};
/* Kru Daeng says it when there is still time to do it */
{const _c=coachTips;coachTips=function(){const T=_c.apply(this,arguments);try{const N=spgOpen(G)[0];if(N&&(coachOn()||arguments[0])&&(N.left<=1||N.miss)){const sh=(N.n.match(/"(.+?)"/)||[0,N.n])[1],who=N.who?G.F[N.who].name:"";T.push({p:N.left<=1?8.5:8,s:`スポンサー · ${who||sh}: ${N.s}`,t:`${N.n}${who?` (${who})`:""}: ${N.t} · ${spgWhen(N.left)}`,act:{k:"spggo",v:N.go,label:"やる"}});T.sort((a,b)=>b.p-a.p);}}catch(e){console.warn("sponsor tip",e);}return T;};}
/* a warning letter shows the same line, live; letters sent before this version find their deal by the name of the sender */
{const _l=letterHTML;letterHTML=function(m){const h=_l.apply(this,arguments);if(!m||m.kind!=="spb"||m.psp||!/^เตือน/.test(m.title||""))return h;const S=spbState(G);let N=null;if(m.who){const d=(S.pd||{})[m.who],f=G.F[m.who];if(d&&f&&PSP[d.k]&&PSP[d.k].n===m.from)N=spgOwn(G,f,d);}else{const d=(S.deals||[]).find(d=>SPB[d.k]&&SPB[d.k].n===m.from);if(d)N=spgCamp(G,d);}
  if(!N)return h;const b=`<p>${esc(m.body)}</p>`,nb=m.sg?b:`<p>前回は未達成でした。次回も未達成なら契約を終了します</p>`;return h.replace(b,()=>nb+spgRow(N)).replace(/<button class="btn primary" data-act="spopen">[^<]*<\/button>/,"");};}
{const _t=ACT.tipact;ACT.tipact=function(d){return d.k==="spggo"?ACT.spggo(d):_t.apply(this,arguments);};}
