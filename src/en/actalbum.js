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

/* the scene shown while it happens uses the same painting, wide */
const AB_CAP={drum:"The klong khaek starts and everyone kicks to the beat",run:"Ready… set… go!",somtam:"Pounding and chatting, the queue hits the road",live:"Camera on, and our merch sells out fast",mask:"Masks door to door, smiles all down the lane",ramfuk:"Wai khru practice under the big tree",bootcamp:"Two full days, up before the sun each morning",coachclinic:"Coach Daeng teaches the next generation of kru",charity:"Tonight we fight for the district schools",spa:"Herbal compress by the lotus pond",gh_bigmerit:"Lunch for the monks, everyone helping all day",gh_phapa:"The robe procession reaches the temple",gh_kathin:"Our camp's own Kathin day",gh_ordain:"Seeing the novices to the hall at dusk",gh_offer:"A quiet offering under the big tree",gh_shrine:"A new shrine beside the banana trees",gh_wood:"The teak from Phrae has arrived",gh_morphi:"The ceremony begins at sunset",xm_tani_gift:"A gift left by the banana trees"};
for(const k in AB_CAP)if(!CFX[k])CFX[k]={bg:"gym",cap:AB_CAP[k]};
{const _d=drawCampFx;drawCampFx=function(x,k,t){if(!AB[k])return _d(x,k,t);const c=x.canvas,W=c._lw||c.width,H=c._lh||c.height;if(c._ls)x.setTransform(c._ls,0,0,c._ls,0,0);abScene(x,k,t,W,H,1);};}

/* ---------- the songs: speed, key, scale, lead voice, tune (32 steps, . = rest), bass (8 steps), drums ---------- */
const AS_SC={M:[0,2,4,7,9],m:[0,3,5,7,10],J:[0,2,4,5,7,9,11],D:[0,2,3,5,7,9,10],T:[0,2,4,5,7,9,10],P:[0,1,5,7,8]},
AS={
 rest:[66,60,"M","ep","4...5...7...5.4.2...4...0.......","0...3...","none"],
 drum:[126,57,"m","reed","0.23.2.0.23.5.3.0.23.2.0.7.5.3.2","00.00.0.","klong"],
 somtam:[132,64,"M","plk","0.2.4.2.5.4.2.0.0.2.4.5.7.5.4.2.","0.4.0.4.","wood"],
 class:[118,60,"J","mal","0.2.4.4.5.4.2...2.4.5.5.7.5.4...","0.4.5.4.","march"],
 promo:[128,65,"M","blip","0.0.2.4.7.4.2.4.0.0.2.4.9.7.4.2.","0.0.5.3.","house"],
 run:[158,62,"m","mal","0000232002345432000023200754320.","0.0.5.7.","dash"],
 live:[136,67,"M","blip","4.4.7.4.2.4.0...4.4.7.9.7.4.2...","0.4.5.4.","house"],
 repair:[104,60,"T","plk","0...4...7...4.2.0...4...9.7.4...","0...4...","work"],
 merit:[72,62,"M","mal","0.......4...2...0.......5...4...","0.......","gong"],
 clip:[122,57,"m","ep","0..3..5..7..5.3.0..3..5..10..7.5.","0.00.0.3","hip"],
 spar:[140,57,"P","reed","0.1.0...4.1.0...0.1.4.5.4.1.0...","0.00.0.0","klong"],
 ladies:[128,69,"M","plk","0.4.7.4.0.4.7.4.2.5.9.5.4.7.4.2.","0.0.0.0.","house"],
 massage:[68,65,"M","plk","0..4..7...4...2.0..4..9...7...4.","0.......","none"],
 media:[112,60,"J","ep","7.7.7.4.5...7...9.9.9.5.7.......","0.0.3.4.","news"],
 kids:[134,72,"J","mal","0.2.4.0.0.2.4.0.4.5.7...4.5.7...","0.4.0.4.","toy"],
 stall:[120,67,"T","mal","4.2.0.2.4.4.4...2.2.2...4.7.7...","0.4.0.4.","wood"],
 tourist:[114,62,"T","reed","0...2.4.5...4.2.0...2.4.7...5.4.","0..0..4.","ram"],
 trail:[138,64,"D","plk","0.2.3.5.7.5.3.2.0.2.3.5.9.7.5.3.","0.0.3.5.","dash"],
 tape:[84,57,"m","ep","0.....3...5.....0.....7...5.3...","0...0.3.","lofi"],
 fightnight:[144,58,"m","reed","0.0.3.5.7.5.3.0.0.0.3.5.10.7.5.3.","0.0.0.0.","dash"],
 clinicday:[80,67,"J","ep","4...7...9...7...5...4...2.......","0...3...","none"],
 mask:[92,64,"M","mal","0...4...7.4.2...0...4...9.7.4...","0...5...","march"],
 ramfuk:[70,64,"T","reed","0.......4...5...4.......2...0...","0.......","gong"],
 waikhru:[60,62,"P","reed","0.......1.......4...5...4...1...","0.......","gong"],
 bootcamp:[150,55,"m","blip","0.0.0.3.0.0.0.5.0.0.0.3.7.5.3.2.","00000000","march"],
 coachclinic:[108,60,"J","mal","4...4.5.7...5.4.2...2.4.5.......","0.4.5.3.","march"],
 charity:[124,65,"J","plk","0.4.7.4.9.7.4...2.5.9.5.7.4.2...","0.0.5.4.","house"],
 spa:[62,69,"M","plk","0..2..4...7...4.2..4..9...7...4.","0.......","none"],
 master:[76,59,"P","reed","0...1.0.4.......5...4.1.0.......","0.......","gong"],
 hostshow:[148,60,"m","reed","0.3.5.7.5.3.0...0.3.5.7.10.7.5.3.","0.0.0.0.","dash"]};
for(const [a,b] of [["gh_bigmerit","merit"],["gh_phapa","tourist"],["gh_kathin","merit"],["gh_ordain","waikhru"],["gh_offer","waikhru"],["gh_shrine","ramfuk"],["gh_wood","repair"],["gh_morphi","waikhru"],["xm_tani_gift","kids"]])AS[a]=[AS[b][0]-4,AS[b][1]-2,...AS[b].slice(2)];
const asV={mal:(D,t,m)=>SV.mal(D,t,m+12,.17),plk:(D,t,m)=>SV.plk(D,t,m+12,.17,.7),ep:(D,t,m)=>SV.ep(D,t,m+12,.13,.9),reed:(D,t,m)=>SV.reed(D,t,m+7,.06,.26),blip:(D,t,m)=>{SV.o(D,t,"square",scHz(m+12),.04,.002,.12);SV.o(D,t,"square",scHz(m+24),.014,.002,.07);}},
asD={none:()=>{},klong:(D,t,s)=>{const p=s%16;if([0,3,6,8,11,14].includes(p))SV.tum(D,t,p%8?.17:.28);if([2,5,10,13].includes(p))SV.ting(D,t,.1,p>8);if(p%8===0)SV.ching(D,t,.09);},wood:(D,t,s)=>{if(s%4===0)SV.tum(D,t,.15);if([2,5,7,10,13].includes(s%16))SV.wood(D,t,.09,s%2);if(s%2)SV.shk(D,t,.03);},
 march:(D,t,s)=>{if(s%8===0)SV.kick(D,t,.22);if(s%8===4)SV.n(D,t,"bandpass",2200,.8,.09,.08);if(s%4===2)SV.n(D,t,"bandpass",3000,1,.03,.04);},house:(D,t,s)=>{if(s%4===0)SV.kick(D,t,.24);if(s%8===4)SV.clap(D,t,.07);if(s%4===2)SV.n(D,t,"highpass",7600,.7,.045,.05);},
 dash:(D,t,s)=>{if(s%8===0||s%16===10)SV.kick(D,t,.26);if(s%8===4)SV.n(D,t,"bandpass",1900,.7,.12,.09);SV.shk(D,t,s%2?.02:.04);if(s%16===14)SV.tum(D,t,.2);},work:(D,t,s)=>{if([0,3,6,8].includes(s%16))FN.knock(D,t,.13);if(s%8===4)SV.shk(D,t,.06);},
 gong:(D,t,s)=>{if(s%32===0)SV.bell(D,t,50,.08);if(s%16===0)SV.ching(D,t,.09);if(s%16===8)SV.tum(D,t,.13);},hip:(D,t,s)=>{if([0,7,10].includes(s%16))SV.kick(D,t,.26);if(s%16===4||s%16===12)SV.clap(D,t,.08);if(s%2===0)SV.shk(D,t,.03);},
 news:(D,t,s)=>{if(s%4===0)SV.wood(D,t,.07,s%8===0);if(s%16===0)SV.kick(D,t,.2);if(s%2)SV.shk(D,t,.02);},toy:(D,t,s)=>{if(s%4===0)SV.wood(D,t,.08,s%8===0);if(s%8===6)SV.bell(D,t,96,.015);},ram:(D,t,s)=>{if([0,6,8].includes(s%16))SV.tum(D,t,.18);if(s%8===4)SV.ching(D,t,.08);if([3,11,14].includes(s%16))SV.ting(D,t,.07);},lofi:(D,t,s)=>{if(s%16===0||s%16===7)SV.kick(D,t,.2);if(s%16===8)SV.clap(D,t,.045);if(s%4===2)SV.shk(D,t,.025);SV.n(D,t,"highpass",5200,.6,.004,.05);}};
const ASP={k:null,g:null,t:0,s:0,iv:0};
function asPlay(k){if(ASP.k===k)return;asStop();const S=AS[k]||AS.class;if(!SETTINGS.music||!fxOk())return;const c=AU.ctx,g=c.createGain();g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.62,c.currentTime+.12);g.connect(fxOut());Object.assign(ASP,{k,g,s:0,t:c.currentTime+.08});SC.duck(.02,7200);
  const [bpm,root,sc,v,tune,bass,dr]=S,st=60/bpm/4,C=AS_SC[sc],n=q=>root+C[q%C.length]+12*Math.floor(q/C.length),L=tune.length;
  const go=()=>{if(ASP.g!==g)return;if(!(UI.modal&&UI.modal.type==="campacts")||AU.muted||!SETTINGS.music){asStop();return;}if(ASP.t<c.currentTime-.3)ASP.t=c.currentTime+.05;while(ASP.t<c.currentTime+.32){const s=ASP.s,t=ASP.t+(s%2?st*.12:0),p=s%L;let ch=tune[p];if(ch&&ch!=="."){const q=parseInt(ch,10),turn=Math.floor(s/L)%4===3&&p>L-9;asV[v](g,t,n(q+(turn?2:0)));if(v!=="reed"&&Math.floor(s/L)%2&&p%8===0)SV.ep(g,t,n(q+2),.05,.5);}
      if(s%2===0){const b=bass[(s/2)%bass.length];if(b&&b!=="."){const f=scHz(n(+b)-24);SV.o(g,t,"triangle",f*2,.13,.004,st*2.4);SV.o(g,t,"sine",f,.16,.004,st*2.6);}}
      if(s%16===0&&dr==="none")SV.pad(g,t,[n(0),n(2),n(4)],.035,st*16);asD[dr](g,t,s);ASP.s++;ASP.t+=st;}};go();ASP.iv=setInterval(go,90);}
function asStop(){clearInterval(ASP.iv);const g=ASP.g;if(g){try{g.gain.cancelScheduledValues(AU.ctx.currentTime);g.gain.setTargetAtTime(0,AU.ctx.currentTime,.05);setTimeout(()=>g.disconnect(),500);SC.duck(1,.01);}catch(e){}}ASP.k=ASP.g=null;}
FXN.abflip=(D,t)=>{SV.n(D,t,"bandpass",2600,1.1,.1,.07,900);SV.wood(D,t+.05,.09,1);};
FXN.abplay=(D,t)=>{SV.n(D,t,"bandpass",700,1,.12,.16,3400,.03);[72,79,84,91].forEach((m,i)=>SV.mal(D,t+.06+i*.05,m,.18));SV.ching(D,t+.2,.14);SV.tum(D,t+.06,.24);};

/* ---------- the shelf ---------- */
PIC_G.s_disc=["...kkkkkk...",".kkqqppqqkk.",".kqpkkkkqqk.","kqpkqqqqkkqk","kqkqkrrkqkqk","kpkqrwwrqkpk","kpkqrwwrqkpk","kqkqkrrkqkqk","kqkkqqqqkpqk",".kqqkkkkpqk.",".kkqqppqqkk.","...kkkkkk..."];
PIC_G.s_grid=["............",".kkkkk.kkkkk",".kgggk.kpppk",".kgggk.kpppk",".kkkkk.kkkkk","............",".kkkkk.kkkkk",".kbbbk.krrrk",".kbbbk.krrrk",".kkkkk.kkkkk","............"];
const abView=()=>SETTINGS.actView==="grid"?"grid":"disc";
const abTog=()=>{const v=abView();return `<span class="abtg" role="group" aria-label="View">${[["disc","s_disc","Album covers"],["grid","s_grid","Grid"]].map(([k,i,n])=>`<button data-act="abview" data-v="${k}" aria-pressed="${v===k}" aria-label="${n}">${PIC(i)}</button>`).join("")}</span>`;};
const abName=k=>{const a=CAMP_ACTIONS[k];return a?(ACT_TIERS[k]?ACT_TIERS[k].n[actTier(G,k)]:a.name):"";};
/* what it gives and costs, one chip each */
/* v1.91.593: these looked for Thai words only, so in English, Japanese and Chinese every chip had the same bolt and tiredness stood in green like a gain */
const AB_SEE={wk:/ไฟต์สัปดาห์นี้|This week's bouts|今週の試合|本周比赛/,star:/ชื่อเสียง|fame|名声|名望/i,heart:/กำลังใจ|เชื่อใจ|morale|trust|士気|士气|信頼|信任/i,tired:/ล้า|fatigue|疲労|疲劳/i,more:/(ล้า|fatigue|疲労|疲劳) ?\+/i,book:/EXP|ท่า|เทป/,hurt:/เจ็บ|injur|ケガ|受伤/i,kick:/เตะ|kick|キック|腿/i,punch:/หมัด|punch|パンチ|拳/i,speed:/ความเร็ว|speed|スピード|速度/i,iron:/ความอึด|stamina|スタミナ|耐力/i};
const abIc=p=>AB_SEE.wk.test(p)?"s_bolt":/฿|เงิน|ขาย/.test(p)?"coin":AB_SEE.star.test(p)?"star":AB_SEE.heart.test(p)?"heart":AB_SEE.tired.test(p)?(AB_SEE.more.test(p)?"sweat":"s_breath"):AB_SEE.book.test(p)?"s_book":AB_SEE.hurt.test(p)?"s_band":/สวย/.test(p)?"s_school":AB_SEE.kick.test(p)?"kick":AB_SEE.punch.test(p)?"punch":AB_SEE.speed.test(p)?"s_fly":AB_SEE.iron.test(p)?"s_iron":"s_bolt";
function abGain(k){const a=CAMP_ACTIONS[k],T=ACT_TIERS[k],tr=T?actTier(G,k):0,g=!tr&&typeof ACT_GIVE!=="undefined"&&ACT_GIVE[k],L=g?g.flatMap(q=>q.match(/(?:EXP ทุกคน|[^\s]+)(?:\s[+−~]฿?[\d,.]+)?/g)||[]):String(T&&T.d&&T.d[tr]||a.desc||"").split(" · ").filter(p=>!/^มินิเกม/.test(p));return L.slice(0,4).map(p=>{const bad=AB_SEE.more.test(p);return `<li class="${bad?"bad":""}">${PIC(abIc(p))}<span>${esc(p.replace(/^ได้ (?=[฿~])/,"Cash +"))}</span></li>`;}).join("");}
function abInfo(k,i,n){const a=CAMP_ACTIONS[k];if(!a)return "";const lock=campActLocked(G,a),poor=a.cost>0&&G.cash<a.cost,used=G.campUsed;
  return `<div class="abnm"><b>${esc(abName(k))}</b>${actStars(G,k)}</div><ul class="abch">${lock?`<li class="lk">${PIC("s_school")}<span>${esc(String(lock))}</span></li>`:abGain(k)}</ul>
   <div class="abct"><button class="abar" data-act="abgo" data-v="-1" aria-label="Previous" ${i?"":"disabled"}>◂</button>
    ${lock?`<button class="btn abpl" disabled>Locked</button>`:used?`<button class="btn abpl" disabled>${used===k?"Done this week":"Activity done this week"}</button>`:`<button class="btn gold abpl" data-act="${a.mg?"abmg":"abdo"}" data-v="${k}" ${poor?"disabled":""}><i>▶</i>${a.mg?"Play":"Do it"}${a.cost?`<em>${fmt(a.cost)}</em>`:""}</button>`}
    <button class="abar" data-act="abgo" data-v="1" aria-label="Next" ${i<n-1?"":"disabled"}>▸</button></div>
   <p class="abft">${poor&&!lock&&!used?`<span class="no">Short by ${fmt(a.cost-G.cash)}</span>`:a.mg&&!lock&&!used?`<button class="abskip" data-act="abdo" data-v="${k}">Skip the game · ${esc(a.skip||"")}</button>`:`<span>${i+1} / ${n}</span>`}</p>`;}
{const _h=campActsHTML;campActsHTML=function(){const h=_h.apply(this,arguments),M=UI.modal;if(!M||M.pick||typeof G==="undefined"||!G)return h;const i0=h.indexOf('<div class="acts">');if(i0<0)return h;const head=h.slice(0,i0).replace("</h2>",`</h2>${abTog()}`),K=[...h.slice(i0).matchAll(/data-act="campick" data-v="(\w+)"/g)].map(m=>m[1]).filter(k=>CAMP_ACTIONS[k]);
  if(abView()==="grid"||K.length<2)return `<div class="abhead">${head}</div>${h.slice(i0)}`;
  const RC=G.campUsed?null:actRec(),LS=G.campUsed?null:actLast();M.K=K;if(!M.at||!K.includes(M.at)){const w=abTour();M.at=w&&K.includes(w)?w:G.campUsed&&K.includes(G.campUsed)?G.campUsed:K[0];}const i=K.indexOf(M.at);
  return `<div class="abhead">${head}</div><div class="abx" style="--ac:${abOf(M.at).ac}"><div class="abv" tabindex="0" role="listbox" aria-label="Choose an activity">${K.map((k,j)=>{const lk=campActLocked(G,CAMP_ACTIONS[k]);return `<div class="abit${lk?" lk":""}" data-i="${j}"><span class="abdk" aria-hidden="true"><i></i></span><button class="abcv" data-act="campick" data-v="${k}" role="option" aria-selected="${j===i}" aria-label="${esc(abName(k))}" ${lk?"disabled":""} style="--ac:${abOf(k).ac}"><canvas data-ab="${k}"></canvas>${CAMP_ACTIONS[k].mg&&!lk?`<span class="abmg">${JOY_PX}MINIGAME</span>`:""}${G.campUsed===k?`<span class="abok">✓ Done</span>`:""}${RC&&RC.k===k?`<span class="abrec">Suggested · ${RC.why}</span>`:LS===k?`<span class="abrec last">Last done</span>`:""}${lk?`<span class="ablk">${PIC("s_school")}</span>`:""}</button></div>`;}).join("")}</div>
   <div class="abinf">${abInfo(M.at,i,K.length)}</div></div>`;};}
/* the guide may be asking for one activity by name: start on it */
function abTour(){try{const s=gtStep&&gtStep();const m=s&&s.sel&&String(s.sel[0]).match(/campick"\]\[data-v="(\w+)"/);return m?m[1]:null;}catch(e){return null;}}
const abEl=()=>document.querySelector(".abv");
/* v1.91.567: places are measured once, not every frame, and covers far off the shelf are left alone — turning the shelf was the one spot that stuttered */
function abLay(){const V=abEl();if(!V)return;const c=V.scrollLeft+V.clientWidth/2,calm=JUICE_RM();let best=0,bd=1e9;const E=[...V.children];if(!V._g||V._gw!==V.clientWidth||V._g.length!==E.length){V._gw=V.clientWidth;V._g=E.map(e=>[e.offsetLeft+e.offsetWidth/2,e.offsetWidth]);}V._sc=performance.now();E.forEach((e,i)=>{const [m,w]=V._g[i],d=(m-c)/w,a=Math.abs(d);if(a>3.4&&e._far&&i!==best)return;e._far=a>3.4;if(a<bd){bd=a;best=i;}const q=Math.max(-1,Math.min(1,d));e.style.zIndex=String(20-Math.round(a*4));if(!calm)e.firstElementChild.nextElementSibling.style.transform=`perspective(900px) translateX(${(-q*13-Math.sign(d)*Math.max(0,a-1)*30).toFixed(1)}%) rotateY(${(-q*46).toFixed(1)}deg) scale(${(1-.2*Math.min(1,a)).toFixed(3)})`;e.style.setProperty("--dm",Math.min(1,a).toFixed(2));e.classList.toggle("c",a<.5);});return best;}
/* only the sleeves near the middle are painted; only the middle one moves */
function abPaint(t){const V=abEl();if(!V)return;if(V._sc&&performance.now()-V._sc<110&&(V._od=!V._od))return;const now=t||performance.now(),i0=V._i||0;[...V.children].forEach((e,i)=>{const cv=e.querySelector("canvas"),k=cv.dataset.ab,d=Math.abs(i-i0);if(d>3){if(cv.width>1){cv.width=cv.height=1;cv._p=0;}return;}const bg=img(abOf(k).bg==="@"?gymBg():abOf(k).bg+".webp"),rd=bg.complete&&bg.naturalWidth?1:0;if(d&&cv._p===2)return;if(d&&cv._p&&!rd)return;if(!d&&JUICE_RM()&&cv._p===2)return;
    const S=Math.round(Math.min(640,(e.offsetWidth||240)*Math.min(2.5,devicePixelRatio||1)));if(cv.width!==S){cv.width=cv.height=S;cv._p=0;}const x=cv.getContext("2d");x.setTransform(S/240,0,0,S/240,0,0);try{abScene(x,k,d?1450:now-(V._t||0)+1450,240,240);}catch(err){console.warn(err);}cv._p=d?(rd&&cfxRoster(k).every(f=>{const s=sheetFor(f);return s&&(s.complete==null||s.complete);})?(cv._n=(cv._n||0)+1)>3?2:1:1):1;});}
function abSet(i,quiet){const M=UI.modal,V=abEl();if(!V||!M||!M.K||!M.K[i])return;const ch=M.at!==M.K[i];V._i=i;if(ch){V._t=performance.now();M.at=M.K[i];const X=V.closest(".abx");X.style.setProperty("--ac",abOf(M.at).ac);const I=X.querySelector(".abinf");I.innerHTML=abInfo(M.at,i,M.K.length);if(!quiet){AU.sfx("abflip");buzz(6);}[...V.children].forEach((e,j)=>e.querySelector(".abcv").setAttribute("aria-selected",j===i));if(!JUICE_RM())I.querySelectorAll(".abnm,.abch li").forEach((e,j)=>mcAnim(e,[{opacity:0,transform:"translateY(9px)"},{opacity:1,transform:"none"}],{duration:200,delay:j*40,easing:"steps(6)",fill:"backwards"}));}
  clearTimeout(V._m);V._m=setTimeout(()=>{if(abEl()===V&&UI.modal===M){asPlay(M.at);V.closest(".abx").classList.toggle("on",!!ASP.k);}},ch?380:500);}
function abTo(i,snap){const V=abEl(),e=V&&V.children[i];if(!e)return;V.scrollTo({left:e.offsetLeft+e.offsetWidth/2-V.clientWidth/2,behavior:snap||JUICE_RM()?"instant":"smooth"});}
function abMount(){const V=abEl(),M=UI.modal;if(!V){if(ASP.k&&!(M&&M.type==="campacts"))asStop();return;}if(V._on)return;V._on=1;V._t=performance.now();const i=Math.max(0,M.K.indexOf(M.at));V._i=i;abTo(i,1);abLay();abSet(i,1);let tk=0;
  V.addEventListener("scroll",()=>{if(tk)return;tk=1;requestAnimationFrame(()=>{tk=0;if(abEl()!==V)return;const b=abLay();if(b!==V._i)abSet(b);});},{passive:true});
  /* a mouse can drag the shelf, a wheel and the arrow keys turn it */
  let dx=null,mv=0;V.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")return;dx=[e.clientX,V.scrollLeft];mv=0;});const up=()=>{if(dx){dx=null;V.classList.remove("drag");if(mv>6)abTo(V._i);}};V.addEventListener("pointermove",e=>{if(!dx)return;const d=e.clientX-dx[0];mv=Math.max(mv,Math.abs(d));if(mv>6){V.classList.add("drag");V.scrollLeft=dx[1]-d;}});V.addEventListener("pointerup",up);V.addEventListener("pointerleave",up);
  V.addEventListener("click",e=>{const it=e.target.closest(".abit");if(!it)return;const j=+it.dataset.i;if(mv>6||j!==V._i||it.classList.contains("lk")){e.stopPropagation();e.preventDefault();if(mv<=6)abTo(j);mv=0;}},true);
  let wl=0;V.addEventListener("wheel",e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();const n=performance.now();if(n-wl<170)return;wl=n;abTo(Math.max(0,Math.min(M.K.length-1,V._i+(e.deltaY>0?1:-1))));},{passive:false});
  V.addEventListener("keydown",e=>{const d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(d){e.preventDefault();abTo(V._i+d);}});
  LOOPS.add(t=>{if(abEl()===V)abPaint(t);});startLoops();abPaint();}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{abMount();abGainShow();const x=document.querySelector(".m-campacts .abx");if(x){let y=0,e=x;while(e&&!e.classList.contains("modal")){y+=e.offsetTop;e=e.offsetParent;}x.style.setProperty("--abh",Math.max(0,y-8)+"px");}}catch(e){console.warn("album",e);}return r;};}
Object.assign(ACT,{abview:d=>{SETTINGS.actView=d.v;saveSettings();if(d.v==="grid")asStop();AU.sfx("abflip");render();},
  abgo:d=>{const V=abEl();if(V)abTo(Math.max(0,Math.min(V.children.length-1,(V._i||0)+(+d.v))));},
  /* play: the sleeve jumps, then the activity runs exactly as it did after the old "confirm" */
  abdo:d=>abLeave(d.v,()=>ACT.campact({v:d.v})),abmg:d=>abLeave(d.v,()=>{const a=CAMP_ACTIONS[d.v];if(!a||!a.mg||G.campUsed)return;UI.modal=null;render();BAG.openMode(a.mg,d.v);})});
function abLeave(k,go){const M=UI.modal,a=CAMP_ACTIONS[k];if(!M||M.go||!a||G.campUsed||campActLocked(G,a)||(a.cost>0&&G.cash<a.cost))return;const c=document.querySelector(".abit.c .abcv"),V=abEl();asStop();AU.sfx("abplay");buzz([12,30,20]);if(!c||JUICE_RM()){go();return;}M.go=1;const X=V.closest(".abx");X.classList.add("go");const q=c.getBoundingClientRect();paySpark(q.left+q.width/2,q.top+q.height/2,5);setTimeout(()=>{if(UI.modal===M){M.go=0;go();}},430);}

/* ---------- gains that feel great: after the scene each line lands on its own, the number rolls up, coins and hearts jump out of it, the pitch climbs, the last one rings ---------- */
const GN_IC=[[/^เงิน/,"coin"],[/^ชื่อเสียง/,"star"],[/^ความล้า/,"sweat"],[/^กำลังใจ/,"heart"],[/^ความเชื่อใจ/,"s_link"],[/^ความสวย/,"s_school"],[/^เศษดาว/,"s_bolt"],[/เตะ/,"kick"],[/หมัด/,"punch"],[/ศอก/,"elbow"],[/เข่า/,"knee"],[/ความเร็ว/,"s_fly"],[/ความอึด/,"s_breath"]];
const gnNum=s=>{const m=String(s).replace(/,/g,"").match(/-?\d+(\.\d+)?/);return m?+m[0]:null;};
function abGainShow(){const M=UI.modal,R=document.querySelector(".campres");if(!M||M.type!=="campres"||!R||!M.d||!M.d.length)return;const U=R.querySelector(".cdiff");if(!U||U._g)return;U._g=1;U.classList.add("gn");const L=[...U.children].map((li,i)=>{const [n,x,y,ok]=M.d[i]||[];const a=gnNum(x),b=gnNum(y),ic=(GN_IC.find(q=>q[0].test(n||""))||[0,"s_bolt"])[1],dc=(String(y).match(/\.(\d+)/)||["",""])[1].length,dl=b-a,sg=(dl>0?"+":"−")+(/฿/.test(y)?"฿":"")+Math.abs(dl).toLocaleString("en-US",{minimumFractionDigits:dc,maximumFractionDigits:dc});li.insertAdjacentHTML("afterbegin",PIC(ic));if(/฿/.test(y))li.classList.add("cash");li.querySelector("b").insertAdjacentHTML("beforebegin",`<em>${sg}</em>`);return {li,a,b,ok,ic,dc,m:/฿/.test(y)};});
  if(M.gn||JUICE_RM()){U.classList.add("dn");return;}const t0=performance.now(),wait=()=>{if(!R.isConnected||UI.modal!==M)return;if(!R.classList.contains("skip")&&performance.now()-t0<3050){requestAnimationFrame(wait);return;}M.gn=1;run();};
  const run=()=>L.forEach((q,i)=>setTimeout(()=>{if(!q.li.isConnected)return;q.li.classList.add("in");const b=q.li.querySelector("b"),last=b.lastChild,fin=last&&last.nodeType===3?last.nodeValue:null,pre=fin&&/^\s*→/.test(fin)?" → ":"",T=performance.now(),D=520,f=v=>(q.m?"฿":"")+v.toLocaleString("en-US",{minimumFractionDigits:q.dc,maximumFractionDigits:q.dc});AU.sfx(q.ok?"gnup"+Math.min(5,i):"gndn");buzz(q.ok?12:6);
      const r=q.li.getBoundingClientRect(),x=r.left+26,y=r.top+r.height/2;if(q.ok)gnBurst(q.ic,x,y,r.right-60);
      if(fin!=null&&q.a!=null&&q.b!=null){const st=()=>{if(!last.parentNode)return;const k=Math.min(1,(performance.now()-T)/D),e=1-Math.pow(1-k,3);last.nodeValue=k<1?pre+f(+(q.a+(q.b-q.a)*e).toFixed(q.dc)):fin;if(k<1)requestAnimationFrame(st);else{q.li.classList.add("hit");mcAnim(b,[{transform:"scale(1)"},{transform:"scale(1.28)",offset:.3},{transform:"scale(1)"}],{duration:240,easing:"steps(7)"});}};st();}
      if(i===L.length-1)setTimeout(()=>{if(!R.isConnected)return;if(L.some(z=>z.ok)){AU.sfx("gnend");const q2=U.getBoundingClientRect();grConf(q2.left+q2.width/2,q2.top,L.filter(z=>z.ok).length>2?34:20);}U.classList.add("dn");},560);},60+i*300));
  requestAnimationFrame(wait);}
/* the thing itself jumps out of the line: coins for money, hearts for spirit, stars for fame */
function gnBurst(ic,x,y,x2){for(let i=0;i<7;i++){const e=document.createElement("i"),a=-1.2+i/6*2.4,z=18+(i%3)*4;e.className="payc";e.style.width=z+"px";e.innerHTML=PIC(ic);document.body.appendChild(e);const X=x-z/2,Y=y-z/2,dx=Math.sin(a)*(46+sxR(i)*30),dy=-Math.cos(a)*(50+sxR(i+3)*34);const A=mcAnim(e,[{transform:`translate(${X}px,${Y}px) scale(.4)`,opacity:1},{transform:`translate(${X+dx}px,${Y+dy}px) scale(1.15)`,opacity:1,offset:.45},{transform:`translate(${X+dx*1.2}px,${Y+dy+44}px) scale(.8)`,opacity:0}],{duration:620+i*30,easing:"cubic-bezier(.2,.7,.5,1)",fill:"both"});if(A)A.onfinish=()=>e.remove();else e.remove();}paySpark(x2,y,2);}
for(let i=0;i<6;i++)FXN["gnup"+i]=(D,t)=>{const m=[72,74,76,79,81,84][i];SV.mal(D,t,m,.2);SV.mal(D,t+.07,m+4,.18);SV.mal(D,t+.14,m+7,.2);for(let k=0;k<6;k++)SV.o(D,t+.05+k*.07,"sine",scHz(m+12+k*2),.03,.001,.06);SV.bell(D,t+.5,m+12,.045);SV.wood(D,t,.1,1);};
FXN.gndn=(D,t)=>{SV.ep(D,t,62,.1,.4);SV.ep(D,t+.09,59,.09,.5);};
FXN.gnend=(D,t)=>{[72,76,79,84].forEach(m=>SV.ep(D,t,m,.08,1.1));SV.ching(D,t,.2);SV.tum(D,t,.3);[88,91,96,100,103].forEach((m,i)=>SV.mal(D,t+.06+i*.05,m,.13));SV.bell(D,t+.34,96,.05);};
