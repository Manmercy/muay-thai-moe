/* ================= v1.91.622 (Man, 31 Dec 2026, 12:22): "I don't really get the sponsors: what do we have to do? Can the game guide a bit more?" =================
   A deal with a condition now always says the same four things: what to do, how far we are, when they pay, and a button to the page where it is done.
   Shown on the sponsor board, on her own page, in the warning letters, and by Kru Daeng on the home page when pay day is near and it is not done. Nothing about money, weeks or conditions is changed. */
const SPG_LEFT=(G,d)=>Math.max(0,(d.abs||0)+4-gameWeek(G)); /* 0 = they pay at the end of this week */
const spgWhen=n=>n<=0?"จ่ายสิ้นสัปดาห์นี้":`อีก ${n} สัปดาห์ถึงวันจ่าย`;
/* t what to do · s the same in a few words · have/of · go: where the button leads */
function spgCamp(G,d){const D=SPB[d.k];if(!D||D.need==null)return null;const n=spbRec(G).n-(d.n0||0),o={left:SPG_LEFT(G,d),miss:d.miss||0,n:D.n};
  if(d.k==="energy")return {...o,t:"ทำคลิป ไลฟ์ หรือรับสื่อ 1 ครั้ง",s:"รอคลิปหรือไลฟ์ 1 ครั้ง",have:(G.spMedia||-99)>d.abs?1:0,of:1,go:"media"};
  if(d.k==="sportswear")return {...o,t:"แต่งค่ายให้สวยถึง 7",s:"รอค่ายสวยถึง 7",have:Math.floor(bty(G)),of:7,go:"decor"};
  if(d.k==="hotel")return {...o,t:"ไปทริปภาค 1 ครั้ง",s:"รอทริปภาค 1 ครั้ง",have:D.ok(G,d)?1:0,of:1,go:"region"};
  return {...o,t:"ชกให้ครบ 3 ไฟต์ นับทุกคนในค่าย",s:`ต้องชกอีก ${Math.max(0,3-n)} ไฟต์`,have:n,of:3,go:"fights"};}
function spgOwn(G,f,d){const D=PSP[d.k];if(!D||D.need==null)return null;const r=fRec(f),o={left:SPG_LEFT(G,d),miss:d.miss||0,n:D.n,who:f.id};
  if(d.k==="coffee"){let k=0;for(const x of f.form||[]){if(x!=="L")break;k++;}return k<2?null:{...o,t:`${f.name}แพ้มา ${k} ไฟต์ติด ต้องชนะไฟต์หน้า`,s:"ต้องชนะไฟต์หน้า",have:0,of:1,go:"fights"};}
  if(d.k==="condo")return {...o,t:`${f.name}ต้องชนะ 1 ไฟต์`,s:"ต้องชนะ 1 ไฟต์",have:r.w-(d.w0||0),of:1,go:"fights"};
  return {...o,t:`${f.name}ต้องขึ้นชก 1 ไฟต์`,s:"ต้องขึ้นชก 1 ไฟต์",have:r.n-(d.n0||0),of:1,go:"fights"};}
const spgDone=N=>!!N&&N.have>=N.of,spgBad=N=>!!N&&N.have<N.of;
const SPG_GO={media:"เลือกกิจกรรมค่าย",decor:"ไปแต่งค่าย",region:"ดูทริปภาค",fights:"ไปหาไฟต์"};
function spgRow(N){if(!N)return "";const ok=spgDone(N),h=Math.max(0,Math.min(N.of,N.have));
  return `<div class="spgd ${ok?"ok":N.miss||N.left<=1?"hot":""}"><div class="spgd-t"><small>${ok?"ทำครบแล้ว":N.miss?"ครั้งสุดท้ายก่อนถอนสัญญา":"ต้องทำก่อนวันจ่าย"}</small><b>${esc(N.t)}</b></div><b class="spgd-n num">${h}/${N.of}</b><i class="spgd-b"><i style="width:${Math.round(h/N.of*100)}%"></i></i><div class="spgd-f"><em>${spgWhen(N.left)}</em>${ok?"":`<button class="btn sm gold" data-act="spggo" data-v="${N.go}">${SPG_GO[N.go]} ▸</button>`}</div></div>`;}
/* every deal of the camp that still wants something, the nearest pay day first */
function spgOpen(G){if(!G||G.casual||!G.spb)return [];const S=spbState(G),L=(S.deals||[]).map(d=>spgCamp(G,d)),P=S.pd||{};for(const id in P){const f=G.F[id];if(f&&f.camp==="player")L.push(spgOwn(G,f,P[id]));}return L.filter(spgBad).sort((a,b)=>a.left-b.left||b.miss-a.miss);}
ACT.spggo=d=>{UI.modal=null;const v=d.v;if(v==="media"){UI.tab="home";render();ACT.campacts({});return;}if(v==="decor"){ACT.tab({v:"camp",sub:"decor"});return;}if(v==="region"&&typeof ACT.rgtravel==="function"&&G.region){ACT.rgtravel({});return;}ACT.tab({v:"fights"});};
/* Kru Daeng says it when there is still time to do it */
{const _c=coachTips;coachTips=function(){const T=_c.apply(this,arguments);try{const N=spgOpen(G)[0];if(N&&(coachOn()||arguments[0])&&(N.left<=1||N.miss)){const sh=(N.n.match(/"(.+?)"/)||[0,N.n])[1],who=N.who?G.F[N.who].name:"";T.push({p:N.left<=1?8.5:8,s:`สปอนเซอร์${who?`ของ${who}`:sh} ${N.s}`,t:`สปอนเซอร์ ${N.n}${who?` ของ${who}`:""} ${spgWhen(N.left)} ${N.t} ไม่งั้นรอบนี้ไม่จ่าย`,act:{k:"spggo",v:N.go,label:"ไปทำ"}});T.sort((a,b)=>b.p-a.p);}}catch(e){console.warn("sponsor tip",e);}return T;};}
/* a warning letter shows the same line, live; letters sent before this version find their deal by the name of the sender */
{const _l=letterHTML;letterHTML=function(m){const h=_l.apply(this,arguments);if(!m||m.kind!=="spb"||m.psp||!/^เตือน/.test(m.title||""))return h;const S=spbState(G);let N=null;if(m.who){const d=(S.pd||{})[m.who],f=G.F[m.who];if(d&&f&&PSP[d.k]&&PSP[d.k].n===m.from)N=spgOwn(G,f,d);}else{const d=(S.deals||[]).find(d=>SPB[d.k]&&SPB[d.k].n===m.from);if(d)N=spgCamp(G,d);}
  if(!N)return h;const b=`<p>${esc(m.body)}</p>`,nb=m.sg?b:`<p>รอบที่แล้วยังทำไม่ครบ ถ้ารอบหน้ายังไม่ครบ เราขอถอนสัญญา</p>`;return h.replace(b,()=>nb+spgRow(N)).replace(/<button class="btn primary" data-act="spopen">[^<]*<\/button>/,"");};}
{const _t=ACT.tipact;ACT.tipact=function(d){return d.k==="spggo"?ACT.spggo(d):_t.apply(this,arguments);};}
