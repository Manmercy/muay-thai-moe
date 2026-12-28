/* What each camp level costs, and how many upgrade steps are left over after the last one. Run after adding facilities or levels:
     node tools/camp-level-check.js
   Rules agreed with Man (29 Dec 2026): from Lv.5 up each level costs 1.2–2.2x the one before; at most 25% of the steps are left after the top level (they count toward the next Arc's levels). */
const fs=require("fs"),path=require("path"),s=fs.readFileSync(path.join(__dirname,"../src/engine.js"),"utf8");
const arr=n=>JSON.parse(s.match(new RegExp("\\b"+n+"=(\\[[^\\]]*\\])"))[1]);
const F=eval("("+s.slice(s.indexOf("const FACILITIES=")+17,s.indexOf("const facLocked=")).replace(/;\s*$/,"")+")");
const GATE=eval("("+s.match(/const FAC_LV_GATE=(\{.*?\});/)[1]+")"),TH=arr("CAMP_LV_STEPS"),TEAM=arr("CAMP_LV_TEAM"),MAX=TH.length-1;
const C={daeng:arr("DAENG_COST").slice(1)};for(const k in F)if(!F[k].prot)C[k]=F[k].cost;
const own={};let n=0,sum=0,lv=1,prev=0,last=0;const total=Object.values(C).reduce((a,x)=>a+x.length,0),all=Object.values(C).flat().reduce((a,b)=>a+b,0);
console.log("level  steps  people  cheapest total   this level");
for(;;){let b=null;for(const k in C){const o=own[k]||0;if(o>=C[k].length)continue;if((GATE[k]||[]).some(([f,L])=>o>=f&&lv<L))continue;const r=F[k]&&F[k].req;if(r&&r.lv>lv)continue;if(!b||C[k][o]<b.c)b={k,c:C[k][o]};}
  if(!b)break;own[b.k]=(own[b.k]||0)+1;n++;sum+=b.c;
  while(lv<MAX&&n>=TH[lv+1]){lv++;const add=sum-prev;console.log(`Lv.${lv}   ${String(n).padStart(4)}   ${String(TEAM[lv]).padStart(4)}   ${sum.toLocaleString().padStart(13)}   ${add.toLocaleString().padStart(11)}${last?`   x${(add/last).toFixed(2)}`:""}`);last=add;prev=sum;}}
if(lv<MAX)console.log(`!! Lv.${lv+1} cannot be reached: only ${n} steps are open at Lv.${lv}`);
const left=total-TH[MAX];console.log(`\n${total} steps in the game (${all.toLocaleString()}), ${left} left after Lv.${MAX} = ${Math.round(left/total*100)}%${left/total>.26?"  !! too many empty steps":""}`);
