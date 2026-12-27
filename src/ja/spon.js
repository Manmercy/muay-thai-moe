/* ================= v1.91.561 (Man, 27 Dec 2026): "when I watch boxing there is always somebody paying out when a cut opens — look it up, how could we use it?" → "go" =================
   On Thai television a balm or stomach-medicine brand pays the boxers so many baht a stitch, and everyone at home knows the line. Here the ringside sponsor is a made-up one, a balm tin with a soft fist.
   1 a cut in an official bout: the booth shouts it, the board under the ring turns into the sponsor's, the stitches are counted out and coins drop — 500 baht a stitch to our camp, whichever of the two is cut
   2 a knockout win with a kick, a knee or an elbow: a red packet, bigger on bigger nights
   How many stitches is fixed by the bout itself, so nothing is rolled twice; the money is paid once, when the bout is over. Side bouts, events, friendlies and the first lesson have no sponsor. */
const SP_BAHT=500,SP_KO={local:500,district:1000,semi:2000,final:5000},SP_WN={kick:"キック",knee:"ヒザ",elbow:"ヒジ"};
const SP_SAY=["切れました！やわ拳バームが1針500バーツ！","切れた！切れた！切れた！やわ拳が財布を出します！","血が出た！やわ拳は太っ腹、1針500バーツ！","みんなで針を数えよう！やわ拳が1針500バーツ！","眉が切れて痛い！でもやわ拳バームがついてます！"];
const spOk=U=>{const b=U&&U.b,R=b&&b.region;return !!(b&&U.F&&!G.casual&&!U.tape&&!U.brawl&&!b.brawl&&!b.ev&&!b.first&&!b.beast&&!b.dm&&!b.nltest&&!(R&&(R.nlfinal||R.nlleg))&&(G.bookings||[]).includes(b)&&(b.win||(TIER[b.tier]||{}).win||0)>0);};
/* one to six stitches, three on average */
const spN=(seed,i)=>{let r=mulberry32(((seed>>>0)+977*(i+1))>>>0)()*100;for(const [n,w] of [[1,14],[2,25],[3,27],[4,17],[5,11],[6,6]])if((r-=w)<0)return n;return 3;};
const spCuts=U=>(U.shown||[]).filter(e=>e.ev==="cut").map((e,i)=>({n:spN(U.F.seed,i),s:e.cs}));
/* the blow that ended it, if it was one of the eight-limb ones */
function spKo(U){const r=U.F.result;if(!r||r.win!=="A"||!/KO/.test(r.type)||/แพทย์|ล้ม 3/.test(r.type))return null;const L=U.shown||[];for(let i=L.length-1;i>=0;i--){const e=L[i];if((e.ev==="hit"||e.ev==="counter")&&sideOf(e,U.F)==="A")return SP_WN[e.w]?{w:e.w,amt:SP_KO[U.b.tier]||(U.b.region?2000:500)}:null;}return null;}
/* ---------- in the bout ---------- */
function spCut(U){if(!spOk(U))return false;const C=spCuts(U),c=C[C.length-1];if(!c)return false;const L=document.querySelector(".fight .live"),S=U.spon={t:performance.now(),n:c.n,k:C.length-1,h:L&&!L.classList.contains("spb")?L.offsetHeight:U.spon&&U.spon.h||66},fr=!(G.flags&&G.flags.spSeen);(G.flags=G.flags||{}).spSeen=1;U.caption={text:SP_SAY[fr?0:((U.F.seed>>>4)+C.length)%SP_SAY.length],side:c.s||"",heat:3,pri:8};U.capAt=performance.now();
  if(JUICE_RM()){AU.sfx("whup");return true;}const at=(ms,f)=>setTimeout(()=>{if(UI.fight===U&&U.spon===S&&U.stage==="playing")try{f();}catch(e){}},ms);
  for(let i=0;i<9;i++)at(120+i*62,()=>AU.sfx("tick"));at(760,()=>{AU.sfx("whup");buzz(24);});for(let i=0;i<c.n;i++)at(980+i*130,()=>{AU.coin?AU.coin(3+i):AU.sfx("whrise"+(3+i));});at(900,()=>spRain(c.n));return true;}
const spLive=U=>U&&U.spon&&U.stage==="playing"&&performance.now()-U.spon.t<3000;
/* the board: same place and height as the points under the ring, so nothing moves and the ring stays clear */
function spBoard(U){const S=U.spon,el=((performance.now()-S.t)/1000).toFixed(2),L=[];for(let k=0;k<13;k++)L.push((k*5+S.k)%6+1);L.push(S.n);
  return `<div class="live px spb" style="--el:${el}s;--sph:${S.h}px" role="status"><i class="sptin">${PIC("tin")}</i><small>やわ拳バーム 1針につき ${fmt(SP_BAHT)}</small><b class="spm">縫合<span class="spr"><span style="--n:${L.length-1}">${L.map(x=>`<i>${x}</i>`).join("")}</span></span>針</b><b class="spa num">${PIC("coin")}+${fmt(S.n*SP_BAHT)}</b></div>`;}
{const _l=liveStats;liveStats=function(){const U=UI.fight;return spLive(U)?spBoard(U):_l.apply(this,arguments);};}
function spRain(n){const c=document.querySelector(".stagewrap"),a=document.querySelector(".spa");if(!c||!a)return;const r=c.getBoundingClientRect(),q=a.getBoundingClientRect();for(let i=0;i<n*3+2;i++){const e=document.createElement("i");e.className="spc";e.innerHTML=PIC("coin");document.body.appendChild(e);const x=r.left+r.width*(.2+.6*((i*37%17)/17)),y=r.top-10,g=r.bottom-26-(i%4)*7,k=e.animate([{transform:`translate(${x}px,${y}px) rotate(0)`,opacity:0},{transform:`translate(${x}px,${y+20}px) rotate(40deg)`,opacity:1,offset:.08},{transform:`translate(${x+(i%2?9:-9)}px,${g}px) rotate(200deg)`,offset:.5,easing:"cubic-bezier(.2,.6,.4,1)"},{transform:`translate(${x+(i%2?15:-15)}px,${g-26}px) rotate(280deg)`,offset:.63,easing:"cubic-bezier(.6,0,.8,.6)"},{transform:`translate(${q.left+4}px,${q.top+q.height/2-10}px) rotate(360deg) scale(.7)`,opacity:1}],{duration:900,delay:i*42,easing:"cubic-bezier(.5,0,.9,.7)",fill:"both"});k.onfinish=()=>e.remove();}}
/* the corner and the result never see a coin left in the air */
{const _r=render;render=function(){const U=UI.fight;if(!U||U.stage!=="playing")document.querySelectorAll(".spc").forEach(e=>e.remove());return _r.apply(this,arguments);};}
/* ---------- after the bout: paid once, listed on the result page ---------- */
{const _f=fightEnd;fightEnd=function(){const U=UI.fight;let P=null;try{if(U&&!U.sp&&spOk(U)){const C=spCuts(U),k=spKo(U),n=C.reduce((a,c)=>a+c.n,0);if(n||k)P={n,cut:n*SP_BAHT,ko:k};}}catch(e){console.warn("spon",e);}
  if(P){U.sp=P;const s=P.cut+(P.ko?P.ko.amt:0);G.cash+=s;G.wkFight=(G.wkFight||0)+s;G.log=G.log||[];if(P.n)G.log.push(`やわ拳バームの縫合代 ${P.n}針 +${fmt(P.cut)}`);if(P.ko)G.log.push(`KOボーナス：${SP_WN[P.ko.w]} +${fmt(P.ko.amt)}`);try{window.MTM_STATS&&MTM_STATS.track("sponsor",{stitches:P.n,ko:P.ko?P.ko.w:null,baht:s,tier:U.b.tier});}catch(e){}}
  return _f.apply(this,arguments);};}
const spRow=U=>{const P=U&&U.sp;return P?`<div class="rspn" data-rd="620">${P.n?`<span><i>${PIC("tin")}</i><em>縫合 ${P.n}針</em><b class="num">+${fmt(P.cut)}</b></span>`:""}${P.ko?`<span class="k"><i>${PIC("packet")}</i><em>KO：${SP_WN[P.ko.w]}</em><b class="num">+${fmt(P.ko.amt)}</b></span>`:""}</div>`:"";};
