/* v1.91.372 (Man, 8 Dec): Quick Mode, complete — every run now ends in itself.
   · Each fighter has four endings of her own (champion / lost the final / out earlier / missed a checkpoint) that close the story her camp opened.
   · A grade G–S for the run, a Quick Mode hall of fame (every run, best per fighter, titles to collect).
   · Before a run you may pick up to two mentors from finished runs (Umamusume-style inheritance): each passes on her best weapon,
     more for more stars; a champion also passes on composure.
   · When all seven have been champions, a special scene opens in the hall.
   Loaded after casual.js; it replaces casualEnding and the old automatic "memories". */

/* ---- endings: [champion, final, lose, missed] ---- */
const QEND={
 kati:{champion:[
   {n:"nar",t:"That night Kati hung the belt on the storeroom wall at Sirichai and sat looking at it until the lights went out."},
   {n:"kati",f:"happy",l:"casual",t:"The camp everyone said was about to close has a provincial champion this year!"},
   {n:"nar",t:"On Saturday morning, three little girls cling to the camp fence and quietly ask if girls can train here."},
   {n:"kati",f:"happy",l:"casual",t:"We do! At this camp, you can always step over the ropes!"}],
  final:[
   {n:"nar",t:"Kati doesn't cry in the ring. She cries behind the camp while putting the gloves away."},
   {n:"kati",f:"sad",l:"casual",t:"Just one more fight… Next year I'll step into that ring again."},
   {n:"coach",t:"Plenty of champions lost three or four title fights before their first belt. You've lost one."},
   {n:"kati",f:"happy",l:"casual",t:"So I still have two losses left, right! …Just kidding. Next time I'll take it."}],
  lose:[
   {n:"nar",t:"This year Kati went out before the final. The camp was silent for two whole days."},
   {n:"kati",f:"sad",l:"casual",t:"I'm sorry, Manager… I didn't reach what I promised."},
   {n:"nar",t:"On the third day, Kati is the first to unlock the camp gate at five a.m., like every other day."},
   {n:"kati",f:"happy",l:"casual",t:"Back to training! This camp has never closed because of a loss."}],
  missed:[
   {n:"nar",t:"This year our job ended before the big rounds even came."},
   {n:"kati",f:"sad",l:"casual",t:"I rushed it… too hot-headed. Everyone always warned me about that."},
   {n:"coach",t:"Good that you know it. Next year, run at the right pace."}]},
 mali:{champion:[
   {n:"nar",t:"Mali video-calls her mother in Chaiya while still in her fight gear."},
   {n:"mali",f:"happy",l:"casual",t:"Mom~ can you see the belt? The prize money's already gone to Grandma's hospital bills~"},
   {n:"nar",t:"Her little brother shouts in the background that the school boxing team is putting her photo up outside the classroom."},
   {n:"mali",f:"flustered",l:"casual",t:"Not the photo with my swollen face! Pick a nice one~!"}],
  final:[
   {n:"mali",f:"happy",l:"casual",t:"Runner-up still pays prize money… enough for Grandma's medicine for months."},
   {n:"nar",t:"Mali smiles the whole way, until the car stops outside the house in Chaiya — then she cries on her mother's shoulder."},
   {n:"mali",f:"happy",l:"casual",t:"Next year Mali will bring home the gold one~ Promise."}],
  lose:[
   {n:"nar",t:"Mali sits alone at the Don Sak pier until the sun goes down."},
   {n:"mali",f:"sad",l:"casual",t:"Mali wanted Mom to be proud… not this year."},
   {n:"nar",t:"Mom sends a short message: “Come home for gaeng tai pla. I've been proud of you since the day you dared to step into the ring.”"},
   {n:"mali",f:"happy",l:"casual",t:"Mom's a cheat. Sending that right when I'm sad~"}],
  missed:[
   {n:"mali",f:"sad",l:"casual",t:"I didn't even get to fight the big rounds…"},
   {n:"coach",t:"You're the toughest kid I've ever seen. This just wasn't your year."},
   {n:"mali",f:"happy",l:"casual",t:"Then next year Mali will start faster~"}]},
 rin:{champion:[
   {n:"nar",t:"Rin opens her laptop, types the last fight result into the last row of her sheet, and goes very still."},
   {n:"rin",f:"flustered",l:"casual",t:"The column called “chance of the title” — at the start of the year I put it at 31%."},
   {n:"rin",f:"happy",l:"casual",t:"I won't change that number. I want it to stay there, to remind me some things can't be calculated."},
   {n:"nar",t:"That night Rin's channel has a new clip: #CANNOT_CALCULATE."}],
  final:[
   {n:"rin",f:"sad",l:"casual",t:"My opponent changed plans in round three. I read it one beat too late."},
   {n:"rin",f:"sad",l:"casual",t:"One beat… next year I won't be late."},
   {n:"coach",t:"Stop watching fight videos and go to sleep."},
   {n:"rin",f:"flustered",l:"casual",t:"…Yes. Sleep is a variable too."}],
  lose:[
   {n:"rin",f:"sad",l:"casual",t:"The data said I'd probably win. But the data didn't fight. I did."},
   {n:"nar",t:"Rin deletes every old plan, leaving a single blank page with one line: “Train more than you calculate.”"}],
  missed:[
   {n:"rin",f:"sad",l:"casual",t:"I planned the whole year in detail, but forgot to allow for it falling apart in the first months."},
   {n:"coach",t:"However good the plan, it means nothing if you never get to fight."},
   {n:"rin",f:"happy",l:"casual",t:"Logged. Lesson number one."}]},
 ploy:{champion:[
   {n:"nar",t:"Ploy's father, the white-haired PE teacher who turned his school gym into a camp, starts the stopwatch as the referee raises her hand — and forgets to stop it."},
   {n:"ploy",f:"happy",l:"casual",t:"Dad… the stopwatch is still running."},
   {n:"nar",t:"Dad laughs, then turns away to wipe his eyes at the edge of the bleachers."},
   {n:"ploy",f:"flustered",l:"casual",t:"I'm hanging this belt in the school trophy case, so the kids see it every day."}],
  final:[
   {n:"ploy",f:"sad",l:"casual",t:"My knee is fine. Today the other girl was just better."},
   {n:"nar",t:"Dad comes over, pats her shoulder twice, says nothing, and hands her a bottle of water."},
   {n:"ploy",f:"happy",l:"casual",t:"…Next year, Dad. Next year."}],
  lose:[
   {n:"ploy",f:"sad",l:"casual",t:"I carried the whole school's hopes… and dropped them."},
   {n:"coach",t:"You've carried everything alone. This year, let others help carry it."},
   {n:"ploy",f:"happy",l:"casual",t:"…That's advice I don't hear often. Thank you, Kru."}],
  missed:[
   {n:"ploy",f:"sad",l:"casual",t:"I started too slowly. This year I was too careful with my knee."},
   {n:"nar",t:"Dad fills a whole sheet with next year's training plan. The first box says “Don't fear the knee.”"}]},
 fah:{champion:[
   {n:"nar",t:"Fah rides Grandma's motorbike to the wooden house by the Ping with the belt. Grandma has been waiting at the door since the afternoon."},
   {n:"fah",f:"flustered",l:"casual",t:"Grandma! Don't get up! …I just brought it to show you. I'm not crying, okay!"},
   {n:"nar",t:"Grandma strokes the tiger on Fah's arm and says softly, “My tiger has come home.”"},
   {n:"fah",f:"happy",l:"casual",t:"Fine, I'll cry a little today. Just today!"}],
  final:[
   {n:"fah",f:"angry",l:"casual",t:"Lost! I lost the final! …I'm not sad, okay, just angry!"},
   {n:"nar",t:"That night Grandma called to ask about the fight, like every fight. Fah was quiet for a long time."},
   {n:"fah",f:"sad",l:"casual",t:"Grandma… next year I'll bring it home. Wait for me, okay?"}],
  lose:[
   {n:"fah",f:"sad",l:"casual",t:"Everyone who matters leaves… this year even winning left."},
   {n:"coach",t:"I'm still here. The manager's still here. Nobody's going anywhere."},
   {n:"fah",f:"flustered",l:"casual",t:"…Who asked! But… good."}],
  missed:[
   {n:"fah",f:"angry",l:"casual",t:"I didn't even get to show what I can do! Not fair!"},
   {n:"coach",t:"If you want to show off, you have to reach the ring first."},
   {n:"fah",f:"flustered",l:"casual",t:"I know already! Next year, fine!"}]},
 pailin:{champion:[
   {n:"nar",t:"Vector's lab sends a congratulations email with twelve pages of graphs. Pailin closes it unread."},
   {n:"pailin",f:"happy",l:"fight",t:"I wore Dad's watch in every fight this year. Today it kept perfect time."},
   {n:"nar",t:"The first message Pailin sends isn't to her camp but to Ploy: “I did it. I'll come home to Korat and tell you everything.”"}],
  final:[
   {n:"pailin",f:"sad",l:"fight",t:"Every number said I should win… I forgot my opponent doesn't read my numbers."},
   {n:"coach",t:"Still not used to training like a human, huh."},
   {n:"pailin",f:"happy",l:"fight",t:"Not used to it yet. But I like it far more."}],
  lose:[
   {n:"pailin",f:"sad",l:"fight",t:"The lab will ask why the result didn't match the model. I'll tell them: “Because this year I trained as a person, not a graph.”"},
   {n:"nar",t:"That night Pailin took out her first pair of gloves, the ones Dad kept under the bed, and trained in them for the first time in ten years."}],
  missed:[
   {n:"pailin",f:"sad",l:"fight",t:"The lab gave me everything except time. This year I really ran out of it."},
   {n:"coach",t:"Nobody gives you time. You have to take it."}]},
 prod_B:{champion:[
   {n:"nar",t:"Baiyok opens her little notebook. The last page has a single line: “Goal: 1 belt.”"},
   {n:"prod_B",f:"flustered",l:"fight",t:"I'm going to cross this line out. …My hand won't do it."},
   {n:"nar",t:"In the end she didn't cross it out. Underneath, she wrote: “Grandma's style — won.”"}],
  final:[
   {n:"prod_B",f:"sad",l:"fight",t:"The final. Lost on points, 48 to 47. One point."},
   {n:"prod_B",f:"angry",l:"fight",t:"That one point — I can see every beat of it. Next year I'm taking it back."},
   {n:"coach",t:"This kid really counts everything."}],
  lose:[
   {n:"prod_B",f:"sad",l:"fight",t:"At Golden Tiger, lose once and your name comes off the list."},
   {n:"nar",t:"But this year your roster had only her name on it, and you didn't cross it out."},
   {n:"prod_B",f:"happy",l:"fight",t:"…Thanks. I'll paint this and keep it."}],
  missed:[
   {n:"prod_B",f:"sad",l:"fight",t:"Not enough fights. I started too late this year."},
   {n:"coach",t:"Nobody ever has enough fights. Get in the ring more."},
   {n:"prod_B",f:"happy",l:"fight",t:"Got it. Get in the ring more."}]}};

/* ---- grade ---- */
const QG_RES={champion:60,final:45,semi:34,growth:22,missed:10};
const QG_CUT=[["S",95],["A",82],["B",70],["C",58],["D",46],["E",34],["G",0]];
function qRunScore(G,res,w,l){const f=G.F[casPick(G)],gain=f?Math.max(0,Math.min(20,(ovr(f.a)-8.4)*5)):0,goals=Object.keys((G.casual||{}).done||{}).length;
  return Math.round(QG_RES[res]+goals*4+gain+Math.min(12,w*1.2)-l*.5);}
const qGradeOf=sc=>QG_CUT.find(([g,c])=>sc>=c)[0];

/* ---- hall of fame (kept on this device, apart from the saves) ---- */
const QH_KEY="mtm-quick-hall";
const qHall=()=>{try{return JSON.parse(localStorage.getItem(QH_KEY)||"[]")||[];}catch(e){return [];}};
const qHallSave=H=>{try{localStorage.setItem(QH_KEY,JSON.stringify(H.slice(-200)));}catch(e){}};
const QSTARS={S:3,A:3,B:2,C:2,D:1,E:1,G:1};
const QTITLES=[
 {id:"first",t:"First Run",d:"Train a fighter for a full year",ok:H=>H.length>=1},
 {id:"champ1",t:"First Champion",d:"Win the provincial title for the first time",ok:H=>H.some(r=>r.res==="champion")},
 {id:"poor",t:"From a Poor Camp to the Belt",d:"Win the title from a poor camp",ok:H=>H.some(r=>r.res==="champion"&&QP_CAMP[r.p]&&QP_CAMP[r.p].w===0)},
 {id:"unbeaten",t:"Unbeaten Year",d:"Win the title without losing a fight",ok:H=>H.some(r=>r.res==="champion"&&r.l===0)},
 {id:"gradeS",t:"Grade S",d:"Finish a run with grade S",ok:H=>H.some(r=>r.g==="S")},
 {id:"comeback",t:"The Comeback",d:"A fighter who fell short comes back as champion",ok:H=>H.some((r,i)=>r.res==="champion"&&H.slice(0,i).some(x=>x.p===r.p&&x.res!=="champion"))},
 {id:"three",t:"Three-Camp Champion",d:"Win the title with 3 fighters",ok:H=>new Set(H.filter(r=>r.res==="champion").map(r=>r.p)).size>=3},
 {id:"all7",t:"All Seven Camps",d:"Train all 7 fighters",ok:H=>new Set(H.map(r=>r.p)).size>=7},
 {id:"allchamp",t:"Seven Belts",d:"Win the title with all 7 fighters",ok:H=>new Set(H.filter(r=>r.res==="champion").map(r=>r.p)).size>=7}];
const qTitlesOf=H=>QTITLES.filter(x=>x.ok(H)).map(x=>x.id);
function qHallAdd(G,res,w,l){if(G.casual.hall)return G.casual.hall;const p=casPick(G),f=G.F[p],H=qHall(),before=qTitlesOf(H);
  const sc=qRunScore(G,res,w,l),g=qGradeOf(sc),top=["punch","kick","knee","elbow","clinch"].sort((x,y)=>(f.a[y]||0)-(f.a[x]||0))[0];
  const rng=mulberry32((G.seed^0x2c1b3c6d)>>>0),st=Math.max(1,Math.min(3,QSTARS[g]-(rng()<.35?1:0)+(g==="B"&&rng()<.25?1:0)));
  const hv=typeof qHeartOK==="function"&&qHeartOK(G)?(res==="champion"||res==="final"?"win":"lose"):"";
  const rec={id:Date.now().toString(36)+Math.floor(rng()*1e4).toString(36),p,camp:G.casual.camp,res,g,sc,w,l,o:Math.round(ovr(f.a)*10)/10,top,st,at:Date.now(),m:(G.casual.mentors||[]).map(m=>m.p),hv,bd:typeof qBond==="function"?qBond(G):0,ms:Math.round(G.casual.ms||0),wk:G.week}; /* v1.91.401: heart scene seen, bond, active play time, last week */
  try{window.MTM_STATS&&MTM_STATS.track("quick_end",{girl:p,result:res,grade:g,wins:w,losses:l,heart:hv||"none",bond:rec.bd,minutes:Math.round(rec.ms/60000),end_week:G.week,mentors:rec.m.length,choices:(G.casual.bondLog||[]).map(x=>x[1]).join(",")});}catch(e){}
  H.push(rec);qHallSave(H);try{if(typeof qlbSend==="function")setTimeout(qlbSend,0);}catch(e){} /* v1.91.404: keeps the online board current when the player joined it */const now=qTitlesOf(H),fresh=now.filter(x=>!before.includes(x));
  G.casual.hall={rec,fresh};try{save();}catch(e){}return G.casual.hall;}

/* ---- the ending ---- */
function casualEnding(G){const p=casPick(G),champ=Object.values(G.champ||{}).includes(p),fin=[...((G.finalists||{}).A||[]),...((G.finalists||{}).B||[])].includes(p),semi=[...((G.semis||{}).A||[]),...((G.semis||{}).B||[])].includes(p);
  const cal=(G.cal||[]).filter(c=>(c.season||1)===(G.season||1)&&(!c.a||c.a===p)),w=cal.filter(c=>c.res==="W").length,l=cal.filter(c=>c.res==="L").length;
  const miss=G.casual&&G.casual.fail!=null?(typeof qGoals==="function"?qGoals(G):QGOALS)[G.casual.fail]:null;
  const key=champ?"champion":miss?"missed":fin?"final":semi?"semi":"growth";
  const H=G.casual?qHallAdd(G,key,w,l):{rec:{g:"G",st:1},fresh:[]},g=H.rec.g;
  const title=(champ?"Provincial champion in one year!":miss?`Missed goal: ${miss.t}`:fin?"Provincial runner-up":semi?"Made the semifinal":"A first year of training")+` · grade ${g}`;
  const E=(QEND[p]||QEND.kati)[champ?"champion":miss?"missed":fin?"final":"lose"]||[];
  return {key,title,grade:g,steps:[
   {n:"nar",bg:qcKey(G),t:`${casName(G,p)}${QGYM}: fought ${w+l} fights, won ${w} lost ${l}`},
   ...E.map((s,i)=>i===0?{...s,bg:s.bg||qcHome(G)}:s),
   {n:"coach",f:"happy",bg:qcKey(G),t:"The one-year contract is up… but someone else is waiting to sign next year. Still free, manager?"},
   ...(typeof qHeartSteps==="function"?qHeartSteps(G,champ||fin):[]), /* v1.91.400: her heart epilogue when the bond is high enough */
   ...qByeSteps(G,champ||fin),
   {n:"coach",bg:qcKey(G),t:"Oh, one more thing. An old Muay Thai camp in Chiang Mai called Sirichai is looking for a manager. The trainer there grumbles a bit, but he's kind."},
   {n:"coach",f:"surprised",t:"…I don't know them personally! I just heard. If you want to run a whole camp, go take a look."},
   {n:"nar",t:`Result: grade ${g} · ${"★".repeat(H.rec.st)}${"☆".repeat(3-H.rec.st)} · Saved in the Quick Mode Hall of Fame ${H.fresh.length?` · New title: ${H.fresh.map(id=>QTITLES.find(x=>x.id===id).t).join(", ")}`:""}`},
   {n:"nar",t:`${casName(G,p)} can now mentor your next fighter (choose before a new run)`},
   {n:"nar",t:"— End of Quick Mode · train another girl any time · want your own camp, several fighters, dates and a story that runs year after year? Carry on in Story Mode at Sirichai camp —"}]};}
/* v1.91.415 (Man: "does she say goodbye to the manager? how does Umamusume end?"): the last day of the contract.
   She goes home to her camp; if your answers stayed close to her heart she asks to sign again next year instead of saying goodbye. */
const QBYE={kati:{bye:[["nar","","The last day of the contract. Kati shoulders her old glove bag and stands at the gym gate."],["kati","happy","Sirichai is waiting for me. I'll take everything you taught me back there."],["kati","flustered","…if you're ever near Sirichai, drop by. I'll buy you khao soi."]],
  stay:[["nar","","The last day of the contract. Kati stands at the gym gate, her bag still on the ground."],["kati","flustered","Manager, the contract ends today, right?"],["kati","happy","Then… can I sign again next year? This time I want you to take me even further!"]]},
 mali:{bye:[["nar","","At the bus station Mali hugs a big bag of snacks to take home."],["mali","happy","Back in Chaiya I'll tell Grandma about every fight~"],["mali","sad","…the sea back home is beautiful. Come down and visit when you're free."]],
  stay:[["nar","","At the bus station the last coach has left. Mali is still standing in the same spot."],["mali","flustered","The bus left. I forgot to get on… I really forgot~"],["mali","happy","Can I sign for another year? Grandma says I must never let this manager go~"]]},
 rin:{bye:[["nar","","Rin sends you the year's summary. The file is called final_v3."],["rin","happy","The data's complete. I can take all of it back to my city camp."],["rin","sad","…there's one variable I can't take back with me, manager."]],
  stay:[["nar","","Rin sends you the year's summary. The file is called next_year_v1."],["rin","flustered","I've calculated it. If we sign for another year, the title odds go way up."],["rin","happy","…honestly I didn't calculate it. I just want to stay."]]},
 ploy:{bye:[["nar","","Ploy's father drives his pickup to the gym door, his stopwatch hanging from the mirror."],["ploy","happy","This year I learned I don't have to carry everything alone. Thank you."],["ploy","happy","Dad says the school gym always welcomes you."]],
  stay:[["nar","","Ploy's father drives his pickup to the gym door, but Ploy won't get in yet."],["ploy","flustered","Dad asked if you're free next year."],["ploy","happy","…I wanted to ask too. Let's sign again next year."]]},
 fah:{bye:[["nar","","Fah parks Grandma's motorbike in front of the gym for the last time."],["fah","pout","I'm not here to say goodbye! I'm just returning the locker key!"],["fah","sad","…Grandma's shophouse camp isn't far. Remember the way."]],
  stay:[["nar","","Fah parks Grandma's motorbike in front of the gym, a pen in her hand."],["fah","flustered","The contract's over? Fine… I'll sign a new one myself!"],["fah","happy","Next year, the year after, any year. I'm not going anywhere."]]},
 pailin:{bye:[["nar","","Pailin hands back her gym pass, then shows you her father's watch one more time."],["pailin","happy","A year shaped by hand turned out far better than the lab predicted."],["pailin","sad","I have to go back to Vector… but I won't forget that here we trained like people."]],
  stay:[["nar","","Pailin lays two contracts on the table. One has the Vector lab logo."],["pailin","flustered","The lab sent a new contract. I haven't signed it."],["pailin","happy","I'd rather sign the other one. The one with your name next to mine."]]},
 prod_B:{bye:[["nar","","Baiyok opens the last page of the year's notebook. It says \"contract ends\"."],["prod_B","happy","Thanks for never once blowing a whistle."],["prod_B","sad","I'll draw you on the first page of my new notebook."]],
  stay:[["nar","","Baiyok opens the last page of the year's notebook. The words \"contract ends\" are crossed out."],["prod_B","flustered","I crossed it out myself."],["prod_B","happy","Next year's goal: the same manager, one. …Okay?"]]}};
function qByeSteps(G,title){const p=casPick(G),B=QBYE[p];if(!B)return [];const stay=typeof qHeartOK==="function"&&qHeartOK(G);
  return (stay?B.stay:B.bye).map(([n,f,t],i)=>{const s=n==="nar"?{n:"nar",t}:{n,f:f||"happy",l:"casual",t};if(i===0)s.bg=qcKey(G);return s;});}

/* ---- mentors (replace the old automatic memories) ---- */
const qMentorGain=r=>({top:r.top,v:Math.round(r.st*.25*100)/100,comp:r.res==="champion"?.3:0});
function qLegacyApply(G,f){const sel=(UI.qMentorSel||[]).map(id=>qHall().find(r=>r.id===id)).filter(Boolean).slice(0,2);UI.qMentorSel=null;
  G.casual.mentors=sel.map(r=>{const m=qMentorGain(r);f.a[m.top]=Math.min(20,(f.a[m.top]||0)+m.v);if(m.comp)f.a.comp=Math.min(20,f.a.comp+m.comp);return {p:r.p,g:r.g,st:r.st,top:m.top,v:m.v,comp:m.comp};});
  G.casual.legacy=null;}
function qLegacyHTML(){return "";}
function qmentorHTML(){const m=UI.modal,H=qHall().slice().reverse(),sel=UI.qMentorSel||[],pick=m.pick;
  const card=r=>{const g=qMentorGain(r),on=sel.includes(r.id);return `<button class="qm-c ${on?"on":""}" data-act="qmtog" data-v="${r.id}" aria-pressed="${on}"><img src="${faceSrc(r.p,"happy")}" alt=""><span class="qm-t"><b>${esc(qpName(r.p))}</b><small>${esc(r.camp||"")} · ${QRES_T[r.res]||""}</small></span><span class="qm-g"><b class="qp-g g-${r.g}">${r.g}</b><i>${"★".repeat(r.st)}</i></span><span class="qm-b">${ATTR_LABEL[g.top]||g.top} +${g.v}${g.comp?` · composure +${g.comp}`:""}</span></button>`;};
  return `<div class="qm"><h2>Choose mentors</h2><p class="meta">Pick up to 2 from finished runs. Each mentor passes her best weapon on to ${esc(qpName(pick))} — more stars, more. A champion also passes on composure.</p>
   <div class="qm-list">${H.map(card).join("")}</div>
   <div class="qm-foot"><button class="btn" data-act="qmgo" data-v="0">No mentor</button><button class="btn primary" data-act="qmgo" data-v="1">Train ${esc(qpName(pick))}${sel.length?` (${sel.length})`:""} ▸</button></div></div>`;}
const QRES_T={champion:"Champion",final:"Runner-up",semi:"Semi-final",growth:"Out before the district round",missed:"Missed a goal"};


/* ---- v1.91.401 (Man): the player's own Quick Mode numbers — heart scenes, results per girl, time per run; backup to a file ---- */
const qMin=ms=>{const m=Math.max(1,Math.round(ms/60000));return m>=60?`${Math.floor(m/60)} h ${m%60} min`:`${m} min`;};
const qHeartsOf=(H,id)=>[...new Set(H.filter(r=>r.p===id&&r.hv).map(r=>r.hv))];
function qStatsHTML(H){if(!H.length)return "";const timed=H.filter(r=>r.ms>60000),avg=timed.length?timed.reduce((a,r)=>a+r.ms,0)/timed.length:0,best=timed.length?Math.min(...timed.map(r=>r.ms)):0;
  const hearts=CASUAL_IDS.reduce((a,id)=>a+qHeartsOf(H,id).length,0),cnt=k=>H.filter(r=>r.res===k).length;
  const rows=CASUAL_IDS.map(id=>{const R=H.filter(r=>r.p===id);if(!R.length)return "";const c=k=>R.filter(r=>r.res===k).length,hv=qHeartsOf(H,id),bd=Math.max(0,...R.map(r=>r.bd||0));
    return `<tr><th>${esc(qpName(id))}</th><td>${R.length}</td><td>${c("champion")}</td><td>${c("final")}</td><td>${c("semi")+c("growth")}</td><td>${c("missed")}</td><td class="qst-h"><i class="qhv ${hv.includes("win")?"on":""}" title="Heart scene: victory">♥</i><i class="qhv ${hv.includes("lose")?"on":""}" title="Heart scene: promise for next year">♥</i><small title="Best bond">${bd||""}</small></td></tr>`;}).join("");
  return `<h3>Your stats</h3>
   <div class="qst-wrap"><table class="qst"><thead><tr><th></th><th>Runs</th><th>Champ</th><th>2nd</th><th>Out</th><th>Missed</th><th>Hearts</th></tr></thead><tbody>${rows}</tbody></table></div>
   <p class="meta">Two hearts per girl: one from a champion or runner-up run, one from a run that fell short. Answer close to her heart almost every time.</p>`;}
function qHallExport(){const data=JSON.stringify({kind:"mtm-quick-stats",v:1,at:Date.now(),hall:qHall()});const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));a.download=`muaythaimoe-quick-stats-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}
function qHallImport(file){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||d.kind!=="mtm-quick-stats"||!Array.isArray(d.hall))throw 0;
  const H=qHall(),ids=new Set(H.map(x=>x.id));let n=0;for(const x of d.hall)if(x&&x.id&&x.p&&!ids.has(x.id)){H.push(x);n++;}H.sort((a,b)=>(a.at||0)-(b.at||0));qHallSave(H);toast(n?`Imported ${n} runs`:"No new runs in this file");render();}catch(e){toast("This isn't a Quick Mode stats file");}};r.readAsText(file);}
if(typeof document!=="undefined")document.addEventListener("change",e=>{const el=e.target;if(el&&el.dataset&&el.dataset.act==="qhimp"&&el.files&&el.files[0]){qHallImport(el.files[0]);el.value="";}});


/* ---- v1.91.402 (Man: "make the stats colorful, something people want to share"): the manager card.
   A Thai fight-poster look — red sunburst, yellow band, stamped numbers, the girl you trained most — drawn on one 1080×1350 canvas,
   so the card on screen and the shared image are the same picture. ---- */
const QC_GC={S:"#e6a817",A:"#c8402c",B:"#b83f76",C:"#2a7d4a",D:"#2f6fb8",E:"#6758c4",G:"#7a7488"};
const qcImgs={};const qcImg=src=>qcImgs[src]||(qcImgs[src]=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;}));
const qcPort=id=>`${ASSET}${id==="prod_B"?"npc_baiyok":id}_casual.webp`;
function qcFav(H){const n={};for(const r of H)n[r.p]=(n[r.p]||0)+1;return Object.keys(n).sort((a,b)=>n[b]-n[a]||0)[0]||"kati";}
function qcHeart(x,cx,cy,s,fill,line){x.save();x.translate(cx,cy);x.scale(s/32,s/32);x.beginPath();x.moveTo(0,10);x.bezierCurveTo(-16,-2,-14,-16,-6,-16);x.bezierCurveTo(-2,-16,0,-12,0,-9);x.bezierCurveTo(0,-12,2,-16,6,-16);x.bezierCurveTo(14,-16,16,-2,0,10);x.closePath();
  if(fill){x.fillStyle=fill;x.fill();}x.lineWidth=3;x.strokeStyle=line;x.stroke();x.restore();}
function qcFit(x,t,max,size,w){let s=size;do{x.font=`${w||800} ${s}px "Chakra Petch","IBM Plex Sans Thai",sans-serif`;s-=2;}while(x.measureText(t).width>max&&s>14);}
async function qcDraw(cv){const H=qHall();if(!H.length)return;const x=cv.getContext("2d"),W=1080,Hh=1350,fav=qcFav(H),R=H.filter(r=>r.p===fav);
  try{await Promise.all([document.fonts.load('800 80px "Chakra Petch"'),document.fonts.load('600 30px "IBM Plex Sans Thai"')]);}catch(e){}
  const [port,logo,...faces]=await Promise.all([qcImg(qcPort(fav)),qcImg(ASSET+"logo.webp"),...CASUAL_IDS.map(id=>qcImg(faceSrc(id,"happy")))]);
  const INK="#1b1530",RED="#d7263d",YEL="#ffd23f",PAPER="#fff4d6",PINK="#ff5fa2";
  x.clearRect(0,0,W,Hh);x.fillStyle=RED;x.fillRect(0,0,W,Hh);
  x.save();x.translate(330,700);for(let i=0;i<28;i++){x.rotate(Math.PI*2/28);if(i%2)continue;x.beginPath();x.moveTo(0,0);x.lineTo(1400,-90);x.lineTo(1400,90);x.closePath();x.fillStyle="#bf1d32";x.fill();}x.restore();
  x.fillStyle=YEL;x.beginPath();x.moveTo(600,150);x.lineTo(W,120);x.lineTo(W,960);x.lineTo(640,1000);x.closePath();x.fill();
  x.fillStyle="rgba(27,21,48,.16)";for(let yy=160;yy<990;yy+=22)for(let xx=620+((yy/22)%2)*11;xx<W;xx+=22){const r=Math.max(0,(xx-620)/460*5);if(r>.4){x.beginPath();x.arc(xx,yy,r,0,7);x.fill();}}
  if(port){const sc=Math.max(700/port.width,1040/port.height),w=port.width*sc,h=port.height*sc;x.drawImage(port,320-w/2,140,w,h);}
  x.fillStyle=INK;x.fillRect(0,0,W,124);if(logo){const lh=88,lw=logo.width*lh/logo.height;x.drawImage(logo,32,18,lw,lh);}
  x.fillStyle=YEL;x.textAlign="right";qcFit(x,"Manager card",560,44);x.fillText("Manager card",1044,62);x.fillStyle="#fff";x.font='600 28px "IBM Plex Sans Thai",sans-serif';x.fillText("Quick Mode",1044,100);
  const champ=H.filter(r=>r.res==="champion").length,hearts=CASUAL_IDS.reduce((a,id)=>a+qHeartsOf(H,id).length,0),timed=H.filter(r=>r.ms>60000),fast=timed.length?Math.min(...timed.map(r=>r.ms)):0;
  const ST=[[String(H.length),"Runs"],[String(champ),"Championship Belts"],[`${hearts}/${CASUAL_IDS.length*2}`,"Heart scenes"],[fast?qMin(fast):"–","Fastest run"]];
  ST.forEach(([v,l],i)=>{const bx=672,by=176+i*190,rot=(i%2?1.6:-1.6)*Math.PI/180;x.save();x.translate(bx+180,by+80);x.rotate(rot);
    x.fillStyle=INK;x.fillRect(-180+8,-80+8,360,160);x.fillStyle=PAPER;x.fillRect(-180,-80,360,160);x.lineWidth=6;x.strokeStyle=INK;x.strokeRect(-180,-80,360,160);
    x.fillStyle=i===1?RED:INK;x.textAlign="center";qcFit(x,v,320,v.length>5?64:88);x.fillText(v,0,18);x.fillStyle=INK;x.font='600 28px "IBM Plex Sans Thai",sans-serif';x.fillText(l,0,62);x.restore();});
  x.save();x.translate(40,930);x.rotate(-3*Math.PI/180);x.fillStyle=INK;x.fillRect(0,0,600,118);x.fillStyle=YEL;x.fillRect(0,0,14,118);
  x.textAlign="left";x.fillStyle="#fff";qcFit(x,qpName(fav),540,64);x.fillText(qpName(fav),38,64);
  const best=R.slice().sort((a,b)=>QG_CUT.findIndex(q=>q[0]===a.g)-QG_CUT.findIndex(q=>q[0]===b.g))[0];
  x.fillStyle=YEL;x.font='600 28px "IBM Plex Sans Thai",sans-serif';x.fillText(`Most-trained partner: ${R.length} runs, best grade ${best?best.g:"-"}`,38,100);x.restore();
  x.fillStyle=INK;x.fillRect(0,1066,W,284);
  CASUAL_IDS.forEach((id,i)=>{const cx=96+i*148,cy=1146,r=56,mine=H.filter(q=>q.p===id),hv=qHeartsOf(H,id),ch=mine.some(q=>q.res==="champion"),img=faces[i];
    x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.closePath();x.fillStyle="#2a2340";x.fill();x.clip();if(img){if(!mine.length)x.filter=typeof quLocked==="function"&&quLocked(id)?"brightness(0)":"grayscale(1) brightness(.35)";x.drawImage(img,cx-r,cy-r,r*2,r*2);x.filter="none";}x.restore();
    x.lineWidth=6;x.strokeStyle=ch?YEL:mine.length?(QP_COL[id]||"#fff"):"#3a3354";x.beginPath();x.arc(cx,cy,r+2,0,7);x.stroke();
    if(ch){x.fillStyle=YEL;x.beginPath();x.arc(cx+r-6,cy-r+8,16,0,7);x.fill();x.fillStyle=INK;x.font='800 20px "Chakra Petch",sans-serif';x.textAlign="center";x.fillText(String(mine.filter(q=>q.res==="champion").length),cx+r-6,cy-r+15);}
    qcHeart(x,cx-18,cy+r+30,30,hv.includes("win")?PINK:null,hv.includes("win")?PINK:"#4a4366");qcHeart(x,cx+18,cy+r+30,30,hv.includes("lose")?PINK:null,hv.includes("lose")?PINK:"#4a4366");});
  const n={};H.forEach(r=>n[r.g]=(n[r.g]||0)+1);let gx=40;const gw=1000,gy=1272;
  QG_CUT.forEach(([g])=>{if(!n[g])return;const w=gw*n[g]/H.length;x.fillStyle=QC_GC[g];x.fillRect(gx,gy,w-4,34);if(w>40){x.fillStyle="#fff";x.font='800 24px "Chakra Petch",sans-serif';x.textAlign="center";x.fillText(`${g}×${n[g]}`,gx+w/2,gy+26);}gx+=w;});
  x.textAlign="left";x.fillStyle="#b9b2d0";x.font='500 24px "IBM Plex Sans Thai",sans-serif';x.fillText("Grades of every run",40,1336);x.textAlign="right";x.fillText("manmercy.github.io/muay-thai-moe",1040,1336);
  cv.dataset.painted="1";}
function qCardHTML(H){if(!H.length)return `<div class="qcard-empty"><b>Manager card</b><span>Finish one run and your card shows up here</span></div>`;
  const champ=H.filter(r=>r.res==="champion").length,hearts=CASUAL_IDS.reduce((a,id)=>a+qHeartsOf(H,id).length,0);
  return `<figure class="qcard"><canvas width="1080" height="1350" data-qcard="1" role="img" aria-label="Manager card: trained ${H.length} runs, champion ${champ} times, heart scenes ${hearts} of ${CASUAL_IDS.length*2}"></canvas>
   <div class="qcard-btns"><button class="btn primary qcard-share" data-act="qshare">Share card</button><button class="btn qcard-save" data-act="qsave">Save image</button><button class="btn gold qcard-lb" data-act="qlbopen">🏆 Online ranking</button></div></figure>`;}
async function qShare(saveOnly){const cv=document.querySelector("canvas[data-qcard]");if(!cv)return;if(!cv.dataset.painted)await qcDraw(cv);
  const blob=await new Promise(r=>{try{cv.toBlob(r,"image/png");}catch(e){r(null);}});if(!blob){toast("This browser can't save the image");return;}
  const file=new File([blob],"muaythaimoe-manager-card.png",{type:"image/png"});try{window.MTM_STATS&&MTM_STATS.track("quick_share",{runs:qHall().length,how:saveOnly?"save":"share"});}catch(e){}
  try{if(!saveOnly&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Muay Thai Moe",text:"My Quick Mode manager card"});return;}}catch(e){if(e&&e.name==="AbortError")return;}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=file.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},800);toast("Card image saved");}
{const _rq=render;render=function(){const out=_rq.apply(this,arguments);try{const cv=document.querySelector("canvas[data-qcard]:not([data-painted])");if(cv){cv.dataset.painted="0";qcDraw(cv);}}catch(e){}return out;};}


/* ---- v1.91.404 Quick Mode online board: the best run of each player, top 10 + your rank. Opt-in with a name; removable.
   Server: tools/worker-qlb.js (an endpoint for the existing mtm-online worker). Only the name, girl, grade, score, record and minutes go up. ---- */
const QLB_URL=()=>(typeof LB_URL!=="undefined"?LB_URL:"https://mtm-online.muaythaimoe.workers.dev")+"/qlb";
const qlbId=()=>{try{let id=localStorage.getItem("mtm_qid");if(!id){const a="abcdefghijklmnopqrstuvwxyz0123456789";id="";for(let i=0;i<20;i++)id+=a[Math.floor(Math.random()*36)];localStorage.setItem("mtm_qid",id);}return id;}catch(e){return "";}};
/* v1.91.499 (Man: "show Quick Mode players' names automatically, like the story board") — everyone is on the board by default under
   their manager name (the newest story save's, or the Quick run's), unless they chose "ออกจากกระดาน" (mtm_qoff) or typed their own name */
const qlbAutoName=()=>{try{const nm=x=>String((x&&x.player&&x.player.name)||"").replace(/[<>&"'`]/g,"").replace(/\s+/g," ").trim().slice(0,16);
  if(typeof G!=="undefined"&&G&&G.casual&&nm(G))return nm(G);const c=typeof loadSlot==="function"?loadSlot("c"):null; /* v1.91.500: Quick runs only — the story save keeps its own name */
  return nm(c)||"Manager, "+qlbId().slice(0,4).toUpperCase();}catch(e){return "";}};
const qlbName=()=>{try{if(localStorage.getItem("mtm_qoff"))return "";return localStorage.getItem("mtm_qname")||qlbAutoName();}catch(e){return "";}};
const qlbBest=()=>{const H=qHall();return H.slice().sort((a,b)=>b.sc-a.sc||(a.ms||9e9)-(b.ms||9e9))[0]||null;};
function qlbSend(){const nm=qlbName(),b=qlbBest();if(!nm||!b||!(typeof lbLive==="function"&&lbLive()))return Promise.resolve();
  const body={id:qlbId(),name:nm,p:b.p,g:b.g,sc:b.sc,w:b.w,l:b.l,res:b.res,ms:b.ms||0,run:b.id,v:typeof VERSION!=="undefined"?VERSION:""};
  return fetch(QLB_URL(),{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(body)}).catch(()=>{});}
function qlbLoad(){if(UI.qlbBusy)return;UI.qlbBusy=true;UI.qlbErr=false;try{fetch(QLB_URL()+"?me="+qlbId()).then(r=>r.ok?r.json():null).then(j=>{UI.qlbBusy=false;if(j&&j.ok)UI.qlbData=j;else UI.qlbErr=true;render();}).catch(()=>{UI.qlbBusy=false;UI.qlbErr=true;render();});}catch(e){UI.qlbBusy=false;UI.qlbErr=true;}}
function qlbHTML(){const D=UI.qlbData,me=qlbId().slice(0,8),L=D&&D.top||[],nm=qlbName();
  const row=(r,i)=>`<li class="${r.c===me?"me":""}"><span class="hofr">${i+1}</span><img class="qlb-f" src="${faceSrc(r.p,"happy")}" alt=""><span class="hofn">${esc(r.name)}<small>${esc(qpName(r.p))} · won ${r.w} lost ${r.l}</small></span><b class="qp-g g-${r.g}">${r.g}</b><span class="hofw lbv"><b>${r.sc}</b> pts</span></li>`;
  const list=!D?`<p class="meta">${UI.qlbErr?"Can't reach the board right now. Please try again later.":"Loading…"}</p>${UI.qlbErr?`<button class="btn sm" data-act="qlbretry">Try again</button>`:""}`:L.length?`<ol class="hofl lbl">${L.map(row).join("")}</ol>`:`<p class="meta hofe">Nobody is on the Quick Mode board yet. Want to be first?</p>`;
  const M=D&&D.me,b=qlbBest();
  const mine=nm&&M?`<div class="hofme lbme"><span><b>Your rank</b><small>${esc(M.name)} · best run ${esc(qpName(M.p))} grade ${M.g}</small></span><span class="lbrk">#${M.rank}<small>${M.sc} pts</small></span><span class="qlb-acts"><button class="btn sm ghost" data-act="qlbren">Rename</button><button class="btn sm ghost qlb-off" data-act="qlboff">Leave the board</button></span></div>`
    :nm?`<div class="hofme lbme"><span><b>${esc(nm)}</b><small>${b?"Sending your best run…":"Finish a run and your name goes up"}</small></span><span class="qlb-acts"><button class="btn sm ghost" data-act="qlbren">Rename</button><button class="btn sm ghost" data-act="qlboff">Leave the board</button></span></div>`
    :`<div class="hofme"><span><b>You left the board</b><small>Come back any time: set the name to show here (only the name, girl, grade and score of your best run are shown)</small></span><span class="hofjoin"><input id="qlbname" maxlength="16" value="" placeholder="Name to show" aria-label="Name shown on the board"><button class="btn sm primary" data-act="qlbjoin">Join the board</button></span></div>`;
  return `<p class="meta">Each player's best run score (the same score that sets the grade)${D&&D.n?` · ${D.n} fighters in camp`:""}</p>${mine}<div class="hofcat lbcat">${list}</div>`;}
if(typeof ACT!=="undefined")Object.assign(ACT,{
 qlbjoin:()=>{const el=document.getElementById("qlbname"),v=(el&&el.value||"").replace(/[<>]/g,"").trim().slice(0,16);if(!v){toast("Enter a display name first");return;}try{localStorage.setItem("mtm_qname",v);localStorage.removeItem("mtm_qoff");}catch(e){}
   try{window.MTM_STATS&&MTM_STATS.track("quick_board_join",{});}catch(e){}qlbSend().then(()=>{UI.qlbData=null;qlbLoad();});render();},
 qlboff:()=>{try{localStorage.removeItem("mtm_qname");localStorage.setItem("mtm_qoff","1");}catch(e){}(typeof lbLive==="function"&&lbLive()?fetch(QLB_URL(),{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({id:qlbId(),remove:true})}):Promise.resolve()).catch(()=>{}).finally(()=>{UI.qlbData=null;qlbLoad();});render();},
 qlbren:()=>{UI.modal={type:"qname",ren:true,back:UI.modal&&UI.modal.back};render();setTimeout(()=>{const el=document.getElementById("qnamein");if(el){el.focus();el.select();}},60);},
 qlbretry:()=>{UI.qlbErr=false;UI.qlbData=null;qlbLoad();render();},
 qlbopen:()=>{UI.hofQ=true;UI.qlbData=null;UI.modal={type:"hof",back:"qhall"};render();}});

/* ---- the Quick Mode hall ---- */
function qhallHTML(){const H=qHall(),T=qTitlesOf(H),byP={};for(const r of H){const b=byP[r.p]=byP[r.p]||{n:0,best:null,champ:0};b.n++;if(r.res==="champion")b.champ++;if(!b.best||QG_CUT.findIndex(x=>x[0]===r.g)<QG_CUT.findIndex(x=>x[0]===b.best))b.best=r.g;}
  const all7=new Set(H.filter(r=>r.res==="champion").map(r=>r.p)).size>=7;
  return `<div class="qhl"><h2>Quick Mode Hall of Fame</h2>${qCardHTML(H)}
   <div class="qhl-girls">${CASUAL_IDS.map(id=>{const b=byP[id],lk=quLocked(id);return `<${b&&b.champ?`button data-act="qcg" data-v="${id}" aria-label="See her parade picture"`:"div"} class="qhl-g ${b&&b.champ?"champ":""}"><img src="${faceSrc(id,"happy")}" alt="" class="${lk?"lk":""}"><b>${lk?"???":esc(qpName(id))}</b><small>${b?`${b.n} runs · best ${b.best}${qHeartsOf(H,id).length?` · ♥${qHeartsOf(H,id).length}/2`:""}`:"Not trained yet"}</small>${b&&b.champ?`<i class="qhl-belt" title="Champion ${b.champ} times">🏆${b.champ>1?"×"+b.champ:""}</i>`:""}</${b&&b.champ?"button":"div"}>`;}).join("")}</div>
   <p class="meta">Tap a portrait with a trophy to see the championship art</p>
   ${qStatsHTML(H)}
   <h3>Titles ${T.length}/${QTITLES.length}</h3>
   <div class="qhl-titles">${QTITLES.map(x=>`<div class="qhl-t ${T.includes(x.id)?"on":""}"><b>${T.includes(x.id)?"🏅 ":"🔒 "}${x.t}</b><small>${x.d}</small></div>`).join("")}</div>
   ${all7?`<button class="btn gold qhl-sp" data-act="qall7">✨ Special scene: Seven Belts ▸</button>`:`<p class="meta">Win the title with all 7 fighters to open a special scene</p>`}
   <h3>Past runs (${H.length})</h3>
   ${H.length?`<div class="qhl-runs">${H.slice().reverse().slice(0,30).map(r=>`<div class="qhl-r"><img src="${faceSrc(r.p,"happy")}" alt=""><span><b>${esc(qpName(r.p))}</b><small>${esc(r.camp||"")} · won ${r.w} lost ${r.l}${r.ms?` · ${qMin(r.ms)}`:""}${r.hv?" · ♥":""}</small></span><span class="pill ${r.res==="champion"?"gold":""}">${QRES_T[r.res]||""}</span><b class="qp-g g-${r.g}">${r.g}</b></div>`).join("")}</div>`:`<p class="meta">No finished runs yet</p>`}
   <div class="qhl-io"><button class="btn sm" data-act="qhexp">Back up stats to a file</button><label class="btn sm">Import stats<input type="file" accept=".json,application/json" data-act="qhimp" hidden></label></div>
   <div class="mfoot"><button class="btn" data-act="qhallback">Back</button></div></div>`;}
function qAll7Steps(){return [
 {n:"nar",bg:"fair_fest",t:"The year-end temple fair. A banner over the ring in the temple grounds reads “Seven Belts, Seven Camps”. Kru Daeng stands in front of the ring, arms folded."},
 {n:"kati",f:"happy",l:"casual",t:"Everyone really came! Sirichai, Don Sak, the Ping, Korat, Bangkok, Golden Tiger, Vector — all seven camps!"},
 {n:"mali",f:"happy",l:"casual",t:"Mali brought snacks from Chaiya for every camp~ Anyone who wants seconds has to fight for them."},
 {n:"rin",f:"happy",l:"casual",t:"Seven fighters, seven styles. I've made a comparison table… but I won't open it tonight."},
 {n:"ploy",f:"happy",l:"casual",t:"Dad asks if we'd all like a joint training camp at the Korat school gym next year."},
 {n:"fah",f:"flustered",l:"casual",t:"I didn't come because I missed anyone! Grandma told me to come, that's all!"},
 {n:"pailin",f:"happy",l:"fight",t:"Last year we were in different camps, on opposite sides of the ring. Tonight, let's stand on the same side."},
 {n:"prod_B",f:"happy",l:"fight",t:"I paint a group picture every year. Seven champions. …And the same manager in the middle every time."},
 {n:"coach",f:"surprised",t:"…What is he doing here?"},
 {n:"nar",t:"Kru Daeng gives Chomphu a single nod. She crosses her arms back at him, the exact same pose."},
 {n:"coach",f:"happy",t:"Don't ask. You don't need to know… My little gym has sent out all seven champions. Worth every year."},
 {n:"nar",t:"That night all seven climbed into the ring together. Not to fight — to pay respect to their teachers together, under temple-fair lights nobody wanted switched off."}];}
if(typeof ACT!=="undefined"){const _go=ACT.casualgo;Object.assign(ACT,{
 casualgo:d=>{const pick=(d&&d.v)||UI.casAsk;if(quLocked(pick)){toast(QU_RULE[pick].hint);return;}
  if(!(d&&d.mOk)&&qHall().length){UI.qMentorSel=[];UI.modal={type:"qmentor",pick};try{AU.sfx("ui");}catch(e){}render();return;}
  _go({v:pick});},
 qmtog:d=>{const s=UI.qMentorSel=UI.qMentorSel||[];const i=s.indexOf(d.v);if(i>=0)s.splice(i,1);else{if(s.length>=2)s.shift();s.push(d.v);}try{AU.sfx("choose");}catch(e){}render();},
 qmgo:d=>{const pick=UI.modal&&UI.modal.pick;if(!pick)return;if(d.v!=="1")UI.qMentorSel=[];const sel=UI.qMentorSel;ACT.casualgo({v:pick,mOk:1});},
 qhall:()=>{UI.modal={type:"qhall"};render();},
 qhexp:()=>qHallExport(),
 qshare:()=>{qShare(false);},
 qsave:()=>{qShare(true);},
 qhallback:()=>{UI.modal={type:"casual"};render();},
 qcg:d=>{UI.modal={type:"qcg",id:d.v};render();},
 qall7:()=>{const tmp=!G;if(tmp){G=newGame({seed:7});G.__tmp=1;}UI.modal=null;UI.title=null;try{AU.startMusic("parade");}catch(e){}playScene(qAll7Steps(),()=>{try{AU.startMusic("title");}catch(e){}if(G&&G.__tmp)G=null;UI.title="menu";UI.modal={type:"qhall"};render();},{bg:"fair_fest",look:"casual",parade:true});}});}
function qcgHTML(){const id=UI.modal.id;return `<div class="cdfull" data-act="qhall"><img src="${ASSET}cg_champ_${id}.webp" alt=""><p class="meta center">${esc(qpName(id))} · Provincial champion · Tap to go back</p></div>`;}
