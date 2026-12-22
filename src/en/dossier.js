/* v1.91.476 (Man): one dossier for every fighter who isn't ours — rivals, circuit NPCs, rookies, branch fighters:
   - an auto-written bio (nickname, home town, a funny habit, a story people tell about her) — the same for the same fighter every time
   - the last 10 bouts: who, how, which round, which week
   - honours: belts held, best win streak, knockouts
   - "training to beat a style": after losing to a style, she may switch to one that beats it and work the stats it needs
   - the tape shows her style right now and which styles beat it, so the player can plan the counter
   The profile's "ประวัติ" tab shows it; booking cards link to it before you accept. */

const DS_NICK={punch:["Curry-pot Punch","Iron Fist","Firecracker Fist","Bomb Fist"],kick:["Iron Shins","Lightning Leg","Scissor Shin","Chicken-eater Kick"],knee:["Curved knee","Deadly Knee","Bull Knee","Lid-popper Knee"],elbow:["Spinning elbow","Box-cutter Elbow","Razor Elbow","Stitching Elbow"]};
const DS_HOME=["Chiang Mai","Lamphun","Phayao","Phrae","Sukhothai","Phitsanulok","Nakhon Sawan","Chaiyaphum","Maha Sarakham","Roi Et","Yasothon","Sisaket","Surin","Kanchanaburi","Ratchaburi","Prachuap","Ranong","Trang","Phatthalung","Satun"];
const DS_QUIRK=["Eats mango sticky rice before every fight — says it's medicine for the heart.","Talks to her gloves while wrapping; the left one is called 'Auntie Jaem'.",
 "Jogs behind the ice-cream cart every evening. Never buys one.","Scarier of fighting cocks than of her opponents.","Sings country songs in the changing room until officials knock on the door.",
 "Carries five amulets but can't remember which one is from whom.","Counts her steps up to the ring; if it isn't twelve she walks back down.","Can nap anywhere, including on the weigh-in scale.",
 "Keeps three cats named Punch, Kick and Knee.","Has never eaten a vegetable in her life, yet doctors are baffled by her health.","Walks out with a dance she made up at 3 a.m.",
 "Tells ghost stories to her opponent at the weigh-in.","Has worn the same socks to every fight for three years. Never washed.","Gets up at five to mow the whole lane's grass as breathing practice.",
 "Writes down everyone who's ever beaten her in a little notebook. It's still thin.","Sells som tam outside the camp in the mornings; her best customer is a ring referee."];
const DS_TALE=["Once finished a round still holding her flip-flop.","The village says she kicked a coconut palm until the whole bunch fell.","Once went to the wrong province's ring by mistake — fought anyway and won.",
 "Her mum sells curry over rice, so she punches as fast as a lunchtime ladle.","Once dropped her title belt in the river and dived for it all night.","Her first coach was her grandma, who still comes to every fight.",
 "Got her nickname winning her first temple fair at thirteen.","People say she laughs when she gets kicked — plenty of opponents lost their nerve.","Trains on a heavy bag made from her dad's tractor tyre.",
 "Has never lost on a rainy day.","Fought her first bout for the bus fare home, and never stopped.","They say she learned to kick training with an albino buffalo in the paddy."];
const dsH=(f,k)=>typeof stableHash==="function"?stableHash(f.id+":"+k):0;
const dsPick=(f,k,L)=>L[dsH(f,k)%L.length];
const dsMine=f=>f&&f.camp==="player";
const dsHas=f=>f&&!dsMine(f)&&!(typeof PROFILES!=="undefined"&&PROFILES[f.id]);
function dsTop(a){let b="punch";for(const w of ["kick","knee","elbow"])if((a[w]||0)>(a[b]||0))b=w;return b;}
function dsBio(f){const w=dsTop(f.a);return {nick:dsPick(f,"n",DS_NICK[w]),home:f.home&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[f.home]?ROAD_DEST[f.home].name:dsPick(f,"h",DS_HOME),quirk:dsPick(f,"q",DS_QUIRK),tale:dsPick(f,"t",DS_TALE)};}

/* ---------- the record: every bout of every fighter ---------- */
function dsRec(G,f,o,res,how,round){if(!f||!o)return;f.hist=f.hist||[];
  f.hist.unshift({s:G.season||1,w:G.week,o:o.name,oid:o.id,os:typeof fightStyle==="function"?fightStyle(o):null,res,how:how||"",rd:round||0});if(f.hist.length>10)f.hist.length=10;
  if(res==="W"){f.streak=(f.streak||0)+1;f.best=Math.max(f.best||0,f.streak);if(/KO|น็อก|TKO/i.test(how||""))f.kos=(f.kos||0)+1;}else f.streak=0;
  if(res==="L"&&!dsMine(f)&&!f.canon&&["npc","rival","rookie"].includes(f.camp))dsAdapt(G,f,o);}
/* she lost to a style: about one time in three she switches to a style that beats it and works on what that style needs */
function dsAdapt(G,f,o){if(typeof FSTYLE_BEATS==="undefined"||Math.random()>.33)return;const os=fightStyle(o);const C=Object.keys(FSTYLE_BEATS).filter(s=>FSTYLE_BEATS[s].includes(os));if(!C.length)return;
  /* v1.91.517: of the styles that answer us she picks the one her own weapons suit best */
  const inv=Object.fromEntries(Object.entries(STAT_STYLE).map(([k,v])=>[v,k])),ns=C.slice().sort((x,y)=>styleVal(f,inv[y])-styleVal(f,inv[x]))[0],P=typeof EDGE_PANEL!=="undefined"?EDGE_PANEL[ns]:null;f.fstyle=ns;f.adapt={vs:os,to:ns,s:G.season||1,w:G.week};
  if(P)for(const [k,v] of Object.entries(P))if(v>0&&f.a[k]!=null)f.a[k]=Math.min(20,f.a[k]+.5);}
{const a0=applyResult;applyResult=function(G,F,b){const ret=a0.apply(this,arguments);try{const fa=F.A.f.__base||F.A.f,fb=F.B.f.__base||F.B.f,r=F.result||{};
  const ra=r.win==="A"?"W":r.win==="B"?"L":"D",rb=ra==="W"?"L":ra==="L"?"W":"D";dsRec(G,fa,fb,ra,r.type,r.round);dsRec(G,fb,fa,rb,r.type,r.round);}catch(e){}return ret;};}

/* ---------- honours ---------- */
function dsHonors(G,f){const L=[];
  if(G.belt)for(const [k,v] of Object.entries(G.belt))if(v&&v.id===f.id)L.push("🏆 Tha Phae champion");
  for(const [v,ds] of Object.entries(G.venueBelts||{}))for(const x of Object.values(ds||{}))if(x&&x.id===f.id)L.push(`🏆 Champion of ${typeof VENUE_N!=="undefined"&&VENUE_N[v]?VENUE_N[v]:""}`);
  if(f.rg&&typeof ROAD_DEST!=="undefined"&&ROAD_DEST[f.rg])L.push(`🏆 Provincial champion of ${ROAD_DEST[f.rg].name}`);
  if((f.best||0)>=3)L.push(`🔥 Best win streak ${f.best} fights`);
  if((f.kos||0)>=2)L.push(`💪 KO wins ${f.kos} times`);
  return L;}

/* ---------- the tab ---------- */
function dsCounters(f){const st=fightStyle(f);return Object.keys(FSTYLE_BEATS).filter(s=>FSTYLE_BEATS[s].includes(st));}
function dossierHTML(f){const B=dsBio(f),H=f.hist||[],hon=dsHonors(G,f),st=fightStyle(f),sc=typeof scouted==="function"&&scouted(f.id),ct=dsCounters(f);
  const ours=roster(G).filter(m=>ct.includes(fightStyle(m))).map(m=>m.name);
  return `<div class="dsier">
   <div class="ds-bio"><p><b>Nickname "${B.nick}"</b> · from ${B.home}</p><p class="meta">Habit: ${B.quirk}</p><p class="meta">Story: ${B.tale}</p></div>
   ${hon.length?`<div class="ds-hon">${hon.map(h=>`<span class="pill sm gold">${h}</span>`).join(" ")}</div>`:""}
   ${f.adapt?`<p class="meta warnt">⚠ Training to beat ${FSTYLE[f.adapt.vs]||""} · switched to ${FSTYLE[f.adapt.to]||""} (year ${f.adapt.s} week ${f.adapt.w})</p>`:""}
   <div class="ds-tape">${sc?`<b>From the tape</b> style now: <b>${FSTYLE[st]||st}</b> · beaten by: <b>${ct.map(s=>FSTYLE[s]).join(", ")||"-"}</b>${ours.length?` · ours: ${ours.join(", ")}`:""}`
     :`<span class="meta">Watch the tape to see her current style and what beats it</span>`}</div>
   <h4>Recent bouts ${f.rec?`<span class="meta">(${rec(f)})</span>`:""}</h4>
   ${H.length?`<div class="ds-hist">${H.map(x=>`<div class="ds-row"><b class="${x.res==="W"?"pos":x.res==="L"?"neg":""}">${x.res==="W"?"Win":x.res==="L"?"Loss":"Draw"}</b><span>${esc(x.o)}${x.os&&FSTYLE[x.os]?` <small class="meta">(${FSTYLE[x.os]})</small>`:""}</span><small class="meta">${esc(x.how||"")}${x.rd?` · R${x.rd}`:""} · year ${x.s} week ${x.w}</small></div>`).join("")}</div>`:`<p class="meta">No bouts on record yet</p>`}</div>`;}
{const r0=relHTML;relHTML=function(f){return dsHas(f)?dossierHTML(f):r0.apply(this,arguments);};}
/* the booking card's intel strip links to the dossier, and the tape adds the style read */
{const i0=intelHTML;intelHTML=function(op){const h=i0.apply(this,arguments);if(!dsHas(op))return h;
  const link=`<button class="linkbtn dslink" data-act="fighter" data-id="${op.id}" data-v="rel">📜 Fight file ${op.rec?rec(op):""}</button>`;
  const tp=typeof scouted==="function"&&scouted(op.id)?`<small class="meta dstape">Style now: ${FSTYLE[fightStyle(op)]||""} · beaten by ${dsCounters(op).map(s=>FSTYLE[s]).join(", ")}${op.adapt?` · ⚠ just trained against ${FSTYLE[op.adapt.vs]||""}`:""}</small>`:"";
  return h+tp+link;};}
if(typeof module!=="undefined")module.exports={dsBio,dsRec};
