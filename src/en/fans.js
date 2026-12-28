/* v1.91.567 (Man 28 Dec, "fix it": the four regions gave the camp itself nothing): a province belt brings its people to the camp.
   Two of them sign up as students if there is room, and more stop by the shop out front — it sells 4 % faster for every province won (16 belts = 64 %).
   Nothing here touches a bout, a stat or a price; the shop still sells only what is in the stockroom. */
const FAN_PCT=4,fanBelts=G=>{const B=G&&G.region&&G.region.belts;if(!B)return 0;let n=0;for(const r in B)for(const p in B[r])if(B[r][p])n++;return Math.min(16,n);};
const fanMul=G=>1+fanBelts(G)*FAN_PCT/100;
/* called when the belt is written down (region.js flush) */
function fanWin(G,dest){const R=G.region;if(!R)return;const n=students(G),add=Math.max(0,Math.min(2,studentCap(G)-n));if(add)G.stu=n+add;(R.fanQ=R.fanQ||[]).push([dest,add]);}
function fanTick(){if(typeof G==="undefined"||!G||!G.region||!(G.region.fanQ||[]).length||UI.tab!=="home"||UI.modal||UI.scene||UI.fight||UI.montage||UI.title||UI.ending||onStage())return;
  const [d,n]=G.region.fanQ.shift(),D=typeof ROAD_DEST!=="undefined"&&ROAD_DEST[d];if(!D)return;save();render();toast(n?`From ${D.name}: fans came to the camp · students +${n} · the shop sells faster`:`From ${D.name}: fans came to the camp · the shop sells faster`);AU.sfx("gift");}
if(typeof setInterval!=="undefined"&&typeof document!=="undefined")setInterval(()=>{try{fanTick();}catch(e){}},1800);
