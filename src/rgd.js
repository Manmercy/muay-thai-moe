/* v1.91.235 (Man): the four regional champions get as much to say as the five heroines — twenty more chats each, two more heart
   scenes (closeness 30 and 85, around the 40/55/70 ones), seven chapters of their own (a lover, or a close friend at 60, while
   she trains with us), four festivals and three anniversaries as a lover, and five more cards. Ships with region.js. */
const rgdF=(G,c)=>G&&G.F&&G.F[c];
const rgdIn=(G,c)=>!!G.region&&!!rgdF(G,c)&&rgdF(G,c).camp==="player"&&!isAway(G,c);
const rgdL=(G,c)=>!!(G.region&&G.region.lov&&G.region.lov[c]!=null&&rgdF(G,c));
const rgdLW=(G,c)=>rgdL(G,c)?gameWeek(G)-G.region.lov[c]:-1;
const rgdGap=G=>gameWeek(G)-(G.rgdAbs??-99)>=2&&gameWeek(G)-(G.xlHeartAbs??-99)>=2;
const rgdMark=G=>{G.rgdAbs=gameWeek(G);};
const rgdS=c=>(f,t)=>({n:c,f,l:"casual",t});
const rgdN=t=>({n:"nar",t});
const rgdC=(c,t,n,then)=>({t,fx:G=>add(G,c,"bond",n),then});
const rgdBond=(G,c,n)=>{add(G,c,"bond",n);return [{n:"nar",t:`ความสนิทกับ${G.F[c].name} +${n}`}];};
const rgdYL=(G,c,a,b)=>rgdL(G,c)?a:b;
const RGD_FEST_WK={sports:[25],loy:[27],newyear:[33],songkran:[48],salak:[20,8],kathin:[25,9],cny:[5,1]};
const rgdFestWk=k=>{const w=RGD_FEST_WK[k];return w.length===1?w[0]:dateWeek(w[0],w[1]);};
/* D = {chats, hearts:{30:fn,85:fn}, ms:[{bg,steps}], fest:[[key,bg,fn]], anniv:[[weeks,bg,fn]], cards:{id:card}} */
function rgdRegister(c,D){
  if(D.chats&&typeof CHAT!=="undefined"){CHAT[c]=CHAT[c]||[];CHAT[c].push(...D.chats);}
  if(D.hearts&&typeof RG_HEART!=="undefined"){RG_HEART[c]=RG_HEART[c]||{};for(const k in D.hearts){const th=+k;RG_HEART[c][th]=G=>[{fx:rgdMark},...D.hearts[k](G),{inject:G2=>rgdBond(G2,c,3)}];if(!RG_HEART_AT.includes(th)){RG_HEART_AT.push(th);RG_HEART_AT.sort((a,b)=>a-b);}}}
  (D.ms||[]).forEach((M,k)=>EVENTS.push({id:`rgd_${c}_ms_${k}`,look:"casual",bg:M.bg,pri:24,
    when:G=>rgdIn(G,c)&&(rgdL(G,c)||(rgdF(G,c).bond||0)>=60)&&rgdGap(G)&&gameWeek(G)-((G.rgdMs||{})[c]??-99)>=7&&
      (k===0||!!G.seen[`rgd_${c}_ms_${k-1}`])&&(!M.need||M.need(G)),
    steps:[{fx:G=>{(G.rgdMs=G.rgdMs||{})[c]=gameWeek(G);rgdMark(G);}},{inject:G=>M.steps(G)},{inject:G=>rgdBond(G,c,3)}]}));
  (D.fest||[]).forEach(([k,bg,S])=>EVENTS.push({id:`rgd_${c}_fest_${k}`,annual:true,look:"casual",bg,pri:29,
    when:G=>{const w=rgdFestWk(k);return rgdL(G,c)&&rgdIn(G,c)&&!G.harem&&rgdLW(G,c)>=3&&G.week>=w&&G.week<=w+2&&G.rgdFestWk!==G.week+"_"+(G.season||1)&&rgdGap(G);},
    steps:[{fx:G=>{rgdMark(G);G.rgdFestWk=G.week+"_"+(G.season||1);}},{inject:G=>S(G)},{inject:G=>rgdBond(G,c,2)}]}));
  (D.anniv||[]).forEach(([n,bg,S])=>EVENTS.push({id:`rgd_${c}_ann_${n}`,look:"casual",bg,pri:31,
    when:G=>rgdIn(G,c)&&rgdLW(G,c)>=n&&rgdLW(G,c)<=n+6&&rgdGap(G),
    steps:[{fx:rgdMark},{inject:G=>S(G)},{inject:G=>rgdBond(G,c,3)}]}));
  if(D.cards&&typeof CARDS!=="undefined")for(const k in D.cards)CARDS[k]=Object.assign({c,rg:1},D.cards[k]);}
