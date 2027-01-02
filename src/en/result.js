/* ================= v1.91.561 (Man, 27 Dec 2026, with a marked-up picture of the loss page) =================
   "1 the ring stays the same size, always full, never shrunk · 2 everything fits the screen and the next button can be pressed at once, no scrolling ·
    in this order: won or lost, the score, three reasons (the real main ones first), the graph, then review on the left and next on the right" */

/* ---------- what each thing was worth ---------- */
/* While the bout is on, copies of the two fighters box it again a few dozen times with one thing changed (no style edge, her weakest group brought level, rested, scouted…).
   How much the win rate moves is that thing's weight, so the first reason on the page is the one that mattered most. Two bouts at a time, nothing the fight uses is touched. */
const WI_N=60;
function wiTasks(U){const b=U.b,A=G.F[b.a],B=G.F[b.b],cp=(f,o)=>({...f,a:{...f.a},...o});if(!A||!B||!A.a||!B.a)return null;const T=[{k:"base",a:cp(A),b:cp(B)}],pl=U.plan||"balanced";
  if(styleEdge(U.F&&U.F.A&&U.F.A.fst||fightStyle(A),U.F&&U.F.B&&U.F.B.fst||fightStyle(B))!==0)T.push({k:"style",a:cp(A),b:cp(B),flat:1});
  const av=(f,ks)=>ks.reduce((t,k)=>t+(f.a[k]||0),0)/ks.length;
  for(const [n,ks] of ATTR_GROUPS){const d=av(B,ks)-av(A,ks);if(Math.abs(d)<.8)continue;const me=cp(A);for(const k of ks)me.a[k]=Math.max(1,(me.a[k]||0)+d);T.push({k:(d>0?"up:":"dn:")+n,a:me,b:cp(B)});}
  if(Math.abs((B.vet||0)-(A.vet||0))>=.4)T.push({k:"vet",a:cp(A),b:cp(B,{vet:A.vet||0})});
  if((A.fatigue||0)>=15)T.push({k:"fat",a:cp(A,{fatigue:0}),b:cp(B)});
  if(pl!=="balanced")T.push({k:"plan",a:cp(A),b:cp(B),plan:"balanced"});
  T.push({k:"scout",a:cp(A,{counterPrep:!A.counterPrep}),b:cp(B)});for(const t of T)t.plan=t.plan||pl;return T;}
function* wiRun(T,J,rounds,N,s0){const seat=styleEdge;for(let i=0;i<N;i++)for(const t of T){if(t.flat)styleEdge=()=>0;try{const F=newFight(t.a,t.b,{seed:(s0||7001)+i*37,rounds,planA:t.plan});while(!F.over){F.A.instr=aiCorner(F,F.A,F.B);F.B.instr=aiCorner(F,F.B,F.A);fightRound(F);}
    const w=F.result.win,x=F.A.dmgDealt,y=F.B.dmgDealt;J.w[t.k]=(J.w[t.k]||0)+(w==="A"?1:w==="D"?.5:0);J.s[t.k]=(J.s[t.k]||0)+(x+y?x/(x+y):.5);J.n[t.k]=(J.n[t.k]||0)+1;}finally{styleEdge=seat;}yield;}}
/* what each one was worth, as a share of the win rate. The share of the damage moves with it but is far less noisy (and still speaks when one side is so much stronger that the win rate sits at the floor), so the two are read together */
function wiRead(J){const W={},p=J.w.base/J.n.base,q=J.s.base/J.n.base,c=clamp(4*p*(1-p),0,1);for(const k in J.w)if(k!=="base"){const d=J.w[k]/J.n[k]-p,e=(J.s[k]/J.n[k]-q)*2.6;W[k]=d*c*.4+e*(1-c*.4);}return W;}
function wiStart(U){try{if(!U||!U.F||U.brawl||U.tape||U.wi)return;const T=wiTasks(U);if(!T)return;const J=U.wi={w:{},s:{},n:{},ft:Math.round(G.F[U.b.a].fatigue||0),keys:T.map(t=>t.k)};J.g=wiRun(T,J,U.b.rounds||3,WI_N);
  const step=()=>{if(UI.fight!==U||J.done||U.stage==="done")return;if(document.hidden){setTimeout(step,900);return;}try{for(let i=0;i<2;i++)if(J.g.next().done){J.done=1;return;}}catch(e){J.done=J.bad=1;return;}setTimeout(step,60);};setTimeout(step,1200);}catch(e){}}
/* the bout is over: finish what is left for a moment (a skipped fight has had no time), then read the weights */
function wiEnd(U){const J=U&&U.wi;if(!J||!U.F||U.F.wi)return;try{const t=performance.now();while(!J.done&&performance.now()-t<160)if(J.g.next().done)J.done=1;}catch(e){J.bad=1;}
  const W=U.F.wi={ft:J.ft,plan:U.plan||"balanced"};if(J.bad||(J.n[J.keys[J.keys.length-1]]||0)<8)return;Object.assign(W,wiRead(J));}
/* a tenth of the win rate = 1 point; without a measurement the old fixed weight stands. sg −1 = something that helped us */
const wiW=(F,k,d,sg)=>{const v=F&&F.wi&&F.wi[k];return v==null?d:v*10*(sg||1);};
{const _fs=fightStart;fightStart=function(quick){const U=UI.fight,r=_fs.apply(this,arguments);if(!quick)wiStart(U);return r;};
 const _fe=fightEnd;fightEnd=function(){wiEnd(UI.fight);return _fe.apply(this,arguments);};}

/* ---------- the reasons ---------- */
/* v1.91.561 round 5 (Man: "the reasons must really be the reasons"): two kinds only — what the measuring says was worth something, and what happened in front of everyone (a knockdown, the weapon that scored, the round that turned it).
   Nothing that only repeats the score. [weight, what, number or advice, icon, graph row, key] */
const WPN={punch:"Punch",kick:"Kick",knee:"Knee",elbow:"Elbow"},WPN_TOP={punch:"Punches scored the most",kick:"Kicks scored the most",knee:"Knees scored the most",elbow:"Elbows scored the most"},WPN_HIT={punch:"Hit most by punches",kick:"Hit most by kicks",knee:"Hit most by knees",elbow:"Hit most by elbows"},WPN_FIX={punch:"Guard against punches",kick:"Guard against kicks",knee:"Guard against knees",elbow:"Guard against elbows"},GRP_IC={"Weapons":"punch","Technique":"defense","Body":"w_heavy","Mind":"prep"};
const nTimes=n=>n===1?"once":`${n} times`;
const topW=S=>Object.entries(S.wl||{}).sort((a,b)=>b[1]-a[1])[0]||["",0];
/* the round after which the lead never changed hands, in a bout decided by a point or two */
function turnRound(F,s){const C=F.cards||[];let d=0,t=0;for(let i=0;i<C.length;i++){const p=d;d+=(C[i][0]-C[i][1])*s;if(d>0&&p<=0)t=i+1;if(d<=0)t=0;}return d>0&&d<=2&&t>=2?t:0;}
const resTie=F=>{const C=F.cards||[];return !!C.length&&C.reduce((n,c)=>n+c[0]-c[1],0)===0&&F.result.win!=="D";};
function winWhy(F,U){try{const A=F.A,B=F.B,me=A.f,op=B.f,W=[],ko=/KO/.test(F.result.type),MIN=.4,put=(w,...r)=>{if(w>=MIN)W.push([w,...r]);};
  if(A.fst&&B.fst&&styleEdge(A.fst,B.fst)>0)put(wiW(F,"style",2.6,-1),`${FSTYLE[A.fst]} Beats ${FSTYLE[B.fst]}`,"","balanced");
  if(B.kd)put(1.3*B.kd+(ko?3:0),ko?"Knocked her out":"Knocked her down",nTimes(B.kd),"dizzy","kd");
  const av=(f,ks)=>ks.reduce((t,k)=>t+(f.a[k]||0),0)/ks.length;for(const [n,ks] of ATTR_GROUPS){const d=av(me,ks)-av(op,ks);if(d>=.8)put(wiW(F,"dn:"+n,d/3,-1),`${n}: stronger`,`+${Math.round(d*10)/10}`,GRP_IC[n],"g:"+n);}
  if((me.vet||0)-(op.vet||0)>=.4)put(wiW(F,"vet",1,-1),"More ring experience",`+${Math.round((me.vet-(op.vet||0))*10)/10}`,"star","ovr");
  if(A.counterPrep)put(wiW(F,"scout",1.4,-1),"Trained a counter for her","","tape","hit");
  if(F.wi&&F.wi.plan&&F.wi.plan!=="balanced"&&PLANS[F.wi.plan])put(wiW(F,"plan",0,-1),"The plan worked",PLANS[F.wi.plan].name,"prep");
  if(A.peak)put(1.2,"Fought in peak form","","star");
  if(B.sta<30&&A.sta-B.sta>=15)put(1+(30-B.sta)/30*1.2,"She ran out of energy first",`${Math.round(A.sta)}% : ${Math.round(B.sta)}%`,"cond","sta");
  if(A.rageUsed)put(1.5,"Blood-boil mode turned the fight","","star");
  const [w,n]=topW(A);if(n>=3&&A.landed>B.landed)put(.5+1.6*n/Math.max(1,A.landed)*(A.landed-B.landed)/A.landed*2,WPN_TOP[w],nTimes(n),w,"w:"+w);
  const T=turnRound(F,1);if(T)put(1.7,"Took the lead and kept it",`Round ${T}`,"bell");
  if(resTie(F))put(1.6,"Level cards, we were cleaner",`${Math.round(A.pts)} : ${Math.round(B.pts)}`,"target","pts");
  if(U.careOK>=2)put(.35*U.careOK,"Good corner care",nTimes(U.careOK),"rest");
  /* fewer than three that mattered: what the numbers of the bout itself show, only where they are on our side */
  if(W.length<3){const pa=A.thrown?A.landed/A.thrown:0,pb=B.thrown?B.landed/B.thrown:0,C=F.cards||[],wn=C.filter(c=>c[0]>c[1]).length;if(pa-pb>=.05)W.push([.35,"More accurate",`${Math.round(pa*100)}% : ${Math.round(pb*100)}%`,"target","acc"]);if(A.landed>B.landed)W.push([.33,"Landed more",`${A.landed} : ${B.landed}`,"target","hit"]);else if(A.pts-B.pts>=1)W.push([.33,"Our shots scored more",`${Math.round(A.pts)} : ${Math.round(B.pts)}`,"star","pts"]);
    if(n>=2&&n>((B.wl||{})[w]||0))W.push([.3,WPN_TOP[w],nTimes(n),w,"w:"+w]);if(C.length>1&&wn*2>C.length&&!ko)W.push([.2,"Won more rounds",`${wn}/${C.length}`,"bell"]);}
  const seen={};return W.sort((a,b)=>b[0]-a[0]).filter(x=>!seen[x[1]]&&(seen[x[1]]=1)).slice(0,3);}catch(e){return [];}}
const WHY_IC={style:"balanced",kd:"dizzy",hit:"defense",sta:"cond",lvl:"star",vet:"star",tape:"tape",ctr:"tape",fat:"rest",acc:"target",less:"target",close:"bell",rds:"bell",wpt:"star",round:"bell",tie:"target",plan:"prep"},WHY_G={kd:"kd",hit:"hit",sta:"sta",lvl:"lvl",vet:"ovr",tape:"hit",ctr:"hit",fat:"sta",acc:"acc",less:"hit",wpt:"pts",tie:"pts"};
const lossRows=F=>lossWhy(F).map(x=>{const D=x[4]||{};return [0,x[3]||x[0],whyFix(x,F),D.k==="stat"?GRP_IC[D.g]:D.k==="wpn"?D.w:WHY_IC[D.k]||"bell",D.k==="stat"?"g:"+D.g:D.k==="wpn"?"w:"+D.w:WHY_G[D.k]||""];});
/* the short thing to do about each reason; the full advice is in the review */
/* of the styles that beat hers, one our fighter has a skill line for */
const fixSty=F=>{const ok=Object.keys(FSTYLE_BEATS).filter(s=>FSTYLE_BEATS[s].includes(F.B.fst));let L=[];try{L=(styleLines(G.F[F.A.f.id])||[]).map(x=>x.st);}catch(e){}return ok.find(s=>L.includes(s))||ok[0];};
function whyFix(x,F){const D=x[4]||{};return D.k==="style"?`Try ${FSTYLE[fixSty(F)]}`
  :D.s?`Train ${ATTR_LABEL[D.s]}`:D.k==="sta"?`Train ${ATTR_LABEL.stamina}`:D.k==="stat"?`Train ${D.g}`:D.k==="lvl"?"Level up first":D.k==="vet"?"Pick closer matches":D.k==="tape"?"Tape, then counter":D.k==="ctr"?"Train a counter":D.k==="fat"?"Rest before fights":D.k==="acc"?"Wait for openings":D.k==="less"?"Train best weapon":D.k==="wpn"?WPN_FIX[D.w]:D.k==="round"||D.k==="rds"?"Attack in the last round":D.k==="wpt"?"Use kicks and knees":D.k==="tie"?"Win by more":D.k==="plan"?"Try another plan":"Ask for a rematch";}
/* ---------- the graph: first the rows the reasons speak of, then the widest gaps ---------- */
function resGaps(F,win,R){const A=F.A,B=F.B,me=A.f,op=B.f,s=win?1:-1,r1=x=>Math.round(x*10)/10,pc=S=>S.thrown?Math.round(S.landed/S.thrown*100):0,av=(f,ks)=>r1(ks.reduce((t,k)=>t+(f.a[k]||0),0)/ks.length),
   M={kd:["Knocked down",A.kd,B.kd,""],hit:["Landed",A.landed,B.landed,""],acc:["Accuracy",pc(A),pc(B),"%"],sta:["Energy",Math.round(A.sta),Math.round(B.sta),"%"],ovr:["Overall",r1(effOvr(G,me)),r1(effOvr(G,op)),""],lvl:["Level",me.lvl||1,lvSeen(op),""],pts:["Points",Math.round(A.pts),Math.round(B.pts),""]};
  for(const [n,ks] of ATTR_GROUPS)M["g:"+n]=[n,av(me,ks),av(op,ks),""];for(const w in WPN)M["w:"+w]=[WPN[w],(A.wl||{})[w]||0,(B.wl||{})[w]||0,""];
  const out=[],use={},add=k=>{if(k&&M[k]&&!use[k]&&out.length<3){use[k]=1;out.push(M[k]);}};R.forEach(x=>add(x[4]));
  const gap=k=>{const [,a,b]=M[k];return (a-b)*s/Math.max(a,b,1);};["hit","acc","sta","ovr"].sort((a,b)=>gap(b)-gap(a)).forEach(add);return out;}
const resRounds=C=>C.length?`<p class="rsr">${C.map((c,i)=>`<span class="${c[0]>c[1]?"w":c[0]<c[1]?"l":""}"><small>R${i+1}</small><b>${c[0]}–${c[1]}</b></span>`).join("")}</p>`:"";
/* ---------- the page ---------- */
const resType=r=>String(r.type).replace(/^ชนะ/,"").replace("\u52dd\u3061","").replace("Decision win","Decision");
/* v1.91.561 round 5 (Man): the verdict is a thing you can see — a red rubber stamp for a loss, a gold plate for a win. The word is drawn dot by dot from the page's own font, so it works in every language */
const RSGN_IMG={};
function resSign(txt,k){const id=k+txt;if(RSGN_IMG[id])return RSGN_IMG[id];try{
  const S=22,c=document.createElement("canvas"),x=c.getContext("2d",{willReadFrequently:true}),ff=getComputedStyle(document.documentElement).getPropertyValue("--f-display")||"sans-serif",f=`700 ${S}px ${ff}`;x.font=f;
  const w=Math.ceil(x.measureText(txt).width),PX=Math.max(k==="win"?17:11,Math.ceil(((k==="win"?76:66)-w)/2)),W=w+PX*2,H=36;c.width=W;c.height=H;x.font=f;x.textBaseline="alphabetic";x.fillStyle="#fff";x.fillText(txt,PX,28);
  const A=x.getImageData(0,0,W,H).data,on=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&A[(j*W+i)*4+3]>112,near=(i,j,r)=>{for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)if(on(i+a,j+b))return 1;return 0;};
  x.clearRect(0,0,W,H);const P=(i,j,col,n,m)=>{x.fillStyle=col;x.fillRect(i,j,n||1,m||1);},R=(X,Y,w2,h2,col)=>{P(X+1,Y,col,w2-2,h2);P(X,Y+1,col,w2,h2-2);};
  if(k==="lose"){const r="#ff4d60",d="#4a0d1c";R(0,0,W,H,"#14060d");R(1,1,W-2,H-2,r);R(3,3,W-6,H-6,d);R(4,4,W-8,H-8,"#d8344a");R(5,5,W-10,H-10,d);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(on(i,j))P(i,j,j<17?"#ffe3e2":"#ff97a0");else if(near(i,j,1))P(i,j,"#1d040c");}
    let s=7;for(let n=0;n<W*.75;n++){s=(s*1103515245+12345)&0x7fffffff;const i=s%W,j=(s>>9)%H;if(j<6||j>H-7||i<6||i>W-7)P(i,j,d,1+(s>>5)%2,1);} /* worn ink on the frame only: the word stays clean */
  }else if(k==="win"){const o="#241202";for(const m of [0,1]){const X=i=>m?W-1-i:i;for(let j=9;j<33;j++){const n=j<21?Math.floor((j-9)/3):Math.floor((32-j)/3);for(let i=n;i<9;i++)P(X(i),j,i===n||j===9||j===32?o:i>6?"#8a4a12":"#d98b22");}}
    R(5,2,W-10,H-5,o);R(6,3,W-12,H-7,"#fff0b0");R(7,4,W-14,H-8,"#f2b632");P(8,5,"#ffd968",W-16,9);P(8,H-9,"#d28a1c",W-16,4);R(8,5,W-16,1,"#fff6cf");
    for(const [i,j] of [[9,6],[W-10,6],[9,H-7],[W-10,H-7]]){P(i-1,j,"#8a4a12",3);P(i,j-1,"#8a4a12",1,3);P(i,j,"#fff6cf");}
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(on(i,j))P(i,j,j<17?"#ffffff":"#fff0c4");else if(near(i,j,1)||on(i,j-2))P(i,j,"#5a1c0c");}
  }else{R(0,1,W,H-2,"#120e20");R(1,2,W-2,H-4,"#a9b6e6");R(3,4,W-6,H-8,"#3a4478");for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(on(i,j))P(i,j,"#f0f3ff");else if(near(i,j,1))P(i,j,"#1a2044");}}
  return RSGN_IMG[id]=`<img src="${c.toDataURL()}" alt="${esc(txt)}" width="${W}" height="${H}" style="--sgr:${(W/H).toFixed(3)}">`;}catch(e){return `<b>${esc(txt)}</b>`;}}
/* tighter one notch at a time: first her line goes, then the sizes */
const resNotch=n=>[""," h1"," h1 m1"," h1 t1"," h1 t2"," h1 t3"][n||0]||"";
function resCard(F,U){const r=F.result,win=r.win==="A",draw=r.win==="D",C=F.cards||[],ko=/KO/.test(r.type)&&(/TKO/.test(r.type)?"TKO":"KO"),dt=(/\((.+)\)/.exec(r.type)||[])[1],sum=i=>C.reduce((n,c)=>n+c[i],0),pts=C.length&&r.score&&!r.street;
  const L=U.resL||(U.resL=win?winWhy(F,U):lossRows(F)),D=resGaps(F,!!win,L);if(!U.resAt)U.resAt=performance.now();const el=((performance.now()-U.resAt)/1000).toFixed(2),pay=U.res&&U.res.pay||0;
  const bar=([n,a,b,u],i)=>{const m=Math.max(a,b,1),w=v=>Math.max(2,Math.round(v/m*100));return `<div class="rsd"><b class="ptA num">${a}${u}</b><i class="a"><u style="width:${w(a)}%"></u></i><span>${n}</span><i class="b"><u style="width:${w(b)}%"></u></i><b class="ptB num">${b}${u}</b></div>`;};
  const S=typeof boutSay==="function"?boutSay(U):null,say=S?herSayHTML(S):""; /* the last two rows only show where the screen has room for them */
  const how=ko&&!pts?`${dt?esc(dt)+" · ":""} Round ${r.round}`:pts&&!draw&&sum(0)===sum(1)?(win?"Level score, we were better":"Level score, she was better"):esc(resType(r).replace(/ *\(.+\)$/,""));
  return `<div class="result px rsx ${win?"win":draw?"draw":"lose"}${resNotch(U.resT)}" style="--el:${el}s">
   <div class="rsh"><div class="rsw">${resSign(win?"Win!":draw?"Draw":"Loss",win?"win":draw?"draw":"lose")}</div>
    <div class="rsi"><p class="rsl"><b class="rss" data-rd="260">${pts?`<i class="ptA num">${sum(0)}</i><s>–</s><i class="ptB num">${sum(1)}</i>`:ko?`<i class="ko">${ko}</i>`:""}</b><small>${how}</small></p>
     ${!win&&!draw&&!pay&&U.b&&!U.b.region&&((TIER[U.b.tier]||{}).off||U.b.first)?NOREC:""}
     ${pay?`<div class="rsm" data-rd="420">${PIC("coin")}<b class="num">+${fmt(pay)}</b>${[0,1,2,3,4,5,6].map(i=>`<i style="--k:${i};--x:${[-46,-28,-12,6,24,40,58][i]}px;--y:${[-20,-34,-26,-40,-28,-36,-18][i]}px">${PIC("coin")}</i>`).join("")}</div>`:""}</div></div>
   ${typeof spRow==="function"?spRow(U):""}
   ${L.length?`<div class="rsy"><h4><b>${win?"Why she won":draw?"Why it was not a win":"Why she lost"}</b>${win?"":"<span>What to do</span>"}</h4><ol>${L.map(([,t,x,ic],i)=>`<li style="--i:${i}"><i>${PIC(ic)||PIC("target")}<b>${i+1}</b></i><span>${esc(t)}</span>${x?`<em>${esc(x)}</em>`:""}</li>`).join("")}</ol></div>`:""}
   <div class="rsdt" data-rd="1000"><div class="rsg">${D.map(bar).join("")}</div>${resRounds(C)}${say}</div>
   <div class="ctrl frgo rsb"><button class="btn" data-act="frev">Review</button>${typeof shpKey==="function"?shpKey("fight"):""}<button class="btn primary" data-act="fdone">Next ▸</button></div></div>`;}
/* the line she says after the bell hangs over her own head, whatever the size of the ring (Man, 27 Dec: on a computer it floated off to the right) */
function bubPlace(){const e=document.querySelector(".stagewrap .obub"),cv=e&&document.getElementById("fstage"),s=FS.B;if(!cv||!s||!cv.clientWidth)return;const W=cv.width,H=cv.height,q=cv.clientWidth/W,h=H*.5*(typeof ringK==="function"?ringK(s.f):1),w=e.parentElement,
   hx=cv.offsetLeft+(s.x+(s.ko?h*.74:h*.02))*q,hy=cv.offsetTop+(H*.8-h*(s.ko?.36:.9))*q,bw=e.offsetWidth,L=Math.max(cv.offsetLeft+4,Math.min(cv.offsetLeft+cv.clientWidth-bw-4,hx-bw*.4)),B=Math.min(w.clientHeight-hy+9,w.clientHeight-cv.offsetTop-e.offsetHeight-3),k=Math.round(L)+"/"+Math.round(B);
  if(e._k===k)return;e._k=k;e.classList.add("at");e.style.left=Math.round(L)+"px";e.style.bottom=Math.round(B)+"px";e.style.setProperty("--tx",Math.round(Math.max(12,Math.min(bw-24,hx-L-6)))+"px");}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(UI.fight&&UI.fight.stage==="done"){bubPlace();LOOPS.add(bubPlace);}}catch(e){}return r;};}
/* everything else about the bout: round by round, what worked, what Kru and Rin say, the full log */
function resReview(F,U){const r=F.result,me=G.F[U.b.a],op=G.F[U.b.b],C=F.cards||[],acc=s=>s.thrown?Math.round(s.landed/s.thrown*100)+"%":"—",last=G.losses&&G.losses[G.losses.length-1],lost=r.win==="B"&&last&&last.a===me.id&&last.b===U.b.b;
  const log=`<details class="logd" ${UI.logOpen?"open":""} ontoggle="UI.logOpen=this.open"><summary>Full fight log</summary><div class="flog">${U.shown.map(l=>l.rd?`<div class="rd">${l.rd}</div>`:`<div class="${l.s}">${esc(l.t||"")}</div>`).join("")}</div></details>`;
  const S=typeof boutSay==="function"?boutSay(U):null,say=S?herSayHTML(S):"";
  const body=lost?lossBody(last):`<h3>Review: ${esc(me.name)} vs ${esc(op.name)}</h3>${resRounds(C)}
   <ul class="insight">${fightInsight(F,U)}</ul><div class="rs3">${[["Landed",`${F.A.landed}/${F.A.thrown}`,`${F.B.landed}/${F.B.thrown}`],["Accuracy",acc(F.A),acc(F.B)],["Knocked down",F.A.kd,F.B.kd]].map(([t,a,b])=>`<div><small>${t}</small><span><b class="num ptA">${a}</b><i>:</i><b class="num ptB">${b}</b></span></div>`).join("")}</div>
   ${coachOn()?`<div class="ctip big"><img src="${faceSrc("coach")}" alt=""><span><b>${coachNm()}:</b> ${coachNote(F,me)}</span></div>`:""}${G.F.rin.camp==="player"&&me.id!=="rin"?`<div class="ctip big"><img src="${faceSrc("rin","happy")}" alt=""><span><b>Rin:</b> ${rinNote(F)}</span></div>`:""}`;
  return `<div class="fpop"><div class="fpop-in px">${body}${say}${log}<button class="btn primary rsx-c" data-act="frev">Close</button></div></div>`;}
/* whatever the language or the screen, the page fits: one notch tighter at a time until it does */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const U=UI.fight;if(U&&U.stage==="done"&&!U.brawl){const e=document.querySelector(".rsx");if(e){const set=n=>{e.classList.remove("h1","m1","t1","t2","t3");resNotch(U.resT=n).trim().split(" ").forEach(c=>c&&e.classList.add(c));};if(U.resW!==innerWidth+"x"+innerHeight){U.resW=innerWidth+"x"+innerHeight;set(0);}
   e.classList.add("fit"); /* measured at rest: a stamp in mid-air is not the size of the page */
   while((U.resT||0)<5&&e.scrollHeight>e.clientHeight+1)set((U.resT||0)+1);e.classList.remove("fit");}}}catch(e){}return r;};
 addEventListener("resize",()=>{const U=UI.fight;if(U&&U.stage==="done"&&!U.brawl)render();});}
