/* ================= v1.91.561 (Man, 27 Dec 2026): "make the camp activities like Spotify, where you swipe through album covers left and right; a tap still shows the old grid; every activity has its own music and effects, prettier pictures, and gains that feel great" =================
   One record sleeve per activity, painted live from the game's own backgrounds and the girls' own sheets. The one in the middle plays its own little song (written here in code), its disc turns, the page takes its colour.
   Below it: what it gives, what it costs, one play button. The old two-column list is one press away and is remembered. Nothing about prices, unlocks or results is changed. */
Object.assign(PIC_G,{
p_mic:["....kkkk....","...kwwWWk...","..kwWwWWok..","..kWwWWoWk..","..kwWWoWok..","...kWoWok...","...kkkkkk...","....krdk....","....krdk....","....krdk....","....krdk....",".....kk....."],
p_cam:["...kkkk.......","..kqqqqk...kk.","kkkkkkkkkkkrrk","kWWWWWWWWWkkkk","kWkkkkkWWWkWWk","kWkBBnkWrWkWWk","kWkBnnkWWWkkkk","kWkkkkkWWWk...","kWWWWWWWWWk...",".kkkkkkkkk....","...kk..kk.....","..kk....kk...."],
p_phone:["..kkkkkkk..",".kqqqqqqqk.",".kqrrrrrqk.",".kqrwrwrqk.",".kqrrrrrqk.",".kqpppppqk.",".kqpwppPqk.",".kqpppPPqk.",".kqwwppPqk.",".kqqqqqqqk.",".kqqqkqqqk.","..kkkkkkk.."],
p_hammer:["...kkkkkk...","..kWWWWWWkk.",".kWwwwWWWWWk",".kWWWWWWWWWk","..kkkmMkkkk.","....kmMk....","....kmMk....","....kmMk....","....kmMk....","....kmMk....","....khmk....",".....kk....."],
p_drum:["...kkkkkkkk...","..kSSwwwwSSk..",".kkSSSSSSSSkk.",".kwkkkkkkkkwk.",".krwrdrwrdrwk.",".krrwrdwrdwrk.",".krdrwrdwrdrk.",".krwrdrwrdrwk.",".kwkkkkkkkkwk.",".kkttttttttkk.","..kkkkkkkkkk.."],
p_bowl:[".....wwww.....","...wwwWwwww...","..wwWwwwwWww..",".kkkkkkkkkkkk.",".kGgggggggook.",".kgGggggggook.","..kgggggggok..","...kgggggok...","....kkkkkk....","...kooooook...","...kkkkkkkk..."],
p_balloon:["...kkkk.....","..krrrrk....",".krwwrrrk...",".krwrrrrk...",".krrrrrdk...","..krrrdk....","...krdk.....","....kk......",".....k......","....k.......",".....k......","....k......."],
p_mask:["..............","kk..........kk","k.kkkkkkkkkk.k","kkBBwwwwwwBBkk",".kBwwwwwwwwBk.",".kBWWWWWWWWBk.",".kBwwwwwwwwBk.",".kBWWWWWWWWBk.","kkBBwwwwwwBBkk","k.kkkkkkkkkk.k","kk..........kk"],
p_ticket:["kkkkkkkkkkkkkk","kggggkGGGGGGGk","kgrrgkGkkGkkGk","kkrrgkGGGGGGkk",".krrgkGkkkkGk.","kkrrgkGGGGGGkk","kgrrgkGkkGkkGk","kggggkGGGGGGGk","kkkkkkkkkkkkkk"],
p_tv:["...k......k...","....k....k....",".kkkkkkkkkkkk.",".khhhhhhhhhhk.",".khkkkkkkkhGk.",".khkBBbbbkhhk.",".khkBbbwbkhrk.",".khkbbwwbkhhk.",".khkkkkkkkhhk.",".khhhhhhhhhhk.",".kkkkkkkkkkkk.","..kk......kk.."],
p_herb:["......kk....",".....kmmk...",".....khhk...","...kkkttkk..","..kwWwWwWwk.",".kwWwwWwwWwk",".kWwEwwEwWwk",".kwWwwWwwWwk",".kWwwEwWwwWk","..kwWwwWwwk.","...kkkkkkk.."],
p_note:["....kkkkkkkk","....kwwwwwwk","....kwkkkkwk","....kwk..kwk","....kwk..kwk","....kwk..kwk","..kkkwkkkkwk",".kwwwwkwwwwk",".kwwwwkwwwwk",".kwwwkkwwwk.","..kkk..kkk.."],
p_medal:["..krk..krk..","..krrkkrrk..","...krwwrk...","....kwwk....","...kkkkkk...","..kGGggggk..",".kGgkggkogk.",".kGggkkgogk.",".kggkggkogk.","..kggggook..","...kkkkkk..."],
p_flag:["kk..........","kmkkkkkkkkk.","kmrrrrrrrrrk","kmwwwwwwwwwk","kmnnnnnnnnnk","kmnnnnnnnnnk","kmwwwwwwwwwk","kmrrrrrrrrrk","kmkkkkkkkkk.","kmk.........","kmk.........","kmk.........","kkk........."],
p_candle:["......g......",".....gGg.....",".....gwg.....","......o......",".....kwk.....",".....kwk.....",".....kwk.....","...kkkwkkk...","..kRkRwRkRk..",".kRrRrkrRrRk.",".kerRrRrRrek.","..kkkkkkkkk.."],
p_whistle:["...kkk......","..k...k.....","...kkkkkkkkk","..kbBBBBwwwk",".kbBkkBBBkkk",".kbBkkBBk...",".kbbBBBbk...","..kbbbbk....","...kkkk....."]});
/* bg: scene · ac: colour · mo: shape behind her · ly: how they stand · rw: what they do · pr: things [icon,x,y,size,how it moves] · fx: what floats · sg: song */
const AB={
 rest:{bg:"bg_rooftop",ac:"#6f8cff",mo:"moon",ly:"trio",rw:"idle",pr:[["s_breath",.82,.2,.17,"f"]],fx:"z"},
 drum:{bg:"@",ac:"#ff8a3a",mo:"rays",ly:"trio",rw:"knee",pr:[["p_drum",.17,.79,.25,"b"],["p_drum",.86,.82,.21,"b"]],fx:"note"},
 somtam:{bg:"bg_somtam_stall",ac:"#7ddc5a",mo:"sun",ly:"duo",rw:"win",pr:[["g_sausage",.8,.76,.26,"b"]],fx:"spark"},
 class:{bg:"@",ac:"#ffc83a",mo:"rays",ly:"teach",rw:"punch",pr:[["p_whistle",.13,.2,.16,"w"]],fx:"star"},
 promo:{bg:"bg_live_corner",ac:"#ff5ac8",mo:"burst",ly:"lead",rw:"win",pr:[["p_phone",.82,.4,.28,"f"]],fx:"heart"},
 run:{bg:"bg_sportsday",ac:"#ff5a4a",mo:"",ly:"run",rw:"walk",pr:[["p_flag",.88,.3,.2,"w"]],fx:"speed"},
 live:{bg:"bg_live_corner",ac:"#ff3f6e",mo:"ring",ly:"duo",rw:"win",pr:[["p_mic",.5,.33,.2,"b"],["packet",.87,.8,.2,"b"]],fx:"coin"},
 repair:{bg:"bg_camp_day",ac:"#e0a35a",mo:"sun",ly:"trio",rw:"punch",pr:[["p_hammer",.84,.34,.26,"h"]],fx:"spark"},
 merit:{bg:"bg_temple",ac:"#ffb84a",mo:"sun",ly:"monk",rw:"idle",pr:[["p_bowl",.24,.8,.24,"b"]],fx:"rice"},
 clip:{bg:"bg_river",ac:"#ff7a4a",mo:"sun",ly:"lead",rw:"knee",pr:[["p_cam",.84,.74,.29,"b"]],fx:"flash"},
 spar:{bg:"bg_camp",ac:"#e85aa8",mo:"burst",ly:"pair",rw:"punch",pr:[],fx:"star"},
 ladies:{bg:"@",ac:"#ff8ac0",mo:"rays",ly:"teach",rw:"guard",pr:[["heart",.14,.2,.17,"b"]],fx:"heart"},
 massage:{bg:"bg_gym_night",ac:"#f0a860",mo:"moon",ly:"npc",np:"masseuse",rw:"idle",pr:[["p_herb",.5,.82,.2,"b"]],fx:"steam"},
 media:{bg:"bg_tvstudio",ac:"#ff3a4a",mo:"rays",ly:"trio",rw:"win",pr:[["p_cam",.14,.78,.26,"b"],["p_mic",.86,.62,.19,"w"]],fx:"flash"},
 kids:{bg:"bg_camp_day",ac:"#6fd06a",mo:"sun",ly:"teach",rw:"guard",pr:[["p_balloon",.12,.27,.22,"f"],["p_balloon",.88,.18,.18,"f"]],fx:"star"},
 stall:{bg:"bg_market",ac:"#ffd34a",mo:"sun",ly:"duo",rw:"win",pr:[["g_khanom",.5,.79,.29,"b"]],fx:"steam"},
 tourist:{bg:"bg_river_dawn",ac:"#ff9a5a",mo:"sun",ly:"teach",rw:"knee",pr:[["p_flag",.13,.24,.2,"w"]],fx:"flash"},
 trail:{bg:"bg_doisuthep",ac:"#b07aff",mo:"",ly:"run",rw:"walk",pr:[],fx:"leaf"},
 tape:{bg:"bg_gym_night",ac:"#5ab4ff",mo:"beam",ly:"trio",rw:"idle",pr:[["p_tv",.84,.36,.27,"f"],["tape",.15,.8,.2,"b"]],fx:"dust"},
 fightnight:{bg:"bg_fair_fest",ac:"#ff4ad0",mo:"burst",ly:"pair",rw:"knee",pr:[["p_ticket",.5,.17,.24,"w"]],fx:"conf"},
 clinicday:{bg:"bg_hospital",ac:"#6fe0c8",mo:"ring",ly:"npc",np:"masseuse",rw:"idle",pr:[["s_band",.5,.23,.18,"f"]],fx:"heal"},
 mask:{bg:"bg_market_morning",ac:"#8ac8ff",mo:"sun",ly:"trio",rw:"win",pr:[["p_mask",.84,.34,.25,"f"],["p_mask",.14,.8,.2,"b"]],fx:"dust"},
 ramfuk:{bg:"bg_tasao_shrine",ac:"#e8b84a",mo:"ring",ly:"trio",rw:"guard",pr:[["g_mongkhon",.84,.22,.2,"f"]],fx:"petal"},
 waikhru:{bg:"bg_temple_dusk",ac:"#ffc060",mo:"moon",ly:"kneel",rw:"idle",pr:[["p_candle",.16,.8,.24,"b"],["p_candle",.85,.82,.21,"b"]],fx:"fly"},
 bootcamp:{bg:"bg_mountain",ac:"#ff6a3a",mo:"sun",ly:"run",rw:"walk",pr:[["p_whistle",.13,.2,.16,"w"]],fx:"speed"},
 coachclinic:{bg:"bg_district",ac:"#ffd35a",mo:"rays",ly:"npc",np:"@coach",rw:"punch",pr:[["p_medal",.5,.2,.19,"w"]],fx:"star"},
 charity:{bg:"bg_local",ac:"#ff7a9a",mo:"burst",ly:"trio",rw:"win",pr:[["heart",.14,.24,.2,"b"],["coin",.86,.78,.2,"b"]],fx:"heart"},
 spa:{bg:"bg_lotuslake",ac:"#ff9ad0",mo:"sun",ly:"trio",rw:"idle",pr:[["p_herb",.84,.8,.23,"b"],["p_herb",.15,.82,.19,"b"]],fx:"petal"},
 master:{bg:"bg_tasao_shrine",ac:"#e0a040",mo:"ring",ly:"npc",np:"oldmaster",rw:"knee",pr:[["p_medal",.5,.2,.18,"w"]],fx:"star"},
 hostshow:{bg:"bg_fair_fest",ac:"#ff5a7a",mo:"burst",ly:"pair",rw:"punch",pr:[["p_ticket",.5,.17,.22,"w"]],fx:"conf"}};
for(const [k,b] of [["gh_bigmerit","merit"],["gh_phapa","merit"],["gh_kathin","merit"],["gh_ordain","waikhru"],["gh_offer","ramfuk"],["gh_shrine","ramfuk"],["gh_wood","repair"],["gh_morphi","waikhru"],["xm_tani_gift","waikhru"]])AB[k]={...AB[b]};
Object.assign(AB.gh_wood,{pr:[["p_hammer",.84,.34,.26,"h"]]});Object.assign(AB.gh_morphi,{bg:"bg_camp_night",ac:"#8a6aff",fx:"dust"});Object.assign(AB.xm_tani_gift,{bg:"bg_camp_night",ac:"#ff6a6a",pr:[["g_giftbox",.84,.8,.24,"b"]]});
const abOf=k=>AB[k]||AB.class,abHash=k=>[...k].reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,7);
/* a picture that knows its own shape: a square sleeve or the wide scene shown while it happens */
function abPic(x,k,X,Y,w,rot,rim){const R=PIC_G[k];if(!R)return;const gw=Math.max(...R.map(r=>r.length)),g=w/gw;x.save();x.translate(X,Y);if(rot)x.rotate(rot);const a=-gw*g/2,b=-R.length*g/2;if(rim){x.fillStyle="#fff";R.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]!==".")x.fillRect(a+i*g-g,b+j*g-g,g*3,g*3);});}
  R.forEach((r,j)=>{let i=0;while(i<r.length){const c=r[i];let n=1;while(r[i+n]===c)n++;if(c!=="."){x.fillStyle=PIC_C[c]||"#fff";x.fillRect(a+i*g,b+j*g,g*n+.35,g+.35);}i+=n;}});x.restore();}
function abScene(x,k,t,W,H,wide){const A=abOf(k),ac=A.ac,bg=img(A.bg==="@"?gymBg():A.bg+".webp"),hs=abHash(k),rm=JUICE_RM();if(rm)t=700;x.save();x.beginPath();x.rect(0,0,W,H);x.clip();x.fillStyle="#1a1428";x.fillRect(0,0,W,H);x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";const run=A.ly==="run",fy=H*(wide?.93:.945);
  if(bg.complete&&bg.naturalWidth){const s=Math.max(W/bg.naturalWidth,H/bg.naturalHeight)*(wide?1.12:1.1),w=bg.naturalWidth*s,h=bg.naturalHeight*s,sw=Math.max(0,w-W),p=run?(Math.sin(t/2600)*.5+.5):.5+Math.sin(t/3400+hs)*.12;x.drawImage(bg,-sw*p,H-h+h*.02,w,h);}
  /* the light of this record */
  const g0=x.createLinearGradient(0,0,0,H);g0.addColorStop(0,ac+"00");g0.addColorStop(1,ac+"66");x.globalCompositeOperation="soft-light";x.fillStyle=g0;x.fillRect(0,0,W,H);x.fillStyle=ac+"55";x.fillRect(0,0,W,H);x.globalCompositeOperation="source-over";
  const cx=W*(A.ly==="pair"||A.ly==="duo"||A.ly==="npc"?.5:A.ly==="teach"?.36:.5),cy=H*.44,u=Math.min(W,H);abMotif(x,A.mo,cx,cy,u*.4,ac,t,W,H);
  const g1=x.createLinearGradient(0,H*.6,0,H);g1.addColorStop(0,"rgba(16,8,30,0)");g1.addColorStop(1,"rgba(16,8,30,.55)");x.fillStyle=g1;x.fillRect(0,H*.6,W,H*.4);
  const all=cfxRoster(k),n=all.length,R=all.map((_,i)=>all[(i+hs)%n]),base=H*(wide?.72:.82),L=[],bt=Math.floor(t/420),hop=i=>Math.abs(Math.sin(t/260+i*1.1))*H*.022,add=(f,X,s,row,o)=>L.push({f,X,s,row,...o});
  const act=i=>A.rw==="punch"||A.rw==="knee"?(Math.floor(t/900+i*.5)%2?A.rw:"guard"):A.rw;
  if(A.ly==="lead"){if(R[1])add(R[1],.2,.7,"idle",{d:1});if(R[2])add(R[2],.82,.7,"idle",{d:1,fl:1});add(R[0],.48,1.08,act(0),{ld:1});}
  else if(A.ly==="duo"){if(R[2])add(R[2],.5,.66,"idle",{d:1});add(R[0],R[1]?.27:.42,.94,act(0),{ld:1});if(R[1])add(R[1],.74,.94,act(1),{fl:1,ld:1});}
  else if(A.ly==="pair"){for(let i=2;i<Math.min(n,wide?6:4);i++)add(R[i],[.1,.9,.02,.98][i-2],.62,"idle",{d:1,fl:i%2});const p=Math.floor(t/800)%2;add(R[0],.32,.98,p?A.rw:"guard",{ld:1});add(R[1]||{id:"sparnpc",canon:false},.68,.98,p?"guard":A.rw==="punch"?"knee":"punch",{fl:1,ld:1});}
  else if(A.ly==="run"){const m=Math.min(n,wide?5:3);for(let i=m-1;i>=0;i--)add(R[i],[.62,.33,.12,.82,.02][i]+Math.sin(t/900+i*2)*.025,[1,.86,.74,.7,.62][i],"walk",{d:i?1:0,ld:!i,fast:1});}
  else if(A.ly==="teach"){const m=wide?5:3;for(let i=m-1;i>=0;i--)L.push({f:{id:"stu"+i+k,canon:false},X:(wide?.52:.6)+i*(wide?.1:.15),s:.6-(i%2)*.04,row:Math.floor((t-260-i*120)/900)%2?A.rw:"guard",fl:1});add(R[0],wide?.3:.29,1,Math.floor(t/900)%2?A.rw:"guard",{ld:1});if(wide&&R[1])add(R[1],.12,.9,"guard",{});}
  else if(A.ly==="npc"){if(R[1])add(R[1],.12,.72,"idle",{d:1});add(R[0],.34,1,act(0),{ld:1});L.push({f:{id:A.np,canon:false},X:.71,s:.96,row:A.np==="@coach"?"punch":act(1),fl:1,co:A.np==="@coach"});}
  else if(A.ly==="monk"){for(let i=0;i<3;i++)L.push({mk:i,X:(((t/34)+i*W*.26)%(W*1.3))/W-.12,s:.8});for(let i=Math.min(n,wide?4:2)-1;i>=0;i--)add(R[i],[.42,.74,.2,.9][i],.86,"idle",{ld:!i,kn:1});}
  else if(A.ly==="kneel"){for(let i=Math.min(n,wide?5:3)-1;i>=0;i--)add(R[i],[.5,.24,.77,.08,.93][i],i?.76:.92,"idle",{ld:!i,kn:1,d:i?1:0});}
  else{for(let i=Math.min(n,wide?5:3)-1;i>0;i--)add(R[i],[0,.22,.79,.06,.95][i],i>2?.66:.76,act(i),{d:1,fl:X=>X>.5});add(R[0],.5,1.02,act(0),{ld:1});}
  for(const q of L){const h=base*q.s,X=W*q.X,fl=typeof q.fl==="function"?q.fl(q.X):!!q.fl,up=q.kn?-h*.1:q.ld&&A.rw!=="idle"&&!q.fast?hop(q.X*9):0,y=fy-(q.d?H*.035:0)-up;
    if(q.mk!=null){drawMonk(x,X,fy-H*.06,t,q.mk,h*.72/29,true);continue;}
    const sh=q.co?img("coach_daeng_sheet.webp"):sheetFor(q.f),row=ROW[q.row]??0,ph=q.fast?115:q.row==="idle"?260:q.row==="win"?190:150,col=Math.floor(t/ph+q.X*7)%4;x.fillStyle="rgba(10,4,20,.32)";x.beginPath();x.ellipse(X,fy-(q.d?H*.035:0),h*.2,h*.034,0,0,7);x.fill();
    if(q.ld){const s=silFrame(sh,row,col,"#ffffff");if(s){const o=Math.max(1.2,H*.0085);for(const [a,b] of [[-o,0],[o,0],[0,-o],[0,o],[-o*.7,-o*.7],[o*.7,-o*.7]])drawFrame(x,s,0,0,X+a,y+b,h,fl);}}
    if(q.fast)for(let i=3;i>0;i--){const s=silFrame(sh,row,col,ac);if(s)drawFrame(x,s,0,0,X-i*H*.045,y,h,fl,.3-.07*i);}
    drawFrame(x,sh,row,col,X,y,h,fl);if(q.d){const s=silFrame(sh,row,col,"#1c0f38");if(s)drawFrame(x,s,0,0,X,y,h,fl,.24);}}
  for(const [ic,X,Y,s,m] of A.pr){const w=u*s,b=m==="b"?-Math.abs(Math.sin(t/230+X*5))*u*.03:m==="f"?Math.sin(t/620+X*9)*u*.028:0,r=m==="w"?Math.sin(t/260+X*4)*.2:m==="h"?-.7+Math.pow(Math.abs(Math.sin(t/300)),.6)*.9:m==="f"?Math.sin(t/900+X*3)*.09:0;abPic(x,ic,W*X,H*Y+b,w,r,1);}
  abFx(x,A.fx,t,W,H,ac,cx,cy);x.restore();}
function abMotif(x,m,cx,cy,r,ac,t,W,H){if(!m)return;x.save();x.globalCompositeOperation="screen";if(m==="sun"||m==="moon"){x.globalAlpha=.55;x.fillStyle=m==="moon"?"#dfe6ff":ac;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.globalCompositeOperation="source-over";x.globalAlpha=.2;x.strokeStyle="#fff";x.lineWidth=r*.035;x.beginPath();x.arc(cx,cy,r*1.12,0,7);x.stroke();if(m==="sun"){x.globalAlpha=.16;x.fillStyle="#2a0a3a";for(let i=0;i<5;i++)x.fillRect(cx-r,cy+r*(.25+i*.16),r*2,r*.02*(i+2));}}
  else if(m==="rays"){x.globalAlpha=.34;x.translate(cx,cy);x.rotate(t/9000);x.fillStyle=ac;for(let i=0;i<12;i++){x.rotate(6.283/12);x.beginPath();x.moveTo(0,0);x.lineTo(W*1.2,-W*.15);x.lineTo(W*1.2,W*.15);x.fill();}}
  else if(m==="burst"){x.globalAlpha=.5;x.fillStyle=ac;x.beginPath();for(let i=0;i<32;i++){const a=i/32*6.283+t/7000,q=(i%2?.72:1.1+.05*Math.sin(t/210+i))*r*1.12;x[i?"lineTo":"moveTo"](cx+Math.cos(a)*q,cy+Math.sin(a)*q);}x.fill();}
  else if(m==="ring"){for(let i=0;i<3;i++){const p=((t/2200)+i/3)%1;x.globalAlpha=.6*(1-p);x.strokeStyle=i%2?"#fff":ac;x.lineWidth=r*.07*(1-p)+1;x.beginPath();x.arc(cx,cy,r*(.5+p*.75),0,7);x.stroke();}}
  else if(m==="beam"){x.globalAlpha=.3+.05*Math.sin(t/90);x.fillStyle=ac;x.beginPath();x.moveTo(W*.84,H*.34);x.lineTo(-W*.1,H*.2);x.lineTo(-W*.1,H*1.05);x.fill();}x.restore();}
function abFx(x,k,t,W,H,ac,cx,cy){const u=Math.min(W,H),P=(X,Y,s,c)=>{x.fillStyle=c;x.fillRect(X-s/2,Y-s/2,s,s);},g=Math.max(1,u/120);for(let i=0;i<16;i++){const r=sxR(i*7+3),q=sxR(i*13+1),p=((t/(1500+r*1500))+q)%1,X=W*(.04+.92*((i*.381+r*.1)%1));
    if(k==="heart"){x.globalAlpha=1-p;abPic(x,"heart",X+Math.sin(p*7+i)*u*.03,H*(.95-p*.95),u*(.05+r*.05),0);}
    else if(k==="note"&&i<9){x.globalAlpha=1-p;abPic(x,"p_note",X+Math.sin(p*6+i)*u*.04,H*(.8-p*.8),u*(.07+r*.04),Math.sin(t/300+i)*.25);}
    else if(k==="coin"&&i<11){x.globalAlpha=p>.85?(1-p)/.15:1;abPic(x,"coin",X,H*(-.08+p*1.1),u*(.06+r*.03),0);}
    else if(k==="star"){const a=Math.sin(t/260+i*2);if(a>0){x.globalAlpha=a;const s=u*(.012+r*.016);x.fillStyle=i%3?"#fff":"#ffe07a";const Y=H*(.06+q*.6);x.fillRect(X-s*2,Y-s/2,s*4,s);x.fillRect(X-s/2,Y-s*2,s,s*4);}}
    else if(k==="z"&&i<8){x.globalAlpha=1-p;x.fillStyle="#e6eeff";x.font=`700 ${u*(.05+p*.06)}px "Chakra Petch",sans-serif`;x.fillText("z",W*(.35+q*.4)+p*u*.12,H*(.5-p*.42));}
    else if(k==="spark"&&i<12){const a=i/12*6.283,b=(t/620+q*.5)%1;x.globalAlpha=1-b;P(W*.82+Math.cos(a)*b*u*.17,H*.44+Math.sin(a)*b*u*.17+b*b*u*.08,g*2.4,i%2?"#ffd34a":"#fff");}
    else if(k==="rice"&&i<14){x.globalAlpha=.9*(1-p);P(W*(.18+q*.14),H*(.55+p*.2),g*2,"#fff");}
    else if(k==="steam"){x.globalAlpha=.34*(1-p);P(W*(.36+q*.3)+Math.sin(p*7+i)*u*.03,H*(.75-p*.6),u*(.02+p*.045),"#fff");}
    else if(k==="petal"){x.globalAlpha=Math.min(1,(1-p)*3)*.95;x.save();x.translate(X+Math.sin(p*5+i)*u*.07,H*(-.05+p*1.1));x.rotate(p*9+i);x.fillStyle=i%2?"#ff9ad0":"#fff0f6";x.fillRect(-u*.014,-u*.008,u*.028,u*.016);x.restore();}
    else if(k==="leaf"){x.globalAlpha=.9;const b=(t/(900+r*700)+q)%1;x.save();x.translate(W*(1.05-b*1.15),H*(.08+r*.7)+Math.sin(b*8+i)*u*.05);x.rotate(b*8+i);x.fillStyle=i%3?"#ffb06a":"#c9ff8a";x.fillRect(-u*.016,-u*.009,u*.032,u*.018);x.restore();}
    else if(k==="speed"){const b=(t/(360+r*280)+q)%1;x.globalAlpha=.5;x.fillStyle="#fff";x.fillRect(W*(1.1-b*1.5),H*(.1+r*.82),u*(.1+q*.16),g*1.3);}
    else if(k==="conf"){x.globalAlpha=.95;x.save();x.translate(X+Math.sin(p*6+i)*u*.04,H*(-.05+p*1.1));x.rotate(p*14+i);x.fillStyle=["#ffd34a","#ff5a8c","#6cbcff","#7dffa8"][i%4];x.fillRect(-u*.012,-u*.018,u*.024,u*.036);x.restore();}
    else if(k==="dust"){x.globalAlpha=.5*Math.sin(p*3.14);P(X+Math.sin(p*4+i)*u*.05,H*(.9-p*.8),g*(1.6+r*2),i%3?"#fff":ac);}
    else if(k==="fly"){x.globalAlpha=.9*Math.abs(Math.sin(t/500+i*1.7));const X1=X+Math.sin(t/1300+i)*u*.06,Y1=H*(.12+q*.66)+Math.cos(t/1100+i*2)*u*.05;P(X1,Y1,g*2.2,"#ffe89a");x.globalAlpha*=.3;P(X1,Y1,g*6,"#ffd34a");}
    else if(k==="heal"&&i<9){x.globalAlpha=1-p;const s=u*.018,Y=H*(.9-p*.8);x.fillStyle="#8dffc8";x.fillRect(X-s*1.5,Y-s/2,s*3,s);x.fillRect(X-s/2,Y-s*1.5,s,s*3);}}
  x.globalAlpha=1;if(k==="flash"){const b=t%2300;if(b<150){x.globalAlpha=.6*(1-b/150);x.fillStyle="#fff";x.fillRect(0,0,W,H);}for(let i=0;i<3;i++){const b2=(t+i*770)%2300;if(b2<200){x.globalAlpha=1-b2/200;const s=u*.05,X=W*(.12+i*.36),Y=H*.14;x.fillStyle="#fff";x.fillRect(X-s*2,Y-s*.2,s*4,s*.4);x.fillRect(X-s*.2,Y-s*2,s*.4,s*4);}}x.globalAlpha=1;}}
